import * as Yup from 'yup';
import { PhoneNumberUtil } from 'google-libphonenumber';

const phoneUtil = PhoneNumberUtil.getInstance();
const isPhoneValid = (phone) => {
  try {
    const phoneNumber = phoneUtil.parseAndKeepRawInput(phone);
    return phoneUtil.isValidNumber(phoneNumber);
  } catch (error) {
    return false;
  }
};

// Validation schema for bulk driver upload
export const driverBulkValidationSchema = Yup.object({
  first_name: Yup.string()
    .required('First name is required')
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must not exceed 50 characters'),
  
  last_name: Yup.string()
    .required('Last name is required')
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must not exceed 50 characters'),
  
  date_of_birth: Yup.date()
    .required('Date of birth is required')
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
  
  gender: Yup.string()
    .oneOf(['male', 'female'], 'Gender must be either male or female')
    .required('Gender is required'),
  
  nic: Yup.string()
    .matches(/^(\d{9}[VvXx]|\d{12})$/, "NIC must be 9 digits followed by V/X or 12-digit number")
    .required('NIC is required'),
  
  blood_group: Yup.string()
    .matches(/^(A|B|AB|O)[+-]$/, "Enter a valid blood group (A+, A-, B+, B-, AB+, AB-, O+, O-)")
    .nullable()
    .notRequired(),
  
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
    .test('is-valid-phone', 'Invalid secondary phone number', (value) => 
      value ? isPhoneValid(value) : true
    ),
  
  address: Yup.string()
    .required('Address is required')
    .min(10, 'Address must be at least 10 characters')
    .max(200, 'Address must not exceed 200 characters'),
  
  license_no: Yup.string()
    .required('License number is required')
    .min(5, 'License number must be at least 5 characters')
    .max(20, 'License number must not exceed 20 characters'),
  
  license_validity: Yup.date()
    .required('License validity is required')
    .min(new Date(), 'License validity must be in the future'),
  
  license_type: Yup.string()
    .oneOf([
      'learners_permit',
      'motorcycle',
      'lmv',
      'hmv',
      'cdl',
      'passenger_vehicle',
      'tractor',
      'bus',
      'taxi',
      'idp'
    ], 'Invalid license type')
    .required('License type is required'),
  
  vehicle_categories_eligible: Yup.string()
    .oneOf([
      'sedan',
      'suv',
      'hatchback',
      'convertible',
      'coupe',
      'minivan',
      'pickup_truck',
      'electric',
      'hybrid',
      'motorcycle',
      'van',
      'wagon'
    ], 'Invalid vehicle category')
    .required('Vehicle category is required'),
  
  hire_date: Yup.date()
    .required('Hire date is required')
    .max(new Date(), 'Hire date cannot be in the future'),
  
  status: Yup.mixed()
    .oneOf([true, false, 'true', 'false', 'Active', 'Inactive'], 'Status must be either Active/true or Inactive/false')
    .required('Status is required')
    .transform((value) => {
      if (value === true || value === 'true' || value === 'Active') return true;
      if (value === false || value === 'false' || value === 'Inactive') return false;
      return value;
    }),
  
  health_condition: Yup.string()
    .oneOf(['healthy', 'unhealthy'], 'Health condition must be either healthy or unhealthy')
    .required('Health condition is required'),
});

// Validation schema for single driver form (existing)
export const driverValidationSchema = Yup.object({
  first_name: Yup.string().required("First name is required"),
  last_name: Yup.string().required("Last name is required"),
  date_of_birth: Yup.date().nullable().required("Date of birth is required"),
  gender: Yup.string().required("Gender is required"),
  nic: Yup.string()
    .matches(/^(\d{9}[VvXx]|\d{12})$/, "NIC must be 9 digits followed by V/X or 12-digit number")
    .required("NIC is required"),
  blood_group: Yup.string()
    .matches(/^(A|B|AB|O)[+-]$/, "Enter a valid blood group")
    .nullable()
    .notRequired(),
  email: Yup.string().email("Invalid email format").required("Email is required"),
  primary_phone_number: Yup.string()
    .required("Primary phone number is required")
    .test("is-valid-phone", "Invalid primary phone number", (value) => (value ? isPhoneValid(value) : false)),
  secondary_phone_number: Yup.string()
    .required("Secondary phone number is required")
    .test("is-valid-emergency", "Invalid secondary phone number", (value) => (value ? isPhoneValid(value) : true)),
  address: Yup.string().required("Address is required"),
  license_no: Yup.string().required("License number is required"),
  license_validity: Yup.date().required("License validity is required"),
  license_type: Yup.string().required("License type is required"),
  vehicle_categories_eligible: Yup.array().min(1, "At least one vehicle category must be selected").required("Vehicle category is required"),
  hire_date: Yup.date().nullable().required("Hire date is required"),
  status: Yup.string().required("Status is required"),
  health_condition: Yup.string().required("Health condition is required"),
});