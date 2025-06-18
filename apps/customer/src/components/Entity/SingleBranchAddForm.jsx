import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';
import { InputField, MapComponent, ActionButtons } from '@tms/shared';
import { patchCustomer } from '../../services/CustomerService';
// import your new API function here
// import { createBranch } from '../../services/BranchService';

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
  const [isShowMap, setIsShowMap] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locations, setLocations] = useState([]);
  const [query, setQuery] = useState('');

  // Create a custom clear function that resets both formik and local state
  const handleClear = () => {
    formik.handleReset();
    setSelectedLocation(null);
    setLocations([]);
    setQuery('');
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
        // await createBranch(payload); // Use your own API here
        await patchCustomer(customerId, payload);
        if (onSaveComplete) onSaveComplete();
        resetForm();
      } catch (error) {
        // handle error
      } finally {
        setSubmitting(false);
      }
    },
  });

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
    // eslint-disable-next-line
  }, [selectedLocation]);

  // Add these useEffect hooks for debugging:
  useEffect(() => {
    console.log('SingleBranchAddForm - MapComponent props:', {
      locations,
      selectedLocation,
      query,
      locationsLength: locations.length
    });
  }, [locations, selectedLocation, query]);

  useEffect(() => {
    console.log('SingleBranchAddForm - Query changed:', query);
  }, [query]);

  useEffect(() => {
    console.log('SingleBranchAddForm - Locations changed:', locations);
  }, [locations]);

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
          <Typography fontWeight="bold" variant="h7" mt={2}>
            Address Details
          </Typography>
          <Box display="flex" justifyContent="flex-start" mb={2} mt={2}>
            <Typography
              variant="subtitle2"
              onClick={() => setIsShowMap(!isShowMap)}
              sx={{
                textDecoration: 'underline',
                cursor: 'pointer',
                color: 'primary.main',
                fontWeight: 600,
                fontSize: '14px',
              }}
            >
              {isShowMap ? '(Enter Manually)' : '(Select location from map)'}
            </Typography>
          </Box>
          {isShowMap ? (
            <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={2} minHeight={400} mb={2}>
              <Box flex={1} display="flex" flexDirection="column" gap={2}>
                <InputField label={t('Address')} value={selectedLocation?.address || ''} disabled />

                <InputField label={t('province')} value={selectedLocation?.province || ''} disabled />

                <InputField label={t('city')} value={selectedLocation?.city || ''} disabled />

                <InputField label={t('geofence')} value={selectedLocation?.geofence || ''} disabled />
              </Box>

              <Box flex={1} minHeight={400}>
                <MapComponent
                  locations={locations}
                  setLocations={setLocations}
                  selectedLocation={selectedLocation}
                  setSelectedLocation={setSelectedLocation}
                  query={query}
                  setQuery={setQuery}
                />
              </Box>
            </Box>
          ) : (
            <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: 'repeat(3,1fr)' }} gap={2} mb={2}>
              <InputField label={t('addressLine1')} name="branchAddressLine1" value={formik.values.branchAddressLine1} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.branchAddressLine1 && Boolean(formik.errors.branchAddressLine1)} required />

              <InputField label={t('addressLine2')} name="branchAddressLine2" value={formik.values.branchAddressLine2} onChange={formik.handleChange} onBlur={formik.handleBlur} />

              <InputField label={t('country', { defaultValue: 'Country' })} name="branchCountry" value={formik.values.branchCountry} onChange={formik.handleChange} onBlur={formik.handleBlur} />

              <InputField label={t('city')} name="branchCity" value={formik.values.branchCity} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.branchCity && Boolean(formik.errors.branchCity)} required />

              <InputField label={t('province')} name="branchProvince" value={formik.values.branchProvince} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.branchProvince && Boolean(formik.errors.branchProvince)} required />

              <InputField label={t('zipCode')} name="branchZipCode" value={formik.values.branchZipCode} onChange={formik.handleChange} onBlur={formik.handleBlur} />

              <InputField label={t('geofence')} name="branchGeofence" value={formik.values.branchGeofence} onChange={formik.handleChange} onBlur={formik.handleBlur} />
            </Box>
          )}


          <Typography fontWeight="bold" variant="h7" mt={2}>
            Primary Contact Information
          </Typography>

          <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: 'repeat(3,1fr)' }} gap={2} mt={2}>
            <InputField label={t('First Name')} name="branchFirstName" value={formik.values.branchFirstName} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.branchFirstName && Boolean(formik.errors.branchFirstName)} required />

            <InputField label={t('Last Name')} name="branchLastName" value={formik.values.branchLastName} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.branchLastName && Boolean(formik.errors.branchLastName)} required />

            <InputField label={t('email')} name="branchEmail" value={formik.values.branchEmail} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.branchEmail && Boolean(formik.errors.branchEmail)} required />

            <InputField label={t('phone')} name="branchPhone" value={formik.values.branchPhone} onChange={formik.handleChange} onBlur={formik.handleBlur} error={formik.touched.branchPhone && Boolean(formik.errors.branchPhone)} required />

            <InputField label={t('Alternate Phone Number')} name="branchAltPhone" value={formik.values.branchAltPhone} onChange={formik.handleChange} onBlur={formik.handleBlur} />
          </Box>
        </Box>

        {/* Replace the custom button section with ActionButtons */}
        <ActionButtons
          onCancel={onSaveComplete}
          onClear={handleClear} // Use custom clear function instead of formik.handleReset
          onSave={formik.handleSubmit}
          isLastTab={true}
        />
      </form>
    </Box>
  );
};

export default SingleBranchAddForm;