import React from 'react';
import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { USER_ROLE_FILTER_OPTIONS } from './userRoleFilterUtils';

const UserRoleFilterSelect = ({ value, onChange, sx = {} }) => (
  <FormControl size="small" sx={{ minWidth: 160, ...sx }}>
    <InputLabel id="user-role-filter-label">Filter by role</InputLabel>
    <Select
      labelId="user-role-filter-label"
      label="Filter by role"
      value={value || 'ALL'}
      onChange={(event) => onChange(event.target.value)}
    >
      {USER_ROLE_FILTER_OPTIONS.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </Select>
  </FormControl>
);

export default UserRoleFilterSelect;
