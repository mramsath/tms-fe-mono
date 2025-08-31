import * as Yup from "yup";
import { PhoneNumberUtil } from "google-libphonenumber";

const phoneUtil = PhoneNumberUtil.getInstance();

// Phone validation helper
export const isPhoneValid = (phone) => {
  try {
    const phoneNumber = phoneUtil.parseAndKeepRawInput(phone);
    return phoneUtil.isValidNumber(phoneNumber);
  } catch {
    return false;
  }
};

// Base validation schema for branch form (matching form field names)
export const baseValidationSchema = Yup.object({
  branchName: Yup.string().required('Branch name is required'),
  branchAddressLine1: Yup.string().required('Street address is required'),
  branchAddressLine2: Yup.string().nullable(),
  branchCity: Yup.string().required('City is required'),
  branchProvince: Yup.string().required('State/Province is required'),
  branchCountry: Yup.string().required('Country is required'),
  branchZipCode: Yup.string().nullable(),
  branchGeofence: Yup.number()
    .required('Geofence ID is required')
    .positive('Geofence ID must be a positive number')
    .integer('Geofence ID must be an integer'),
  branchFirstName: Yup.string().required('First name is required'),
  branchLastName: Yup.string().required('Last name is required'),
  branchEmail: Yup.string().email("Invalid email format").required("Email is required"),
  branchPhone: Yup.string()
    .required("Phone number is required")
    .test("is-valid-phone", "Invalid phone number", (value) => (value ? isPhoneValid(value) : false)),
  branchAltPhone: Yup.string()
    .nullable()
    .test("is-valid-alt-phone", "Invalid alternative phone number", (value) => 
      !value || isPhoneValid(value)
    ),
});

// Form validation schema (less strict for form inputs)
export const formValidationSchema = baseValidationSchema.concat(
  Yup.object({
    // Add form-specific validations here if needed
  })
);

// Excel validation schema (only branchName required)
export const bulkUploadValidationSchema = Yup.object({
  branchName: Yup.string().required('Branch name is required'),
  branchAddressLine1: Yup.string().nullable(),
  branchAddressLine2: Yup.string().nullable(),
  branchCity: Yup.string().nullable(),
  branchProvince: Yup.string().nullable(),
  branchCountry: Yup.string().nullable(),
  branchZipCode: Yup.string().nullable(),
  branchGeofence: Yup.number()
    .nullable()
    .positive('Geofence ID must be a positive number')
    .integer('Geofence ID must be an integer')
    .typeError('Geofence ID must be a valid number')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    }),
  branchFirstName: Yup.string().nullable(),
  branchLastName: Yup.string().nullable(),
  branchEmail: Yup.string()
    .nullable()
    .email("Invalid email format")
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    }),
  branchPhone: Yup.string()
    .nullable()
    .test("is-valid-phone", "Invalid phone number", (value) => 
      !value || isPhoneValid(value)
    ),
  branchAltPhone: Yup.string()
    .nullable()
    .test("is-valid-alt-phone", "Invalid alternative phone number", (value) => 
      !value || isPhoneValid(value)
    ),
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

// Legacy export for backward compatibility
export const branchBulkValidationSchema = bulkUploadValidationSchema;
