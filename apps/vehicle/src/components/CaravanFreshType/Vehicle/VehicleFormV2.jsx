import React, { useState, useEffect } from 'react';
import {
  Box,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  CircularProgress,
  Button,
} from '@mui/material';
import { useFormik } from 'formik';
import VehiclePageV2 from './VehiclePageV2';
import { useTranslation } from 'react-i18next';
import { createVehicle, updateVehicle } from '../../../services/VehicleService';
import {
  AutocompleteField,
  CustomTabs,
  DateInputField,
  GenericHeader,
  InputField,
  SnackbarComponentMUI,
  CountryPhoneInput,
  getTenantColors,
} from '@tms/shared';
import {
  dutyOptions,
  modelOptions,
  unitTypeOptions,
  deviceTypeOptions,
  vehicleTypeOptions,
  brandOptions,
  fuelTypeOptions,
  cargoTypeOptions,
} from '../../../constants/vehicleOptions';
import { validationSchemas } from '../../../validation/vehicleValidation';

// Use the shared validation schema
const { form: validationSchema } = validationSchemas;

const VehicleForm = ({ vehicle, userEmail, onSaveComplete }) => {
  const tenantColors = getTenantColors(userEmail);
  const [tabIndex, setTabIndex] = useState(0); // State for active tab
  const [showVehiclePage, setShowVehiclePage] = useState(false);
  const [vehicleType, setVehicleType] = useState('vehicle'); // Add state for radio buttons
  const [isSubmitting, setIsSubmitting] = useState(false); // Loading state for form submission
  // Category selection is driven via formik.values.vehicleCategory
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const { t } = useTranslation('vehicle');

  const formik = useFormik({
    initialValues: {
      name: vehicle?.name || '',
      unitType: vehicle?.unitType || null,
      deviceType: vehicle?.deviceType || null,
      uniqueId: vehicle?.uniqueId || '',
      phoneNumber: vehicle?.phoneNumber || '',
      registrationPlate: vehicle?.registrationPlate || '',
      vnCode: vehicle?.vnCode || '',
      vehicleType: vehicle?.vehicleType || null,
      brand: vehicle?.brand || null,
      model: vehicle?.model || null,
      yearOfManufactor: vehicle?.yearOfManufactor,
      color: vehicle?.color || '',
      engineModel: vehicle?.engineModel || '',
      enginePower: vehicle?.enginePower || '',
      engineDisplacement: vehicle?.engineDisplacement || '',
      fuelType: vehicle?.fuelType || null,
      cargoType: vehicle?.cargoType || null,
      averageCO2Emission: vehicle?.averageCO2Emission || '',
      mileageCounterValue: vehicle?.mileageCounterValue || '',
      engineHoursCounterValue: vehicle?.engineHoursCounterValue || '',
      gprsTrafficCounter: vehicle?.gprsTrafficCounter || '',
      vehicleCategory: vehicle?.vehicleCategory || 'pickup',
      duty: vehicle?.duty || 'LIGHT_DUTY', // or null if you use objects for AutocompleteField
      chassisNumber: vehicle?.chassisNumber || '',
      serviceDate: vehicle?.serviceDate ? new Date(vehicle.serviceDate) : null,
      capacity: vehicle?.capacity || '', // <-- add this line
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        if (vehicle) {
          // Update existing vehicle
          await updateVehicle(vehicle.id, values);
          setSnackbar({
            open: true,
            message: 'Vehicle updated successfully!',
            severity: 'success',
          });
          // Close the form after successful update
          setTimeout(() => {
            if (onSaveComplete) {
              onSaveComplete();
            } else {
              setShowVehiclePage(true);
            }
          }, 1000); // Delay to show the success message
        } else {
          // Create new vehicle
          await createVehicle(values);
          setSnackbar({
            open: true,
            message: 'Vehicle created successfully!',
            severity: 'success',
          });
          // Clear the form after successful creation
          formik.resetForm();
          setTabIndex(0); // Reset to first tab
          setVehicleType('vehicle'); // Reset radio button state
          // Reset vehicle category to default via formik
          formik.setFieldValue('vehicleCategory', 'pickup');
        }
      } catch (error) {
        console.error('Error saving vehicle:', error);
        setSnackbar({
          open: true,
          message: 'Error saving vehicle. Please try again.',
          severity: 'error',
        });
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  // Warn on browser/tab close or refresh if there are unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (formik.dirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [formik.dirty]);

  const confirmAndNavigate = (navigateFn) => {
    const canLeave = !formik.dirty || window.confirm('You have unsaved changes. Discard them?');
    if (canLeave && typeof navigateFn === 'function') navigateFn();
  };

  const handleVehicleTypeChange = (event) => {
    const value = event.target.value;
    setVehicleType(value);
    formik.setFieldValue('vehicleType', value);
  };

  const handleVehicleCatChange = (event) => {
    const value = event.target.value;
    formik.setFieldValue('vehicleCategory', value);
  };

  const tabs = [
    { label: t('vehicleBasicInformation') },
    { label: t('vehicleProfile') },
    { label: t('technicalInformation') },
    { label: t('vehicleTypeCategories') },
  ];

  const handleTabChange = async (event, newValue) => {
    // Only allow moving forward if current step is valid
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
      // else do nothing, stay on current tab
    } else {
      // Allow moving back freely
      setTabIndex(newValue);
    }
  };

  // Define which fields belong to each tab
  const stepFields = [
    [
      'name',
      'unitType',
      'deviceType',
      'uniqueId',
      'phoneNumber',
      'registrationPlate',
      'duty',
      'chassisNumber',
      'serviceDate',
      'capacity',
    ], // Tab 0
    [
      'vnCode',
      'vehicleType',
      'brand',
      'model',
      'yearOfManufactor',
      'color',
      'engineModel',
      'enginePower',
      'engineDisplacement',
      'fuelType',
      'cargoType',
      'averageCO2Emission',
    ], // Tab 1
    ['mileageCounterValue', 'engineHoursCounterValue', 'gprsTrafficCounter'], // Tab 2
    ['vehicleType', 'vehicleCategory'], // Tab 3
  ];

  const handleNext = async () => {
    // Validate only the fields in the current step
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

  const isLastTab = tabIndex === tabs.length - 1;

  if (showVehiclePage) {
    return <VehiclePageV2 userEmail={userEmail} />;
  }

  return (
    <Box
      bgcolor={tenantColors.cardBackground}
      m={{ xs: 0, md: 2 }}
      p={2}
      borderRadius={2}
      border={`1px solid ${tenantColors.borderLight}`}
      boxShadow={`0 2px 8px ${tenantColors.shadow}`}
      transition='all 0.3s ease'
      height={{ xs: '79vh', md: '83.5vh' }}
      overflow={'auto'}
    >
      <style>
        {`
          .my-calendar .p-datepicker-trigger {
            background-color: transparent !important;
            border: none !important;
          }

          .my-calendar > button:nth-child(2) > svg:nth-child(1){
            color: #276CB9 !important;
          }
        `}
      </style>
      <form onSubmit={formik.handleSubmit}>
        <GenericHeader
          title={vehicle ? t('editVehicle') : t('addVehicle')}
          onBackClick={() => confirmAndNavigate(() => {
            if (onSaveComplete) {
              onSaveComplete();
            } else {
              setShowVehiclePage(true);
            }
          })}
          // dateTime={{ date: "2025-01-20", time: "09:30 AM" }}
        />

        <FormControl
          component="fieldset"
          sx={{
            my: 2,
            bgcolor: '#F7F7F7',
            borderRadius: 2,
            width: '100%',
            p: 1,
          }}
        >
          <RadioGroup
            row
            value={vehicleType}
            onChange={handleVehicleTypeChange}
            name="vehicleType"
            disabled={isSubmitting}
          >
            <FormControlLabel
              value="vehicle"
              control={<Radio />}
              label={t('vehicle')}
            />
            <FormControlLabel
              value="trailer"
              control={<Radio />}
              label={t('trailer')}
            />
          </RadioGroup>
        </FormControl>

        <CustomTabs tabs={tabs} value={tabIndex} onChange={handleTabChange} disabled={isSubmitting} />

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
              label={t('name')}
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.name && Boolean(formik.errors.name)}
              required={true}
              helperText={formik.touched.name && formik.errors.name}
              disabled={isSubmitting}
            />
            <AutocompleteField
              label={t('unitType')}
              name="unitType"
              options={unitTypeOptions}
              value={formik.values.unitType}
              onChange={(event, value) =>
                formik.setFieldValue('unitType', value)
              }
              onBlur={formik.handleBlur}
              error={formik.touched.unitType && Boolean(formik.errors.unitType)}
              helperText={formik.touched.unitType && formik.errors.unitType}
              disabled={isSubmitting}
              // required={true}
            />
            <AutocompleteField
              label={t('deviceType')}
              name="deviceType"
              options={deviceTypeOptions}
              value={formik.values.deviceType}
              onChange={(event, value) =>
                formik.setFieldValue('deviceType', value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.deviceType && Boolean(formik.errors.deviceType)
              }
              helperText={formik.touched.deviceType && formik.errors.deviceType}
              disabled={isSubmitting}
              // required={true}
            />
            <InputField
              label={t('uniqueId')}
              name="uniqueId"
              value={formik.values.uniqueId}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.uniqueId && Boolean(formik.errors.uniqueId)}
              // required={true}
              helperText={formik.touched.uniqueId && formik.errors.uniqueId}
              disabled={isSubmitting}
            />
            {/* <InputField
              label={t('phoneNumber')}
              name="phoneNumber"
              value={formik.values.phoneNumber}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.phoneNumber && Boolean(formik.errors.phoneNumber)
              }
              required={true}
              allowPhoneOnly={true}
              helperText={
                formik.touched.phoneNumber && formik.errors.phoneNumber
              }
            /> */}
            <CountryPhoneInput
              label={t('phoneNumber')}
              name="phoneNumber"
              value={formik.values.phoneNumber}
              onChange={(value) => formik.setFieldValue('phoneNumber', value)}
              onBlur={formik.handleBlur}
              error={
                formik.touched.phoneNumber && Boolean(formik.errors.phoneNumber)
              }
              required={true}
              helperText={
                formik.touched.phoneNumber && formik.errors.phoneNumber
              }
              disabled={isSubmitting}
            />
            <InputField
              label={t('registrationPlate')}
              name="registrationPlate"
              value={formik.values.registrationPlate}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.registrationPlate &&
                Boolean(formik.errors.registrationPlate)
              }
              required={true}
              helperText={
                formik.touched.registrationPlate &&
                formik.errors.registrationPlate
              }
              placeholder={'SP - 1000'}
              disabled={isSubmitting}
            />
            <AutocompleteField
              label={t('duty')}
              name="duty"
              options={dutyOptions}
              value={formik.values.duty}
              onChange={(event, value) => formik.setFieldValue('duty', value)}
              onBlur={formik.handleBlur}
              error={formik.touched.duty && Boolean(formik.errors.duty)}
              helperText={formik.touched.duty && formik.errors.duty}
              disabled={isSubmitting}
              // required={true}
            />
            <InputField
              label={t('chassisNumber')}
              name="chassisNumber"
              value={formik.values.chassisNumber}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.chassisNumber &&
                Boolean(formik.errors.chassisNumber)
              }
              // required={true}
              helperText={
                formik.touched.chassisNumber && formik.errors.chassisNumber
              }
              disabled={isSubmitting}
            />
            <DateInputField
              label={t('serviceDate')}
              name="serviceDate"
              value={formik.values.serviceDate}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.serviceDate && formik.errors.serviceDate}
              // required={true}
              helperText={
                formik.touched.serviceDate && formik.errors.serviceDate
              }
              disabled={isSubmitting}
              // minDate={new Date()}
            />
            <InputField
              label={t('capacity') || 'Capacity'}
              name="capacity"
              type="number"
              value={formik.values.capacity}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.capacity && Boolean(formik.errors.capacity)}
              // required={true}
              helperText={formik.touched.capacity && formik.errors.capacity}
              allowOnlyNumbers={true}
              placeholder={'100'}
              disabled={isSubmitting}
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
            <InputField
              label={t('vnCode')}
              name="vnCode"
              value={formik.values.vnCode}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.vnCode && Boolean(formik.errors.vnCode)}
              disabled={isSubmitting}
            />
            <AutocompleteField
              label={t('vehicleType')}
              name="vehicleType"
              options={vehicleTypeOptions}
              value={formik.values.vehicleType}
              onChange={(event, value) =>
                formik.setFieldValue('vehicleType', value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.vehicleType && Boolean(formik.errors.vehicleType)
              }
              disabled={isSubmitting}
              // helperText={formik.touched.vehicleType && formik.errors.vehicleType}
            />
            <AutocompleteField
              label={t('brand')}
              name="brand"
              options={brandOptions}
              value={formik.values.brand}
              onChange={(event, value) => formik.setFieldValue('brand', value)}
              onBlur={formik.handleBlur}
              error={formik.touched.brand && Boolean(formik.errors.brand)}
              disabled={isSubmitting}
              // helperText={formik.touched.brand && formik.errors.brand}
            />
            <AutocompleteField
              label={t('model')}
              name="model"
              options={modelOptions}
              value={formik.values.model}
              onChange={(event, value) => formik.setFieldValue('model', value)}
              onBlur={formik.handleBlur}
              error={formik.touched.model && Boolean(formik.errors.model)}
              disabled={isSubmitting}
              // helperText={formik.touched.model && formik.errors.model}
            />
            <DateInputField
              label={t('yeareOfManufacture')}
              name="yearOfManufactor"
              value={
                formik.values.yearOfManufactor
                  ? new Date(formik.values.yearOfManufactor, 0)
                  : null
              }
              onChange={(e) => {
                if (e.target.value instanceof Date) {
                  const year = e.target.value.getFullYear();
                  formik.setFieldValue('yearOfManufactor', year);
                }
              }}
              onBlur={formik.handleBlur}
              error={
                formik.touched.yearOfManufactor &&
                Boolean(formik.errors.yearOfManufactor)
              }
              disabled={isSubmitting}
              view={'year'}
              dateFormat="yy"
              maxDate={new Date()}
            />
            <InputField
              label={t('color')}
              name="color"
              value={formik.values.color}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.color && Boolean(formik.errors.color)}
              disabled={isSubmitting}
            />
            <InputField
              label={t('engineModel')}
              name="engineModel"
              value={formik.values.engineModel}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.engineModel && Boolean(formik.errors.engineModel)
              }
              disabled={isSubmitting}
            />
            <InputField
              label={t('enginePower')}
              name="enginePower"
              value={formik.values.enginePower}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.enginePower && Boolean(formik.errors.enginePower)
              }
              disabled={isSubmitting}
            />
            <InputField
              label={t('engineDisplacement')}
              name="engineDisplacement"
              value={formik.values.engineDisplacement}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.engineDisplacement &&
                Boolean(formik.errors.engineDisplacement)
              }
              disabled={isSubmitting}
            />
            <AutocompleteField
              label={t('fuelType')}
              name="fuelType"
              options={fuelTypeOptions}
              value={formik.values.fuelType}
              onChange={(event, value) =>
                formik.setFieldValue('fuelType', value)
              }
              onBlur={formik.handleBlur}
              error={formik.touched.fuelType && Boolean(formik.errors.fuelType)}
              disabled={isSubmitting}
              // helperText={formik.touched.fuelType && formik.errors.fuelType}
            />
            <AutocompleteField
              label={t('cargoType')}
              name="cargoType"
              options={cargoTypeOptions}
              value={formik.values.cargoType}
              onChange={(event, value) =>
                formik.setFieldValue('cargoType', value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.cargoType && Boolean(formik.errors.cargoType)
              }
              disabled={isSubmitting}
              // helperText={formik.touched.cargoType && formik.errors.cargoType}
            />
            <InputField
              label={t('averageCO2Emission')}
              name="averageCO2Emission"
              value={formik.values.averageCO2Emission}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.averageCO2Emission &&
                Boolean(formik.errors.averageCO2Emission)
              }
              helperText={
                formik.touched.averageCO2Emission &&
                formik.errors.averageCO2Emission
              }
              placeholder={'100'}
              disabled={isSubmitting}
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
              label={t('mileageCounterValue')}
              name="mileageCounterValue"
              value={formik.values.mileageCounterValue}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.mileageCounterValue &&
                Boolean(formik.errors.mileageCounterValue)
              }
              helperText={
                formik.touched.mileageCounterValue &&
                formik.errors.mileageCounterValue
              }
              placeholder={'100'}
              disabled={isSubmitting}
            />
            <InputField
              label={t('engineHoursCounterValue')}
              name="engineHoursCounterValue"
              value={formik.values.engineHoursCounterValue}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.engineHoursCounterValue &&
                Boolean(formik.errors.engineHoursCounterValue)
              }
              helperText={
                formik.touched.engineHoursCounterValue &&
                formik.errors.engineHoursCounterValue
              }
              placeholder={'100'}
              disabled={isSubmitting}
            />
            <InputField
              label={t('gprsTrafficCounter')}
              name="gprsTrafficCounter"
              value={formik.values.gprsTrafficCounter}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.gprsTrafficCounter &&
                Boolean(formik.errors.gprsTrafficCounter)
              }
              helperText={
                formik.touched.gprsTrafficCounter &&
                formik.errors.gprsTrafficCounter
              }
              placeholder={'100'}
              disabled={isSubmitting}
            />
          </Box>
        )}

        {tabIndex === 3 && (
          <Box display={'grid'} gridTemplateColumns={'1fr'} gap={2} p={2}>
            <AutocompleteField
              label={t('vehicleType')}
              name="vehicleType"
              options={vehicleTypeOptions}
              value={formik.values.vehicleType}
              onChange={(event, value) =>
                formik.setFieldValue('vehicleType', value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.vehicleType && Boolean(formik.errors.vehicleType)
              }
              disabled={isSubmitting}
              // helperText={formik.touched.vehicleType && formik.errors.vehicleType}
            />

            <FormControl component="fieldset" sx={{ width: '100%', p: 1 }}>
              <RadioGroup
                row
                value={formik.values.vehicleCategory}
                onChange={handleVehicleCatChange}
                name="vehicleCategory"
                disabled={isSubmitting}
              >
                <FormControlLabel
                  value="pickup"
                  control={<Radio />}
                  label={t('pickup')}
                />
                <FormControlLabel
                  value="van"
                  control={<Radio />}
                  label={t('van')}
                />
                <FormControlLabel
                  value="truck"
                  control={<Radio />}
                  label={t('truck')}
                />
                <FormControlLabel
                  value="heavyTruck"
                  control={<Radio />}
                  label={t('heavyTruck')}
                />
                <FormControlLabel
                  value="dumpTruck"
                  control={<Radio />}
                  label={t('dumpTruck')}
                />
              </RadioGroup>
            </FormControl>
          </Box>
        )}

        <Box display="flex" gap={2} p={2} bgcolor={'#F7F7F7'}>
          <Button 
            variant="outlined" 
            color="error" 
            onClick={() => confirmAndNavigate(() => {
              if (onSaveComplete) {
                onSaveComplete();
              } else {
                setShowVehiclePage(true);
              }
            })}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Box gap={2} display="flex" justifyContent="flex-end" width={'100%'}>
            <Button
              variant="contained"
              style={{ backgroundColor: 'black', color: 'white' }}
              onClick={() => formik.resetForm()}
              disabled={isSubmitting}
            >
              Clear
            </Button>
            {isLastTab ? (
              <Button
                onClick={formik.handleSubmit}
                variant="contained"
                color="primary"
                disabled={isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : null}
              >
                {isSubmitting 
                  ? (vehicle ? t('updatingVehicle') || 'Updating...' : t('creatingVehicle') || 'Creating...')
                  : 'Save'
                }
              </Button>
            ) : (
              <Button 
                onClick={handleNext} 
                variant="contained" 
                color="primary"
                disabled={isSubmitting}
              >
                Next
              </Button>
            )}
          </Box>
        </Box>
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

export default VehicleForm;
