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
  packageData = [], // Add packageData prop from backend
}) => {
  const [packageTypeOptions, setPackageTypeOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch package types from backend or use provided packageData
  const fetchPackageTypes = async () => {
    try {
      setLoading(true);
      
      let packageTypes = [];
      
      // If packageData is provided, use it
      if (packageData && packageData.length > 0) {
        // Extract unique package types from backend data
        const uniqueTypes = [...new Set(packageData.map(pkg => pkg.type).filter(type => type && typeof type === 'string' && type.trim() !== ''))];
        packageTypes = uniqueTypes.map(type => ({
          label: type,
          value: type
        }));
      } else {
        // Fallback: fetch from API if no packageData provided
        try {
          const response = await getAllPackages({ page: 0, size: 1000 });
          const packages = response.content || [];
          const uniqueTypes = [...new Set(packages.map(pkg => pkg.type).filter(type => type && typeof type === 'string' && type.trim() !== ''))];
          packageTypes = uniqueTypes.map(type => ({
            label: type,
            value: type
          }));
        } catch (apiError) {
          console.error('Error fetching packages from API:', apiError);
        }
      }
      
      // If still no package types, use fallback
      if (packageTypes.length === 0) {
        packageTypes = [
          { label: 'Box', value: 'Box' },
          { label: 'Pallet', value: 'Pallet' },
          { label: 'Envelope', value: 'Envelope' },
          { label: 'Crate', value: 'Crate' },
          { label: 'Container', value: 'Container' },
          { label: 'Bag', value: 'Bag' },
          { label: 'Bottle', value: 'Bottle' },
          { label: 'Can', value: 'Can' },
          { label: 'Carton', value: 'Carton' },
          { label: 'Piece', value: 'Piece' }
        ];
      }
      
      setPackageTypeOptions(packageTypes);
    } catch (error) {
      console.error('Error setting package types:', error);
      // Fallback to default options if there's an error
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
  }, [packageData]); // Re-fetch when packageData changes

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
            // required
            placeholder="Select package type"
            labelKey="label"
            valueKey="value"
            loading={loading}
          />
        </Box>
        <Box flex={1}>
          <InputField
            label="Package Quantity"
            name="packageQty"
            value={packageQuantity}
            onChange={(e) => setPackageQuantity(e.target.value)}
            onBlur={formik.handleBlur}
            error={Boolean(packageErrors.packageQuantity)}
            helperText={packageErrors.packageQuantity}
            // required
            placeholder="Enter quantity"
            allowOnlyNumbers
          />
        </Box>
      </Box>
    </Box>
  );
};

export default AddPackage;
