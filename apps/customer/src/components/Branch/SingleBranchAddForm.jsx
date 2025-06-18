import React, { useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';
import { 
  InputField, 
  ActionButtons, 
} from '@tms/shared';
import { patchCustomer } from '../../services/CustomerService';
import AddressSection from './AddressSection';
import ContactSection from './ContactSection';
import { useBranchForm } from './useBranchForm';

const branchValidationSchema = Yup.object({
  branchName: Yup.string().required('Branch name is required'),
  branchAddressLine1: Yup.string().required('Address line 1 is required'),
  branchCity: Yup.string().required('City is required'),
  branchProvince: Yup.string().required('Province is required'),
  branchFirstName: Yup.string().required('First name is required'),
  branchLastName: Yup.string().required('Last name is required'),
  branchEmail: Yup.string().email('Invalid email').required('Email is required'),
  branchPhone: Yup.string().required('Phone is required'),
});

const SingleBranchAddForm = ({ customerId, onSaveComplete }) => {
  const { t } = useTranslation('entity');

  // Use the custom hook for branch form logic
  const {
    isShowMap,
    setIsShowMap,
    selectedLocation,
    locations,
    setLocations,
    query,
    setQuery,
    handleLocationSelect,
    addNewGeofence,
    selectedGeofence,
    handleGeofenceChange,
    handleToggleAddNewGeofence,
    clearFormState,
  } = useBranchForm();

  const handleClear = () => {
    formik.handleReset();
    clearFormState();
  };

  const formik = useFormik({
    initialValues: {
      branchName: '',
      branchAddressLine1: '',
      branchAddressLine2: '',
      branchCountry: '',
      branchCity: '',
      branchProvince: '',
      branchZipCode: '',
      branchGeofence: '',
      branchFirstName: '',
      branchLastName: '',
      branchEmail: '',
      branchPhone: '',
      branchAltPhone: '',
    },
    validationSchema: branchValidationSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload = {
          branchName: values.branchName,
          primaryContactDTO: {
            firstName: values.branchFirstName,
            lastName: values.branchLastName,
            phoneNumber: values.branchPhone,
            email: values.branchEmail,
            altPhoneNumber: values.branchAltPhone,
          },
          addressDTO: {
            street: values.branchAddressLine1,
            area: values.branchAddressLine2,
            city: values.branchCity,
            state: values.branchProvince,
            postalCode: values.branchZipCode,
            country: values.branchCountry,
            latitude: selectedLocation?.latitude || 0,
            longitude: selectedLocation?.longitude || 0,
            geofence: values.branchGeofence,
          },
        };
        await patchCustomer(customerId, payload);
        if (onSaveComplete) onSaveComplete();
        resetForm();
        handleClear();
      } catch (error) {
        // handle error
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    const fieldMap = {
      'addressLine1': 'branchAddressLine1',
      'addressLine2': 'branchAddressLine2', 
      'country': 'branchCountry',
      'city': 'branchCity',
      'province': 'branchProvince',
      'zipCode': 'branchZipCode',
      'firstName': 'branchFirstName',
      'lastName': 'branchLastName',
      'email': 'branchEmail',
      'phone': 'branchPhone',
      'altPhone': 'branchAltPhone',
    };
    
    const mappedName = fieldMap[name] || name;
    formik.setFieldValue(mappedName, value);
  };

  const handleGeofenceSelect = (geofenceId) => {
    formik.setFieldValue('branchGeofence', geofenceId || '');
    return handleGeofenceChange(geofenceId);
  };

  useEffect(() => {
    if (selectedLocation) {
      formik.setFieldValue('branchAddressLine1', selectedLocation.address || '');
      formik.setFieldValue('branchAddressLine2', selectedLocation.area || '');
      formik.setFieldValue('branchCountry', selectedLocation.country || '');
      formik.setFieldValue('branchCity', selectedLocation.city || '');
      formik.setFieldValue('branchProvince', selectedLocation.province || '');
      formik.setFieldValue('branchZipCode', selectedLocation.postalCode || '');
      formik.setFieldValue('branchGeofence', selectedLocation.geofence || '');
    }
  }, [selectedLocation]);

  return (
    <Box bgcolor="#F7F7F7" p={2} borderRadius={2} height={'60vh'} flex={1} mb={2}>
      <form onSubmit={formik.handleSubmit}>
        <Box height={'56vh'} overflow={'auto'}>
          <Typography fontWeight="bold" variant="h6" mb={2}>
            {t('Add Branch')}
          </Typography>

          <InputField
            label="Branch Name"
            name="branchName"
            value={formik.values.branchName}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.branchName && Boolean(formik.errors.branchName)}
            required
          />

          <AddressSection
            formValues={{
              addressLine1: formik.values.branchAddressLine1,
              addressLine2: formik.values.branchAddressLine2,
              country: formik.values.branchCountry,
              city: formik.values.branchCity,
              province: formik.values.branchProvince,
              zipCode: formik.values.branchZipCode,
            }}
            onFormChange={handleFormChange}
            errors={formik.errors}
            touched={formik.touched}
            isShowMap={isShowMap}
            onToggleMapView={() => setIsShowMap(!isShowMap)}
            selectedLocation={selectedLocation}
            onLocationSelect={handleLocationSelect}
            locations={locations}
            setLocations={setLocations}
            query={query}
            setQuery={setQuery}
            geofenceValue={formik.values.branchGeofence}
            onGeofenceChange={handleGeofenceSelect}
            addNewGeofence={addNewGeofence}
            onToggleAddNewGeofence={handleToggleAddNewGeofence}
            selectedGeofence={selectedGeofence}
          />

          <ContactSection
            formValues={{
              firstName: formik.values.branchFirstName,
              lastName: formik.values.branchLastName,
              email: formik.values.branchEmail,
              phone: formik.values.branchPhone,
              altPhone: formik.values.branchAltPhone,
            }}
            onFormChange={handleFormChange}
            errors={formik.errors}
            touched={formik.touched}
          />
        </Box>

        <ActionButtons
          onCancel={onSaveComplete}
          onClear={handleClear}
          onSave={formik.handleSubmit}
          isLastTab={true}
        />
      </form>
    </Box>
  );
};

export default SingleBranchAddForm;