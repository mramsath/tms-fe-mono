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

export const driverBulkValidationSchema = Yup.object({
  first_name: Yup.string().required('First name is required'),
  last_name: Yup.string().required('Last name is required'),
  date_of_birth: Yup.date().nullable().required('Date of birth is required'),
  gender: Yup.string().required('Gender is required'),
  nic: Yup.string()
    .matches(
      /^(\d{9}[VvXx]|\d{12})$/,
      'NIC must be 9 digits followed by V/X or 12-digit number'
    )
    .required('NIC is required'),
  blood_group: Yup.string()
    .matches(/^(A|B|AB|O)[+-]$/, 'Enter a valid blood group')
    .nullable()
    .required('Blood group is required'),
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
    .test('is-valid-emergency', 'Invalid secondary phone number', (value) =>
      value ? isPhoneValid(value) : true
    ),
  address: Yup.string().required('Address is required'),
  license_no: Yup.string().required('License number is required'),
  license_validity: Yup.date().required('License validity is required'),
  license_type: Yup.string().required('License type is required'),
  vehicle_categories_eligible: Yup.string().required('Vehicle category is required'),
  hire_date: Yup.date().nullable().required('Hire date is required'),
  status: Yup.string().required('Status is required'),
  health_condition: Yup.string().required('Health condition is required'),
});