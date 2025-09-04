import * as Yup from "yup";

// Base validation schema for product form
export const baseValidationSchema = Yup.object({
  name: Yup.string().required('Product name is required'),
  description: Yup.string().nullable(),
  categoryId: Yup.number().required('Category is required'),
  unit: Yup.string().nullable(),
  unitPrice: Yup.number().nullable().min(0, 'Unit price must be non-negative'),
  active: Yup.boolean().nullable(),
});

// Form validation schema
export const formValidationSchema = baseValidationSchema;

// Bulk upload validation schema
export const bulkUploadValidationSchema = Yup.object({
  name: Yup.string().required('Product name is required'),
  description: Yup.string().nullable(),
  categoryId: Yup.number()
    .required('Category ID is required')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    }),
  unit: Yup.string().nullable(),
  unitPrice: Yup.number()
    .nullable()
    .min(0, 'Unit price must be non-negative')
    .transform((value, originalValue) => {
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return null;
      }
      return value;
    }),
  active: Yup.boolean()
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
});
