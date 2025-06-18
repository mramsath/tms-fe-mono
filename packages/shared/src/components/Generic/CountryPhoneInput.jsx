import React from 'react';
import { PhoneInput } from 'react-international-phone';
// import 'react-international-phone/style.css';
import { Box, Typography } from '@mui/material';

const CountryPhoneInput = ({
  name,
  onChange,
  onBlur,
  value,
  label,
  required = false,
  error,
  helperText,
}) => {
  return (
    <Box>
      {label && (
        <Typography variant="subtitle2">
          {label} {required && <span style={{ color: 'red' }}>(Required)</span>}
        </Typography>
      )}
      <PhoneInput
        inputProps={{
          name: name,
          onBlur: onBlur,
          onError: error,
          style: {
            width: '100%',
          },
        }}
        defaultCountry="lk"
        className={error ? 'phone-error-outline' : ''}
        countrySelectorStyleProps={{
          buttonContentWrapperStyle: {
            width: '65px',
            minWidth: '65px',
            paddingLeft: '8px',
            paddingRight: '8px',
          },
          buttonStyle: {
            background: '#f5f5f5',
            padding: 0,
            fontSize: '14px',
            border: 'none',
            borderRadius: 0,
          },
        }}
        inputStyle={{
          backgroundColor: 'white',
          width: '100%',
          // height: '47px',
          padding: '0 12px',
          fontSize: '14px',
          border: 'none',
          outline: 'none',
          borderRadius: 0,
        }}
        onChange={onChange}
        value={value}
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
