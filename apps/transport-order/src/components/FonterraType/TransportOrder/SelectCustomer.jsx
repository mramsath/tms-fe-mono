import React from 'react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { AutocompleteField, InputField } from '@tms/shared';

const SelectCustomer = ({ formik, customers }) => {
  const { t } = useTranslation('transportOrder');

  // Use id/customerName for new structure
  const selectedCustomer = customers[0];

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
      {/* <AutocompleteField
        label={t('orders.customer')}
        name="customerId"
        options={customers}
        value={formik.values.customerId}
        onChange={(_, value) => {
          formik.setFieldValue('customerId', value || '');
          formik.setFieldValue('branchId', ''); // Reset branch when customer changes
        }}
        size="medium"
        onBlur={formik.handleBlur}
        error={formik.touched.customerId && Boolean(formik.errors.customerId)}
        helperText={formik.touched.customerId && formik.errors.customerId}
        required
        placeholder={t('orders.selectCustomer')}
        labelKey="customerName"
        valueKey="id"
        renderOption={(props, option) => (
          <li {...props} key={option.id}>
            {option.customerName}
          </li>
        )}
      /> */}
      <InputField
        label={t('orders.customer')}
        name="customerId"
        value={selectedCustomer?.customerName}
        disabled
      />

      {/* Branch selection as AutocompleteField */}
      {selectedCustomer && branchOptions.length > 0 && (
        <Box mt={2}>
          <AutocompleteField
            label={t('orders.outlet')}
            name="branchId"
            options={branchOptions}
            value={formik.values.branchId}
            onChange={(_, value) => {
              formik.setFieldValue('customerId', selectedCustomer.id);
              formik.setFieldValue('branchId', value || '');
              formik.setFieldValue('deliveryLocationId', value || '');
            }}
            size="medium"
            onBlur={formik.handleBlur}
            error={formik.touched.branchId && Boolean(formik.errors.branchId)}
            helperText={formik.touched.branchId && formik.errors.branchId}
            required
            placeholder={t('orders.selectBranch')}
            labelKey="branchName"
            valueKey="id"
            renderOption={(props, option) => (
              <li {...props} key={option.id}>
                {option.branchName}
              </li>
            )}
          />
        </Box>
      )}

      {selectedCustomer && branchOptions.length === 0 && (
        <Box mt={2}>
          <Typography variant="body2" color="#d32f2f">
            {t('orders.noBranchesAvailable')}
          </Typography>
        </Box>
      )}

      {/* Show branch details if selected */}
      {selectedBranch && (
        <Box mt={2}>
          <Typography variant="subtitle2" gutterBottom fontWeight={600}>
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
      {/* {selectedCustomer && !selectedBranch && (
        <Box mt={2}>
          <Typography variant="subtitle2" gutterBottom fontWeight={600}>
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
      )} */}
    </Box>
  );
};

export default SelectCustomer;
