import * as Yup from "yup";

// Base validation schema for route form
export const baseValidationSchema = Yup.object({
  routeName: Yup.string()
    .transform((v) => (typeof v === 'string' ? v.trim() : v))
    .required('Route name is required')
    .min(2, 'Route name must be at least 2 characters')
    .max(100, 'Route name must be at most 100 characters'),
  description: Yup.string()
    .transform((v) => (typeof v === 'string' ? v.trim() : v))
    .max(500, 'Description must be at most 500 characters')
    .nullable(),
  active: Yup.boolean().required(),
});

// Form validation schema
export const formValidationSchema = baseValidationSchema;


