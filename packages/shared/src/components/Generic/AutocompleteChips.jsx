import React from "react";
import { Autocomplete, TextField, Typography, Chip, Box } from "@mui/material";

const AutocompleteChips = ({
  label,
  options = [],
  value,
  onChange,
  onBlur,
  name,
  placeholder = "",
  error = false,
  required = false,
  disabled = false,
}) => {
  // Auto-detect the best property to use for display text
  const getDisplayText = (option) => {
    if (!option) return "";
    if (typeof option === 'string') return option;
    if (typeof option === 'number') return String(option);
    
    return option.label || 
           option.name || 
           option.title || 
           option.text || 
           option.displayName ||
           option.description ||
           String(option.value) || 
           String(option);
  };

  // Auto-generate unique key for each option
  const getOptionKey = (option) => {
    if (typeof option === 'string' || typeof option === 'number') return option;
    
    return option.value || 
           option.id || 
           option.key || 
           option.code ||
           getDisplayText(option);
  };

  // Handle onChange to work with Formik
  const handleAutocompleteChange = (event, newValue) => {
    const syntheticEvent = {
      target: {
        name: name,
        value: newValue
      }
    };
    onChange(syntheticEvent);
  };

  // Function to check if two options are equal
  const isOptionEqualToValue = (option, value) => {
    if (!option || !value) return option === value;
    
    if (typeof option === 'string' || typeof option === 'number') {
      return option === value;
    }
    
    return option.value === value.value || option === value;
  };

  return (
    <div>
      <Typography variant="body2">
        {label} {required && <span style={{ color: "red" }}>(Required)</span>}
      </Typography>
      <Autocomplete
        options={options}
        getOptionLabel={getDisplayText}
        value={value || null}
        onChange={handleAutocompleteChange}
        onBlur={onBlur}
        isOptionEqualToValue={isOptionEqualToValue}
        renderOption={(props, option) => (
          <li {...props} key={getOptionKey(option)}>
            {getDisplayText(option)}
          </li>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            name={name}
            placeholder={!value ? placeholder : ""}
            size="small"
            fullWidth
            error={error}
            disabled={disabled}
            sx={{
              "& .MuiInputBase-input": {
                backgroundColor: "#fff",
                borderRadius: "4px",
              },
            }}
            InputProps={{
              ...params.InputProps,
              startAdornment: value ? (
                <Box display="flex" alignItems="center" gap={1}>
                  <Chip
                    label={getDisplayText(value)}
                    color="primary"
                    onDelete={!disabled ? () => handleAutocompleteChange(null, null) : undefined}
                  />
                </Box>
              ) : null,
              readOnly: value ? true : false,
            }}
            inputProps={{
              ...params.inputProps,
              value: value ? "" : params.inputProps.value,
            }}
          />
        )}
        disabled={disabled}
        sx={{ bgcolor: "#FFFFFF" }}
      />
    </div>
  );
};

export default AutocompleteChips;