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
  FormControl
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import Tooltip from '@mui/material/Tooltip';

// Driver options for dropdowns
const drivingLicenseTypes = [
  { label: "Learner's Permit", value: 'learners_permit' },
  { label: 'Motorcycle License', value: 'motorcycle' },
  { label: 'Light Motor Vehicle (LMV)', value: 'lmv' },
  { label: 'Heavy Motor Vehicle (HMV)', value: 'hmv' },
  { label: "Commercial Driver's License (CDL)", value: 'cdl' },
  { label: 'Passenger Vehicle License', value: 'passenger_vehicle' },
  { label: 'Tractor License', value: 'tractor' },
  { label: 'Bus Driver License', value: 'bus' },
  { label: 'Taxi Driver License', value: 'taxi' },
  { label: 'International Driving Permit (IDP)', value: 'idp' },
];

const genderList = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
];

const statusList = [
  { label: 'Active', value: true },
  { label: 'Inactive', value: false },
];

const eligibleVehicles = [
  { label: 'Sedan', value: 'sedan' },
  { label: 'SUV', value: 'suv' },
  { label: 'Hatchback', value: 'hatchback' },
  { label: 'Convertible', value: 'convertible' },
  { label: 'Coupe', value: 'coupe' },
  { label: 'Minivan', value: 'minivan' },
  { label: 'Pickup Truck', value: 'pickup_truck' },
  { label: 'Electric', value: 'electric' },
  { label: 'Hybrid', value: 'hybrid' },
  { label: 'Motorcycle', value: 'motorcycle' },
  { label: 'Van', value: 'van' },
  { label: 'Wagon', value: 'wagon' },
];

const healthConditions = [
  { label: 'Healthy', value: 'healthy' },
  { label: 'Unhealthy', value: 'unhealthy' },
];

const bloodGroups = [
  { label: 'A+', value: 'A+' },
  { label: 'A-', value: 'A-' },
  { label: 'B+', value: 'B+' },
  { label: 'B-', value: 'B-' },
  { label: 'AB+', value: 'AB+' },
  { label: 'AB-', value: 'AB-' },
  { label: 'O+', value: 'O+' },
  { label: 'O-', value: 'O-' },
];

// Field configuration mapping
const fieldConfig = {
  'firstName': { type: 'text', label: 'First Name' },
  'lastName': { type: 'text', label: 'Last Name' },
  'dateOfBirth': { type: 'date', label: 'Date of Birth' },
  'nationalId': { type: 'text', label: 'National ID' },
  'gender': { type: 'dropdown', options: genderList, label: 'Gender' },
  'bloodGroup': { type: 'dropdown', options: bloodGroups, label: 'Blood Group' },
  'licenseNumber': { type: 'text', label: 'License Number' },
  'licenseValidity': { type: 'date', label: 'License Validity' },
  'licenseType': { type: 'dropdown', options: drivingLicenseTypes, label: 'License Type' },
  'primaryPhoneNumber': { type: 'text', label: 'Primary Phone' },
  'secondaryPhoneNumber': { type: 'text', label: 'Secondary Phone' },
  'email': { type: 'text', label: 'Email' },
  'address': { type: 'text', label: 'Address' },
  'vehicleCategories': { type: 'dropdown', options: eligibleVehicles, label: 'Vehicle Categories' },
  'hireDate': { type: 'date', label: 'Hire Date' },
  'healthCondition': { type: 'dropdown', options: healthConditions, label: 'Health Condition' },
  'active': { type: 'dropdown', options: statusList, label: 'Status' },
};

// Helper function to get field configuration
const getFieldConfig = (fieldName) => {
  return fieldConfig[fieldName] || { type: 'text', label: fieldName };
};

// Helper function to get display value for dropdown fields
const getDisplayValue = (value, options) => {
  if (!value && value !== false) return '';
  const option = options.find(opt => {
    const optValue = String(opt.value).toLowerCase();
    const optLabel = String(opt.label).toLowerCase();
    const inputValue = String(value).toLowerCase();
    return optValue === inputValue || optLabel === inputValue;
  });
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
    
    case 'date':
      return (
        <TextField
          type="date"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          size={size}
          fullWidth
          InputLabelProps={{ shrink: true }}
          inputProps={{
            ...(fieldName === 'dateOfBirth' ? { max: new Date().toISOString().split('T')[0] } : {}),
            ...(fieldName === 'hireDate' ? { min: new Date().toISOString().split('T')[0] } : {}),
          }}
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

const DriverExcelTable = ({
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
      <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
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
                        
                        const safeCellValue = typeof cellValue === 'string' ? cellValue : String(cellValue || '');
                        const config = getFieldConfig(key);
                        
                        let displayValue = safeCellValue || '';
                        if (config.type === 'dropdown' && (safeCellValue || safeCellValue === false)) {
                          const option = config.options.find(opt => {
                            const optValue = String(opt.value).toLowerCase();
                            const optLabel = String(opt.label).toLowerCase();
                            const inputValue = String(safeCellValue).toLowerCase();
                            return optValue === inputValue || optLabel === inputValue;
                          });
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
                              <Tooltip title={typeof errors[key] === 'string' ? errors[key] : JSON.stringify(errors[key])} arrow>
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
                    {errors && Object.values(errors).length > 0 ? (
                      <Box sx={{ maxWidth: 200 }}>
                        {Object.entries(errors).map(([fieldName, errorMessage], i) => (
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
                            <strong>{fieldName}:</strong> {typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage)}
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
            Please fix all validation errors before saving. Warnings can be ignored.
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

export default DriverExcelTable;