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
    case 'dropdown':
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

  const hasAnyErrors = rows.some(
    (row) => row[row.length - 1] && Object.keys(row[row.length - 1]).length > 0
  );

  return (
    <Box mt={3}>
      <Typography variant="subtitle2" mb={1}>
        Preview & Edit:
      </Typography>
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
              const errors = row[row.length - 1] || {};
              const rowValues = row.slice(0, headers.length);

              return (
                <TableRow key={rIdx}>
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
                        const config = getFieldConfig(key);
                        
                        // For dropdown fields, show the label instead of value
                        let displayValue = cellValue;
                        if (config.type === 'dropdown') {
                          const option = config.options.find(opt => 
                            opt.value.toLowerCase() === cellValue.toLowerCase() || 
                            opt.label.toLowerCase() === cellValue.toLowerCase()
                          );
                          displayValue = option ? option.label : cellValue;
                        }
                        
                        return (
                          <TableCell
                            key={cIdx}
                            sx={{
                              color: hasError ? 'red' : 'inherit',
                              fontWeight: hasError ? 600 : 'inherit',
                              cursor: hasError ? 'help' : 'default',
                            }}
                          >
                            {hasError ? (
                              <Tooltip title={errors[key]}>
                                <span>{displayValue}</span>
                              </Tooltip>
                            ) : (
                              displayValue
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
                    {errors && Object.values(errors).length > 0
                      ? Object.values(errors).map((err, i) => (
                          <div key={i} style={{ color: 'red', fontSize: 12 }}>
                            {err}
                          </div>
                        ))
                      : null}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <Box mt={2} display="flex" justifyContent="flex-end">
        <Button
          variant="contained"
          color="success"
          onClick={onSendToBackend}
          disabled={previewData.length < 2 || hasAnyErrors}
        >
          Save All
        </Button>
      </Box>
    </Box>
  );
};

export default VehicleExcelTable;
