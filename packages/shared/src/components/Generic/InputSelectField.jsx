import React from "react";
import PropTypes from "prop-types";
import { Select, MenuItem, FormControl, FormHelperText } from "@mui/material";

const InputSelectField = ({
  name,
  optionList,
  isError,
  helperText,
  value,
  valueKey = "value",
  labelKey = "label",
  onChange,
  onBlur,
  multiple = false, // New prop
  isDisabled,
}) => {
  const handleChange = (event) => {
    onChange(event); // Pass the event up — your formik should handle it
  };

  return (
    <FormControl error={isError} fullWidth>
      <Select
        fullWidth
        size="small"
        name={name}
        multiple={multiple}
        value={value || (multiple ? [] : "")} // Default empty array for multiple
        onChange={handleChange}
        onBlur={onBlur}
        disabled={isDisabled}
        sx={{ backgroundColor: isDisabled ? "#CACACA" : "#fff" }}
      >
        {optionList?.map((option, index) => {
          const optionValue = option[valueKey] ?? index;
          const optionLabel = option[labelKey] ?? `Option ${index + 1}`;
          return (
            <MenuItem key={optionValue} value={optionValue}>
              {optionLabel}
            </MenuItem>
          );
        })}
      </Select>
      <FormHelperText>{helperText}</FormHelperText>
    </FormControl>
  );
};

InputSelectField.propTypes = {
  name: PropTypes.string.isRequired,
  optionList: PropTypes.arrayOf(PropTypes.object).isRequired,
  isError: PropTypes.bool,
  helperText: PropTypes.string,
  value: PropTypes.any, // Can be string, number, or array (for multiple)
  valueKey: PropTypes.string,
  labelKey: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  onBlur: PropTypes.func,
  multiple: PropTypes.bool,
};

export default InputSelectField;
