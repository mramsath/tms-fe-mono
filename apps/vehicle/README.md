# Vehicle Management System

## Overview
This application provides comprehensive vehicle management capabilities including CRUD operations, bulk upload via Excel, and real-time status tracking.

## Features

### Excel Bulk Upload
The system now supports bulk vehicle creation through Excel file uploads with the following capabilities:

#### Template Generation
- **Dynamic Excel Template**: Generates Excel templates with dropdown validation
- **Required Fields Highlighting**: Required fields are highlighted in red
- **Dropdown Validation**: Predefined options for dropdown fields
- **Data Validation**: Built-in Excel data validation rules

#### Supported Fields
**Required Fields (Red Highlighted):**
- `name` - Vehicle name
- `registrationPlate` - Vehicle registration plate
- `phoneNumber` - Contact phone number

**Optional Fields (Blue Highlighted):**
- `duty` - Vehicle duty (LIGHT_DUTY, MEDIUM_DUTY, HEAVY_DUTY)
- `vehicleCategory` - Vehicle category (pickup, truck, van, heavyTruck, dumpTruck)
- `model` - Vehicle model
- `brand` - Vehicle brand
- `chassisNumber` - Chassis number
- `modelYear` - Year of manufacture
- `serviceDate` - Service date
- `color` - Vehicle color
- `fuelType` - Fuel type (petrol, diesel, electric, hybrid, etc.)
- `cargoType` - Cargo type (general_cargo, refrigerated, hazardous_materials, etc.)
- `active` - Active status (true/false)
- `unitType` - Unit type (vehicle, person, asset, container)
- `deviceType` - Device type (gps_tracker, obd_device, fuel_sensor, etc.)
- `uniqueId` - Unique identifier
- `capacity` - Vehicle capacity
- `averageCO2Emission` - Average CO2 emission
- `mileageCounterValue` - Mileage counter value
- `engineHoursCounterValue` - Engine hours counter value
- `gprsTrafficCounter` - GPRS traffic counter
- `vnCode` - VN code
- `vehicleType` - Vehicle type (car, truck, van, bus, motorcycle, etc.)
- `engineModel` - Engine model
- `enginePower` - Engine power
- `engineDisplacement` - Engine displacement

#### How to Use

1. **Download Template**: Click the "Import Vehicles" button and then "Download Template"
2. **Fill Data**: Populate the Excel template with vehicle information
3. **Upload File**: Use the same import dialog to upload your filled template
4. **Validation**: The system validates all data and highlights any errors
5. **Edit/Review**: You can edit rows directly in the preview table
6. **Save**: Once all validation errors are resolved, click "Save All"

#### Validation Rules
- Required fields must be filled
- Dropdown fields must contain valid predefined values
- Date fields accept flexible date formats
- Number fields must contain valid numeric values
- Phone numbers are validated for format

#### Excel Features
- **Hidden Reference Sheets**: Contains all valid options for dropdowns
- **Data Validation**: Excel-level validation rules for data integrity
- **Formatting**: Proper cell formatting for different data types
- **Borders**: Clean table layout with borders for readability

## Technical Implementation

### Dependencies
- `exceljs` - Excel file generation and manipulation
- `file-saver` - File download functionality
- `xlsx` - Excel file reading and parsing

### Key Files
- `src/utils/excelUtils.js` - Excel generation and processing utilities
- `src/validation/vehicleValidation.js` - Validation schemas
- `src/utils/vehicleUtils.js` - Vehicle data processing utilities
- `src/components/CaravanFreshType/Vehicle/VehiclePageV2.jsx` - Main vehicle page with Excel functionality

### Architecture
The Excel functionality follows the same pattern as the driver management system:
1. **Template Generation**: Creates Excel files with validation rules
2. **File Processing**: Parses uploaded Excel/CSV files
3. **Data Validation**: Validates against Yup schemas
4. **Preview & Edit**: Interactive table for data review
5. **Bulk Creation**: Sends validated data to backend API

## Error Handling
- **Validation Errors**: Highlighted in red with tooltips
- **File Format Errors**: Support for both Excel (.xlsx) and CSV formats
- **Network Errors**: Proper error messages for API failures
- **Data Integrity**: Ensures all required fields are present

## Best Practices
1. Always use the generated template for consistent data structure
2. Fill required fields first before adding optional information
3. Use dropdown values exactly as shown in the template
4. Review validation errors before saving
5. Test with a small dataset before bulk operations

## Troubleshooting
- **Template Download Issues**: Check browser download settings
- **Validation Errors**: Ensure dropdown values match predefined options
- **Upload Failures**: Verify file format and data integrity
- **Performance Issues**: Large files (>1000 rows) may take longer to process
