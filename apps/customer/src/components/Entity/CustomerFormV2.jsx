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
  GoogleMapComponent,
  CustomTabs,
  CountryPhoneInput, // Add this import
} from '@tms/shared';
// import BranchForm from '../Branch/BranchForm';
import { createCustomer, updateCustomer } from '../../services/CustomerService';

const phoneNumberUtil = PhoneNumberUtil.getInstance();
const isphoneNumberValid = (phoneNumber) => {
  try {
    const phoneNumberNumber = phoneNumberUtil.parseAndKeepRawInput(phoneNumber);
    return phoneNumberUtil.isValidNumber(phoneNumberNumber);
  } catch (error) {
    return false;
  }
};

// Split validation schema into steps
const validationSchemas = {
  0: Yup.object({
    customerName: Yup.string().required('Customer name is required'),
  }),
  1: Yup.object({
    street: Yup.string().required('Address line 1 is required'),
    city: Yup.string().required('City is required'),
    state: Yup.string().required('Province is required'),
  }),
  2: Yup.object({
    firstName: Yup.string().required('First name is required'),
    lastName: Yup.string().required('Last name is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    phoneNumber: Yup.string()
      .test(
        'phoneNumber-valid',
        'Invalid phoneNumber number',
        (value) => !value || isphoneNumberValid(value)
      )
      .required('phoneNumber is required'),
  }),
};

const steps = [
  'Customer Information',
  'Address Information',
  'Primary Contact Information',
  // 'Branch Information',
];

const EntityAddForm = ({ entity, onSaveComplete }) => {
  const { t } = useTranslation('entity');
  const [isShowMap, setIsShowMap] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [query, setQuery] = useState('');
  const [activeStep, setActiveStep] = useState(0);
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    if (entity?.address) {
      const latitude = Number(entity.address.latitude) || 0;
      const longitude = Number(entity.address.longitude) || 0;

      const newSelectedLocation = {
        address: entity.address.address || entity.address.street || '',
        street: entity.address.street || '',
        state: entity.address.state || '',
        city: entity.address.city || '',
        province: entity.address.province || '',
        geofence: entity.address.geofence || '',
        latitude,
        longitude,
        lat: latitude, // Add this for map compatibility
        lng: longitude, // Add this for map compatibility
      };

      setSelectedLocation(newSelectedLocation);

      // Only set locations if we have valid coordinates
      if (latitude !== 0 && longitude !== 0) {
        setLocations([newSelectedLocation]);
      }

      console.log('Setting selectedLocation for map:', newSelectedLocation);
    }
  }, [entity]);

  const formik = useFormik({
    initialValues: {
      // Customer Information
      customerName: entity?.customerName || '',

      // Address Information
      address: entity?.address?.address || entity?.address?.street || '',
      street: entity?.address?.street || '',
      area: entity?.address?.area || '',
      country: entity?.address?.country || '',
      city: entity?.address?.city || '',
      state: entity?.address?.state || '',
      postalCode: entity?.address?.postalCode || '',
      // geofence: entity?.address?.geofence || '',

      // Primary Contact Information
      firstName: entity?.primaryContact?.firstName || '',
      lastName: entity?.primaryContact?.lastName || '',
      email: entity?.primaryContact?.email || '',
      phoneNumber: entity?.primaryContact?.phoneNumber || '',
      altPhoneNumber: entity?.primaryContact?.altPhoneNumber || '',

      // Branch Information - Commented out
      // branches: entity?.branchLocations || [],
    },
    validationSchema: validationSchemas[activeStep],
    onSubmit: async (values) => {
      try {
        let payload;

        if (entity?.customerId) {
          // Update payload - typically includes ID and only changed fields
          payload = {
            customerName: values.customerName,
            primaryContactDTO: {
              id: entity.primaryContact?.id, // Include existing ID if available
              firstName: values.firstName,
              lastName: values.lastName,
              email: values.email,
              phoneNumber: values.phoneNumber,
              altPhoneNumber: values.altPhoneNumber,
            },
            addressDTO: {
              id: entity.address?.id, // Include existing ID if available
              address: values.address,
              street: values.street,
              area: values.area,
              country: values.country,
              city: values.city,
              state: values.state,
              postalCode: values.postalCode,
              latitude:
                selectedLocation?.latitude || entity.address?.latitude || 0,
              longitude:
                selectedLocation?.longitude || entity.address?.longitude || 0,
            },
            // branchLocations: values.branches.map((branch) => ({
            //   ...branch,
            //   // Keep existing IDs for branches that already exist
            //   id: branch.id,
            // })),
          };
        } else {
          // Create payload - no IDs needed
          payload = {
            customerName: values.customerName,
            primaryContactDTO: {
              firstName: values.firstName,
              lastName: values.lastName,
              email: values.email,
              phoneNumber: values.phoneNumber,
              altPhoneNumber: values.altPhoneNumber,
            },
            addressDTO: {
              street: values.street,
              area: values.area,
              country: values.country,
              city: values.city,
              state: values.state,
              postalCode: values.postalCode,
              latitude: selectedLocation?.latitude || 0,
              longitude: selectedLocation?.longitude || 0,
            },
            // branchLocations: values.branches,
          };
        }

        console.log('Form submission payload:', payload);
        console.log('id:', entity?.customerId);

        if (entity?.customerId) {
          await updateCustomer(entity.customerId, payload);
        } else {
          await createCustomer(payload);
        }
        onSaveComplete();
      } catch (error) {
        console.error('Error saving entity:', error);
      }
    },
  });

  // Handle map selection for address
  useEffect(() => {
    if (selectedLocation && isShowMap) {
      formik.setFieldValue('street', selectedLocation.address || '');
      formik.setFieldValue('state', selectedLocation.state || '');
      formik.setFieldValue('city', selectedLocation.city || '');
      formik.setFieldValue('geofence', selectedLocation.geofence || '');
    }
  }, [selectedLocation, isShowMap]);

  // Add handlers for branch operations - Commented out
  // const handleAddBranch = (newBranch) => {
  //   const updatedBranches = [...formik.values.branches, newBranch];
  //   formik.setFieldValue('branches', updatedBranches);
  // };

  // const handleDeleteBranch = (branchId) => {
  //   const updatedBranches = formik.values.branches.filter(
  //     (branch) => branch.id !== branchId
  //   );
  //   formik.setFieldValue('branches', updatedBranches);
  // };

  // const handleUpdateBranch = (updatedBranch) => {
  //   console.log('Updating branch:', updatedBranch); // Debug log

  //   const updatedBranches = formik.values.branches.map((branch) => {
  //     // Match by id or tempId
  //     if (
  //       branch.id === updatedBranch.id ||
  //       branch.tempId === updatedBranch.tempId
  //     ) {
  //       return updatedBranch;
  //     }
  //     return branch;
  //   });

  //   console.log('Updated branches array:', updatedBranches); // Debug log
  //   formik.setFieldValue('branches', updatedBranches);
  // };

  const validateStep = async () => {
    try {
      // Skip validation for the last step (Primary Contact Information is now the last step)
      if (activeStep === steps.length - 1) return true;

      // Get the validation schema for current step
      const stepSchema = validationSchemas[activeStep];
      if (!stepSchema) return true;

      // Get relevant fields for current step
      await stepSchema.validate(formik.values, { abortEarly: false });
      return true;
    } catch (err) {
      // Set touched for errored fields
      const touchedFields = err.inner.reduce(
        (acc, error) => ({
          ...acc,
          [error.path]: true,
        }),
        {}
      );
      formik.setTouched(touchedFields);
      return false;
    }
  };

  const handleNext = async () => {
    const isValid = await validateStep();
    if (isValid) {
      setActiveStep((prev) => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handleTabChange = async (event, newValue) => {
    // Going back is always allowed
    if (newValue < activeStep) {
      setActiveStep(newValue);
      return;
    }

    // Moving forward requires validation
    const isValid = await validateStep();
    if (isValid) {
      setActiveStep(newValue);
    }
  };

  const handleSaveWithValidation = async () => {
    const errors = await formik.validateForm();
    formik.setTouched({
      customerName: true,
      street: true,
      city: true,
      state: true,
      firstName: true,
      lastName: true,
      email: true,
      phoneNumber: true,
      ...Object.keys(errors).reduce(
        (acc, key) => ({ ...acc, [key]: true }),
        {}
      ),
    });
    if (Object.keys(errors).length === 0) {
      formik.handleSubmit();
    }
  };

  return (
    <Box 
      bgcolor={'#FFFFFF'} 
      p={2} 
      borderRadius={2}
      style={{ height: '87vh', display: 'flex', flexDirection: 'column' }} // Add this
    >
      <form onSubmit={formik.handleSubmit} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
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

        <Box flex={1} overflow={'auto'}> {/* Change this line */}
          {/* Step 1: Customer Information */}
          {activeStep === 0 && (
            <Box bgcolor="#F7F7F7" p={2} borderRadius={2} height="100%">
              <Box width="300px">
                <InputField
                  label={t('customerName', { defaultValue: 'Customer Name' })}
                  name="customerName"
                  value={formik.values.customerName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.customerName &&
                    Boolean(formik.errors.customerName)
                  }
                  helperText={
                    formik.touched.customerName && formik.errors.customerName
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
                    minHeight={400}
                  >
                    {/* Details on the left */}
                    <Box flex={1} display="flex" flexDirection="column" gap={2}>
                      <InputField
                        label={t('Address')}
                        value={selectedLocation?.address || ''}
                        disabled={true}
                      />
                      <InputField
                        label={t('state')}
                        value={selectedLocation?.state || ''}
                        disabled={true}
                      />
                      <InputField
                        label={t('city')}
                        value={selectedLocation?.city || ''}
                        disabled={true}
                      />
                      {/* <InputField
                        label={t('geofence')}
                        value={selectedLocation?.geofence || ''}
                        disabled={true}
                      /> */}
                    </Box>
                    {/* Map on the right */}
                    <Box flex={1} minHeight={200}>
                      <GoogleMapComponent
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
                      label={t('street')}
                      name="street"
                      value={formik.values.street}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={
                        formik.touched.street && Boolean(formik.errors.street)
                      }
                      helperText={formik.touched.street && formik.errors.street}
                      required={true}
                    />
                    <InputField
                      label={t('area')}
                      name="area"
                      value={formik.values.area}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                    />
                    <InputField
                      label={t('country', { defaultValue: 'Country' })}
                      name="country"
                      value={formik.values.country}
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
                      label={t('state')}
                      name="state"
                      value={formik.values.state}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={
                        formik.touched.state && Boolean(formik.errors.state)
                      }
                      helperText={formik.touched.state && formik.errors.state}
                      required={true}
                    />
                    <InputField
                      label={t('postalCode')}
                      name="postalCode"
                      value={formik.values.postalCode}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                    />
                    {/* <InputField
                    label={t('geofence')}
                    name="geofence"
                    value={formik.values.geofence}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={
                      formik.touched.geofence && Boolean(formik.errors.geofence)
                    }
                    helperText={formik.touched.geofence && formik.errors.geofence}
                  /> */}
                  </Box>
                )}
              </Box>
            </Box>
          )}

          {/* Step 3: Primary Contact Information */}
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
                  helperText={
                    formik.touched.firstName && formik.errors.firstName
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
                  label={t('Phone Number')}
                  name="phoneNumber"
                  value={formik.values.phoneNumber}
                  onChange={(value) =>
                    formik.setFieldValue('phoneNumber', value)
                  }
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.phoneNumber &&
                    Boolean(formik.errors.phoneNumber)
                  }
                  helperText={
                    formik.touched.phoneNumber && formik.errors.phoneNumber
                  }
                  required={true}
                />
                <CountryPhoneInput
                  label={t('Alternate Phone Number')}
                  name="altPhoneNumber"
                  value={formik.values.altPhoneNumber}
                  onChange={(value) =>
                    formik.setFieldValue('altPhoneNumber', value)
                  }
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.altPhoneNumber &&
                    Boolean(formik.errors.altPhoneNumber)
                  }
                  helperText={
                    formik.touched.altPhoneNumber &&
                    formik.errors.altPhoneNumber
                  }
                />
              </Box>
            </Box>
          )}

          {/* Step 4: Branch Information - Commented out */}
          {/* {activeStep === 3 && (
            <Box
              display="flex"
              flexDirection={{ xs: 'column', md: 'row' }}
              gap={2}
            >
              <BranchForm
                branches={formik.values.branches}
                onAddBranch={handleAddBranch}
                onDeleteBranch={handleDeleteBranch}
                onUpdateBranch={handleUpdateBranch}
              />
            </Box>
          )} */}
        </Box>

        <ActionButtons
          onCancel={() => onSaveComplete()}
          onClear={() => formik.resetForm()}
          onSave={handleSaveWithValidation}
          isLastTab={activeStep === steps.length - 1}
          onNext={handleNext}
          loading={formik.isSubmitting}
        />
      </form>
    </Box>
  );
};

export default EntityAddForm;
