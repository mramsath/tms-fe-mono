import React, { useState } from 'react';
// import Header from "mfe_customer/Header";
import { Box, Button, Typography } from '@mui/material';
import { useFormik } from 'formik';
import DriverPageV2 from './DriverPageV2';
import { useTranslation } from 'react-i18next';
import { formValidationSchema } from '../../validation/driverValidation';
import {
  drivingLicenseTypes,
  genderList,
  statusList,
  eligibleVehicles,
  healthConditions,
  bloodGroups
} from '../../constants/driverOptions';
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
  SnackbarComponentMUI,
  CountryPhoneInput,
} from '@tms/shared';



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




  const formik = useFormik({
    initialValues: {
      firstName: selectedDriver?.firstName || '',
      lastName: selectedDriver?.lastName || '',
      dateOfBirth: selectedDriver?.dateOfBirth
        ? new Date(selectedDriver.dateOfBirth)
        : null,
      gender: selectedDriver?.gender || '',
      nationalId: selectedDriver?.nationalId || '',
      bloodGroup: selectedDriver?.bloodGroup || '',
      email: selectedDriver?.email || '',
      primaryPhoneNumber: selectedDriver?.primaryPhoneNumber || '',
      secondaryPhoneNumber: selectedDriver?.secondaryPhoneNumber || '',
      address: selectedDriver?.address || '',
      licenseNumber: selectedDriver?.licenseNumber || '',
      licenseType: selectedDriver?.licenseType || '',
      licenseValidity: selectedDriver?.licenseValidity
        ? new Date(selectedDriver.licenseValidity)
        : null,
      vehicleCategories: selectedDriver?.vehicleCategories || [],
      active: selectedDriver?.active || '',
      hireDate: selectedDriver?.hireDate
        ? new Date(selectedDriver.hireDate)
        : null,
      healthCondition: selectedDriver?.healthCondition || '',
      profileImage: null,
    },
    validationSchema: formValidationSchema,
    onSubmit: async (values) => {
      try {
        const payload = {
          firstName: values.firstName,
          lastName: values.lastName,
          dateOfBirth: values.dateOfBirth,
          nationalId: values.nationalId,
          gender: values.gender,
          bloodGroup: values.bloodGroup,
          licenseNumber: values.licenseNumber,
          licenseValidity: values.licenseValidity,
          licenseType: values.licenseType,
          primaryPhoneNumber: values.primaryPhoneNumber,
          secondaryPhoneNumber: values.secondaryPhoneNumber,
          email: values.email,
          address: values.address,
          vehicleCategories: values.vehicleCategories,
          hireDate: values.hireDate,
          healthCondition: values.healthCondition,
          active: values.active === 'active' || values.active === true,
          profileImage: values.profileImage,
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
      'firstName',
      'lastName',
      'dateOfBirth',
      'gender',
      'bloodGroup',
      'nationalId',
      'profileImage',
    ],
    ['primaryPhoneNumber', 'email', 'secondaryPhoneNumber', 'address'],
    ['licenseNumber', 'licenseValidity', 'licenseType'],
    ['vehicleCategories', 'hireDate', 'healthCondition', 'active'],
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
              name="firstName"
              value={formik.values.firstName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.firstName && Boolean(formik.errors.firstName)
              }
              required={true}
              helperText={formik.touched.firstName && formik.errors.firstName}
            />
            <InputField
              label={t('lastName')}
              name="lastName"
              value={formik.values.lastName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.lastName && Boolean(formik.errors.lastName)
              }
              required={true}
              helperText={formik.touched.lastName && formik.errors.lastName}
            />
            <DateInputField
              label={t('dateOfBirth')}
              name="dateOfBirth"
              value={formik.values.dateOfBirth}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.dateOfBirth && formik.errors.dateOfBirth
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
                      formik.setFieldValue('profileImage', file);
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
                name="bloodGroup"
                options={bloodGroups}
                value={formik.values.bloodGroup}
                onChange={(event, value) =>
                  formik.setFieldValue('bloodGroup', value)
                }
                onBlur={formik.handleBlur}
                error={
                  formik.touched.bloodGroup &&
                  Boolean(formik.errors.bloodGroup)
                }
                helperText={
                  formik.touched.bloodGroup && formik.errors.bloodGroup
                }
                required={true}
              />
            </Box>

            <InputField
              label={t('nic')}
              name="nationalId"
              value={formik.values.nationalId}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.nationalId && Boolean(formik.errors.nationalId)}
              required={true}
              helperText={formik.touched.nationalId && formik.errors.nationalId}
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
