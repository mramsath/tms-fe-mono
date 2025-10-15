import * as Yup from 'yup';
import { PhoneNumberUtil } from 'google-libphonenumber';
import {
  dutyOptions,
  vehicleCategoryOptions,
  unitTypeOptions,
  deviceTypeOptions,
  vehicleTypeOptions,
  brandOptions,
  modelOptions,
  fuelTypeOptions,
  cargoTypeOptions,
} from '../constants/vehicleOptions';

const phoneUtil = PhoneNumberUtil.getInstance();

// Phone number validation
export const isPhoneValid = (phone) => {
  try {
    const phoneNumber = phoneUtil.parseAndKeepRawInput(phone);
    return phoneUtil.isValidNumber(phoneNumber);
  } catch {
    return false;
  }
};

// Helper function to get valid values from options
export const getValidValues = (options) => options.map(option => option.value);

// Helper function to get valid labels from options
export const getValidLabels = (options) => options.map(option => option.label);

// Helper function to validate against predefined values
export const validatePredefinedValue = (value, options, fieldName) => {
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

// Helper function to normalize values to their correct format
export const normalizeValue = (value, options) => {
  if (!value || value.trim() === '') return value;
  
  const validValues = options.map(option => option.value);
  const validLabels = options.map(option => option.label);
  
  // Check if value matches any valid label (case-insensitive)
  const matchingLabel = validLabels.find(label => 
    label.toLowerCase() === value.toLowerCase()
  );
  
  if (matchingLabel) {
    // Find the corresponding value for this label
    const matchingOption = options.find(option => 
      option.label.toLowerCase() === value.toLowerCase()
    );
    return matchingOption ? matchingOption.value : value;
  }
  
  // Check if value already matches a valid value (case-insensitive)
  const matchingValue = validValues.find(validValue => 
    validValue.toLowerCase() === value.toLowerCase()
  );
  
  return matchingValue || value;
};

// Helper function to get display value for dropdown fields
export const getDisplayValue = (value, options) => {
  if (!value) return '';
  const option = options.find(opt => 
    opt.value.toLowerCase() === value.toLowerCase() || 
    opt.label.toLowerCase() === value.toLowerCase()
  );
  return option ? option.value : value;
};

// Helper function to get option label
export const getOptionLabel = (options, value) => {
  if (!value) return 'N/A';
  const found = options.find(
    (opt) => String(opt.value).toLowerCase() === String(value).toLowerCase()
  );
  return found ? found.label : value;
};

// Base validation schema for vehicle form
export const baseValidationSchema = Yup.object({
  name: Yup.string()
    .matches(/^[A-Za-z0-9]+$/, 'Vehicle name can contain only letters and numbers')
    .required('Vehicle name is required'),
  phoneNumber: Yup.string()
// Temporarily disabled phone validation - can enter any value
    // .test('is-valid-phone', 'Invalid phone number', (value) =>
    //   !value || isPhoneValid(value)
    // ),
    ,
  registrationPlate: Yup.string().required('Registration plate is required'),
  capacity: Yup.number().typeError('Capacity must be a number'),
  averageCO2Emission: Yup.number().typeError('Average CO2 Emission must be a number'),
  mileageCounterValue: Yup.number().typeError('Mileage Counter Value must be a number'),
  engineHoursCounterValue: Yup.number().typeError('Engine Hours Counter Value must be a number'),
  gprsTrafficCounter: Yup.number().typeError('GPRS Traffic Counter must be a number'),
});

// Form validation schema (less strict for form inputs)
export const formValidationSchema = baseValidationSchema.concat(
  Yup.object({
    // Add form-specific validations here if needed
  })
);

// Bulk upload validation schema (stricter validation)
export const bulkUploadValidationSchema = baseValidationSchema.concat(
  Yup.object({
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
        if (originalValue === '' || originalValue === null || originalValue === undefined) {
          return undefined;
        }
        return value;
      })
      .nullable(),
    capacity: Yup.number()
      .transform((value, originalValue) => {
        if (originalValue === '' || originalValue === null || originalValue === undefined) {
          return undefined;
        }
        return value;
      })
      .typeError('Capacity must be a number')
      .optional(),
    averageCO2Emission: Yup.number()
      .transform((value, originalValue) => {
        if (originalValue === '' || originalValue === null || originalValue === undefined) {
          return undefined;
        }
        return value;
      })
      .typeError('Average CO2 Emission must be a number')
      .optional(),
    mileageCounterValue: Yup.number()
      .transform((value, originalValue) => {
        if (originalValue === '' || originalValue === null || originalValue === undefined) {
          return undefined;
        }
        return value;
      })
      .typeError('Mileage Counter Value must be a number')
      .optional(),
    engineHoursCounterValue: Yup.number()
      .transform((value, originalValue) => {
        if (originalValue === '' || originalValue === null || originalValue === undefined) {
          return undefined;
        }
        return value;
      })
      .typeError('Engine Hours Counter Value must be a number')
      .optional(),
    gprsTrafficCounter: Yup.number()
      .transform((value, originalValue) => {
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
    active: Yup.string()
      .test('valid-active', function(value) {
        if (!value || value.trim() === '') return true;
        const validValues = ['true', 'false'];
        const isValid = validValues.includes(value.toLowerCase());
        if (!isValid) {
          return this.createError('Active must be either "true" or "false"');
        }
        return true;
      }),
  })
);

// Export validation schemas
export const validationSchemas = {
  form: formValidationSchema,
  bulkUpload: bulkUploadValidationSchema,
  base: baseValidationSchema,
};
