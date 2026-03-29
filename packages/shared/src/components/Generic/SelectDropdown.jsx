import React from 'react';
import { FormControl, Select, MenuItem } from '@mui/material';
import PropTypes from 'prop-types';

const SelectDropdown = ({
  value,
  onChange,
  options = [],
  valueKey = 'value',
  labelKey = 'label',
  formControlSx = {},
  dropdownSx = {},
  labelSx = {},
  minWidth = 100,
}) => {
  return (
    <FormControl
      size="small"
      sx={{
        minWidth,
        borderRadius: 2,
        px: { xs: 1, sm: 0.5, md: 0.75 },
        ...formControlSx,
      }}
    >
      <Select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        sx={{
          color: 'primary.main',
          py: { xs: 1, sm: 0.1, md: 0.1 },
          fontSize: { xs: '0.65rem', sm: '0.75rem', md: '0.75rem' },

          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'primary.main',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'primary.main',
          },

          '& .MuiSelect-icon': {
            color: 'primary.main',
          },

          ...dropdownSx,
        }}
      >
        {options.map((option) => (
          <MenuItem
            key={option[valueKey]}
            value={option[valueKey]}
            sx={{
              color: 'primary.main',
              fontSize: { xs: '0.65rem', sm: '0.65rem', md: '0.75rem' },
              ...labelSx,
            }}
          >
            {option[labelKey]}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

SelectDropdown.propTypes = {
  value: PropTypes.any,
  onChange: PropTypes.func.isRequired,
  options: PropTypes.array,
  valueKey: PropTypes.string,
  labelKey: PropTypes.string,
  formControlSx: PropTypes.object,
  dropdownSx: PropTypes.object,
  labelSx: PropTypes.object,
  minWidth: PropTypes.number,
};

export default SelectDropdown;
