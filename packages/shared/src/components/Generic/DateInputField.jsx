import React from "react";
import { Box, Typography } from "@mui/material";
import { Calendar } from "primereact/calendar";

const DateInputField = ({ 
  label, 
  name, 
  value, 
  onChange, 
  error, 
  required = false, 
  dateFormat = "yy-mm-dd", 
  showIcon = true, 
  style = {}, 
  placeholder 
}) => {
  return (
    <Box>
      <Typography variant="subtitle2">
        {label} {required && <span style={{ color: "red" }}>(Required)</span>}
      </Typography>
      <Calendar
        value={value}
        onChange={(e) => onChange(name, e.value)}
        dateFormat={dateFormat}
        showIcon={showIcon}
        style={{
          width: "100%",
          height: "40px",
          ...style,
        }}
        placeholder={placeholder}
        on
      />
      {error && (
        <Typography variant="caption" color="error">
          {error}
        </Typography>
      )}
    </Box>
  );
};

export default DateInputField;