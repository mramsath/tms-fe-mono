import React, { useState } from 'react';
import { PhoneInput } from 'react-international-phone';
// import 'react-international-phone/style.css';
import { Box, Typography, useTheme } from '@mui/material';

const CountryPhoneInput = ({
  name,
  onChange,
  onBlur,
  value,
  label,
  required = false,
  error,
  helperText,
  disabled = false,
}) => {
  const [country, setCountry] = useState('lk');
  const theme = useTheme();

  // Helper to get formatted value with max 10 digits for LK
  const getSriLankaValue = (phone) => {
    if (!phone || phone.trim() === '') {
      return '';
    }
    
    const match = phone.match(/^(\+94)(.*)$/);
    if (match) {
      const prefix = match[1];
      const local = match[2].replace(/\D/g, '').slice(0, 10);
      return prefix + (local ? ' ' + local : '');
    }
    return phone.replace(/\D/g, '').slice(0, 10);
  };

  const handleChange = (phone, countryData) => {
    let newValue = phone;
    if (country === 'lk') {
      newValue = getSriLankaValue(phone);
    }
    
    // If the value is just the country code or empty, pass empty string
    if (!newValue || newValue === '+94' || newValue === '+94 ') {
      newValue = '';
    }
    
    onChange(newValue, countryData);
  };

  // Always pass trimmed value to input for LK
  const displayValue = country === 'lk' ? getSriLankaValue(value || '') : (value || '');

  // Set background and text color based on theme mode
  const inputBgColor = disabled
    ? theme.palette.action.disabledBackground
    : theme.palette.mode === 'dark'
    ? theme.palette.background.paper
    : '#fff';
  const inputTextColor = theme.palette.text.primary;
  const selectorBgColor =
    theme.palette.mode === 'dark' ? theme.palette.background.paper : '#f5f5f5';
  const selectorTextColor = theme.palette.text.primary;

  return (
    <Box>
      {label && (
        <Typography variant="subtitle2">
          {label} {required && <span style={{ color: 'red' }}>(Required)</span>}
        </Typography>
      )}
      <PhoneInput
        disabled={disabled}
        inputProps={{
          name: name,
          onBlur: onBlur,
          onError: error,
          style: {
            width: '100%',
            backgroundColor: inputBgColor,
            color: inputTextColor,
          },
          maxLength:
            country === 'lk'
              ? displayValue.startsWith('+94')
                ? 14
                : 10 // +94 + space + 10 digits
              : undefined,
          disabled: disabled,
        }}
        defaultCountry="lk"
        country={country}
        onCountryChange={setCountry}
        className={error ? 'phone-error-outline' : ''}
        countrySelectorStyleProps={{
          buttonContentWrapperStyle: {
            width: '65px',
            minWidth: '65px',
            paddingLeft: '8px',
            paddingRight: '8px',
            background: selectorBgColor,
            color: selectorTextColor,
          },
          buttonStyle: {
            background: selectorBgColor,
            color: selectorTextColor,
            padding: 0,
            fontSize: '14px',
            border: 'none',
            borderRadius: 0,
          },
        }}
        inputStyle={{
          backgroundColor: inputBgColor,
          color: inputTextColor,
          width: '100%',
          // height: '47px',
          padding: '0 12px',
          fontSize: '14px',
          border: 'none',
          outline: 'none',
          borderRadius: 0,
        }}
        onChange={handleChange}
        value={displayValue}
      />
      {error && helperText && (
        <Typography variant="caption" color="error">
          {helperText}
        </Typography>
      )}
      <style>
        {`
          .phone-error-outline {
            border: 1px solid red !important;
            border-radius: 4px !important;
          }
        `}
      </style>
    </Box>
  );
};

export default CountryPhoneInput;
