import * as Yup from 'yup';

// Base validation schema for product form
export const baseValidationSchema = Yup.object({
  name: Yup.string().required('Product name is required'),
  itemCode: Yup.string().required('Item code is required'),
  categoryId: Yup.number().required('Category is required'),
  baseUom: Yup.string().required('Base unit of measure is required'),
  transportableVehicleCategory: Yup.string().required(
    'Transportable vehicle category is required'
  ),
  isPerishable: Yup.boolean().nullable(),
  expiryDate: Yup.string().nullable(),
  erpReference: Yup.string().nullable(),
  // Dimension fields are optional now
  height: Yup.number().positive('Height must be positive').nullable(),
  heightUnit: Yup.string().nullable(),
  weight: Yup.number().positive('Weight must be positive').nullable(),
  weightUnit: Yup.string().nullable(),
  volume: Yup.number().positive('Volume must be positive').nullable(),
  volumeUnit: Yup.string().nullable(),
});

// Form validation schema
export const formValidationSchema = baseValidationSchema;

// Bulk upload validation schema - only include specified keys
export const bulkUploadValidationSchema = Yup.object({
  name: Yup.string().required('Product name is required'),
  itemCode: Yup.string().required('Item code is required'),
  // Use category name in the upload template instead of numeric ID
  categoryName: Yup.string()
    .required('Category is required')
    .transform((value, originalValue) => {
      if (
        originalValue === '' ||
        originalValue === null ||
        originalValue === undefined
      ) {
        return undefined;
      }
      return value;
    }),
  uomData: Yup.string().nullable(), // JSON string representation of uomData array
  baseUom: Yup.string().required('Base unit of measure is required'),
  transportableVehicleCategory: Yup.string().required(
    'Transportable vehicle category is required'
  ),
  isPerishable: Yup.boolean()
    .nullable()
    .transform((value, originalValue) => {
      if (
        originalValue === '' ||
        originalValue === null ||
        originalValue === undefined
      ) {
        return false;
      }
      if (typeof originalValue === 'string') {
        return originalValue.toLowerCase() === 'true';
      }
      return originalValue;
    }),
  expiryDate: Yup.string().nullable(),
  erpReference: Yup.string().nullable(),
  height: Yup.number()
    .positive('Height must be positive')
    .nullable()
    .transform((value, originalValue) => {
      if (
        originalValue === '' ||
        originalValue === null ||
        originalValue === undefined
      ) {
        return undefined;
      }
      return value;
    }),
  heightUnit: Yup.string().nullable(),
  weight: Yup.number()
    .positive('Weight must be positive')
    .nullable()
    .transform((value, originalValue) => {
      if (
        originalValue === '' ||
        originalValue === null ||
        originalValue === undefined
      ) {
        return undefined;
      }
      return value;
    }),
  weightUnit: Yup.string().nullable(),
  volume: Yup.number()
    .positive('Volume must be positive')
    .nullable()
    .transform((value, originalValue) => {
      if (
        originalValue === '' ||
        originalValue === null ||
        originalValue === undefined
      ) {
        return undefined;
      }
      return value;
    }),
  volumeUnit: Yup.string().nullable(),
});
