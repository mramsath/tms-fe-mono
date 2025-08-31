import * as Yup from "yup";
import { PhoneNumberUtil } from "google-libphonenumber";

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

// Base validation schema for branch form
export const baseValidationSchema = Yup.object({
  branchName: Yup.string().required('Branch name is required'),
  street: Yup.string().required('Street address is required'),
  area: Yup.string().nullable(),
  city: Yup.string().required('City is required'),
  state: Yup.string().required('State/Province is required'),
  country: Yup.string().required('Country is required'),
  postalCode: Yup.string().nullable(),
  geofenceId: Yup.number()
    .required('Geofence ID is required')
    .positive('Geofence ID must be a positive number')
    .integer('Geofence ID must be an integer'),
  firstName: Yup.string().required('First name is required'),
  lastName: Yup.string().required('Last name is required'),
  email: Yup.string().email("Invalid email format").required("Email is required"),
  phoneNumber: Yup.string()
    .required("Phone number is required")
    .test("is-valid-phone", "Invalid phone number", (value) => (value ? isPhoneValid(value) : false)),
  altPhoneNumber: Yup.string()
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

// Excel validation schema (standalone with all required fields and enhanced validation)
export const bulkUploadValidationSchema = Yup.object({
  branchName: Yup.string().required('Branch name is required'),
  street: Yup.string().required('Street address is required'),
  area: Yup.string().nullable(),
  city: Yup.string().required('City is required'),
  state: Yup.string().required('State/Province is required'),
  country: Yup.string().required('Country is required'),
  postalCode: Yup.string().nullable(),
  geofenceId: Yup.number()
    .required('Geofence ID is required')
    .positive('Geofence ID must be a positive number')
    .integer('Geofence ID must be an integer')
    .typeError('Geofence ID must be a valid number'),
  firstName: Yup.string().required('First name is required'),
  lastName: Yup.string().required('Last name is required'),
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  phoneNumber: Yup.string()
    .required("Phone number is required")
    .test("is-valid-phone", "Invalid phone number", (value) => (value ? isPhoneValid(value) : false)),
  altPhoneNumber: Yup.string()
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
