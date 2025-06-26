import React from 'react';
import { Box, TextField, Typography } from '@mui/material';

const InputField = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  helperText,
  required = false,
  allowPhoneOnly = false,
  allowOnlyNumbers = false, // NEW PROP
  disabled = false,
  placeholder
}) => {
  const allowOnlyPhoneCharacters = (e) => {
    const allowedChars = /^[0-9+]+$/;
    if (
      e.key.length === 1 &&
      !allowedChars.test(e.key)
    ) {
      e.preventDefault();
    }
  };

  // Only allow digits for numbers
  const allowOnlyNumberCharacters = (e) => {
    if (
      e.key.length === 1 &&
      !/[0-9]/.test(e.key)
    ) {
      e.preventDefault();
    }
  };

  return (
    <Box>
      <Typography variant="subtitle2">
        {label} {required && <span style={{ color: 'red' }}>(Required)</span>}
      </Typography>
      <TextField
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        error={error}
        helperText={helperText}
        size="small"
        fullWidth
        sx={{
          '& .MuiInputBase-input': {
            backgroundColor: '#fff',
            borderRadius: '4px',
          },
        }}
        onKeyDown={
          allowPhoneOnly
            ? allowOnlyPhoneCharacters
            : allowOnlyNumbers
            ? allowOnlyNumberCharacters
            : undefined
        }
        inputProps={{
          inputMode: allowPhoneOnly
            ? 'tel'
            : allowOnlyNumbers
            ? 'numeric'
            : undefined,
          pattern: allowPhoneOnly
            ? '[0-9+]*'
            : allowOnlyNumbers
            ? '[0-9]*'
            : undefined,
        }}
        placeholder={placeholder}
        disabled={disabled}
      />
    </Box>
  );
};

export default InputField;
