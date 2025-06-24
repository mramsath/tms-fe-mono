import React from 'react';
import { Box, TextField, Typography, MenuItem } from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import { useTranslation } from 'react-i18next';

const SelectCustomer = ({ formik, customers }) => {
  const { t } = useTranslation('transportOrder');

  // Use id/customerName for new structure
  const selectedCustomer = customers.find(
    (c) => c.id === formik.values.customerId
  );

  // Branch selection logic
  const branchOptions = selectedCustomer?.branchLocations || [];
  const selectedBranch =
    branchOptions.find((b) => b.id === formik.values.branchId) || null;

  return (
    <Box
      flex={1}
      p={2}
      borderRadius="8px"
      boxShadow={1}
      sx={{ border: '1px solid #E0E0E0' }}
    >
      <Typography variant="subtitle1" gutterBottom>
        {t('orders.customer')}{' '}
        {formik.errors.customerId && (
          <span style={{ color: 'red' }}>(Required)</span>
        )}
      </Typography>
      <Autocomplete
        options={customers}
        getOptionLabel={(option) => option.customerName || ''}
        value={customers.find((c) => c.id === formik.values.customerId) || null}
        onChange={(event, newValue) => {
          formik.setFieldValue('customerId', newValue?.id || '');
          formik.setFieldValue('branchId', ''); // Reset branch when customer changes
        }}
        onBlur={formik.handleBlur}
        renderOption={(props, option) => (
          <li {...props} key={option.id}>
            {option.customerName}
          </li>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder={t('orders.selectCustomer')}
            fullWidth
            name="customerId"
            error={
              formik.touched.customerId && Boolean(formik.errors.customerId)
            }
            helperText={formik.touched.customerId && formik.errors.customerId}
            style={{ backgroundColor: '#FFFFFF', borderRadius: '8px' }}
          />
        )}
      />

      {/* Branch selection */}
      {selectedCustomer && branchOptions.length > 0 && (
        <Box mt={2}>
          <Typography variant="subtitle2" gutterBottom>
            {t('orders.branch')}
          </Typography>
          <TextField
            select
            fullWidth
            name="branchId"
            value={formik.values.branchId || ''}
            onChange={(e) => formik.setFieldValue('branchId', e.target.value)}
            onBlur={formik.handleBlur}
            error={formik.touched.branchId && Boolean(formik.errors.branchId)}
            helperText={formik.touched.branchId && formik.errors.branchId}
            sx={{ backgroundColor: '#FFFFFF', borderRadius: '8px' }}
            placeholder={t('orders.selectBranch')}
          >
            <MenuItem value="">-- {t('orders.selectBranch')} --</MenuItem>
            {branchOptions.map((branch) => (
              <MenuItem key={branch.id} value={branch.id}>
                {branch.branchName}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      )}

      {/* Show branch details if selected */}
      {selectedBranch && (
        <Box mt={2}>
          <Typography variant="subtitle2" gutterBottom>
            {t('orders.branchDetails')}
          </Typography>
          <Box
            p={2}
            bgcolor="#E3F2FD"
            borderRadius="8px"
            border="1px solid #90CAF9"
          >
            <Typography variant="body2">
              <strong>{t('orders.addressInfo')}</strong>
              <br />
              {selectedBranch.addressDTO?.street},{' '}
              {selectedBranch.addressDTO?.area},{' '}
              {selectedBranch.addressDTO?.city},{' '}
              {selectedBranch.addressDTO?.state},{' '}
              {selectedBranch.addressDTO?.postalCode},{' '}
              {selectedBranch.addressDTO?.country}
            </Typography>
            <Typography variant="body2" mt={1}>
              <strong>{t('orders.contactInfo')}</strong>
              <br />
              {selectedBranch.primaryContactDTO?.firstName}{' '}
              {selectedBranch.primaryContactDTO?.lastName}
              <br />
              {selectedBranch.primaryContactDTO?.phoneNumber}
              <br />
              {selectedBranch.primaryContactDTO?.email}
            </Typography>
          </Box>
        </Box>
      )}

      {/* Show main customer address/contact if no branch selected */}
      {selectedCustomer && !selectedBranch && (
        <Box mt={2}>
          <Typography variant="subtitle2" gutterBottom>
            {t('orders.customerDetails')}
          </Typography>
          <Box
            p={2}
            bgcolor="#E3F2FD"
            borderRadius="8px"
            border="1px solid #90CAF9"
          >
            <Typography variant="body2">
              <strong>{t('orders.addressInfo')}</strong>
              <br />
              {selectedCustomer.addressDTO?.street},{' '}
              {selectedCustomer.addressDTO?.area},{' '}
              {selectedCustomer.addressDTO?.city},{' '}
              {selectedCustomer.addressDTO?.state},{' '}
              {selectedCustomer.addressDTO?.postalCode},{' '}
              {selectedCustomer.addressDTO?.country}
            </Typography>
            <Typography variant="body2" mt={1}>
              <strong>{t('orders.contactInfo')}</strong>
              <br />
              {selectedCustomer.primaryContactDTO?.firstName}{' '}
              {selectedCustomer.primaryContactDTO?.lastName}
              <br />
              {selectedCustomer.primaryContactDTO?.phoneNumber}
              <br />
              {selectedCustomer.primaryContactDTO?.email}
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default SelectCustomer;
