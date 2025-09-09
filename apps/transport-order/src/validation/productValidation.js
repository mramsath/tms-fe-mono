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

// Bulk upload validation schema
export const bulkUploadValidationSchema = Yup.object({
  name: Yup.string().required('Product name is required'),
  itemCode: Yup.string().required('Item code is required'),
  categoryName: Yup.string().required('Category name is required'),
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
  width: Yup.number()
    .positive('Width must be positive')
    .nullable()
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    }),
  length: Yup.number()
    .positive('Length must be positive')
    .nullable()
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    }),
  quantity: Yup.number()
    .positive('Quantity must be positive')
    .nullable()
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    }),
  temperatureControlled: Yup.boolean()
    .nullable()
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      if (typeof originalValue === 'string') {
        return originalValue.toLowerCase() === 'true';
      }
      return originalValue;
    }),
  hazardousMaterial: Yup.boolean()
    .nullable()
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      if (typeof originalValue === 'string') {
        return originalValue.toLowerCase() === 'true';
      }
      return originalValue;
    }),
  fragility: Yup.string().nullable(),
  orientation: Yup.string().nullable(),
  handlingInstructions: Yup.string().nullable(),
  handlingCharge: Yup.number()
    .positive('Handling charge must be positive')
    .nullable()
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    }),
  active: Yup.boolean()
    .required('Active status is required')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return true; // Default to true
      }
      if (typeof originalValue === 'string') {
        return originalValue.toLowerCase() === 'true';
      }
      return originalValue;
    }),
});
