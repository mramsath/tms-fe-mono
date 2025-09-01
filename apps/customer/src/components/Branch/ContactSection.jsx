import React from 'react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { InputField, CountryPhoneInput } from '@tms/shared';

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
    // Clean the value - if it's just the country code or empty, use empty string
    let cleanValue = value;
    if (!value || value === '+94' || value === '+94 ') {
      cleanValue = '';
    }
    
    // Create a synthetic event to match the expected format
    const syntheticEvent = {
      target: {
        name: fieldName,
        value: cleanValue,
      },
    };
    onFormChange(syntheticEvent);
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
          error={touched.branchPhone && Boolean(errors.branchPhone)}
          helperText={
            touched.branchPhone && errors.branchPhone ? errors.branchPhone : ''
          }
          required={false}
          disabled={disabled}
        />
        <CountryPhoneInput
          label={t('Alternate Phone Number')}
          name="branchAltPhone"
          value={formValues.branchAltPhone || ''}
          onChange={handlePhoneChange('branchAltPhone')}
          error={touched.branchAltPhone && Boolean(errors.branchAltPhone)}
          helperText={
            touched.branchAltPhone && errors.branchAltPhone
              ? errors.branchAltPhone
              : ''
          }
          disabled={disabled}
        />
      </Box>
    </>
  );
};

export default ContactSection;
