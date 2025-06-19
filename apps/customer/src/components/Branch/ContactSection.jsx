import React from 'react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { InputField, CountryPhoneInput } from '@tms/shared';

const ContactSection = ({
  formValues,
  onFormChange,
  errors = {},
  touched = {},
  disabled = false,
  title = 'Primary Contact Information',
}) => {
  const { t } = useTranslation('entity');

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
          name="firstName"
          value={formValues.firstName || ''}
          onChange={onFormChange}
          error={touched.firstName && Boolean(errors.firstName)}
          disabled={disabled}
          // required
          helperText={
            touched.firstName && errors.firstName ? errors.firstName : ''
          }
        />
        <InputField
          label={t('Last Name')}
          name="lastName"
          value={formValues.lastName || ''}
          onChange={onFormChange}
          error={touched.lastName && Boolean(errors.lastName)}
          disabled={disabled}
          // required
        />
        <InputField
          label={t('email')}
          name="email"
          value={formValues.email || ''}
          onChange={onFormChange}
          error={touched.email && Boolean(errors.email)}
          disabled={disabled}
          // required
        />
        <CountryPhoneInput
          label={t('phone')}
          name="phone"
          value={formValues.phone || ''}
          onChange={(value) =>
            onFormChange({ target: { name: 'phone', value } })
          }
          error={touched.phone && Boolean(errors.phone)}
          helperText={touched.phone && errors.phone ? errors.phone : ''}
          disabled={disabled}
          // required
        />
        <CountryPhoneInput
          label={t('Alternate Phone Number')}
          name="altPhone"
          value={formValues.altPhone || ''}
          onChange={(value) =>
            onFormChange({ target: { name: 'altPhone', value } })
          }
          disabled={disabled}
        />
      </Box>
    </>
  );
};

export default ContactSection;
