import React from 'react';
import {
  TextField,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
import { getFieldConfig } from '../../utils/vehicleUtils';
import { getDisplayValue } from '../../validation/vehicleValidation';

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

export default DynamicInputField;
