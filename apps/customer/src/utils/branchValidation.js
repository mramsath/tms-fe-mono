import * as yup from 'yup';

export const branchBulkValidationSchema = yup.object().shape({
  branchName: yup
    .string()
    .required('Branch name is required')
    .min(2, 'Branch name must be at least 2 characters')
    .max(100, 'Branch name must not exceed 100 characters'),
  
  geofenceId: yup
    .number()
    .required('Geofence ID is required')
    .positive('Geofence ID must be a positive number')
    .integer('Geofence ID must be an integer'),
  
  phoneNumber: yup
    .string()
    .required('Phone number is required')
    .matches(/^\d{10,15}$/, 'Phone number must contain 10-15 digits'),
  
  altPhoneNumber: yup
    .string()
    .nullable()
    .matches(/^\d{10,15}$|^$/, 'Alternative phone number must contain 10-15 digits or be empty'),
});
