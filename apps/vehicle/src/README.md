# Vehicle Module Structure

This document outlines the organized structure of the Vehicle module components, utilities, and constants.

## 📁 Directory Structure

```
src/
├── constants/
│   └── vehicleOptions.js          # All predefined options and configurations
├── utils/
│   ├── validationUtils.js         # Shared validation schemas and utilities
│   └── vehicleUtils.js            # Vehicle-specific helper functions
├── components/
│   ├── shared/
│   │   └── DynamicInputField.jsx  # Reusable dynamic input component
│   └── CaravanFreshType/
│       └── Vehicle/
│           ├── VehicleCard.jsx     # Vehicle display card
│           ├── VehicleFormV2.jsx   # Vehicle form component
│           ├── VehiclePageV2.jsx   # Main vehicle page
│           ├── VehicleExcelModal.jsx # Excel upload modal
│           └── VehicleExcelTable.jsx # Excel data table
└── services/
    └── VehicleService.js          # API service functions
```

## 🏗️ Architecture Overview

### 1. **Constants** (`constants/vehicleOptions.js`)
Centralized location for all predefined options:
- Vehicle duty options (Light, Medium, Heavy)
- Vehicle categories (Pickup, Truck, Van, etc.)
- Unit types, device types, vehicle types
- Brand and model options
- Fuel types and cargo types
- Field configurations for Excel upload

### 2. **Validation Utils** (`utils/validationUtils.js`)
Shared validation logic:
- **Base validation schema**: Common validation rules
- **Form validation schema**: Less strict for form inputs
- **Bulk upload validation schema**: Stricter for Excel uploads
- **Helper functions**: Phone validation, value normalization, etc.

### 3. **Vehicle Utils** (`utils/vehicleUtils.js`)
Vehicle-specific helper functions:
- Service status calculation
- Data normalization for backend submission
- Excel data conversion utilities
- Display formatting functions

### 4. **Shared Components** (`components/shared/`)
Reusable components:
- **DynamicInputField**: Handles different input types (text, dropdown, date, number)

### 5. **Business Components** (`components/CaravanFreshType/Vehicle/`)
Main vehicle components:
- **VehicleCard**: Displays vehicle information in card format
- **VehicleFormV2**: Multi-tab form for creating/editing vehicles
- **VehiclePageV2**: Main page with listing, search, and bulk operations
- **VehicleExcelModal**: Modal for Excel file upload
- **VehicleExcelTable**: Editable table for Excel data preview

## 🔄 Shared Validation

Both the form and Excel upload use the same validation foundation:

```javascript
// Form validation (less strict)
const { form: validationSchema } = validationSchemas;

// Excel upload validation (stricter)
const { bulkUpload: bulkUploadValidationSchema } = validationSchemas;
```

### Validation Features:
- **Phone number validation** using google-libphonenumber
- **Predefined value validation** for dropdown fields
- **Data type validation** for numbers and dates
- **Required field validation**
- **Custom error messages** with field-specific guidance

## 🛠️ Key Utilities

### Data Normalization
```javascript
import { normalizeVehicleData } from '../utils/vehicleUtils';

// Normalizes Excel data to backend format
const normalizedData = normalizeVehicleData(excelData);
```

### Validation
```javascript
import { cleanDataForValidation } from '../utils/vehicleUtils';
import { validationSchemas } from '../validation/vehicleValidation';

// Clean and validate data
const cleanData = cleanDataForValidation(rawData);
await validationSchemas.bulkUpload.validate(cleanData);
```

### Display Helpers
```javascript
import { getOptionLabel } from '../validation/vehicleValidation';
import { getServiceStatus } from '../utils/vehicleUtils';

// Get display labels
const dutyLabel = getOptionLabel(dutyOptions, vehicle.duty);
const serviceStatus = getServiceStatus(vehicle.serviceDate);
```

## 📊 Excel Upload Flow

1. **File Upload**: User selects Excel/CSV file
2. **Data Parsing**: Convert to array format
3. **Validation**: Apply bulk upload validation schema
4. **Error Display**: Show validation errors in table
5. **Inline Editing**: Allow users to fix errors directly
6. **Data Normalization**: Convert to backend format
7. **Backend Submission**: Send normalized data to API

## 🎯 Benefits of This Structure

### ✅ **Code Reusability**
- Shared validation schemas between form and Excel upload
- Reusable utility functions
- Centralized constants

### ✅ **Maintainability**
- Single source of truth for options
- Clear separation of concerns
- Easy to update validation rules

### ✅ **Consistency**
- Same validation logic across all components
- Consistent data formatting
- Unified error handling

### ✅ **Scalability**
- Easy to add new vehicle types/options
- Modular component structure
- Extensible validation system

## 🔧 Adding New Features

### Adding New Vehicle Options:
1. Update `constants/vehicleOptions.js`
2. Add validation rules in `utils/validationUtils.js`
3. Update field configuration if needed

### Adding New Validation Rules:
1. Modify validation schemas in `utils/validationUtils.js`
2. Update utility functions as needed
3. Test with both form and Excel upload

### Adding New Components:
1. Create component in appropriate directory
2. Import utilities from `utils/` folder
3. Use shared constants from `constants/` folder

## 🚀 Best Practices

1. **Always use shared utilities** instead of duplicating logic
2. **Import constants** from the centralized location
3. **Use validation schemas** for data validation
4. **Normalize data** before sending to backend
5. **Handle errors consistently** across components
6. **Test both form and Excel upload** when making changes
