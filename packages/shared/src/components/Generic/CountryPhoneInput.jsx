import React from 'react';
import { PhoneInput } from 'react-international-phone';
// import 'react-international-phone/style.css';
import { Box, Typography } from '@mui/material';

const CountryPhoneInput = ({
  name,
  style = { width: '100%' },
  onChange,
  onBlur,
  value,
  label,
  required = false,
  error,
  helperText,
  language = 'en',
  ...rest
}) => {
  return (
    <Box>
      {label && (
        <Typography variant="subtitle2" gutterBottom>
          {label} {required && <span style={{ color: 'red' }}>(Required)</span>}
        </Typography>
      )}
      <PhoneInput
        style={{
          ...style,
          direction: language === 'ar' ? 'rtl' : 'ltr',
          display: 'flex',
          flexDirection: language === 'ar' ? 'row-reverse' : 'row',
        }}
        inputProps={{
          name: name,
          onBlur: onBlur,
          error: error,
          helperText: helperText,
          style: {
            textAlign: language === 'ar' ? 'right' : 'left',
            width: '100%',
          },
          ...rest,
        }}
        defaultCountry="lk"
        containerStyle={{
          width: '100%',
          display: 'flex',
          flexDirection: language === 'ar' ? 'row-reverse' : 'row',
          border: '1px solid #ccc',
          borderRadius: '10px',
          overflow: 'hidden',
        }}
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
          dropdownStyleProps: {
            width: '250px',
            listStyle: {
              maxHeight: '250px',
            },
          },
        }}
        inputStyle={{
          backgroundColor: 'white',
          width: '100%',
          height: '47px',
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
    </Box>
  );
};

export default CountryPhoneInput;
