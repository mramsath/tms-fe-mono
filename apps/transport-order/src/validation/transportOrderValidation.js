import * as Yup from 'yup';
import { VALIDATION_MESSAGES } from '../constants/transportOrderConstants';

// Main form validation schema
export const orderFormValidationSchema = Yup.object({
  customerId: Yup.number()
    .min(1, VALIDATION_MESSAGES.CUSTOMER_REQUIRED)
    .required(VALIDATION_MESSAGES.CUSTOMER_REQUIRED),
  branchId: Yup.number()
    .min(1, VALIDATION_MESSAGES.BRANCH_REQUIRED)
    .required(VALIDATION_MESSAGES.BRANCH_REQUIRED),
  deliveryDateFrom: Yup.date()
    .nullable()
    .typeError('Invalid start date')
    .required(VALIDATION_MESSAGES.DELIVERY_DATE_FROM_REQUIRED),
  deliveryDateTo: Yup.date()
    .nullable()
    .typeError('Invalid end date')
    .min(
      Yup.ref('deliveryDateFrom'),
      VALIDATION_MESSAGES.DELIVERY_DATE_TO_AFTER_FROM
    )
    .required(VALIDATION_MESSAGES.DELIVERY_DATE_TO_REQUIRED),
});

// Product form validation schema
export const productFormValidationSchema = Yup.object({
  productCategoryId: Yup.number()
    .min(1, VALIDATION_MESSAGES.PRODUCT_CATEGORY_REQUIRED)
    .required(VALIDATION_MESSAGES.PRODUCT_CATEGORY_REQUIRED),
  productId: Yup.number()
    .min(1, VALIDATION_MESSAGES.PRODUCT_REQUIRED)
    .required(VALIDATION_MESSAGES.PRODUCT_REQUIRED),
  quantity: Yup.string()
    .required(VALIDATION_MESSAGES.QUANTITY_REQUIRED)
    .test('is-number', VALIDATION_MESSAGES.QUANTITY_NUMBER, (value) => {
      return /^\d+$/.test(value);
    }),
  uom: Yup.string().when('uomOptions', {
    is: (uomOptions) => uomOptions && uomOptions.length > 0,
    then: Yup.string().required(VALIDATION_MESSAGES.UOM_REQUIRED),
    otherwise: Yup.string().optional(),
  }),
  packageType: Yup.string().required(VALIDATION_MESSAGES.PACKAGE_TYPE_REQUIRED),
  packageQuantity: Yup.string().required(VALIDATION_MESSAGES.PACKAGE_QUANTITY_REQUIRED),
});

// Excel upload validation schema
export const excelValidationSchema = Yup.object({
  branchName: Yup.string().required('Branch name is required'),
  categoryName: Yup.string().optional(),
  productName: Yup.string().optional(),
  uomName: Yup.string().optional(),
  packageType: Yup.string().optional(),
  packageQty: Yup.number()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .positive(VALIDATION_MESSAGES.PACKAGE_QUANTITY_POSITIVE)
    .optional(),
  totalItemQty: Yup.number()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .positive(VALIDATION_MESSAGES.TOTAL_ITEM_QUANTITY_POSITIVE)
    .optional(),
  deliveryDateFrom: Yup.date()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .required(VALIDATION_MESSAGES.DELIVERY_DATE_FROM_REQUIRED),
  deliveryDateTo: Yup.date()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .required(VALIDATION_MESSAGES.DELIVERY_DATE_TO_REQUIRED),
});

// Bulk order validation schema
export const bulkOrderValidationSchema = Yup.object({
  customerId: Yup.number()
    .min(1, VALIDATION_MESSAGES.CUSTOMER_REQUIRED)
    .required(VALIDATION_MESSAGES.CUSTOMER_REQUIRED),
  branchId: Yup.number()
    .min(1, VALIDATION_MESSAGES.BRANCH_REQUIRED)
    .required(VALIDATION_MESSAGES.BRANCH_REQUIRED),
  deliveryDateFrom: Yup.date()
    .required(VALIDATION_MESSAGES.DELIVERY_DATE_FROM_REQUIRED),
  deliveryDateTo: Yup.date()
    .required(VALIDATION_MESSAGES.DELIVERY_DATE_TO_REQUIRED),
  packageCreateDTOS: Yup.array()
    .min(1, 'At least one package is required')
    .required('At least one package is required'),
});

// Package validation schema
export const packageValidationSchema = Yup.object({
  type: Yup.string().required(VALIDATION_MESSAGES.PACKAGE_TYPE_REQUIRED),
  packageQty: Yup.number()
    .positive(VALIDATION_MESSAGES.PACKAGE_QUANTITY_POSITIVE)
    .required(VALIDATION_MESSAGES.PACKAGE_QUANTITY_REQUIRED),
  transportItemCreateDTOS: Yup.array().of(
    Yup.object({
      productId: Yup.number()
        .min(1, VALIDATION_MESSAGES.PRODUCT_REQUIRED)
        .required(VALIDATION_MESSAGES.PRODUCT_REQUIRED),
      totalItemQty: Yup.number()
        .positive(VALIDATION_MESSAGES.TOTAL_ITEM_QUANTITY_POSITIVE)
        .required(VALIDATION_MESSAGES.TOTAL_ITEM_QUANTITY_POSITIVE),
      uomId: Yup.number()
        .min(1, VALIDATION_MESSAGES.UOM_REQUIRED)
        .required(VALIDATION_MESSAGES.UOM_REQUIRED),
    })
  ),
});

// Custom validation functions
export const validateProductFields = (values) => {
  const errors = {};
  
  if (!values.productCategoryId) {
    errors.productCategory = VALIDATION_MESSAGES.PRODUCT_CATEGORY_REQUIRED;
  }
  if (!values.productId) {
    errors.productId = VALIDATION_MESSAGES.PRODUCT_REQUIRED;
  }
  if (!values.quantity) {
    errors.quantity = VALIDATION_MESSAGES.QUANTITY_REQUIRED;
  } else if (!/^\d+$/.test(values.quantity)) {
    errors.quantity = VALIDATION_MESSAGES.QUANTITY_NUMBER;
  }
  if (values.uomOptions && values.uomOptions.length > 0 && !values.uom) {
    errors.uom = VALIDATION_MESSAGES.UOM_REQUIRED;
  }
  
  return errors;
};

export const validatePackageFields = (values) => {
  const errors = {};
  
  if (!values.packageType) {
    errors.packageType = VALIDATION_MESSAGES.PACKAGE_TYPE_REQUIRED;
  }
  if (!values.packageQuantity) {
    errors.packageQuantity = VALIDATION_MESSAGES.PACKAGE_QUANTITY_REQUIRED;
  } else if (isNaN(values.packageQuantity) || Number(values.packageQuantity) <= 0) {
    errors.packageQuantity = VALIDATION_MESSAGES.PACKAGE_QUANTITY_POSITIVE;
  }
  
  return errors;
};

// Date validation helpers
export const validateDateRange = (fromDate, toDate) => {
  const errors = {};
  
  if (!fromDate) {
    errors.deliveryDateFrom = VALIDATION_MESSAGES.DELIVERY_DATE_FROM_REQUIRED;
  }
  if (!toDate) {
    errors.deliveryDateTo = VALIDATION_MESSAGES.DELIVERY_DATE_TO_REQUIRED;
  }
  
  if (fromDate && toDate) {
    const from = new Date(fromDate);
    const to = new Date(toDate);
    
    if (isNaN(from.getTime())) {
      errors.deliveryDateFrom = VALIDATION_MESSAGES.INVALID_DATE_FORMAT;
    }
    if (isNaN(to.getTime())) {
      errors.deliveryDateTo = VALIDATION_MESSAGES.INVALID_DATE_FORMAT;
    }
    if (!isNaN(from.getTime()) && !isNaN(to.getTime()) && from > to) {
      errors.deliveryDateTo = VALIDATION_MESSAGES.DELIVERY_DATE_TO_AFTER_FROM;
    }
  }
  
  return errors;
};

// Quantity validation helpers
export const validateQuantity = (quantity, fieldName = 'quantity') => {
  const errors = {};
  
  if (!quantity) {
    errors[fieldName] = VALIDATION_MESSAGES.QUANTITY_REQUIRED;
  } else {
    const numQuantity = Number(quantity);
    if (isNaN(numQuantity) || numQuantity <= 0) {
      errors[fieldName] = VALIDATION_MESSAGES.QUANTITY_NUMBER;
    }
  }
  
  return errors;
};
