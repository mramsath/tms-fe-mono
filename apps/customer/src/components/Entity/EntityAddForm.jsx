import React, { useState, useEffect } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';
import { PhoneNumberUtil } from 'google-libphonenumber';
import {
  ActionButtons,
  GenericHeader,
  InputField,
  MapComponent,
  CustomTabs,
} from '@tms/shared';
const phoneUtil = PhoneNumberUtil.getInstance();
const isPhoneValid = (phone) => {
  try {
    const phoneNumber = phoneUtil.parseAndKeepRawInput(phone);
    return phoneUtil.isValidNumber(phoneNumber);
  } catch (error) {
    return false;
  }
};

const validationSchema = Yup.object({
  entityName: Yup.string().required('Entity name is required'),
  firstName: Yup.string().required('First name is required'),
  lastName: Yup.string().required('Last name is required'),
  email: Yup.string()
    .email('Invalid email format')
    .required('Email is required'),
  phone: Yup.string()
    .required('Phone is required')
    .test('is-valid-phone', 'Invalid phone number', isPhoneValid),
  addressLine1: Yup.string().required('Address line 1 is required'),
  city: Yup.string().required('City is required'),
  province: Yup.string().required('Province is required'),
});

const steps = [
  'Customer Information',
  'Address Information',
  'Primary Contact Information',
  'Branch Information', // Added 4th step
];

const EntityAddForm = ({ entity, onSaveComplete }) => {
  const { t } = useTranslation('entity');
  const [isShowMap, setIsShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [query, setQuery] = useState('');
  const [activeStep, setActiveStep] = useState(0);
  const [locations, setLocations] = useState([]); // <-- Add this line

  const formik = useFormik({
    initialValues: {
      entityName: entity?.name || '',
      email: entity?.email || '',
      phone: entity?.phone || '',
      altPhone: entity?.altPhone || '',
      geofence: entity?.geofence || '',
      addressLine1: entity?.addressLine1 || '',
      addressLine2: entity?.addressLine2 || '',
      city: entity?.city || '',
      province: entity?.province || '',
      zipCode: entity?.zipCode || '',
      firstName: entity?.firstName || '',
      lastName: entity?.lastName || '',
      branchName: entity?.branchName || '',
      country: entity?.country || '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        // TODO: Implement API call
        onSaveComplete();
      } catch (error) {
        console.error('Error saving entity:', error);
      }
    },
  });

  useEffect(() => {
    if (selectedLocation) {
      formik.setFieldValue('addressLine1', selectedLocation.area || '');
      formik.setFieldValue('addressLine2', selectedLocation.street || '');
      formik.setFieldValue('city', selectedLocation.city || '');
      formik.setFieldValue('province', selectedLocation.province || '');
      formik.setFieldValue('zipCode', selectedLocation.postalCode || '');
      formik.setFieldValue('geofence', selectedLocation.geofence || ''); // <-- Add this line
    }
  }, [selectedLocation]);

  const handleNext = () => {
    if (activeStep === steps.length - 1) {
      formik.handleSubmit();
    } else {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleTabChange = (event, newValue) => {
    setActiveStep(newValue);
  };

  return (
    <Box bgcolor={'#FFFFFF'} m={{ xs: 0, md: 2 }} p={2} borderRadius={2}>
      <form onSubmit={formik.handleSubmit}>
        <GenericHeader
          title={entity ? t('editCustomer') : t('addCustomer')}
          onBackClick={onSaveComplete}
          actions={
            <Box display="flex" gap={2}>
              <Button
                variant="outlined"
                startIcon={
                  <span style={{ fontWeight: 'bold', fontSize: 18 }}>+</span>
                }
              >
                {t('viewActivity', { defaultValue: 'View Activity' })}
              </Button>
            </Box>
          }
        />

        {/* CustomTabs replaces Stepper */}
        <CustomTabs
          tabs={steps.map((label) => ({ label }))}
          value={activeStep}
          onChange={handleTabChange}
        />

        {/* Step 1: Customer Information */}
        {activeStep === 0 && (
          <Box bgcolor="#F7F7F7" p={2} borderRadius={2} height="100%">
            <Box width="300px">
              <InputField
                label={t('entityName')}
                name="entityName"
                value={formik.values.entityName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.entityName && Boolean(formik.errors.entityName)
                }
                required={true}
              />
            </Box>
          </Box>
        )}

        {/* Step 2: Address Information (with Google Map) */}
        {activeStep === 1 && (
          <Box>
            <Box bgcolor="#F7F7F7" p={2} borderRadius={2} height="100%">
              <Box display="flex" justifyContent="flex-end" mb={2}>
                {/* Added clickable text for map/manual toggle */}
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
                  {isShowMap ? 'Enter Manually' : '(Select location from map)'}
                </Typography>
              </Box>
              {isShowMap ? (
                <Box
                  display="flex"
                  flexDirection={{ xs: 'column', md: 'row' }}
                  gap={2}
                  minHeight={400} // Ensure the map area has enough height
                >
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
                  <Box flex={1} display="flex" flexDirection="column" gap={2}>
                    <InputField
                      label={t('address')}
                      value={selectedLocation?.address || ''}
                      disabled={true}
                    />
                    <InputField
                      label={t('province')}
                      value={selectedLocation?.province || ''}
                      disabled={true}
                    />
                    <InputField
                      label={t('city')}
                      value={selectedLocation?.city || ''}
                      disabled={true}
                    />
                    <InputField
                      label={t('geofence')}
                      value={selectedLocation?.geofence || ''}
                      disabled={true}
                    />
                  </Box>
                </Box>
              ) : (
                <Box
                  display="grid"
                  gridTemplateColumns={{ xs: '1fr', sm: 'repeat(3,1fr)' }}
                  gap={2}
                >
                  <InputField
                    label={t('addressLine1')}
                    name="addressLine1"
                    value={formik.values.addressLine1}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={
                      formik.touched.addressLine1 &&
                      Boolean(formik.errors.addressLine1)
                    }
                    required={true}
                  />
                  <InputField
                    label={t('addressLine2')}
                    name="addressLine2"
                    value={formik.values.addressLine2}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <InputField
                    label={t('country', { defaultValue: 'Country' })}
                    name="country"
                    value={formik.values.country || ''}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <InputField
                    label={t('city')}
                    name="city"
                    value={formik.values.city}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.city && Boolean(formik.errors.city)}
                    required={true}
                  />
                  <InputField
                    label={t('province')}
                    name="province"
                    value={formik.values.province}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={
                      formik.touched.province && Boolean(formik.errors.province)
                    }
                    required={true}
                  />
                  <InputField
                    label={t('zipCode')}
                    name="zipCode"
                    value={formik.values.zipCode}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />

                  <InputField
                    label={t('geofence')}
                    name="geofence"
                    value={formik.values.geofence}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={
                      formik.touched.geofence && Boolean(formik.errors.geofence)
                    }
                  />
                </Box>
              )}
            </Box>
          </Box>
        )}

        {activeStep === 2 && (
          <Box bgcolor="#F7F7F7" p={2} borderRadius={2} height="100%">
            <Box
              display="grid"
              gridTemplateColumns={{ xs: '1fr', sm: 'repeat(3,1fr)' }}
              gap={2}
            >
              <InputField
                label={t('First Name')}
                name="firstName"
                value={formik.values.firstName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.firstName && Boolean(formik.errors.firstName)
                }
                required={true}
              />
              <InputField
                label={t('Last Name')}
                name="lastName"
                value={formik.values.lastName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.lastName && Boolean(formik.errors.lastName)
                }
                required={true}
              />
              <InputField
                label={t('email')}
                name="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                required={true}
              />
              <InputField
                label={t('phone')}
                name="phone"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.phone && Boolean(formik.errors.phone)}
                required={true}
              />
              <InputField
                label={t('Alternate Phone Number')}
                name="altPhone"
                value={formik.values.altPhone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.altPhone && Boolean(formik.errors.altPhone)
                }
              />
            </Box>
          </Box>
        )}

        {/* Step 4: Branch Information */}
        {activeStep === 3 && (
          <Box
            display="flex"
            flexDirection={{ xs: 'column', md: 'row' }}
            gap={2}
          >
            <Box bgcolor="#F7F7F7" p={2} borderRadius={2} height="100%">
              <InputField
                label="Branch Name"
                name="branchName"
                value={formik.values.branchName || ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                // error/required logic as needed
              />
              {/* Add more branch fields as required */}
            </Box>
          </Box>
        )}

        <Box display="flex" justifyContent="space-between" mt={4}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
            variant="outlined"
          >
            Back
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleNext}
            type={activeStep === steps.length - 1 ? 'submit' : 'button'}
          >
            {activeStep === steps.length - 1 ? 'Save' : 'Next'}
          </Button>
        </Box>
      </form>
    </Box>
  );
};

export default EntityAddForm;
