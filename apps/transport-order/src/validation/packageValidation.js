import * as Yup from "yup";

const baseValidationSchema= Yup.object({
  name: Yup.string().required('Package type name is required'),
  description: Yup.string(),

  crateDefinitions: Yup.array()
    .of(
      Yup.object({
        crateName: Yup.string().required('Crate name is required'),
        length: Yup.number()
          .typeError('Length must be a number')
          .positive('Must be positive')
          .required('Length is required'),
        width: Yup.number()
          .typeError('Width must be a number')
          .positive('Must be positive')
          .required('Width is required'),
        height: Yup.number()
          .typeError('Height must be a number')
          .positive('Must be positive')
          .required('Height is required'),
        maxWeight: Yup.number()
          .typeError('Max weight must be a number')
          .positive('Must be positive')
          .required('Max weight is required'),
        quantity: Yup.number()
          .typeError('Quantity must be a number')
          .integer('Must be an integer')
          .positive('Must be positive')
          .nullable(),
      })
    )
    .min(1, 'At least one crate definition is required'),
});

// Form validation schema
export const formValidationSchema = baseValidationSchema;

// Bulk upload validation schema
export const bulkUploadValidationSchema = Yup.object({
  name: Yup.string().required('Package name is required'),
  description: Yup.string().nullable(),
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
