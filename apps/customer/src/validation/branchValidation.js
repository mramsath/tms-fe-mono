import * as Yup from "yup";
import { PhoneNumberUtil } from "google-libphonenumber";

const phoneUtil = PhoneNumberUtil.getInstance();

// Helper to clean phone values
export const cleanPhoneValue = (phone) => {
  if (!phone || phone.trim() === '' || phone === '+94' || phone === '+94 ') {
    return '';
  }
  return phone.trim();
};

// Phone validation helper
export const isPhoneValid = (phone) => {
  // If phone is empty, null, or just the country code, consider it valid (optional field)
  if (!phone || phone.trim() === '' || phone === '+94' || phone === '+94 ') {
    return true;
  }
  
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
  branchAddressLine1: Yup.string().nullable(),
  branchAddressLine2: Yup.string().nullable(),
  branchCity: Yup.string().nullable(),
  branchProvince: Yup.string().nullable(),
  branchCountry: Yup.string().nullable(),
  branchZipCode: Yup.string().nullable(),
  branchLatitude: Yup.number()
    .nullable()
    .min(-90, 'Latitude must be between -90 and 90')
    .max(90, 'Latitude must be between -90 and 90')
    .typeError('Latitude must be a valid number')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    }),
  branchLongitude: Yup.number()
    .nullable()
    .min(-180, 'Longitude must be between -180 and 180')
    .max(180, 'Longitude must be between -180 and 180')
    .typeError('Longitude must be a valid number')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    }),
  geofenceId: Yup.number()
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
  geofenceName: Yup.string()
    .matches(/^[A-Za-z0-9]*$/, 'Geofence name can contain only letters and numbers')
    .nullable(),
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
    .transform((value) => cleanPhoneValue(value))
    .test("is-valid-phone", "Invalid phone number", (value) => 
      !value || isPhoneValid(value)
    ),
  branchAltPhone: Yup.string()
    .nullable()
    .transform((value) => cleanPhoneValue(value))
    .test("is-valid-alt-phone", "Invalid alternative phone number", (value) => 
      !value || isPhoneValid(value)
    ),
});

// Form validation schema (only branchName required)
export const formValidationSchema = baseValidationSchema;

// Excel validation schema (only branchName required)
export const bulkUploadValidationSchema = Yup.object({
  branchName: Yup.string().required('Branch name is required'),
  branchAddressLine1: Yup.string().nullable(),
  branchAddressLine2: Yup.string().nullable(),
  branchCity: Yup.string().nullable(),
  branchProvince: Yup.string().nullable(),
  branchCountry: Yup.string().nullable(),
  branchZipCode: Yup.string().nullable(),
  branchLatitude: Yup.number()
    .nullable()
    .min(-90, 'Latitude must be between -90 and 90')
    .max(90, 'Latitude must be between -90 and 90')
    .typeError('Latitude must be a valid number')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    }),
  branchLongitude: Yup.number()
    .nullable()
    .min(-180, 'Longitude must be between -180 and 180')
    .max(180, 'Longitude must be between -180 and 180')
    .typeError('Longitude must be a valid number')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    }),
  geofenceId: Yup.number()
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
  geofenceName: Yup.string()
    .matches(/^[A-Za-z0-9]*$/, 'Geofence name can contain only letters and numbers')
    .nullable(),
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
    .transform((value) => cleanPhoneValue(value))
    .test("is-valid-phone", "Invalid phone number", (value) => 
      !value || isPhoneValid(value)
    ),
  branchAltPhone: Yup.string()
    .nullable()
    .transform((value) => cleanPhoneValue(value))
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
