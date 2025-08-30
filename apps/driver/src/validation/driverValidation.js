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
  dateOfBirth: Yup.date().nullable().required('Date of birth is required'),
  nationalId: Yup.string()
    .matches(/^(\d{9}[VvXx]|\d{12})$/, "NIC must be 9 digits followed by V/X or 12-digit number")
    .required('National ID is required'),
  gender: Yup.string().required('Gender is required'),
  bloodGroup: Yup.string()
    .matches(/^(A|B|AB|O)[+-]$/, "Enter a valid blood group")
    .nullable()
    .notRequired(),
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

// Form validation schema (less strict for form inputs)
export const formValidationSchema = baseValidationSchema.concat(
  Yup.object({
    // Add form-specific validations here if needed
  })
);

// Bulk upload validation schema (stricter validation)
export const bulkUploadValidationSchema = baseValidationSchema.concat(
  Yup.object({
    gender: Yup.string()
      .test('valid-gender', function(value) {
        if (!value || value.trim() === '') return true;
        const validValues = fieldConfig.gender.options.map(opt => opt.value);
        const isValid = validValues.includes(value.toLowerCase()) || validValues.includes(value);
        if (!isValid) {
          return this.createError(`Gender must be one of: ${fieldConfig.gender.options.map(opt => opt.label).join(', ')}`);
        }
        return true;
      }),
    bloodGroup: Yup.string()
      .test('valid-blood-group', function(value) {
        if (!value || value.trim() === '') return true;
        const validValues = fieldConfig.bloodGroup.options.map(opt => opt.value);
        const isValid = validValues.includes(value) || validValues.includes(value.toUpperCase());
        if (!isValid) {
          return this.createError(`Blood Group must be one of: ${fieldConfig.bloodGroup.options.map(opt => opt.label).join(', ')}`);
        }
        return true;
      }),
    licenseType: Yup.string()
      .test('valid-license-type', function(value) {
        if (!value || value.trim() === '') return true;
        const validValues = fieldConfig.licenseType.options.map(opt => opt.value);
        const isValid = validValues.includes(value);
        if (!isValid) {
          return this.createError(`License Type must be one of: ${fieldConfig.licenseType.options.map(opt => opt.label).join(', ')}`);
        }
        return true;
      }),
    vehicleCategories: Yup.string()
      .test('valid-vehicle-category', function(value) {
        if (!value || value.trim() === '') return true;
        const validValues = fieldConfig.vehicleCategories.options.map(opt => opt.value);
        const isValid = validValues.includes(value);
        if (!isValid) {
          return this.createError(`Vehicle Categories must be one of: ${fieldConfig.vehicleCategories.options.map(opt => opt.label).join(', ')}`);
        }
        return true;
      }),
    active: Yup.string()
      .test('valid-status', function(value) {
        if (!value || value.trim() === '') return true;
        const validValues = fieldConfig.active.options.map(opt => String(opt.value));
        const isValid = validValues.includes(value) || validValues.includes(value.toLowerCase());
        if (!isValid) {
          return this.createError(`Status must be one of: ${fieldConfig.active.options.map(opt => opt.label).join(', ')}`);
        }
        return true;
      }),
    healthCondition: Yup.string()
      .test('valid-health-condition', function(value) {
        if (!value || value.trim() === '') return true;
        const validValues = fieldConfig.healthCondition.options.map(opt => opt.value);
        const isValid = validValues.includes(value);
        if (!isValid) {
          return this.createError(`Health Condition must be one of: ${fieldConfig.healthCondition.options.map(opt => opt.label).join(', ')}`);
        }
        return true;
      }),
    dateOfBirth: Yup.date()
      .transform((value, originalValue) => {
        if (originalValue === '' || originalValue === null || originalValue === undefined) {
          return undefined;
        }
        return value;
      })
      .nullable()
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
    licenseValidity: Yup.date()
      .transform((value, originalValue) => {
        if (originalValue === '' || originalValue === null || originalValue === undefined) {
          return undefined;
        }
        return value;
      })
      .nullable(),
    hireDate: Yup.date()
      .transform((value, originalValue) => {
        if (originalValue === '' || originalValue === null || originalValue === undefined) {
          return undefined;
        }
        return value;
      })
      .nullable(),
  })
);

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
