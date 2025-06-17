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
  CountryPhoneInput,
  SnackbarComponentMUI,
} from '@tms/shared';
import BranchInfoList from './BranchInfoList';
import { createCustomer, updateCustomer } from '../../services/CustomerService';

const phoneUtil = PhoneNumberUtil.getInstance();
const isPhoneValid = (phone) => {
  try {
    const phoneNumber = phoneUtil.parseAndKeepRawInput(phone);
    return phoneUtil.isValidNumber(phoneNumber);
  } catch (error) {
    return false;
  }
};

// Split validation schema per step
const step1ValidationSchema = Yup.object({
  entityName: Yup.string().required('Entity name is required'),
});

const step2ValidationSchema = Yup.object({
  addressLine1: Yup.string().required('Address line 1 is required'),
  city: Yup.string().required('City is required'),
  province: Yup.string().required('Province is required'),
});

const step3ValidationSchema = Yup.object({
  firstName: Yup.string().required('First name is required'),
  lastName: Yup.string().required('Last name is required'),
  email: Yup.string()
    .email('Invalid email format')
    .required('Email is required'),
  phone: Yup.string()
    .required('Phone is required')
    .test('is-valid-phone', 'Invalid phone number', isPhoneValid),
});

// Combined validation schema for form submission
const validationSchema = Yup.object().shape({
  ...step1ValidationSchema.fields,
  ...step2ValidationSchema.fields,
  ...step3ValidationSchema.fields,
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
  const [branchIsShowMap, setBranchIsShowMap] = useState(false);
  const [branchSelectedLocation, setBranchSelectedLocation] = useState(null);
  const [branchQuery, setBranchQuery] = useState('');
  const [branchLocations, setBranchLocations] = useState([]);
  const [branchList, setBranchList] = useState([]);
  const [branchNameError, setBranchNameError] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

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
      branchAddressLine1: entity?.branchAddressLine1 || '',
      branchAddressLine2: entity?.branchAddressLine2 || '',
      branchCountry: entity?.branchCountry || '',
      branchCity: entity?.branchCity || '',
      branchProvince: entity?.branchProvince || '',
      branchZipCode: entity?.branchZipCode || '',
      branchGeofence: entity?.branchGeofence || '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const payload = {
          customerName: values.entityName,
          primaryContactDTO: {
            firstName: values.firstName,
            lastName: values.lastName,
            phoneNumber: values.phone,
            email: values.email,
            altPhoneNumber: values.altPhone,
          },
          addressDTO: {
            street: values.addressLine1,
            area: values.addressLine2,
            city: values.city,
            state: values.province,
            postalCode: values.zipCode,
            country: values.country,
            // If location is selected from map, use those coordinates
            latitude: selectedLocation?.latitude || 0,
            longitude: selectedLocation?.longitude || 0,
          },
          branchLocations: branchList.map((branch) => ({
            branchName: branch.branchName,
            primaryContactDTO: {
              firstName: branch.branchFirstName,
              lastName: branch.branchLastName,
              phoneNumber: branch.branchPhone,
              email: branch.branchEmail,
              altPhoneNumber: branch.branchAltPhone,
            },
            addressDTO: {
              street: branch.branchAddressLine1,
              area: branch.branchAddressLine2,
              city: branch.branchCity,
              state: branch.branchProvince,
              postalCode: branch.branchZipCode,
              country: branch.branchCountry,
              latitude: branchSelectedLocation?.latitude || 0,
              longitude: branchSelectedLocation?.longitude || 0,
            },
          })),
        };

        console.log('Form submission payload:', payload);
        if (entity?.id) {
          await updateCustomer(entity.id, payload);
          setSnackbar({
            open: true,
            message: 'Customer updated successfully',
            severity: 'success',
          });
        } else {
          await createCustomer(payload);
          setSnackbar({
            open: true,
            message: 'Customer added successfully',
            severity: 'success',
          });
        }
        onSaveComplete();
      } catch (error) {
        console.error('Error saving entity:', error);
        setSnackbar({
          open: true,
          message: error.message || 'Failed to save customer',
          severity: 'error',
        });
      }
    },
  });

  useEffect(() => {
    if (selectedLocation) {
      formik.setFieldValue('addressLine1', selectedLocation.address || '');
      formik.setFieldValue('addressLine2', selectedLocation.area || '');
      formik.setFieldValue('country', selectedLocation.country || '');
      formik.setFieldValue('city', selectedLocation.city || '');
      formik.setFieldValue('province', selectedLocation.province || '');
      formik.setFieldValue('zipCode', selectedLocation.postalCode || '');
      formik.setFieldValue('geofence', selectedLocation.geofence || ''); // <-- Add this line
    }
  }, [selectedLocation]);

  useEffect(() => {
    if (branchSelectedLocation) {
      formik.setFieldValue(
        'branchAddressLine1',
        branchSelectedLocation.address || ''
      );
      formik.setFieldValue(
        'branchAddressLine2',
        branchSelectedLocation.area || ''
      );
      formik.setFieldValue(
        'branchCountry',
        branchSelectedLocation.country || ''
      );
      formik.setFieldValue('branchCity', branchSelectedLocation.city || '');
      formik.setFieldValue(
        'branchProvince',
        branchSelectedLocation.province || ''
      );
      formik.setFieldValue(
        'branchZipCode',
        branchSelectedLocation.postalCode || ''
      );
      formik.setFieldValue(
        'branchGeofence',
        branchSelectedLocation.geofence || ''
      );
    }
  }, [branchSelectedLocation]);

  // Helper to clear branch fields
  const clearBranchFields = () => {
    formik.setFieldValue('branchName', '');
    formik.setFieldValue('branchAddressLine1', '');
    formik.setFieldValue('branchAddressLine2', '');
    formik.setFieldValue('branchCountry', '');
    formik.setFieldValue('branchCity', '');
    formik.setFieldValue('branchProvince', '');
    formik.setFieldValue('branchZipCode', '');
    formik.setFieldValue('branchGeofence', '');
    formik.setFieldValue('branchFirstName', '');
    formik.setFieldValue('branchLastName', '');
    formik.setFieldValue('branchEmail', '');
    formik.setFieldValue('branchPhone', '');
    formik.setFieldValue('branchAltPhone', '');
  };

  // Add branch info to list
  const handleAddBranch = () => {
    if (!formik.values.branchName || formik.values.branchName.trim() === '') {
      setBranchNameError('Branch name is required');
      return; // Don't add if branch name is empty
    }
    setBranchNameError('');
    const branchInfo = {
      branchName: formik.values.branchName,
      branchAddressLine1: formik.values.branchAddressLine1,
      branchAddressLine2: formik.values.branchAddressLine2,
      branchCountry: formik.values.branchCountry,
      branchCity: formik.values.branchCity,
      branchProvince: formik.values.branchProvince,
      branchZipCode: formik.values.branchZipCode,
      branchGeofence: formik.values.branchGeofence,
      branchFirstName: formik.values.branchFirstName,
      branchLastName: formik.values.branchLastName,
      branchEmail: formik.values.branchEmail,
      branchPhone: formik.values.branchPhone,
      branchAltPhone: formik.values.branchAltPhone,
    };
    setBranchList([...branchList, branchInfo]);
    clearBranchFields();
  };

  // Delete branch info from list
  const handleDeleteBranch = (idx) => {
    setBranchList(branchList.filter((_, i) => i !== idx));
  };

  // Replace the existing handleNext function with this updated version
  const handleNext = async () => {
    let canProceed = false;
    const currentValues = formik.values;

    // Touch all fields of current step before validation
    const touchFields = () => {
      switch (activeStep) {
        case 0:
          formik.setFieldTouched('entityName', true);
          break;
        case 1:
          formik.setFieldTouched('addressLine1', true);
          formik.setFieldTouched('city', true);
          formik.setFieldTouched('province', true);
          break;
        case 2:
          formik.setFieldTouched('firstName', true);
          formik.setFieldTouched('lastName', true);
          formik.setFieldTouched('email', true);
          formik.setFieldTouched('phone', true);
          break;
      }
    };

    try {
      // Touch fields before validation to show errors
      touchFields();

      switch (activeStep) {
        case 0:
          await step1ValidationSchema.validate(currentValues, {
            abortEarly: false,
          });
          canProceed = true;
          break;
        case 1:
          await step2ValidationSchema.validate(currentValues, {
            abortEarly: false,
          });
          canProceed = true;
          break;
        case 2:
          await step3ValidationSchema.validate(currentValues, {
            abortEarly: false,
          });
          canProceed = true;
          break;
        case 3:
          formik.handleSubmit();
          return;
        default:
          canProceed = true;
      }

      if (canProceed) {
        setActiveStep((prev) => prev + 1);
      }
    } catch (err) {
      if (err.inner) {
        const errors = {};
        err.inner.forEach((error) => {
          errors[error.path] = error.message;
        });
        formik.setErrors(errors);
      }
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleTabChange = (event, newValue) => {
    setActiveStep(newValue);
  };

  const [showProductPage, setShowProductPage] = useState(false);

  const handleSaveWithValidation = () => {
    formik.handleSubmit();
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
                helperText={
                  formik.touched.entityName && formik.errors.entityName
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
              <Box display="flex" justifyContent="flex-start" mb={2}>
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
                  {isShowMap
                    ? '(Enter Manually)'
                    : '(Select location from map)'}
                </Typography>
              </Box>
              {isShowMap ? (
                <Box
                  display="flex"
                  flexDirection={{ xs: 'column', md: 'row' }}
                  gap={2}
                  minHeight={400} // Ensure the map area has enough height
                >
                  {/* Details on the left */}
                  <Box flex={1} display="flex" flexDirection="column" gap={2}>
                    <InputField
                      label={t('Address')}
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
                  {/* Map on the right */}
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
                    helperText={
                      formik.touched.addressLine1 && formik.errors.addressLine1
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
                    helperText={formik.touched.city && formik.errors.city}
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
                    helperText={
                      formik.touched.province && formik.errors.province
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
                helperText={formik.touched.firstName && formik.errors.firstName}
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
                helperText={formik.touched.lastName && formik.errors.lastName}
                required={true}
              />
              <InputField
                label={t('email')}
                name="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
                required={true}
              />
              <CountryPhoneInput
                label={t('phone')}
                name="phone"
                value={formik.values.phone}
                onChange={(value) => formik.setFieldValue('phone', value)}
                onBlur={formik.handleBlur}
                error={formik.touched.phone && Boolean(formik.errors.phone)}
                helperText={formik.touched.phone && formik.errors.phone}
                required={true}
              />
              <CountryPhoneInput
                label={t('Alternate Phone Number')}
                name="altPhone"
                value={formik.values.altPhone}
                onChange={(value) => formik.setFieldValue('altPhone', value)}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.altPhone && Boolean(formik.errors.altPhone)
                }
                helperText={formik.touched.altPhone && formik.errors.altPhone}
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
            <Box
              bgcolor="#F7F7F7"
              p={2}
              borderRadius={2}
              height="100%"
              flex={1}
              mb={2}
            >
              <Box mb={2} mt={2}>
                <InputField
                  label="Branch Name"
                  name="branchName"
                  value={formik.values.branchName || ''}
                  onChange={(e) => {
                    formik.handleChange(e);
                    setBranchNameError('');
                  }}
                  onBlur={formik.handleBlur}
                />
                {branchNameError && (
                  <Typography
                    color="error"
                    variant="caption"
                    sx={{ ml: 1, mt: 1, mb: 1, display: 'block' }}
                  >
                    {branchNameError}
                  </Typography>
                )}
              </Box>
              {/* Branch address toggle and fields */}
              <Typography fontWeight="bold" variant="h7">
                Address Details
              </Typography>
              <Box display="flex" justifyContent="flex-start" mb={2} mt={2}>
                <Typography
                  variant="subtitle2"
                  onClick={() => setBranchIsShowMap(!branchIsShowMap)}
                  sx={{
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    color: 'primary.main',
                    fontWeight: 600,
                    fontSize: '14px',
                  }}
                >
                  {branchIsShowMap
                    ? '(Enter Manually)'
                    : '(Select location from map)'}
                </Typography>
              </Box>

              {branchIsShowMap ? (
                <Box
                  display="flex"
                  flexDirection={{ xs: 'column', md: 'row' }}
                  gap={2}
                  minHeight={400}
                  mb={2}
                >
                  {/* Branch details on the left */}
                  <Box flex={1} display="flex" flexDirection="column" gap={2}>
                    <InputField
                      label={t('Address')}
                      value={branchSelectedLocation?.address || ''}
                      disabled={true}
                    />
                    <InputField
                      label={t('province')}
                      value={branchSelectedLocation?.province || ''}
                      disabled={true}
                    />
                    <InputField
                      label={t('city')}
                      value={branchSelectedLocation?.city || ''}
                      disabled={true}
                    />
                    <InputField
                      label={t('geofence')}
                      value={branchSelectedLocation?.geofence || ''}
                      disabled={true}
                    />
                  </Box>
                  {/* Branch map on the right */}
                  <Box flex={1} minHeight={400}>
                    <MapComponent
                      locations={branchLocations}
                      setLocations={setBranchLocations}
                      selectedLocation={branchSelectedLocation}
                      setSelectedLocation={setBranchSelectedLocation}
                      query={branchQuery}
                      setQuery={setBranchQuery}
                    />
                  </Box>
                </Box>
              ) : (
                <Box
                  display="grid"
                  gridTemplateColumns={{ xs: '1fr', sm: 'repeat(3,1fr)' }}
                  gap={2}
                  mb={2}
                >
                  <InputField
                    label={t('addressLine1')}
                    name="branchAddressLine1"
                    value={formik.values.branchAddressLine1}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <InputField
                    label={t('addressLine2')}
                    name="branchAddressLine2"
                    value={formik.values.branchAddressLine2}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <InputField
                    label={t('country', { defaultValue: 'Country' })}
                    name="branchCountry"
                    value={formik.values.branchCountry || ''}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <InputField
                    label={t('city')}
                    name="branchCity"
                    value={formik.values.branchCity}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <InputField
                    label={t('province')}
                    name="branchProvince"
                    value={formik.values.branchProvince}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <InputField
                    label={t('zipCode')}
                    name="branchZipCode"
                    value={formik.values.branchZipCode}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <InputField
                    label={t('geofence')}
                    name="branchGeofence"
                    value={formik.values.branchGeofence}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                </Box>
              )}
              {/* Branch Contact Information */}
              <Typography fontWeight="bold" variant="h7">
                Primary Contact Information
              </Typography>
              <Box
                display="grid"
                gridTemplateColumns={{ xs: '1fr', sm: 'repeat(3,1fr)' }}
                gap={2}
                mt={2}
              >
                <InputField
                  label={t('First Name')}
                  name="branchFirstName"
                  value={formik.values.branchFirstName || ''}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                <InputField
                  label={t('Last Name')}
                  name="branchLastName"
                  value={formik.values.branchLastName || ''}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                <InputField
                  label={t('email')}
                  name="branchEmail"
                  value={formik.values.branchEmail || ''}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                <CountryPhoneInput
                  label={t('phone')}
                  name="branchPhone"
                  value={formik.values.branchPhone}
                  onChange={(value) =>
                    formik.setFieldValue('branchPhone', value)
                  }
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.branchPhone &&
                    Boolean(formik.errors.branchPhone)
                  }
                  helperText={
                    formik.touched.branchPhone && formik.errors.branchPhone
                  }
                />
                <CountryPhoneInput
                  label={t('Alternate Phone Number')}
                  name="branchAltPhone"
                  value={formik.values.branchAltPhone}
                  onChange={(value) =>
                    formik.setFieldValue('branchAltPhone', value)
                  }
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.branchAltPhone &&
                    Boolean(formik.errors.branchAltPhone)
                  }
                  helperText={
                    formik.touched.branchAltPhone &&
                    formik.errors.branchAltPhone
                  }
                />
              </Box>
              {/* Add/Clear buttons */}
              <Box
                display="flex"
                justifyContent="flex-end"
                gap={2}
                mt={2}
                mb={2}
              >
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={clearBranchFields}
                >
                  Clear
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleAddBranch}
                >
                  Add
                </Button>
              </Box>
              {/* List of added branches */}
              <Typography fontWeight="bold" variant="h7">
                Branches List
              </Typography>
              <BranchInfoList
                branches={branchList}
                onDelete={handleDeleteBranch}
              />
            </Box>
          </Box>
        )}

        {/* Replace the Box with buttons at the bottom with this: */}
        <ActionButtons
          onCancel={() => onSaveComplete()}
          onClear={() => formik.resetForm()}
          onSave={handleSaveWithValidation}
          isLastTab={activeStep === steps.length - 1}
          onNext={handleNext}
          loading={formik.isSubmitting}
        />

        <SnackbarComponentMUI
          open={snackbar.open}
          handleClose={() => setSnackbar({ ...snackbar, open: false })}
          message={snackbar.message}
          severity={snackbar.severity}
        />
      </form>
    </Box>
  );
};

export default EntityAddForm;
