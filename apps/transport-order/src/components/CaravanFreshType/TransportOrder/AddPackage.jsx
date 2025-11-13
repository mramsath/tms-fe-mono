import { Box, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { AutocompleteField, InputField } from '@tms/shared';
import { DEFAULT_PACKAGE_TYPES } from '../../../index';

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
  onPackageIdChange, // Callback to pass package ID to parent
}) => {
  const [packageTypeOptions, setPackageTypeOptions] = useState([]);
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Generate package type options from packageData or use defaults
  useEffect(() => {
    setLoading(true);

    let packageTypes = [];

    // If packageData is provided, use it
    if (packageData && packageData.length > 0) {
      // Extract unique package types from backend data with their IDs
      // Handle both old structure (pkg.type) and new structure (pkg.name with pkg.packageTypeId)
      packageTypes = packageData.map((pkg) => {
        const typeValue = pkg.type || pkg.name; // Use type if available, otherwise name
        const typeId = pkg.id || pkg.packageTypeId; // Use id if available, otherwise packageTypeId
        return {
          label: typeValue,
          value: typeValue,
          id: typeId || null,
        };
      });
    }

    // If still no package types, use fallback
    if (packageTypes.length === 0) {
      packageTypes = DEFAULT_PACKAGE_TYPES.map((type) => ({
        label: type,
        value: type,
        id: null, // No ID for default types
      }));
    }

    setPackageTypeOptions(packageTypes);
    setLoading(false);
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
        setSelectedPackageId(pkg.productPackageId || null);
        // Notify parent component of the package ID when editing
        if (onPackageIdChange && pkg.productPackageId) {
          onPackageIdChange(pkg.productPackageId);
        }
      }
    }
  }, [editingProductIndex, formik.values.packageCreateDTOS, onPackageIdChange]);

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
            onChange={(_, value) => {
              setPackageType(value);
              // Find the selected package option to get the ID
              const selectedOption = packageTypeOptions.find(
                (option) => option.value === value
              );
              const packageId = selectedOption?.id || null;
              setSelectedPackageId(packageId);
              // Notify parent component of the package ID change
              if (onPackageIdChange) {
                onPackageIdChange(packageId);
              }

              // Always update formik values for package type
              const updatedPackages = [...formik.values.packageCreateDTOS];
              if (
                editingProductIndex &&
                typeof editingProductIndex.packageIndex === 'number'
              ) {
                // Update existing package
                if (updatedPackages[editingProductIndex.packageIndex]) {
                  updatedPackages[editingProductIndex.packageIndex].type =
                    value;
                  if (packageId) {
                    updatedPackages[
                      editingProductIndex.packageIndex
                    ].productPackageId = packageId;
                  }
                }
              } else {
                // Ensure at least one package exists for new entries
                if (updatedPackages.length === 0) {
                  updatedPackages.push({
                    type: value,
                    packageQty: Number(packageQuantity) || 0,
                    transportItemCreateDTOS: [],
                  });
                } else {
                  // Update the first package
                  updatedPackages[0].type = value;
                  if (packageId) {
                    updatedPackages[0].productPackageId = packageId;
                  }
                }
              }
              formik.setFieldValue('packageCreateDTOS', updatedPackages);
            }}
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
            onChange={(e) => {
              const newQuantity = e.target.value;
              setPackageQuantity(newQuantity);

              // Always update formik values for package quantity
              const updatedPackages = [...formik.values.packageCreateDTOS];
              if (
                editingProductIndex &&
                typeof editingProductIndex.packageIndex === 'number'
              ) {
                // Update existing package
                if (updatedPackages[editingProductIndex.packageIndex]) {
                  updatedPackages[editingProductIndex.packageIndex].packageQty =
                    Number(newQuantity) || 0;
                }
              } else {
                // Ensure at least one package exists for new entries
                if (updatedPackages.length === 0) {
                  updatedPackages.push({
                    type: packageType || '',
                    packageQty: Number(newQuantity) || 0,
                    transportItemCreateDTOS: [],
                  });
                } else {
                  // Update the first package
                  updatedPackages[0].packageQty = Number(newQuantity) || 0;
                }
              }
              formik.setFieldValue('packageCreateDTOS', updatedPackages);
            }}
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
