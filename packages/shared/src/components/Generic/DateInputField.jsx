import React from 'react';
import { Box, Typography } from '@mui/material';
import { Calendar } from 'primereact/calendar';

const DateInputField = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  required = false,
  dateFormat = 'yy-mm-dd',
  showIcon = true,
  style = {},
  placeholder,
  view = 'date',
  minDate,
  maxDate,
}) => {
  const handleDateChange = (e) => {
    // Create a synthetic event that matches Formik's expected structure
    const syntheticEvent = {
      target: {
        name: name,
        value: e.value,
      },
    };
    onChange(syntheticEvent);
  };

  const handleDateBlur = () => {
    if (onBlur) {
      const syntheticEvent = {
        target: {
          name: name,
        },
      };
      onBlur(syntheticEvent);
    }
  };

  return (
    <Box>
      <Typography variant="subtitle2">
        {label} {required && <span style={{ color: 'red' }}>(Required)</span>}
      </Typography>
      <Calendar
        value={value}
        onChange={handleDateChange}
        onBlur={handleDateBlur}
        dateFormat={dateFormat}
        showIcon={showIcon}
        style={{
          width: '100%',
          height: '40px',
          ...style,
        }}
        placeholder={placeholder}
        inputStyle={{
          width: '100%',
          height: '40px',
          border: error ? '1px solid red' : '1px solid #ccc',
          borderRadius: '4px',
          padding: '8px 12px',
        }}
        view={view}
        minDate={minDate}
        maxDate={maxDate}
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
