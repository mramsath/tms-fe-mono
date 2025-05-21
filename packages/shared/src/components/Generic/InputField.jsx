import React from "react";
import { Box, TextField, Typography } from "@mui/material";

const InputField = ({ label, name, value, onChange, onBlur, error, required = false, disabled=false, placeholder }) => {
  return (
    <Box>
      <Typography variant="subtitle2">
        {label} {required && <span style={{ color: "red" }}>(Required)</span>}
      </Typography>
      <TextField
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        error={error}
        size="small"
        fullWidth
        sx={{
          "& .MuiInputBase-input": {
            backgroundColor: "#fff",
            borderRadius: "4px",
          },
        }}
        placeholder={placeholder}
        disabled={disabled}
      />
    </Box>
  );
};

export default InputField;