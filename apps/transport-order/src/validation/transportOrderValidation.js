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

// Excel row validation utility
export const validateExcelRow = async (rowObj, masterData, branchData, excelValidationSchema) => {
  const errors = {};
  const warnings = {};
  
  try {
    await excelValidationSchema.validate(rowObj, { abortEarly: false });
  } catch (err) {
    if (err.inner) {
      err.inner.forEach((e) => {
        errors[e.path] = e.message;
      });
    }
  }

  // Enhanced name-to-ID validation - import utility functions
  const { getCategoryIdByName, getProductIdByName, getUomIdByName, getBranchIdByName } = await import('../utils/transportOrderUtils');
  
  if (rowObj.branchName && !errors.branchName) {
    const branchId = getBranchIdByName(rowObj.branchName, branchData);
    if (!branchId) {
      const validBranches = branchData.map(b => b.branchName).join(', ');
      errors.branchName = `${VALIDATION_MESSAGES.INVALID_BRANCH} "${rowObj.branchName}". Valid branches: ${validBranches || 'None available'}`;
    }
  }

  if (rowObj.categoryName && !errors.categoryName) {
    const categoryId = getCategoryIdByName(rowObj.categoryName, masterData);
    if (!categoryId) {
      const validCategories = masterData.map(c => c.categoryName).join(', ');
      errors.categoryName = `${VALIDATION_MESSAGES.INVALID_CATEGORY} "${rowObj.categoryName}". Valid categories: ${validCategories}`;
    }
  }

  if (rowObj.productName && !errors.productName) {
    const productId = getProductIdByName(rowObj.productName, masterData);
    if (!productId) {
      const validProducts = masterData
        .flatMap(cat => cat.productLiteDTOS)
        .map(prod => prod.name);
      errors.productName = `${VALIDATION_MESSAGES.INVALID_PRODUCT} "${rowObj.productName}". Valid products: ${validProducts.join(', ')}`;
    } else if (rowObj.categoryName) {
      // Check if product belongs to the specified category
      const category = masterData.find(cat => 
        cat.categoryName.toLowerCase().trim() === rowObj.categoryName.toLowerCase().trim()
      );
      if (category && !category.productLiteDTOS.find(prod => prod.id === productId)) {
        warnings.productName = `Product "${rowObj.productName}" does not belong to category "${rowObj.categoryName}"`;
      }
    }
  }

  if (rowObj.uomName && !errors.uomName) {
    const uomId = getUomIdByName(rowObj.uomName, rowObj.productName, masterData);
    if (!uomId) {
      const validUoms = masterData
        .flatMap(cat => cat.productLiteDTOS)
        .flatMap(prod => prod.uomData)
        .map(uom => uom.uomName);
      errors.uomName = `${VALIDATION_MESSAGES.INVALID_UOM} "${rowObj.uomName}". Valid UOMs: ${validUoms.join(', ')}`;
    } else if (rowObj.productName) {
      // Check if UOM belongs to the specified product
      for (const category of masterData) {
        const product = category.productLiteDTOS.find(prod => 
          prod.name.toLowerCase().trim() === rowObj.productName.toLowerCase().trim()
        );
        if (product && !product.uomData.find(uom => uom.id === uomId)) {
          warnings.uomName = `UOM "${rowObj.uomName}" does not belong to product "${rowObj.productName}"`;
          break;
        }
      }
    }
  }

  return { errors, warnings };
};

// Helper function to validate predefined values (similar to driver and vehicle apps)
export const validatePredefinedValue = (value, options, fieldName) => {
  if (!value || value.trim() === '') return true;
  const validValues = options.map(opt => opt.value);
  const validLabels = options.map(opt => opt.label);
  
  const stringValue = String(value).toLowerCase();
  return validValues.some(v => String(v).toLowerCase() === stringValue) ||
         validLabels.some(l => String(l).toLowerCase() === stringValue);
};

// Helper function to get valid labels from options
export const getValidLabels = (options) => {
  return options.map(opt => opt.label);
};

// Helper function to get valid values from options  
export const getValidValues = (options) => {
  return options.map(opt => opt.value);
};

// Excel data validation utility
export const validateExcelData = async (headers, dataRows, masterData, branchData, excelValidationSchema) => {
  const validatedRows = [];
  let hasError = false;
  const failedRows = [];

  for (let rowIndex = 0; rowIndex < dataRows.length; rowIndex++) {
    const row = dataRows[rowIndex];
    const rowObj = {};
    
    // Map headers to row data
    Object.keys(excelValidationSchema.fields).forEach((key) => {
      const idx = headers.findIndex(
        (h) => h.toLowerCase() === key.toLowerCase()
      );
      rowObj[key] = idx !== -1 ? row[idx] : '';
    });
    
    // Clean the data before validation
    const cleanRowObj = {};
    Object.keys(rowObj).forEach(key => {
      const value = rowObj[key];
      if (value === '' || value === null || value === undefined) {
        cleanRowObj[key] = undefined;
      } else {
        cleanRowObj[key] = value;
      }
    });

    // Validate the row
    const { errors, warnings } = await validateExcelRow(cleanRowObj, masterData, branchData, excelValidationSchema);
    
    // Track failed rows
    if (Object.keys(errors).length > 0) {
      failedRows.push({
        rowNumber: rowIndex + 2,
        data: rowObj,
        errors,
        warnings,
      });
      hasError = true;
    }

    // Create result row with errors and warnings
    const resultRow = [];
    headers.forEach((header, idx) => {
      resultRow.push(row[idx] || '');
    });
    resultRow.push(errors);
    resultRow.push(warnings);
    
    validatedRows.push(resultRow);
  }

  return {
    validatedRows,
    hasError,
    failedRows
  };
};
