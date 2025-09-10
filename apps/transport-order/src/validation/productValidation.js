import * as Yup from "yup";

// Base validation schema for product form
export const baseValidationSchema = Yup.object({
  name: Yup.string().required('Product name is required'),
  itemCode: Yup.string().required('Item code is required'),
  categoryId: Yup.number().required('Category is required'),
  baseUom: Yup.string().required('Base unit of measure is required'),
  transportableVehicleCategory: Yup.string().required('Transportable vehicle category is required'),
  isPerishable: Yup.boolean().nullable(),
  expiryDate: Yup.string().nullable(),
  erpReference: Yup.string().nullable(),
  height: Yup.number().positive('Height must be positive').required('Height is required'),
  heightUnit: Yup.string().required('Height unit is required'),
  weight: Yup.number().positive('Weight must be positive').required('Weight is required'),
  weightUnit: Yup.string().required('Weight unit is required'),
  volume: Yup.number().positive('Volume must be positive').required('Volume is required'),
  volumeUnit: Yup.string().required('Volume unit is required'),
});

// Form validation schema
export const formValidationSchema = baseValidationSchema;

// Bulk upload validation schema - only include specified keys
export const bulkUploadValidationSchema = Yup.object({
  name: Yup.string().required('Product name is required'),
  itemCode: Yup.string().required('Item code is required'),
  categoryId: Yup.number()
    .positive('Category ID must be positive')
    .required('Category ID is required')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    }),
  uomData: Yup.string().nullable(), // JSON string representation of uomData array
  baseUom: Yup.string().required('Base unit of measure is required'),
  transportableVehicleCategory: Yup.string().required('Transportable vehicle category is required'),
  isPerishable: Yup.boolean()
    .nullable()
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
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
    .required('Height is required')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    }),
  heightUnit: Yup.string().required('Height unit is required'),
  weight: Yup.number()
    .positive('Weight must be positive')
    .required('Weight is required')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    }),
  weightUnit: Yup.string().required('Weight unit is required'),
  volume: Yup.number()
    .positive('Volume must be positive')
    .required('Volume is required')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    }),
  volumeUnit: Yup.string().required('Volume unit is required'),
});
