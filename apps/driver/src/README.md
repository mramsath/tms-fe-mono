# Driver Module - Organized Structure

This document outlines the organized structure of the driver module to avoid code duplication and maintain proper separation of concerns.

## Directory Structure

```
apps/driver/src/
├── constants/
│   └── driverOptions.js          # All driver-related constants and options
├── utils/
│   ├── driverValidation.js       # Validation schemas and helpers
│   ├── driverUtils.js           # Common utility functions
│   └── excelUtils.js            # Excel generation and processing
├── services/
│   └── DriverService.js         # API service functions
├── components/
│   └── Driver/
│       ├── DriverCard.jsx       # Driver card component
│       ├── DriverForm.jsx       # Driver form component
│       ├── DriverPageV2.jsx     # Main driver page
│       ├── DriverExcelTable.jsx # Excel table component
│       └── DriverExcelModal.jsx # Excel modal component
```

## Key Features

### 1. Constants (`constants/driverOptions.js`)
- **Centralized Options**: All dropdown options, field configurations, and predefined values
- **Field Configuration**: Complete field mapping with types, labels, and requirements
- **Excel Configuration**: Template settings and validation rules
- **Status Indicators**: Filter status configurations

### 2. Utilities (`utils/`)

#### `driverUtils.js`
- **getFieldConfig()**: Get field configuration for any field
- **getOptionLabel()**: Get display label for dropdown values
- **getDisplayValue()**: Get normalized value for dropdown fields
- **normalizeValue()**: Normalize input values to correct format
- **normalizeDriverData()**: Normalize complete driver data for API
- **cleanDataForValidation()**: Clean data before validation
- **convertExcelDataToJson()**: Convert Excel data to JSON format
- **formatDriverForDisplay()**: Format driver data for display

#### `driverValidation.js`
- **baseValidationSchema**: Base validation for all driver forms
- **formValidationSchema**: Less strict validation for form inputs
- **bulkUploadValidationSchema**: Stricter validation for bulk uploads
- **isPhoneValid()**: Phone number validation helper
- **validatePredefinedValue()**: Validate predefined field values
- **getValidLabels()**: Get valid option labels

#### `excelUtils.js`
- **generateDriverExcelTemplate()**: Generate Excel template with dropdowns
- **processExcelFile()**: Process uploaded Excel/CSV files

### 3. Components

#### `DriverCard.jsx`
- Uses `formatDriverForDisplay()` for consistent data formatting
- Responsive design with media queries
- Three-dot menu for actions

#### `DriverForm.jsx`
- Uses constants for all dropdown options
- Uses `formValidationSchema` for validation
- Consistent field naming and structure

#### `DriverPageV2.jsx`
- Main page with search, filtering, and bulk operations
- Uses utilities for Excel operations
- Consistent error handling and snackbar messaging

#### `DriverExcelTable.jsx`
- Uses `getFieldConfig()` for dynamic field rendering
- Uses `getDisplayValue()` for dropdown display
- Editable table with validation

## Benefits of This Structure

### 1. **No Code Duplication**
- All constants are defined once in `driverOptions.js`
- Common functions are shared through utilities
- Validation schemas are centralized

### 2. **Easy Maintenance**
- Changes to options only need to be made in one place
- Validation rules are centralized and reusable
- Utility functions can be updated globally

### 3. **Consistent Data Handling**
- All data normalization happens through utilities
- Display formatting is consistent across components
- Validation is standardized

### 4. **Type Safety**
- Field configurations ensure consistent field types
- Validation schemas provide runtime type checking
- Option labels and values are properly mapped

## Usage Examples

### Using Constants
```javascript
import { 
  drivingLicenseTypes, 
  genderList, 
  fieldConfig 
} from '../constants/driverOptions';

// Use in components
const config = fieldConfig.gender;
```

### Using Utilities
```javascript
import { 
  normalizeDriverData, 
  getOptionLabel,
  formatDriverForDisplay 
} from '../utils/driverUtils';

// Normalize data for API
const normalizedData = normalizeDriverData(rawData);

// Get display label
const label = getOptionLabel(genderList, 'male');

// Format for display
const displayData = formatDriverForDisplay(driver);
```

### Using Validation
```javascript
import { 
  formValidationSchema, 
  bulkUploadValidationSchema 
} from '../validation/driverValidation';

// Use in forms
const formik = useFormik({
  validationSchema: formValidationSchema,
  // ...
});
```

## Adding New Fields

1. **Add to constants**: Update `fieldConfig` in `driverOptions.js`
2. **Add validation**: Update validation schemas in `driverValidation.js`
3. **Add utilities**: Update normalization functions in `driverUtils.js`
4. **Update components**: Use the new field in components

This structure ensures that adding new fields or modifying existing ones only requires changes in the appropriate files, maintaining consistency across the entire module.
