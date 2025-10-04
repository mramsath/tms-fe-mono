# Transport Order Application - Organized Structure

This document outlines the organized structure of the Transport Order application, designed to eliminate code duplication and improve maintainability.

## 📁 Directory Structure

```
apps/transport-order/src/
├── constants/
│   └── transportOrderConstants.js    # All constants and predefined values
├── validation/
│   └── transportOrderValidation.js   # Centralized validation schemas
├── utils/
│   ├── transportOrderUtils.js        # Common utility functions
│   └── excelUtils.js                 # Excel-related utilities
├── hooks/
│   └── useTransportOrderData.js      # Custom hook for data management
├── components/
│   └── CaravanFreshType/
│       └── TransportOrder/           # React components
├── services/                         # API service functions
└── index.js                          # Main export file
```

## 🏗️ Architecture Overview

### 1. Constants (`constants/transportOrderConstants.js`)

Centralized location for all constants, including:
- Order statuses and display names
- Priority levels
- Default package types
- Excel template configuration
- Search field definitions
- Validation error messages
- Status and priority color mappings
- Mobile breakpoints
- Default values

**Usage:**
```javascript
import { 
  ORDER_STATUSES, 
  VALIDATION_MESSAGES, 
  DEFAULT_PACKAGE_TYPES 
} from '../constants/transportOrderConstants';
```

### 2. Validation (`validation/transportOrderValidation.js`)

Centralized validation schemas and functions:
- Form validation schemas (order, product, package, Excel)
- Custom validation functions
- Date and quantity validation helpers
- Reusable validation logic

**Usage:**
```javascript
import { 
  orderFormValidationSchema, 
  validateProductFields,
  validateDateRange 
} from '../validation/transportOrderValidation';
```

### 3. Utilities (`utils/`)

#### `transportOrderUtils.js`
Common utility functions for:
- Data conversion (name-to-ID mappings)
- Data extraction from API responses
- Excel data validation
- Date formatting
- Status management
- Search payload building
- Form initialization

#### `excelUtils.js`
Excel-specific utilities:
- Template generation
- File parsing
- Data validation
- Error handling

**Usage:**
```javascript
import { 
  getCategoryIdByName, 
  formatDateTime, 
  organizeBulkUploadData 
} from '../utils/transportOrderUtils';
import { 
  generateExcelTemplate, 
  parseExcelFile 
} from '../utils/excelUtils';
```

### 4. Custom Hooks (`hooks/useTransportOrderData.js`)

Centralized data management hook that provides:
- Master data fetching and caching
- Customer and branch data management
- Package data handling
- Loading and error states
- Data refresh capabilities

**Usage:**
```javascript
import { useTransportOrderData } from '../hooks/useTransportOrderData';

const MyComponent = () => {
  const {
    masterData,
    categories,
    customers,
    loading,
    error,
    getProductsByCategory
  } = useTransportOrderData();
  
  // Use the data...
};
```

## 🔄 Migration Benefits

### Before (Duplicated Code)
- Validation schemas repeated across components
- Constants scattered throughout files
- Utility functions duplicated
- Hardcoded values in multiple places
- Inconsistent error messages

### After (Organized Structure)
- ✅ Single source of truth for constants
- ✅ Centralized validation logic
- ✅ Reusable utility functions
- ✅ Consistent error handling
- ✅ Easy maintenance and updates
- ✅ Better code organization
- ✅ Reduced bundle size through deduplication

## 📝 Usage Examples

### Using Constants
```javascript
import { ORDER_STATUSES, VALIDATION_MESSAGES } from '../index';

// Instead of hardcoded strings
const status = 'PENDING';

// Use constants
const status = ORDER_STATUSES.PENDING;
const errorMessage = VALIDATION_MESSAGES.CUSTOMER_REQUIRED;
```

### Using Validation
```javascript
import { orderFormValidationSchema, validateProductFields } from '../index';

// In Formik
const formik = useFormik({
  validationSchema: orderFormValidationSchema,
  // ...
});

// Custom validation
const errors = validateProductFields({
  productCategoryId,
  productId,
  quantity,
  uom
});
```

### Using Utilities
```javascript
import { 
  getCategoryIdByName, 
  formatDateTime, 
  getFormInitialValues 
} from '../index';

// Name to ID conversion
const categoryId = getCategoryIdByName('Electronics', masterData);

// Date formatting
const formattedDate = formatDateTime('2024-01-15T10:30:00');

// Form initialization
const initialValues = getFormInitialValues(orderData);
```

### Using Custom Hook
```javascript
import { useTransportOrderData } from '../index';

const OrderForm = () => {
  const {
    masterData,
    categories,
    customers,
    loading,
    getProductsByCategory
  } = useTransportOrderData();

  // All data is automatically managed
  // No need for individual fetch calls
};
```

## 🚀 Best Practices

1. **Always import from the index file** for consistency
2. **Use constants instead of hardcoded values**
3. **Leverage the custom hook** for data management
4. **Use centralized validation** functions
5. **Follow the established patterns** for new features

## 🔧 Adding New Features

When adding new features:

1. **Constants**: Add to `transportOrderConstants.js`
2. **Validation**: Add to `transportOrderValidation.js`
3. **Utilities**: Add to appropriate utility file
4. **Data fetching**: Extend the custom hook
5. **Export**: Add to `index.js`

## 📊 Performance Benefits

- **Reduced bundle size** through code deduplication
- **Better caching** with centralized data management
- **Faster development** with reusable utilities
- **Easier testing** with isolated functions
- **Better tree-shaking** with organized imports

## 🐛 Troubleshooting

### Common Issues

1. **Import errors**: Ensure you're importing from the correct path
2. **Validation issues**: Check that you're using the centralized validation schemas
3. **Data not loading**: Verify the custom hook is being used correctly
4. **Constants not found**: Make sure constants are exported from the index file

### Debugging

- Use the browser console to check for import errors
- Verify that the custom hook is returning expected data
- Check that validation schemas are properly configured
- Ensure all utilities are properly exported

## 📚 Additional Resources

- [Formik Documentation](https://formik.org/)
- [Yup Validation](https://github.com/jquense/yup)
- [React Hooks](https://reactjs.org/docs/hooks-intro.html)
- [ExcelJS Documentation](https://github.com/exceljs/exceljs)
