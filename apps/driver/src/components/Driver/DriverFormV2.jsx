import React, { useState } from 'react';
// import Header from "mfe_customer/Header";
import { Box, Button, TextField, Typography } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { PhoneNumberUtil } from 'google-libphonenumber';
import DriverPageV2 from './DriverPageV2';
import { useTranslation } from 'react-i18next';
import {
  createDriver,
  updateDriver,
  uploadDriverImage,
} from '../../services/DriverService';
import {
  ActionButtons,
  AutocompleteField,
  AutocompleteMultiple,
  CustomTabs,
  DateInputField,
  GenericHeader,
  InputField,
  SnackbarComponent,
  SnackbarComponentMUI,
  CountryPhoneInput,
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
  first_name: Yup.string().required('First name is required'),
  last_name: Yup.string().required('Last name is required'),
  date_of_birth: Yup.date().nullable().required('Date of birth is required'),
  gender: Yup.string().required('Gender is required'),
  nic: Yup.string()
    .matches(
      /^(\d{9}[VvXx]|\d{12})$/,
      'NIC must be 9 digits followed by V/X or 12-digit number'
    )
    .required('NIC is required'),
  blood_group: Yup.string()
    .matches(/^(A|B|AB|O)[+-]$/, 'Enter a valid blood group')
    .nullable()
    .required('Blood group is required'),
  email: Yup.string()
    .email('Invalid email format')
    .required('Email is required'),
  primary_phone_number: Yup.string()
    .required('Primary phone number is required')
    .test('is-valid-phone', 'Invalid primary phone number', (value) =>
      value ? isPhoneValid(value) : false
    ),
  secondary_phone_number: Yup.string()
    .required('Secondary phone number is required')
    .test('is-valid-emergency', 'Invalid secondary phone number', (value) =>
      value ? isPhoneValid(value) : true
    ),
  address: Yup.string().required('Address is required'),
  license_no: Yup.string().required('License number is required'),
  license_validity: Yup.date().required('License validity is required'),
  license_type: Yup.string().required('License type is required'),
  vehicle_categories_eligible: Yup.array()
    .min(1, 'At least one vehicle category must be selected')
    .required('Vehicle category is required'),
  hire_date: Yup.date().nullable().required('Hire date is required'),
  status: Yup.string().required('Status is required'),
  health_condition: Yup.string().required('Health condition is required'),
});

const DriverForm = ({ getAllDriversData, selectedDriver }) => {
  const [tabIndex, setTabIndex] = useState(0); // State for active tab
  const [showDriverPage, setShowDriverPage] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const { t } = useTranslation('driver');

  const drivingLicenseTypes = [
    { label: "Learner's Permit", value: 'learners_permit' },
    { label: 'Motorcycle License', value: 'motorcycle' },
    { label: 'Light Motor Vehicle (LMV)', value: 'lmv' },
    { label: 'Heavy Motor Vehicle (HMV)', value: 'hmv' },
    { label: "Commercial Driver's License (CDL)", value: 'cdl' },
    { label: 'Passenger Vehicle License', value: 'passenger_vehicle' },
    { label: 'Tractor License', value: 'tractor' },
    { label: 'Bus Driver License', value: 'bus' },
    { label: 'Taxi Driver License', value: 'taxi' },
    { label: 'International Driving Permit (IDP)', value: 'idp' },
  ];

  const genderList = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
  ];

  const statusList = [
    { label: 'Active', value: true },
    { label: 'Inactive', value: false },
  ];

  const eligibleVehicles = [
    { label: 'Sedan', value: 'sedan' },
    { label: 'SUV', value: 'suv' },
    { label: 'Hatchback', value: 'hatchback' },
    { label: 'Convertible', value: 'convertible' },
    { label: 'Coupe', value: 'coupe' },
    { label: 'Minivan', value: 'minivan' },
    { label: 'Pickup Truck', value: 'pickup_truck' },
    { label: 'Electric', value: 'electric' },
    { label: 'Hybrid', value: 'hybrid' },
    { label: 'Motorcycle', value: 'motorcycle' },
    { label: 'Van', value: 'van' },
    { label: 'Wagon', value: 'wagon' },
  ];

  const healthConditions = [
    { label: 'Healthy', value: 'healthy' },
    { label: 'Unhealthy', value: 'unhealthy' },
  ];

  const bloodGroups = [
    { label: 'A+', value: 'A+' },
    { label: 'A-', value: 'A-' },
    { label: 'B+', value: 'B+' },
    { label: 'B-', value: 'B-' },
    { label: 'AB+', value: 'AB+' },
    { label: 'AB-', value: 'AB-' },
    { label: 'O+', value: 'O+' },
    { label: 'O-', value: 'O-' },
  ];

  const handleFormikChange = (formik, name) => (newValue) => {
    formik.setFieldValue(name, newValue);
  };

  const handleFormikBlur = (formik, name) => () => {
    formik.setFieldTouched(name, true);
  };

  function getCleanS3Url(presignedUrl) {
    try {
      const url = new URL(presignedUrl);
      return `${url.origin}${url.pathname}`;
    } catch (error) {
      console.error('Invalid URL:', error);
      return '';
    }
  }
  const formik = useFormik({
    initialValues: {
      first_name: selectedDriver?.firstName || '',
      last_name: selectedDriver?.lastName || '',
      date_of_birth: selectedDriver?.dateOfBirth
        ? new Date(selectedDriver.dateOfBirth)
        : null,
      gender: selectedDriver?.gender || '',
      nic: selectedDriver?.nationalId || '',
      blood_group: selectedDriver?.bloodGroup || '',
      email: selectedDriver?.email || '',
      primary_phone_number: selectedDriver?.primaryPhoneNumber || '',
      secondary_phone_number: selectedDriver?.secondaryPhoneNumber || '',
      address: selectedDriver?.address || '',
      license_no: selectedDriver?.licenseNumber || '',
      license_type: selectedDriver?.licenseType || '',
      license_validity: selectedDriver?.licenseValidity
        ? new Date(selectedDriver.licenseValidity)
        : null,
      vehicle_categories_eligible: selectedDriver?.vehicleCategories || [],
      status: selectedDriver?.active || '',
      hire_date: selectedDriver?.hireDate
        ? new Date(selectedDriver.hireDate)
        : null,
      health_condition: selectedDriver?.healthCondition || '',
      profile_image: null,
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      try {
        const payload = {
          firstName: values.first_name,
          lastName: values.last_name,
          dateOfBirth: values.date_of_birth,
          nationalId: values.nic,
          gender: values.gender,
          bloodGroup: values.blood_group,
          licenseNumber: values.license_no,
          licenseValidity: values.license_validity,
          licenseType: values.license_type,
          primaryPhoneNumber: values.primary_phone_number,
          secondaryPhoneNumber: values.secondary_phone_number,
          email: values.email,
          address: values.address,
          vehicleCategories: values.vehicle_categories_eligible,
          hireDate: values.hire_date,
          healthCondition: values.health_condition,
          active: values.status === 'active' || values.status === true,
          profileImage: values.profile_image,
        };

        if (selectedDriver) {
          const response = await updateDriver(selectedDriver.id, payload);
          console.log('Update response:', response); // Add this for debugging
          if (profileImage) {
            const formData = new FormData();
            formData.append('file', profileImage);
            const driverImageUrl = await uploadDriverImage(
              selectedDriver.id,
              formData
            );
            if (driverImageUrl) {
              const update_response = await updateDriver(selectedDriver.id, {
                ...payload,
                id: selectedDriver.id,
                imageUrl: driverImageUrl,
              });
              console.log(
                'Update response after image upload:',
                update_response
              ); // Add this for debugging
            }
          }
          // Don't check if (response) - just assume success if no error is thrown
          getAllDriversData();
          setSnackbar({
            open: true,
            message: 'Driver updated successfully!',
            severity: 'success',
          });

          setTimeout(() => {
            setShowDriverPage(true);
          }, 1500); // Give time to show success message
        } else {
          const response = await createDriver(payload);
          console.log('Create response:', response); // Add this for debugging

          if (profileImage) {
            const formData = new FormData();
            formData.append('file', profileImage);
            const driverImageUrl = await uploadDriverImage(
              response.id,
              formData
            );
            if (driverImageUrl) {
              const update_response = await updateDriver(response.id, {
                ...payload,
                id: response.id,
                imageUrl: driverImageUrl,
              });
              console.log(
                'Update response after image upload:',
                update_response
              ); // Add this for debugging
            }
          }
          // Don't check if (response) - just assume success if no error is thrown
          getAllDriversData();
          setSnackbar({
            open: true,
            message: 'Driver added successfully!',
            severity: 'success',
          });

          setTimeout(() => {
            setShowDriverPage(true);
          }, 1500); // Give time to show success message
        }
      } catch (error) {
        console.error('Form submission error:', error); // Add this for debugging
        setSnackbar({
          open: true,
          message:
            error.response?.data?.message ||
            'Error creating driver. Please try again.',
          severity: 'error',
        });
      }
    },
  });

  // 1. Define fields for each step/tab
  const stepFields = [
    [
      'first_name',
      'last_name',
      'date_of_birth',
      'gender',
      'blood_group',
      'nic',
      'profile_image',
    ],
    ['primary_phone_number', 'email', 'secondary_phone_number', 'address'],
    ['license_no', 'license_validity', 'license_type'],
    ['vehicle_categories_eligible', 'hire_date', 'health_condition', 'status'],
  ];

  // 2. Step-level validation for tab change
  const handleTabChange = async (event, newValue) => {
    if (newValue > tabIndex) {
      const fieldsToValidate = stepFields[tabIndex];
      await formik.setTouched(
        fieldsToValidate.reduce(
          (acc, field) => ({ ...acc, [field]: true }),
          {}
        ),
        true
      );
      const errors = await formik.validateForm();
      const hasStepErrors = fieldsToValidate.some((field) => errors[field]);
      if (!hasStepErrors) {
        setTabIndex(newValue);
      }
      // else: stay on current tab
    } else {
      setTabIndex(newValue); // allow moving back freely
    }
  };

  // 3. Step-level validation for "Next" button
  const handleNext = async () => {
    const fieldsToValidate = stepFields[tabIndex];
    await formik.setTouched(
      fieldsToValidate.reduce((acc, field) => ({ ...acc, [field]: true }), {}),
      true
    );
    const errors = await formik.validateForm();
    const hasStepErrors = fieldsToValidate.some((field) => errors[field]);
    if (!hasStepErrors && tabIndex < tabs.length - 1) {
      setTabIndex(tabIndex + 1);
    }
  };

  const tabs = [
    { label: t('driverInformation') },
    { label: t('contactInformation') },
    { label: t('licenceInformation') },
    { label: t('employmentInformation') },
  ];

  const isLastTab = tabIndex === tabs.length - 1;

  if (showDriverPage) {
    return <DriverPageV2 />;
  }

  return (
    <Box
      bgcolor={'#FFFFFF'}
      m={{ xs: 0, md: 2 }}
      p={2}
      borderRadius={2}
      height={{ xs: '79vh', md: '83.5vh' }}
      overflow={'auto'}
    >
      <form onSubmit={formik.handleSubmit}>
        <GenericHeader
          title={selectedDriver ? t('updateDriver') : t('addDriver')}
          onBackClick={() => setShowDriverPage(true)}
        />

        <CustomTabs tabs={tabs} value={tabIndex} onChange={handleTabChange} />

        {tabIndex === 0 && (
          <Box
            display={'grid'}
            gridTemplateColumns={{
              xs: '1fr',
              sm: 'repeat(2,1fr)',
              md: 'repeat(3, 1fr)',
            }}
            gap={2}
            p={2}
          >
            <InputField
              label={t('firstName')}
              name="first_name"
              value={formik.values.first_name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.first_name && Boolean(formik.errors.first_name)
              }
              required={true}
              helperText={formik.touched.first_name && formik.errors.first_name}
            />
            <InputField
              label={t('lastName')}
              name="last_name"
              value={formik.values.last_name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.last_name && Boolean(formik.errors.last_name)
              }
              required={true}
              helperText={formik.touched.last_name && formik.errors.last_name}
            />
            <DateInputField
              label={t('dateOfBirth')}
              name="date_of_birth"
              value={formik.values.date_of_birth}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.date_of_birth && formik.errors.date_of_birth
              }
              required={true}
              maxDate={new Date()}
            />

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                {t('profileImage')}
              </Typography>
              <Box
                sx={{
                  border: '1px dashed #ccc',
                  borderRadius: 1,
                  height: '118px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                  backgroundColor: '#fafafa',
                }}
              >
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="profile-image-upload"
                  type="file"
                  onChange={(event) => {
                    const file = event.target.files[0];
                    if (file) {
                      formik.setFieldValue('profile_image', file);
                      setProfileImage(file);
                      setPreviewUrl(URL.createObjectURL(file));
                    }
                  }}
                />
                <label htmlFor="profile-image-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    size="small"
                    sx={{ textTransform: 'none' }}
                  >
                    {previewUrl || selectedDriver?.imageUrl
                      ? 'Change Photo'
                      : 'Upload Photo'}
                  </Button>
                </label>

                {/* Show preview if file selected, else show image from URL if exists */}
                {(previewUrl || selectedDriver?.imageUrl) && (
                  <Box
                    component="img"
                    src={previewUrl || selectedDriver?.imageUrl}
                    alt="Profile preview"
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      mt: 1,
                      border: '2px solid #ccc',
                      backgroundColor: '#fff',
                    }}
                  />
                )}

                {/* {formik.values.profile_image && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ textAlign: 'center', px: 1 }}
                  >
                    {formik.values.profile_image.name}
                  </Typography>
                )} */}
              </Box>
            </Box>

            <Box display={'grid'} gridTemplateColumns={'1fr'} gap={2}>
              <AutocompleteField
                label={t('gender')}
                name="gender"
                options={genderList}
                value={formik.values.gender}
                onChange={(event, value) =>
                  formik.setFieldValue('gender', value)
                }
                onBlur={formik.handleBlur}
                error={formik.touched.gender && Boolean(formik.errors.gender)}
                helperText={formik.touched.gender && formik.errors.gender}
                required={true}
              />
              <AutocompleteField
                label={t('bloodGroup')}
                name="blood_group"
                options={bloodGroups}
                value={formik.values.blood_group}
                onChange={(event, value) =>
                  formik.setFieldValue('blood_group', value)
                }
                onBlur={formik.handleBlur}
                error={
                  formik.touched.blood_group &&
                  Boolean(formik.errors.blood_group)
                }
                helperText={
                  formik.touched.blood_group && formik.errors.blood_group
                }
                required={true}
              />
            </Box>

            <InputField
              label={t('nic')}
              name="nic"
              value={formik.values.nic}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.nic && Boolean(formik.errors.nic)}
              required={true}
              helperText={formik.touched.nic && formik.errors.nic}
            />
          </Box>
        )}

        {tabIndex === 1 && (
          <Box
            display={'grid'}
            gridTemplateColumns={{
              xs: '1fr',
              sm: 'repeat(2,1fr)',
              md: 'repeat(3, 1fr)',
            }}
            gap={2}
            p={2}
          >
            {/* <InputField
              label={t('primaryPhoneNumber')}
              name="primary_phone_number"
              value={formik.values.primary_phone_number}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.primary_phone_number &&
                Boolean(formik.errors.primary_phone_number)
              }
              required={true}
              allowPhoneOnly={true}
              helperText={
                formik.touched.primary_phone_number &&
                formik.errors.primary_phone_number
              }
            /> */}
            <CountryPhoneInput
              label={t('primaryPhoneNumber')}
              name="primary_phone_number"
              value={formik.values.primary_phone_number}
              onChange={(value) =>
                formik.setFieldValue('primary_phone_number', value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.primary_phone_number &&
                Boolean(formik.errors.primary_phone_number)
              }
              required={true}
              helperText={
                formik.touched.primary_phone_number &&
                formik.errors.primary_phone_number
              }
            />
            <InputField
              label={t('emailAddress')}
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && Boolean(formik.errors.email)}
              required={true}
              helperText={formik.touched.email && formik.errors.email}
            />
            {/* <InputField
              label={t('secondaryPhoneNumber')}
              name="secondary_phone_number"
              value={formik.values.secondary_phone_number}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.secondary_phone_number &&
                Boolean(formik.errors.secondary_phone_number)
              }
              required={true}
              helperText={
                formik.touched.secondary_phone_number &&
                formik.errors.secondary_phone_number
              }
              allowPhoneOnly={true}
            /> */}
            <CountryPhoneInput
              label={t('secondaryPhoneNumber')}
              name="secondary_phone_number"
              value={formik.values.secondary_phone_number}
              onChange={(value) =>
                formik.setFieldValue('secondary_phone_number', value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.secondary_phone_number &&
                Boolean(formik.errors.secondary_phone_number)
              }
              required={true}
              helperText={
                formik.touched.secondary_phone_number &&
                formik.errors.secondary_phone_number
              }
            />
            <InputField
              label={t('address')}
              name="address"
              value={formik.values.address}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.address && Boolean(formik.errors.address)}
              required={true}
              helperText={formik.touched.address && formik.errors.address}
            />
          </Box>
        )}

        {tabIndex === 2 && (
          <Box
            display={'grid'}
            gridTemplateColumns={{
              xs: '1fr',
              sm: 'repeat(2,1fr)',
              md: 'repeat(3, 1fr)',
            }}
            gap={2}
            p={2}
          >
            <InputField
              label={t('licenseNumber')}
              name="license_no"
              value={formik.values.license_no}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.license_no && Boolean(formik.errors.license_no)
              }
              required={true}
              helperText={formik.touched.license_no && formik.errors.license_no}
            />
            <DateInputField
              label={t('licenseValidity')}
              name="license_validity"
              value={formik.values.license_validity}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.license_validity &&
                formik.errors.license_validity
              }
              required={true}
              helperText={
                formik.touched.license_validity &&
                formik.errors.license_validity
              }
            />
            <AutocompleteField
              label={t('licenseType')}
              name="license_type"
              options={drivingLicenseTypes}
              value={formik.values.license_type}
              onChange={(event, value) =>
                formik.setFieldValue('license_type', value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.license_type &&
                Boolean(formik.errors.license_type)
              }
              helperText={
                formik.touched.license_type && formik.errors.license_type
              }
              required={true}
            />
          </Box>
        )}

        {tabIndex === 3 && (
          <Box
            display={'grid'}
            gridTemplateColumns={{
              xs: '1fr',
              sm: 'repeat(2,1fr)',
              md: 'repeat(3, 1fr)',
            }}
            gap={2}
            p={2}
          >
            <AutocompleteMultiple
              label={t('vehicleCategoriesEligible')}
              name="vehicle_categories_eligible"
              options={eligibleVehicles}
              value={formik.values.vehicle_categories_eligible}
              onChange={(event, value) =>
                formik.setFieldValue('vehicle_categories_eligible', value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.vehicle_categories_eligible &&
                Boolean(formik.errors.vehicle_categories_eligible)
              }
              helperText={
                formik.touched.vehicle_categories_eligible &&
                formik.errors.vehicle_categories_eligible
              }
              required={true}
              placeholder={t('selectVehicleCategories')}
              limitTags={2}
            />
            <DateInputField
              label={t('hireDate')}
              name="hire_date"
              value={formik.values.hire_date}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.hire_date && formik.errors.hire_date}
              required={true}
              helperText={formik.touched.hire_date && formik.errors.hire_date}
            />
            <AutocompleteField
              label={t('healthCondition')}
              name="health_condition"
              options={healthConditions}
              value={formik.values.health_condition}
              onChange={(event, value) =>
                formik.setFieldValue('health_condition', value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.health_condition &&
                Boolean(formik.errors.health_condition)
              }
              helperText={
                formik.touched.health_condition &&
                formik.errors.health_condition
              }
              required={true}
            />
            <AutocompleteField
              label={t('activeOrInactive')}
              name="status"
              options={statusList}
              value={formik.values.status}
              onChange={(event, value) => formik.setFieldValue('status', value)}
              onBlur={formik.handleBlur}
              error={formik.touched.status && Boolean(formik.errors.status)}
              helperText={formik.touched.status && formik.errors.status}
              required={true}
            />
          </Box>
        )}

        <ActionButtons
          onCancel={() => setShowDriverPage(true)}
          onClear={() => formik.resetForm()}
          onSave={formik.handleSubmit}
          onNext={handleNext}
          isLastTab={isLastTab}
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

export default DriverForm;
