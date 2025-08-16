import { Box, Typography } from '@mui/material';
import React, { useEffect } from 'react';
import { AutocompleteField, InputField } from '@tms/shared';

const PACKAGE_TYPE_OPTIONS = [
  { label: 'Box', value: 'Box' },
  { label: 'Pallet', value: 'Pallet' },
  { label: 'Envelope', value: 'Envelope' },
  { label: 'Crate', value: 'Crate' },
];

const AddPackage = ({
  packageType,
  setPackageType,
  packageErrors,
  packageQuantity,
  setPackageQuantity,
  isMobile,
  formik,
  editingProductIndex, // { packageIndex, productIndex }
}) => {
  useEffect(() => {
    if (
      editingProductIndex &&
      typeof editingProductIndex.packageIndex === 'number'
    ) {
      const pkg =
        formik.values.packageCreateDTOS[editingProductIndex.packageIndex];

      if (pkg) {
        setPackageType(pkg.packageType || '');
        setPackageQuantity(pkg.packageQuantity?.toString() || '');
      }
    }
  }, [editingProductIndex, formik.values.packageCreateDTOS]);

  return (
    <Box display={'flex'} flexDirection={'column'}>
      <Typography variant="subtitle1" gutterBottom fontWeight={600}>
        Add Package
      </Typography>
      {/* {JSON.stringify(formik.values.packageCreateDTOS)} */}
      <Box
        display="flex"
        gap={2}
        mb={2}
        p={2}
        flexDirection={isMobile ? 'column' : 'row'}
        style={{ backgroundColor: '#F7F7F7', borderRadius: '8px' }}
      >
        <Box flex={1}>
          <AutocompleteField
            label="Package Type"
            name="packageType"
            options={PACKAGE_TYPE_OPTIONS}
            value={packageType}
            onChange={(_, value) => setPackageType(value)}
            onBlur={formik.handleBlur}
            error={Boolean(packageErrors.packageType)}
            helperText={packageErrors.packageType}
            required
            placeholder="Select package type"
            labelKey="label"
            valueKey="value"
          />
        </Box>
        <Box flex={1}>
          <InputField
            label="Quantity"
            name="packageQuantity"
            value={packageQuantity}
            onChange={(e) => setPackageQuantity(e.target.value)}
            onBlur={formik.handleBlur}
            error={Boolean(packageErrors.packageQuantity)}
            helperText={packageErrors.packageQuantity}
            required
            placeholder="Enter quantity"
            allowOnlyNumbers
          />
        </Box>
      </Box>
    </Box>
  );
};

export default AddPackage;
