import React, { useState } from 'react';
import { Box, TextField, Typography, useTheme, IconButton, InputAdornment } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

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
  type,
  disabled = false,
  placeholder,
}) => {
  const theme = useTheme();

  const allowOnlyPhoneCharacters = (e) => {
    const allowedChars = /^[0-9+]+$/;
    if (e.key.length === 1 && !allowedChars.test(e.key)) {
      e.preventDefault();
    }
  };

  // Only allow digits for numbers
  const allowOnlyNumberCharacters = (e) => {
    if (e.key.length === 1 && !/[0-9]/.test(e.key)) {
      e.preventDefault();
    }
  };

  // Set background and text color based on theme mode
  const [showPassword, setShowPassword] = useState(false);

  const inputBgColor = disabled
    ? theme.palette.action.disabledBackground
    : theme.palette.mode === 'dark'
    ? theme.palette.background.paper
    : '#fff';
  const inputTextColor = theme.palette.text.primary;

  const handleToggleShowPassword = () => {
    setShowPassword((prev) => !prev);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const resolvedType = type === 'password' ? (showPassword ? 'text' : 'password') : type;

  return (
    <Box>
      <Typography variant="subtitle2">
        {label} {required && <span style={{ color: 'red' }}>(Required)</span>}
      </Typography>
      <TextField
        type={resolvedType}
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
            backgroundColor: inputBgColor,
            color: inputTextColor,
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
        InputProps={
          type === 'password'
            ? {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={handleToggleShowPassword}
                      onMouseDown={handleMouseDownPassword}
                      edge="end"
                      size="small"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }
            : undefined
        }
        placeholder={placeholder}
        disabled={disabled}
      />
    </Box>
  );
};

export default InputField;
