import * as Yup from "yup";
import { PhoneNumberUtil } from "google-libphonenumber";
import { fieldConfig } from '../constants/driverOptions';

const phoneUtil = PhoneNumberUtil.getInstance();

// Phone validation helper
export const isPhoneValid = (phone) => {
  try {
    const phoneNumber = phoneUtil.parseAndKeepRawInput(phone);
    return phoneUtil.isValidNumber(phoneNumber);
  } catch (error) {
    return false;
  }
};

// Base validation schema for driver form
export const baseValidationSchema = Yup.object({
  firstName: Yup.string().required('First name is required'),
  lastName: Yup.string().required('Last name is required'),
  dateOfBirth: Yup.date()
    .nullable()
    .required('Date of birth is required')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .max(new Date(), 'Date of birth cannot be in the future'),
  nationalId: Yup.string()
    .matches(/^(\d{9}[VvXx]|\d{12})$/, "NIC must be 9 digits followed by V/X or 12-digit number")
    .required('National ID is required'),
  gender: Yup.string().required('Gender is required'),
  bloodGroup: Yup.string()
    .matches(/^(A|B|AB|O)[+-]$/, "Enter a valid blood group")
    .nullable()
    .required("Blood group is required"),
  email: Yup.string().email("Invalid email format").required("Email is required"),
  primaryPhoneNumber: Yup.string()
    .required("Primary phone number is required")
    .test("is-valid-phone", "Invalid primary phone number", (value) => (value ? isPhoneValid(value) : false)),
  secondaryPhoneNumber: Yup.string()
    .required("Secondary phone number is required")
    .test("is-valid-emergency", "Invalid secondary phone number", (value) => (value ? isPhoneValid(value) : true)),
  address: Yup.string().required("Address is required"),
  licenseNumber: Yup.string().required("License number is required"),
  licenseValidity: Yup.date().required("License validity is required"),
  licenseType: Yup.string().required("License type is required"),
  vehicleCategories: Yup.array().min(1, "At least one vehicle category must be selected").required("Vehicle category is required"),
  hireDate: Yup.date().nullable().required("Hire date is required"),
  active: Yup.string().required("Status is required"),
  healthCondition: Yup.string().required("Health condition is required"),
});

// Form validation schema — only first/last name required; others optional with format checks
export const formValidationSchema = Yup.object({
  firstName: Yup.string().required('First name is required'),
  lastName: Yup.string().required('Last name is required'),
  dateOfBirth: Yup.date()
    .nullable()
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    })
    .max(new Date(), 'Date of birth cannot be in the future'),
  nationalId: Yup.string()
    .transform((value) => (value === '' ? undefined : value))
    .matches(/^(\d{9}[VvXx]|\d{12})$/, 'NIC must be 9 digits followed by V/X or 12-digit number', {
      excludeEmptyString: true,
    }),
  gender: Yup.string(),
  bloodGroup: Yup.string()
    .matches(/^(A|B|AB|O)[+-]$/, 'Enter a valid blood group', { excludeEmptyString: true })
    .nullable(),
  email: Yup.string()
    .transform((value) => (value === '' ? undefined : value))
    .email('Invalid email format'),
  primaryPhoneNumber: Yup.string().test(
    'is-valid-phone',
    'Invalid primary phone number',
    (value) => !value || isPhoneValid(value)
  ),
  secondaryPhoneNumber: Yup.string().test(
    'is-valid-emergency',
    'Invalid secondary phone number',
    (value) => !value || isPhoneValid(value)
  ),
  address: Yup.string(),
  licenseNumber: Yup.string(),
  licenseValidity: Yup.date()
    .nullable()
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    }),
  licenseType: Yup.string(),
  vehicleCategories: Yup.array(),
  hireDate: Yup.date()
    .nullable()
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    }),
  active: Yup.string(),
  healthCondition: Yup.string(),
});

// Bulk upload validation schema (standalone with all required fields and enhanced validation)
export const bulkUploadValidationSchema = Yup.object({
  firstName: Yup.string().required('First name is required'),
  lastName: Yup.string().required('Last name is required'),
  dateOfBirth: Yup.date()
    .nullable()
    .required('Date of birth is required')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .max(new Date(), 'Date of birth cannot be in the future')
    .test('age', 'Driver must be at least 18 years old', function(value) {
      if (!value) return false;
      const today = new Date();
      const birthDate = new Date(value);
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        return age - 1 >= 18;
      }
      return age >= 18;
    }),
  nationalId: Yup.string()
    .matches(/^(\d{9}[VvXx]|\d{12})$/, "NIC must be 9 digits followed by V/X or 12-digit number")
    .required('National ID is required'),
  gender: Yup.string()
    .required('Gender is required')
    .test('valid-gender', function(value) {
      if (!value || value.trim() === '') return this.createError('Gender is required');
      const validValues = fieldConfig.gender.options.map(opt => opt.value);
      const isValid = validValues.includes(value.toLowerCase()) || validValues.includes(value);
      if (!isValid) {
        return this.createError(`Gender must be one of: ${fieldConfig.gender.options.map(opt => opt.label).join(', ')}`);
      }
      return true;
    }),
  bloodGroup: Yup.string()
    .matches(/^(A|B|AB|O)[+-]$/, "Enter a valid blood group")
    .nullable()
    .required("Blood group is required")
    .test('valid-blood-group', function(value) {
      if (!value || value.trim() === '') return this.createError('Blood group is required');
      const validValues = fieldConfig.bloodGroup.options.map(opt => opt.value);
      const isValid = validValues.includes(value) || validValues.includes(value.toUpperCase());
      if (!isValid) {
        return this.createError(`Blood Group must be one of: ${fieldConfig.bloodGroup.options.map(opt => opt.label).join(', ')}`);
      }
      return true;
    }),
  email: Yup.string().email("Invalid email format").required("Email is required"),
  primaryPhoneNumber: Yup.string()
    .required("Primary phone number is required")
    .test("is-valid-phone", "Invalid primary phone number", (value) => (value ? isPhoneValid(value) : false)),
  secondaryPhoneNumber: Yup.string()
    .required("Secondary phone number is required")
    .test("is-valid-emergency", "Invalid secondary phone number", (value) => (value ? isPhoneValid(value) : true)),
  address: Yup.string().required("Address is required"),
  licenseNumber: Yup.string().required("License number is required"),
  licenseValidity: Yup.date()
    .required("License validity is required")
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .nullable(),
  licenseType: Yup.string()
    .required("License type is required")
    .test('valid-license-type', function(value) {
      if (!value || value.trim() === '') return this.createError('License type is required');
      const validValues = fieldConfig.licenseType.options.map(opt => opt.value);
      const isValid = validValues.includes(value);
      if (!isValid) {
        return this.createError(`License Type must be one of: ${fieldConfig.licenseType.options.map(opt => opt.label).join(', ')}`);
      }
      return true;
    }),
  vehicleCategories: Yup.mixed()
    .required("Vehicle category is required")
    .test('valid-vehicle-category', function(value) {
      // Handle empty values
      if (!value || 
          (typeof value === 'string' && value.trim() === '') ||
          (Array.isArray(value) && value.length === 0)) {
        return this.createError('Vehicle category is required');
      }
      
      // Convert single string to array for validation (common in Excel)
      const valuesToCheck = Array.isArray(value) ? value : [value];
      
      // Validate each value
      const validValues = fieldConfig.vehicleCategories.options.map(opt => opt.value);
      for (const val of valuesToCheck) {
        if (!val || val.trim() === '') {
          return this.createError('Vehicle category is required');
        }
        if (!validValues.includes(val)) {
          return this.createError(`Vehicle Categories must be one of: ${fieldConfig.vehicleCategories.options.map(opt => opt.label).join(', ')}`);
        }
      }
      
      return true;
    }),
  hireDate: Yup.date()
    .nullable()
    .required("Hire date is required")
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    }),
  active: Yup.string()
    .required("Status is required")
    .test('valid-status', function(value) {
      if (!value || value.trim() === '') return this.createError('Status is required');
      const validValues = fieldConfig.active.options.map(opt => String(opt.value));
      const isValid = validValues.includes(value) || validValues.includes(value.toLowerCase());
      if (!isValid) {
        return this.createError(`Status must be one of: ${fieldConfig.active.options.map(opt => opt.label).join(', ')}`);
      }
      return true;
    }),
  healthCondition: Yup.string()
    .required("Health condition is required")
    .test('valid-health-condition', function(value) {
      if (!value || value.trim() === '') return this.createError('Health condition is required');
      const validValues = fieldConfig.healthCondition.options.map(opt => opt.value);
      const isValid = validValues.includes(value);
      if (!isValid) {
        return this.createError(`Health Condition must be one of: ${fieldConfig.healthCondition.options.map(opt => opt.label).join(', ')}`);
      }
      return true;
    }),
});

// Validation helpers
export const validatePredefinedValue = (value, options, fieldName) => {
  if (!value || value.trim() === '') return true;
  const validValues = options.map(opt => opt.value);
  const validLabels = options.map(opt => opt.label);
  
  const stringValue = String(value).toLowerCase();
  return validValues.some(v => String(v).toLowerCase() === stringValue) ||
         validLabels.some(l => String(l).toLowerCase() === stringValue);
};

export const getValidLabels = (options) => {
  return options.map(opt => opt.label);
};
