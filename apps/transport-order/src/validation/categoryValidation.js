import * as Yup from "yup";

// Base validation schema for category form
export const baseValidationSchema = Yup.object({
  name: Yup.string().required('Category name is required'),
  description: Yup.string().nullable(),
});

// Form validation schema
export const formValidationSchema = baseValidationSchema;

// Bulk upload validation schema
export const bulkUploadValidationSchema = Yup.object({
  name: Yup.string().required('Category name is required'),
  description: Yup.string().nullable(),
});
