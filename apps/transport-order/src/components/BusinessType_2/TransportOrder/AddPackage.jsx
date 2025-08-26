import { Box, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { AutocompleteField, InputField } from '@tms/shared';
import { getAllPackages } from '../../../services/packageService';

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
  const [packageTypeOptions, setPackageTypeOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch package types from service
  const fetchPackageTypes = async () => {
    try {
      setLoading(true);
      const response = await getAllPackages({ size: 1000 }); // Get all packages to extract unique types
      
      // Extract unique package types from the response
      const uniqueTypes = [...new Set(response.content.map(pkg => pkg.type))].filter(Boolean);
      
      // Convert to options format for AutocompleteField
      const options = uniqueTypes.map(type => ({
        label: type,
        value: type
      }));
      
      setPackageTypeOptions(options);
    } catch (error) {
      console.error('Error fetching package types:', error);
      // Fallback to default options if API fails
      setPackageTypeOptions([
        { label: 'Box', value: 'Box' },
        { label: 'Pallet', value: 'Pallet' },
        { label: 'Envelope', value: 'Envelope' },
        { label: 'Crate', value: 'Crate' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackageTypes();
  }, []);

  useEffect(() => {
    if (
      editingProductIndex &&
      typeof editingProductIndex.packageIndex === 'number'
    ) {
      const pkg =
        formik.values.packageCreateDTOS[editingProductIndex.packageIndex];

      if (pkg) {
        setPackageType(pkg.type || '');
        setPackageQuantity(pkg.packageQty?.toString() || '');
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
            name="type"
            options={packageTypeOptions}
            value={packageType}
            onChange={(_, value) => setPackageType(value)}
            onBlur={formik.handleBlur}
            error={Boolean(packageErrors.packageType)}
            helperText={packageErrors.packageType}
            required
            placeholder="Select package type"
            labelKey="label"
            valueKey="value"
            loading={loading}
          />
        </Box>
        <Box flex={1}>
          <InputField
            label="Quantity"
            name="packageQty"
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
