import React from 'react';
import { Box, Typography, Paper, Divider } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { InputField, CountryPhoneInput } from '@tms/shared';

const ContactSection = ({
  formValues,
  onFormChange,
  errors = {},
  touched = {},
  disabled = false,
  title = 'Primary Contact Information',
  showTitle = true,
}) => {
  const { t } = useTranslation('entity');

  return (
    <Paper 
      elevation={0} 
      sx={{ 
        p: 2.5,
        border: '1px solid', 
        borderColor: 'divider',
        borderRadius: 2 
      }}
    >
      {/* Name Fields */}
      <Box mb={3}>
        <Box
          display="grid"
          gridTemplateColumns={{ 
            xs: '1fr', 
            sm: '1fr 1fr'
          }}
          gap={2}
        >
          <InputField
            label={t('First Name')}
            name="firstName"
            value={formValues.firstName || ''}
            onChange={onFormChange}
            error={touched.firstName && Boolean(errors.firstName)}
            helperText={touched.firstName && errors.firstName ? errors.firstName : ''}
            disabled={disabled}
            required
            size="small"
          />
          <InputField
            label={t('Last Name')}
            name="lastName"
            value={formValues.lastName || ''}
            onChange={onFormChange}
            error={touched.lastName && Boolean(errors.lastName)}
            helperText={touched.lastName && errors.lastName ? errors.lastName : ''}
            disabled={disabled}
            required
            size="small"
          />
        </Box>
      </Box>

      {/* Contact Fields */}
      <Box mb={3}>
        <Box
          display="grid"
          gridTemplateColumns={{ 
            xs: '1fr', 
            sm: '1fr 1fr'
          }}
          gap={2}
        >
          <InputField
            label={t('email')}
            name="email"
            value={formValues.email || ''}
            onChange={onFormChange}
            error={touched.email && Boolean(errors.email)}
            helperText={touched.email && errors.email ? errors.email : ''}
            disabled={disabled}
            required
            size="small"
            type="email"
            placeholder="example@company.com"
          />
          <InputField
            label={t('phone')}
            name="phone"
            value={formValues.phone || ''}
            onChange={onFormChange}
            error={touched.phone && Boolean(errors.phone)}
            helperText={touched.phone && errors.phone ? errors.phone : ''}
            disabled={disabled}
            required
            size="small"
            type="tel"
            placeholder="+1 (555) 000-0000"
          />
        </Box>
      </Box>
      
      {/* Alternate Phone */}
      <Box>
        <Box
          display="grid"
          gridTemplateColumns={{ 
            xs: '1fr', 
            sm: '1fr 1fr'
          }}
          gap={2}
        >
          <InputField
            label={t('Alternate Phone Number')}
            name="altPhone"
            value={formValues.altPhone || ''}
            onChange={onFormChange}
            error={touched.altPhone && Boolean(errors.altPhone)}
            helperText={touched.altPhone && errors.altPhone ? errors.altPhone : ''}
            disabled={disabled}
            size="small"
            type="tel"
            placeholder="+1 (555) 000-0000 (optional)"
          />
          {/* Empty div to maintain 2-column layout */}
          <Box />
        </Box>
      </Box>
    </Paper>
  );
};

export default ContactSection;
