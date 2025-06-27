import React from 'react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { InputField, CountryPhoneInput } from '@tms/shared';

const validatePhoneNumber = (phone) => {
  // Example: Sri Lanka (+94) expects 9 digits after +94
  // Adjust/add more country rules as needed
  if (!phone) return true;
  // Match +94 followed by exactly 9 digits
  if (phone.startsWith('+94')) {
    return /^\+94\d{9}$/.test(phone);
  }
  // Add more country-specific rules here if needed
  // Default: allow if it starts with + and has 10-15 digits total
  return /^\+\d{10,15}$/.test(phone);
};

const ContactSection = ({
  formValues,
  onFormChange,
  onBlur,
  errors = {},
  touched = {},
  disabled = false,
  title = 'Primary Contact Information',
}) => {
  const { t } = useTranslation('entity');

  const handlePhoneChange = (fieldName) => (value) => {
    let error = '';
    if (!validatePhoneNumber(value)) {
      error = 'Invalid phone number format or length for selected country';
    }
    // Create a synthetic event to match the expected format
    const syntheticEvent = {
      target: {
        name: fieldName,
        value: value,
      },
    };
    onFormChange(syntheticEvent);
    // Optionally, you can call onBlur or set error state here if needed
    // For simplicity, we show error via helperText below
  };

  return (
    <>
      <Typography fontWeight="bold" variant="h7" mt={2}>
        {title}
      </Typography>
      <Box
        display="grid"
        gridTemplateColumns={{ xs: '1fr', sm: 'repeat(3,1fr)' }}
        gap={2}
        mt={2}
      >
        <InputField
          label={t('First Name')}
          name="branchFirstName"
          value={formValues.branchFirstName || ''}
          onChange={onFormChange}
          error={touched.branchFirstName && Boolean(errors.branchFirstName)}
          disabled={disabled}
          helperText={
            touched.branchFirstName && errors.branchFirstName
              ? errors.branchFirstName
              : ''
          }
        />
        <InputField
          label={t('Last Name')}
          name="branchLastName"
          value={formValues.branchLastName || ''}
          onChange={onFormChange}
          onBlur={onBlur}
          error={touched.branchLastName && Boolean(errors.branchLastName)}
          disabled={disabled}
        />
        <InputField
          label={t('email')}
          name="branchEmail"
          value={formValues.branchEmail || ''}
          onChange={onFormChange}
          onBlur={onBlur}
          error={touched.branchEmail && Boolean(errors.branchEmail)}
          helperText={
            touched.branchEmail && errors.branchEmail ? errors.branchEmail : ''
          }
          disabled={disabled}
        />
        <CountryPhoneInput
          label={t('phone')}
          name="branchPhone"
          value={formValues.branchPhone || ''}
          onChange={handlePhoneChange('branchPhone')}
          error={
            (touched.branchPhone && Boolean(errors.branchPhone)) ||
            (touched.branchPhone &&
              !!formValues.branchPhone &&
              !validatePhoneNumber(formValues.branchPhone))
          }
          helperText={
            touched.branchPhone && errors.branchPhone
              ? errors.branchPhone
              : touched.branchPhone &&
                !!formValues.branchPhone &&
                !validatePhoneNumber(formValues.branchPhone)
              ? t('Invalid phone number format')
              : ''
          }
          required={false}
          disabled={disabled}
        />
        <CountryPhoneInput
          label={t('Alternate Phone Number')}
          name="branchAltPhone"
          value={formValues.branchAltPhone || ''}
          onChange={handlePhoneChange('branchAltPhone')}
          error={
            (touched.branchAltPhone && Boolean(errors.branchAltPhone)) ||
            (touched.branchAltPhone &&
              !!formValues.branchAltPhone &&
              !validatePhoneNumber(formValues.branchAltPhone))
          }
          helperText={
            touched.branchAltPhone && errors.branchAltPhone
              ? errors.branchAltPhone
              : touched.branchAltPhone &&
                !!formValues.branchAltPhone &&
                !validatePhoneNumber(formValues.branchAltPhone)
              ? t('Invalid phone number format')
              : ''
          }
          disabled={disabled}
        />
      </Box>
    </>
  );
};

export default ContactSection;
