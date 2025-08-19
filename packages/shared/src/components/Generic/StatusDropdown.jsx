import React from 'react';
import { Select, MenuItem } from '@mui/material';

const StatusDropdown = ({ value, onChange, options, sx }) => {
  return (
    <Select
      value={value}
      onChange={onChange}
      sx={{
        width: '100%',
        backgroundColor: '#ffffff',
        color: '#0056b3',
        borderRadius: '4px',
        height: '38px',
        fontSize: '12px',
        ...sx, // Allow overriding styles
      }}
    >
      {options.map(({ status, count }, index) => (
        <MenuItem key={index} value={status}>
          {status}
          {count !== undefined && count !== null ? ` (${count})` : ''}
        </MenuItem>
      ))}
    </Select>
  );
};

export default StatusDropdown;
