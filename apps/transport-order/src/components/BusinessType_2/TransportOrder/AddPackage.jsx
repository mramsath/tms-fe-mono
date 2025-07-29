import { Box, Typography } from '@mui/material';
import React from 'react';
import { AutocompleteField, InputField } from '@tms/shared';

const AddPackage = ({
  packageType,
  setPackageType,
  packageErrors,
  packageQuantity,
  setPackageQuantity,
  isMobile,
  formik,
}) => (
  <Box display={'flex'} flexDirection={'column'}>
    <Typography variant="subtitle1" gutterBottom fontWeight={600}>
      Add Package
    </Typography>
    <Box
      display="flex"
      gap={2}
      mb={2}
      p={2}
      flexDirection={isMobile ? 'column' : 'row'}
      style={{ backgroundColor: '#F7F7F7', borderRadius: '8px' }}
    >
      <Box flex={1}>
        <InputField
          label="Package Type"
          name="packageType"
          value={packageType}
          onChange={(e) => setPackageType(e.target.value)}
          onBlur={formik.handleBlur}
          error={Boolean(packageErrors.packageType)}
          helperText={packageErrors.packageType}
          required
          placeholder="Enter package type"
        />
      </Box>
      <Box flex={1}>
        <InputField
          label="Package Quantity"
          name="packageQuantity"
          value={packageQuantity}
          onChange={(e) => setPackageQuantity(e.target.value)}
          onBlur={formik.handleBlur}
          error={Boolean(packageErrors.packageQuantity)}
          helperText={packageErrors.packageQuantity}
          required
          placeholder="Enter package quantity"
          allowOnlyNumbers
        />
      </Box>
    </Box>
  </Box>
);

export default AddPackage;
