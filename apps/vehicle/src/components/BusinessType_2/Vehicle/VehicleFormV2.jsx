import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
} from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import VehiclePageV2 from './VehiclePageV2';
import { useTranslation } from 'react-i18next';
import { createVehicle, updateVehicle } from '../../../services/VehicleService';
import {
  ActionButtons,
  AutocompleteField,
  CustomTabs,
  DateInputField,
  GenericHeader,
  InputField,
  SnackbarComponent,
  SnackbarComponentMUI,
  CountryPhoneInput,
} from '@tms/shared';
import { PhoneNumberUtil } from 'google-libphonenumber';
import { dutyOptions, modelOptions, vehicleCategoryOptions } from '../../../constants/vehicleOptions'; // Import duty options from a separate file
// Options arrays for all autocomplete fields
const unitTypeOptions = [
  { label: 'Vehicle', value: 'vehicle' },
  { label: 'Person', value: 'person' },
  { label: 'Asset', value: 'asset' },
  { label: 'Container', value: 'container' },
];

const deviceTypeOptions = [
  { label: 'GPS Tracker', value: 'gps_tracker' },
  { label: 'OBD Device', value: 'obd_device' },
  { label: 'Fuel Sensor', value: 'fuel_sensor' },
  { label: 'Temperature Sensor', value: 'temperature_sensor' },
  { label: 'Camera', value: 'camera' },
];

const vehicleTypeOptions = [
  { label: 'Car', value: 'car' },
  { label: 'Truck', value: 'truck' },
  { label: 'Van', value: 'van' },
  { label: 'Bus', value: 'bus' },
  { label: 'Motorcycle', value: 'motorcycle' },
  { label: 'Bicycle', value: 'bicycle' },
  { label: 'Boat', value: 'boat' },
  { label: 'Plane', value: 'plane' },
];

const brandOptions = [
  { label: 'Toyota', value: 'toyota' },
  { label: 'Honda', value: 'honda' },
  { label: 'Ford', value: 'ford' },
  { label: 'Chevrolet', value: 'chevrolet' },
  { label: 'BMW', value: 'bmw' },
  { label: 'Mercedes-Benz', value: 'mercedes_benz' },
  { label: 'Audi', value: 'audi' },
  { label: 'Volkswagen', value: 'volkswagen' },
  { label: 'Nissan', value: 'nissan' },
  { label: 'Hyundai', value: 'hyundai' },
  { label: 'Kia', value: 'kia' },
  { label: 'Mazda', value: 'mazda' },
  { label: 'Subaru', value: 'subaru' },
  { label: 'Volvo', value: 'volvo' },
  { label: 'Peugeot', value: 'peugeot' },
  { label: 'Renault', value: 'renault' },
  { label: 'Fiat', value: 'fiat' },
  { label: 'Suzuki', value: 'suzuki' },
  { label: 'Mitsubishi', value: 'mitsubishi' },
  { label: 'Isuzu', value: 'isuzu' },
  { label: 'Tata', value: 'tata' },
  { label: 'Mahindra', value: 'mahindra' },
  { label: 'Ashok Leyland', value: 'ashok_leyland' },
];

// const modelOptions = [
//   // Toyota Models
//   { label: 'Corolla', value: 'corolla', brand: 'toyota' },
//   { label: 'Camry', value: 'camry', brand: 'toyota' },
//   { label: 'Prius', value: 'prius', brand: 'toyota' },
//   { label: 'RAV4', value: 'rav4', brand: 'toyota' },
//   { label: 'Highlander', value: 'highlander', brand: 'toyota' },
//   { label: 'Hiace', value: 'hiace', brand: 'toyota' },
//   { label: 'Land Cruiser', value: 'land_cruiser', brand: 'toyota' },

//   // Honda Models
//   { label: 'Civic', value: 'civic', brand: 'honda' },
//   { label: 'Accord', value: 'accord', brand: 'honda' },
//   { label: 'CR-V', value: 'cr_v', brand: 'honda' },
//   { label: 'Pilot', value: 'pilot', brand: 'honda' },
//   { label: 'Odyssey', value: 'odyssey', brand: 'honda' },

//   // Add more models as needed
//   { label: 'F-150', value: 'f_150', brand: 'ford' },
//   { label: 'Transit', value: 'transit', brand: 'ford' },
//   { label: 'Mustang', value: 'mustang', brand: 'ford' },
//   { label: 'Explorer', value: 'explorer', brand: 'ford' },
// ];

const fuelTypeOptions = [
  { label: 'Petrol', value: 'petrol' },
  { label: 'Diesel', value: 'diesel' },
  { label: 'Electric', value: 'electric' },
  { label: 'Hybrid', value: 'hybrid' },
  { label: 'LPG', value: 'lpg' },
  { label: 'CNG', value: 'cng' },
  { label: 'Ethanol', value: 'ethanol' },
  { label: 'Hydrogen', value: 'hydrogen' },
];

const cargoTypeOptions = [
  { label: 'General Cargo', value: 'general_cargo' },
  { label: 'Refrigerated', value: 'refrigerated' },
  { label: 'Hazardous Materials', value: 'hazardous_materials' },
  { label: 'Liquid', value: 'liquid' },
  { label: 'Bulk', value: 'bulk' },
  { label: 'Container', value: 'container' },
  { label: 'Livestock', value: 'livestock' },
  { label: 'Automotive', value: 'automotive' },
  { label: 'Construction Materials', value: 'construction_materials' },
  { label: 'Food & Beverages', value: 'food_beverages' },
  { label: 'Electronics', value: 'electronics' },
  { label: 'Textiles', value: 'textiles' },
];

// const dutyOptions = [
//   { label: 'Light Duty', value: 'light_duty' },
//   { label: 'Medium Duty', value: 'medium_duty' },
//   { label: 'Heavy Duty', value: 'heavy_duty' },
// ];

const phoneUtil = PhoneNumberUtil.getInstance();
const isPhoneValid = (phone) => {
  try {
    const phoneNumber = phoneUtil.parseAndKeepRawInput(phone);
    return phoneUtil.isValidNumber(phoneNumber);
  } catch (error) {
    return false;
  }
};

export const validationSchema = Yup.object({
  name: Yup.string().required('Vehicle name is required'),
  // unitType: Yup.string().required('Unit type is required'),
  // deviceType: Yup.string().required('Device type is required'),
  // uniqueId: Yup.string().required('Unique ID is required'),
  // phoneNumber: Yup.string().required('Phone number is required'),
  phoneNumber: Yup.string()
    .required('Contact person phone is required')
    .test('is-valid-phone', 'Invalid phone number', (value) =>
      isPhoneValid(value)
    ),
   registrationPlate: Yup.string().required('Registration plate is required'),
  // duty: Yup.string().required('Duty is required'),
  // chassisNumber: Yup.string().required('Chassis number is required'),
  // serviceDate: Yup.date().nullable().required('Service date is required'),
  capacity: Yup.number().typeError('Capacity must be a number'),
  // .required('Capacity is required'),
  averageCO2Emission: Yup.number().typeError('Capacity must be a number'),
  mileageCounterValue: Yup.number().typeError('Capacity must be a number'),
  engineHoursCounterValue: Yup.number().typeError('Capacity must be a number'),
  gprsTrafficCounter: Yup.number().typeError('Capacity must be a number'),
  // .min(new Date(), 'Service date cannot be in the future'),
  // Add other validations as needed
});

// Helper function to get valid values from options
const getValidValues = (options) => options.map(option => option.value);

// Helper function to get valid labels from options
const getValidLabels = (options) => options.map(option => option.label);

// Helper function to validate against predefined values
const validatePredefinedValue = (value, options, fieldName) => {
  if (!value || value.trim() === '') return true; // Allow empty values for optional fields
  
  const validValues = getValidValues(options);
  const validLabels = getValidLabels(options);
  
  // Check if value matches any valid value or label (case-insensitive)
  const isValid = validValues.some(validValue => 
    validValue.toLowerCase() === value.toLowerCase()
  ) || validLabels.some(validLabel => 
    validLabel.toLowerCase() === value.toLowerCase()
  );
  
  return isValid;
};

// Bulk upload validation schema with stricter validation
export const bulkUploadValidationSchema = Yup.object({
  name: Yup.string().required('Vehicle name is required'),
  unitType: Yup.string()
    .test('valid-unit-type', function(value) {
      if (!value || value.trim() === '') return true;
      const isValid = validatePredefinedValue(value, unitTypeOptions, 'Unit Type');
      if (!isValid) {
        return this.createError(`Unit Type must be one of: ${getValidLabels(unitTypeOptions).join(', ')}`);
      }
      return true;
    }),
  deviceType: Yup.string()
    .test('valid-device-type', function(value) {
      if (!value || value.trim() === '') return true;
      const isValid = validatePredefinedValue(value, deviceTypeOptions, 'Device Type');
      if (!isValid) {
        return this.createError(`Device Type must be one of: ${getValidLabels(deviceTypeOptions).join(', ')}`);
      }
      return true;
    }),
  uniqueId: Yup.string(),
  phoneNumber: Yup.string()
    .required('Contact person phone is required')
    .test('is-valid-phone', 'Invalid phone number', (value) =>
      isPhoneValid(value)
    ),
  registrationPlate: Yup.string().required('Registration no is required'),
  duty: Yup.string()
    .test('valid-duty', function(value) {
      if (!value || value.trim() === '') return true;
      const isValid = validatePredefinedValue(value, dutyOptions, 'Duty');
      if (!isValid) {
        return this.createError(`Duty must be one of: ${getValidLabels(dutyOptions).join(', ')}`);
      }
      return true;
    }),
  chassisNumber: Yup.string(),
  serviceDate: Yup.date()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .nullable(),
  capacity: Yup.number()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .typeError('Capacity must be a number')
    .optional(),
  averageCO2Emission: Yup.number()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .typeError('Average CO2 Emission must be a number')
    .optional(),
  mileageCounterValue: Yup.number()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .typeError('Mileage Counter Value must be a number')
    .optional(),
  engineHoursCounterValue: Yup.number()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .typeError('Engine Hours Counter Value must be a number')
    .optional(),
  gprsTrafficCounter: Yup.number()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .typeError('GPRS Traffic Counter must be a number')
    .optional(),
  vnCode: Yup.string(),
  vehicleType: Yup.string()
    .test('valid-vehicle-type', function(value) {
      if (!value || value.trim() === '') return true;
      const isValid = validatePredefinedValue(value, vehicleTypeOptions, 'Vehicle Type');
      if (!isValid) {
        return this.createError(`Vehicle Type must be one of: ${getValidLabels(vehicleTypeOptions).join(', ')}`);
      }
      return true;
    }),
  brand: Yup.string()
    .test('valid-brand', function(value) {
      if (!value || value.trim() === '') return true;
      const isValid = validatePredefinedValue(value, brandOptions, 'Brand');
      if (!isValid) {
        return this.createError(`Brand must be one of: ${getValidLabels(brandOptions).join(', ')}`);
      }
      return true;
    }),
  model: Yup.string()
    .test('valid-model', function(value) {
      if (!value || value.trim() === '') return true;
      const isValid = validatePredefinedValue(value, modelOptions, 'Model');
      if (!isValid) {
        return this.createError(`Model must be one of: ${getValidLabels(modelOptions).join(', ')}`);
      }
      return true;
    }),
  yearOfManufactor: Yup.number()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .typeError('Year of Manufacture must be a number')
    .min(1900, 'Year must be at least 1900')
    .max(new Date().getFullYear(), 'Year cannot be in the future')
    .optional(),
  color: Yup.string(),
  engineModel: Yup.string(),
  enginePower: Yup.string(),
  engineDisplacement: Yup.string(),
  fuelType: Yup.string()
    .test('valid-fuel-type', function(value) {
      if (!value || value.trim() === '') return true;
      const isValid = validatePredefinedValue(value, fuelTypeOptions, 'Fuel Type');
      if (!isValid) {
        return this.createError(`Fuel Type must be one of: ${getValidLabels(fuelTypeOptions).join(', ')}`);
      }
      return true;
    }),
  cargoType: Yup.string()
    .test('valid-cargo-type', function(value) {
      if (!value || value.trim() === '') return true;
      const isValid = validatePredefinedValue(value, cargoTypeOptions, 'Cargo Type');
      if (!isValid) {
        return this.createError(`Cargo Type must be one of: ${getValidLabels(cargoTypeOptions).join(', ')}`);
      }
      return true;
    }),
  vehicleCategory: Yup.string()
    .test('valid-vehicle-category', function(value) {
      if (!value || value.trim() === '') return true;
      const isValid = validatePredefinedValue(value, vehicleCategoryOptions, 'Vehicle Category');
      if (!isValid) {
        return this.createError(`Vehicle Category must be one of: ${getValidLabels(vehicleCategoryOptions).join(', ')}`);
      }
      return true;
    }),
});

const VehicleForm = ({ vehicle }) => {
  const [tabIndex, setTabIndex] = useState(0); // State for active tab
  const [showVehiclePage, setShowVehiclePage] = useState(false);
  const [vehicleType, setVehicleType] = useState('vehicle'); // Add state for radio buttons
  const [vehicleCat, setVehicleCat] = useState('pickup'); // State for vehicle category radio buttons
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
            setShowVehiclePage(true);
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
          setVehicleCat('pickup'); // Reset vehicle category radio button state
        }
      } catch (error) {
        console.error('Error saving vehicle:', error);
        setSnackbar({
          open: true,
          message: 'Error saving vehicle. Please try again.',
          severity: 'error',
        });
      }
    },
  });

  const handleVehicleTypeChange = (event) => {
    const value = event.target.value;
    setVehicleType(value);
    formik.setFieldValue('vehicleType', value);
  };

  const handleVehicleCatChange = (event) => {
    const value = event.target.value;
    setVehicleCat(value);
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
    return <VehiclePageV2 />;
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
          onBackClick={() => setShowVehiclePage(true)}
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
              label={t('name')}
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.name && Boolean(formik.errors.name)}
              required={true}
              helperText={formik.touched.name && formik.errors.name}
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
              // helperText={formik.touched.vehicleType && formik.errors.vehicleType}
            />

            <FormControl component="fieldset" sx={{ width: '100%', p: 1 }}>
              <RadioGroup
                row
                value={formik.values.vehicleCategory}
                onChange={handleVehicleCatChange}
                name="vehicleCategory"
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

        <ActionButtons
          onCancel={() => setShowVehiclePage(true)}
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

export default VehicleForm;
