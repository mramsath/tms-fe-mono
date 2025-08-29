import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TextField,
  Box,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import Tooltip from '@mui/material/Tooltip';

// Import option arrays for dropdowns
import {
  dutyOptions,
  vehicleCategoryOptions,
  modelOptions,
} from '../../../constants/vehicleOptions';

// Options arrays for validation (copied from VehicleFormV2.jsx)
const unitTypeOptions = [
  { label: 'Vehicle', value: 'vehicle' },
  { label: 'Person', value: 'person' },
  { label: 'Asset', value: 'asset' },
  { label: 'Container', value: 'container' },
];

const deviceTypeOptions = [
  { label: 'GPS Tracker', value: 'gps_tracker' },
  { label: 'OBD Device', value: 'obd_device' },
  { label: 'Fuel Sensor', value: 'fuel_sensor' },
  { label: 'Temperature Sensor', value: 'temperature_sensor' },
  { label: 'Camera', value: 'camera' },
];

const vehicleTypeOptions = [
  { label: 'Car', value: 'car' },
  { label: 'Truck', value: 'truck' },
  { label: 'Van', value: 'van' },
  { label: 'Bus', value: 'bus' },
  { label: 'Motorcycle', value: 'motorcycle' },
  { label: 'Bicycle', value: 'bicycle' },
  { label: 'Boat', value: 'boat' },
  { label: 'Plane', value: 'plane' },
];

const brandOptions = [
  { label: 'Toyota', value: 'toyota' },
  { label: 'Honda', value: 'honda' },
  { label: 'Ford', value: 'ford' },
  { label: 'Chevrolet', value: 'chevrolet' },
  { label: 'BMW', value: 'bmw' },
  { label: 'Mercedes-Benz', value: 'mercedes_benz' },
  { label: 'Audi', value: 'audi' },
  { label: 'Volkswagen', value: 'volkswagen' },
  { label: 'Nissan', value: 'nissan' },
  { label: 'Hyundai', value: 'hyundai' },
  { label: 'Kia', value: 'kia' },
  { label: 'Mazda', value: 'mazda' },
  { label: 'Subaru', value: 'subaru' },
  { label: 'Volvo', value: 'volvo' },
  { label: 'Peugeot', value: 'peugeot' },
  { label: 'Renault', value: 'renault' },
  { label: 'Fiat', value: 'fiat' },
  { label: 'Suzuki', value: 'suzuki' },
  { label: 'Mitsubishi', value: 'mitsubishi' },
  { label: 'Isuzu', value: 'isuzu' },
  { label: 'Tata', value: 'tata' },
  { label: 'Mahindra', value: 'mahindra' },
  { label: 'Ashok Leyland', value: 'ashok_leyland' },
];

const fuelTypeOptions = [
  { label: 'Petrol', value: 'petrol' },
  { label: 'Diesel', value: 'diesel' },
  { label: 'Electric', value: 'electric' },
  { label: 'Hybrid', value: 'hybrid' },
  { label: 'LPG', value: 'lpg' },
  { label: 'CNG', value: 'cng' },
  { label: 'Ethanol', value: 'ethanol' },
  { label: 'Hydrogen', value: 'hydrogen' },
];

const cargoTypeOptions = [
  { label: 'General Cargo', value: 'general_cargo' },
  { label: 'Refrigerated', value: 'refrigerated' },
  { label: 'Hazardous Materials', value: 'hazardous_materials' },
  { label: 'Liquid', value: 'liquid' },
  { label: 'Bulk', value: 'bulk' },
  { label: 'Container', value: 'container' },
  { label: 'Livestock', value: 'livestock' },
  { label: 'Automotive', value: 'automotive' },
  { label: 'Construction Materials', value: 'construction_materials' },
  { label: 'Food & Beverages', value: 'food_beverages' },
  { label: 'Electronics', value: 'electronics' },
  { label: 'Textiles', value: 'textiles' },
];

// Field configuration mapping
const fieldConfig = {
  name: { type: 'text', label: 'Name' },
  unitType: { type: 'dropdown', options: unitTypeOptions, label: 'Unit Type' },
  deviceType: { type: 'dropdown', options: deviceTypeOptions, label: 'Device Type' },
  uniqueId: { type: 'text', label: 'Unique ID' },
  phoneNumber: { type: 'text', label: 'Phone Number' },
  registrationPlate: { type: 'text', label: 'Registration Plate' },
  duty: { type: 'dropdown', options: dutyOptions, label: 'Duty' },
  chassisNumber: { type: 'text', label: 'Chassis Number' },
  serviceDate: { type: 'date', label: 'Service Date' },
  capacity: { type: 'number', label: 'Capacity' },
  averageCO2Emission: { type: 'number', label: 'Average CO2 Emission' },
  mileageCounterValue: { type: 'number', label: 'Mileage Counter Value' },
  engineHoursCounterValue: { type: 'number', label: 'Engine Hours Counter Value' },
  gprsTrafficCounter: { type: 'number', label: 'GPRS Traffic Counter' },
  vnCode: { type: 'text', label: 'VN Code' },
  vehicleType: { type: 'dropdown', options: vehicleTypeOptions, label: 'Vehicle Type' },
  brand: { type: 'dropdown', options: brandOptions, label: 'Brand' },
  model: { type: 'dropdown', options: modelOptions, label: 'Model' },
  yearOfManufactor: { type: 'number', label: 'Year of Manufacture' },
  color: { type: 'text', label: 'Color' },
  engineModel: { type: 'text', label: 'Engine Model' },
  enginePower: { type: 'text', label: 'Engine Power' },
  engineDisplacement: { type: 'text', label: 'Engine Displacement' },
  fuelType: { type: 'dropdown', options: fuelTypeOptions, label: 'Fuel Type' },
  cargoType: { type: 'dropdown', options: cargoTypeOptions, label: 'Cargo Type' },
  vehicleCategory: { type: 'dropdown', options: vehicleCategoryOptions, label: 'Vehicle Category' },
};

// Helper function to get field configuration
const getFieldConfig = (fieldName) => {
  return fieldConfig[fieldName] || { type: 'text', label: fieldName };
};

// Helper function to get display value for dropdown fields
const getDisplayValue = (value, options) => {
  if (!value) return '';
  const option = options.find(opt => 
    opt.value.toLowerCase() === value.toLowerCase() || 
    opt.label.toLowerCase() === value.toLowerCase()
  );
  return option ? option.value : value;
};

// Dynamic Input Field Component
const DynamicInputField = ({ fieldName, value, onChange, size = 'small' }) => {
  const config = getFieldConfig(fieldName);
  
  switch (config.type) {
    case 'dropdown': {
      const displayValue = getDisplayValue(value, config.options);
      return (
        <FormControl size={size} fullWidth>
          <Select
            value={displayValue}
            onChange={(e) => onChange(e.target.value)}
            displayEmpty
          >
            <MenuItem value="">
              <em>Select {config.label}</em>
            </MenuItem>
            {config.options.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      );
    }
    
    case 'number':
      return (
        <TextField
          type="number"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          size={size}
          fullWidth
        />
      );
    
    case 'date':
      return (
        <TextField
          type="date"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          size={size}
          fullWidth
          InputLabelProps={{ shrink: true }}
        />
      );
    
    default:
      return (
        <TextField
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          size={size}
          fullWidth
        />
      );
  }
};

const VehicleExcelTable = ({
  previewData,
  editRowIdx,
  setEditRowData,
  editRowData,
  onCancelEdit,
  onDeleteRow,
  onEditRow,
  onSaveRow,
  onSendToBackend,
}) => {
  if (!previewData || previewData.length < 2) return null;
  const headers = previewData[0];
  const rows = previewData.slice(1);

  // Check if any row has validation errors
  const hasAnyErrors = rows.some((row) => {
    const errors = row[row.length - 1];
    // Only consider it an error if errors object exists and has properties
    return errors && typeof errors === 'object' && Object.keys(errors).length > 0;
  });





  return (
    <Box mt={3}>
      <Typography variant="subtitle2" mb={1}>
        Preview & Edit:
      </Typography>
      
      {/* Error Summary */}
      {/* {hasAnyErrors && (
        <Box 
          sx={{ 
            mb: 2, 
            p: 2, 
            backgroundColor: '#fff3f3', 
            border: '1px solid #ffcdd2',
            borderRadius: 1,
            borderLeft: '4px solid #d32f2f'
          }}
        >
          <Typography variant="subtitle2" color="#d32f2f" sx={{ mb: 1, fontWeight: 600 }}>
            ⚠ Validation Errors Found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please fix the highlighted errors before saving. Rows with errors are highlighted in red.
          </Typography>
        </Box>
      )} */}
      
      <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              {headers.map((key, idx) => (
                <TableCell key={idx}>{getFieldConfig(key).label}</TableCell>
              ))}
              <TableCell>Actions</TableCell>
              <TableCell>Errors</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
                         {rows.map((row, rIdx) => {
               // Extract errors from the last element of the row (if it exists)
               const errors = row[row.length - 1] && typeof row[row.length - 1] === 'object' ? row[row.length - 1] : null;
               const rowValues = row.slice(0, headers.length);

               // Check if this row has any validation errors
               const hasRowErrors = errors && Object.keys(errors).length > 0;



              return (
                <TableRow 
                  key={rIdx}
                  sx={{
                    backgroundColor: hasRowErrors ? '#fff3f3' : 'inherit',
                    '&:hover': {
                      backgroundColor: hasRowErrors ? '#ffe8e8' : 'inherit',
                    }
                  }}
                >
                  {editRowIdx === rIdx
                    ? headers.map((key, cIdx) => (
                        <TableCell key={cIdx}>
                          <DynamicInputField
                            fieldName={key}
                            value={editRowData[cIdx] ?? ''}
                            onChange={(newValue) => {
                              const updated = [...editRowData];
                              updated[cIdx] = newValue;
                              setEditRowData(updated);
                            }}
                          />
                        </TableCell>
                      ))
                    : headers.map((key, cIdx) => {
                                                 const hasError = errors && errors[key];
                         const cellValue = rowValues[cIdx] ?? '';
                         
                         // Ensure cellValue is a string to prevent React child errors
                         const safeCellValue = typeof cellValue === 'string' ? cellValue : String(cellValue || '');
                        const config = getFieldConfig(key);
                        
                                                 // For dropdown fields, show the label instead of value
                         let displayValue = safeCellValue || '';
                         if (config.type === 'dropdown' && safeCellValue) {
                           const option = config.options.find(opt => 
                             opt.value.toLowerCase() === safeCellValue.toLowerCase() || 
                             opt.label.toLowerCase() === safeCellValue.toLowerCase()
                           );
                           displayValue = option ? option.label : safeCellValue;
                         }
                        
                        return (
                          <TableCell
                            key={cIdx}
                            sx={{
                              color: hasError ? '#d32f2f' : 'inherit',
                              fontWeight: hasError ? 600 : 'inherit',
                              cursor: hasError ? 'help' : 'default',
                              borderLeft: hasError ? '3px solid #d32f2f' : 'none',
                              backgroundColor: hasError ? '#fff5f5' : 'inherit',
                            }}
                          >
                                                                                                                  {hasError ? (
                                <Tooltip 
                                  title={typeof errors[key] === 'string' ? errors[key] : (errors[key] && typeof errors[key] === 'object' ? JSON.stringify(errors[key]) : String(errors[key] || ''))} 
                                  arrow
                                >
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <span style={{ color: '#d32f2f' }}>⚠</span>
                                    <span>{displayValue || ''}</span>
                                  </Box>
                                </Tooltip>
                              ) : (
                                displayValue || ''
                              )}
                          </TableCell>
                        );
                      })}
                  <TableCell>
                    <Box display="flex" gap={1} alignItems="center">
                      {editRowIdx === rIdx ? (
                        <>
                          <IconButton
                            color="primary"
                            onClick={() => onSaveRow(rIdx)}
                            size="small"
                          >
                            <SaveIcon />
                          </IconButton>
                          <IconButton
                            color="secondary"
                            onClick={onCancelEdit}
                            size="small"
                          >
                            <CancelIcon />
                          </IconButton>
                        </>
                      ) : (
                        <>
                          <IconButton
                            color="primary"
                            onClick={() => onEditRow(rIdx)}
                            size="small"
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            onClick={() => onDeleteRow(rIdx)}
                            size="small"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {hasRowErrors ? (
                      <Box sx={{ maxWidth: 200 }}>
                        {Object.entries(errors).filter(([fieldName, errorMessage]) => errorMessage && errorMessage.toString().trim() !== '').map(([fieldName, errorMessage], i) => (
                          <Box 
                            key={i} 
                            sx={{ 
                              color: '#d32f2f', 
                              fontSize: 11, 
                              mb: 0.5,
                              p: 0.5,
                              backgroundColor: '#fff5f5',
                              borderRadius: 1,
                              border: '1px solid #ffcdd2'
                            }}
                          >
                            <strong>{fieldName}:</strong> {typeof errorMessage === 'string' ? errorMessage : (errorMessage && typeof errorMessage === 'object' ? JSON.stringify(errorMessage) : String(errorMessage || ''))}
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <Box sx={{ color: 'green', fontSize: 11, fontStyle: 'italic' }}>
                        ✓ Valid
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <Box mt={2} display="flex" justifyContent="space-between" alignItems="center">
        {hasAnyErrors && (
          <Typography variant="body2" color="error" sx={{ fontStyle: 'italic' }}>
            Please fix all validation errors before saving
          </Typography>
        )}
        <Button
          variant="contained"
          color={hasAnyErrors ? "error" : "success"}
          onClick={onSendToBackend}
          disabled={previewData.length < 2 || hasAnyErrors}
          sx={{ ml: 'auto' }}
        >
          {hasAnyErrors ? 'Fix Errors First' : 'Save All'}
        </Button>
      </Box>
    </Box>
  );
};

export default VehicleExcelTable;
