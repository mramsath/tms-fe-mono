import React from "react";
import { Autocomplete, TextField, Typography, Chip, Box } from "@mui/material";

const AutocompleteField = ({
  label,
  options = [],
  value,
  onChange,
  onBlur,
  getOptionLabel = (option) => option.name || "",
  renderOption = (props, option) => (
    <li {...props} key={option.id}>
      {option.name}
    </li>
  ),
  placeholder = "",
  error = false,
  required = false,
  disabled = false,
  showChipInBox = false, // Prop to control chip rendering
}) => {
  return (
    <div>
      <Typography variant="body2">
        {label} {required && <span style={{ color: "red" }}>(Required)</span>}
      </Typography>
      <Autocomplete
        options={options}
        getOptionLabel={getOptionLabel}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        renderOption={renderOption}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder={!showChipInBox || !value ? placeholder : ""} // Hide placeholder when chip is displayed
            size="small"
            fullWidth
            error={error}
            disabled={disabled}
            sx={{
              "& .MuiInputBase-input": {
                backgroundColor: "#fff",
                borderRadius: "4px",
                display: "flex",
                alignItems: "center",
              },
            }}
            InputProps={{
              ...params.InputProps,
              startAdornment: showChipInBox && value ? (
                <Box display="flex" alignItems="center" gap={1}>
                  <Chip
                    label={getOptionLabel(value)}
                    color="primary"
                    onDelete={!disabled ? () => onChange(null, null) : undefined} // Add delete functionality
                  />
                </Box>
              ) : null,
              readOnly: showChipInBox && value ? true : false, // Prevent text input when chip is displayed
            }}
            inputProps={{
              ...params.inputProps,
              value: showChipInBox && value ? "" : params.inputProps.value, // Clear plain text when chip is displayed
            }}
          />
        )}
        disabled={disabled}
        sx={{ bgcolor: "#FFFFFF" }}
      />
    </div>
  );
};

export default AutocompleteField;