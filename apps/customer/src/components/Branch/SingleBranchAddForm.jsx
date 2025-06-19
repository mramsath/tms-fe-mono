import React, { useEffect } from 'react';
import { Box, Typography, Container, Stack } from '@mui/material';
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
});

const SingleBranchAddForm = ({ customerId, onSaveComplete }) => {
  const { t } = useTranslation('entity');

  console.log('Customer ID in SingleBranchAddForm:', customerId);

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
            geofenceId: values.branchGeofence,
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
      // Don't override manually selected geofence with location data
      // Only set geofence from location if no geofence is currently selected
      if (!formik.values.branchGeofence && selectedLocation.geofence) {
        formik.setFieldValue('branchGeofence', selectedLocation.geofence);
      }
    }
  }, [selectedLocation]);

  // Add this useEffect to sync formik geofence with selectedGeofence object
  useEffect(() => {
    if (selectedGeofence && selectedGeofence.id !== formik.values.branchGeofence) {
      formik.setFieldValue('branchGeofence', selectedGeofence.id);
    }
  }, [selectedGeofence]);

  // Add debugging to see what's happening
  useEffect(() => {
    console.log('Formik geofence value:', formik.values.branchGeofence);
    console.log('Selected geofence object:', selectedGeofence);
  }, [formik.values.branchGeofence, selectedGeofence]);

  return (
    <Box
      sx={{
        bgcolor: 'background.default',
        borderRadius: 2,
        height: '87vh',
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden'
      }}
    >
      {/* Header - Reduced padding */}
      <Box
        sx={{
          p: 2, // Reduced from 3 to 2
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper'
        }}
      >
        <Typography 
          variant="h5" 
          fontWeight="600" 
          color="text.primary"
          sx={{ mb: 0.5 }} // Reduced margin
        >
          {t('Add Branch')}
        </Typography>
        <Typography 
          variant="body2" 
          color="text.secondary"
        >
          Create a new branch with location and contact details
        </Typography>
      </Box>

      {/* Form Content */}
      <Box
        component="form"
        onSubmit={formik.handleSubmit}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          overflow: 'hidden'
        }}
      >
        {/* Scrollable Form Area */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            p: 3,
            bgcolor: 'grey.50'
          }}
        >
          <Container maxWidth="lg" disableGutters>
            <Stack spacing={3}>
              {/* Branch Name - Reduced padding */}
              <Box
                sx={{
                  p: 2.5, // Reduced from 3 to 2.5
                  bgcolor: 'background.paper',
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              >
                <Box maxWidth={400}>
                  <InputField
                    label="Branch Name"
                    name="branchName"
                    value={formik.values.branchName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.branchName && Boolean(formik.errors.branchName)}
                    helperText={formik.touched.branchName && formik.errors.branchName}
                    required
                    size="small"
                    placeholder="e.g., Downtown Branch"
                  />
                </Box>
              </Box>

              {/* Address Section */}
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
                customerId={customerId}
              />

              {/* Contact Section */}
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
                showTitle={false}
              />
            </Stack>
          </Container>
        </Box>

        {/* Fixed Action Buttons - Reduced padding */}
        <Box
          sx={{
            p: 2, // Reduced from 3 to 2
            borderTop: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            boxShadow: '0 -2px 8px rgba(0,0,0,0.1)'
          }}
        >
          <Container maxWidth="lg" disableGutters>
            <ActionButtons
              onCancel={onSaveComplete}
              onClear={handleClear}
              onSave={formik.handleSubmit}
              isLastTab={true}
              disabled={formik.isSubmitting}
            />
          </Container>
        </Box>
      </Box>
    </Box>
  );
};

export default SingleBranchAddForm;