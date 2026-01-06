import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import { Box, Typography, useMediaQuery, useTheme, Button } from '@mui/material';

import {
  createPackageType,
  updatePackageType,
} from '../../../services/packageTypeService';

import { formValidationSchema as packageFormValidation } from '../../../validation/packageValidation';

import {
  ActionButtons,
  GenericHeader,
  InputField,
  SnackbarComponentMUI,
} from '@tms/shared';

const PackageTypeForm = ({ packageType, onBack, onSuccess }) => {
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const formik = useFormik({
    initialValues: {
      name: packageType?.name || '',
      description: packageType?.description || '',
      length: packageType?.length || '',
      width: packageType?.width || '',
      height: packageType?.height || '',
      maxWeight: packageType?.maxWeight || '',
      quantity: packageType?.quantity || '',
    },
    validationSchema: packageFormValidation,
    onSubmit: async (values) => {
      try {
        if (packageType) {
          await updatePackageType(packageType.packageTypeId, values);
          setSnackbar({
            open: true,
            message: 'Package type updated successfully!',
            severity: 'success',
          });
        } else {
          await createPackageType(values);
          setSnackbar({
            open: true,
            message: 'Package type created successfully!',
            severity: 'success',
          });
          formik.resetForm();
        }

        if (onSuccess) setTimeout(onSuccess, 1200);
      } catch (error) {
        setSnackbar({
          open: true,
          message: 'Error saving package type. Please try again.',
          severity: 'error',
        });
      }
    },
  });

  // Warn before browser refresh / close
  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (formik.dirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [formik.dirty]);

  const confirmAndNavigate = (navigateFn) => {
    if (!formik.dirty || window.confirm('You have unsaved changes. Discard them?')) {
      navigateFn?.();
    }
  };

  return (
    <Box
      bgcolor="#FFFFFF"
      display="flex"
      flexDirection="column"
      gap={2}
      flex={1}
      p={2}
      overflow="auto"
    >
      <GenericHeader
        title={packageType ? 'Edit Package Type' : 'New Package Type'}
        onBackClick={() => confirmAndNavigate(onBack)}
        isMobile={isMobile}
      />

      {/* PACKAGE DETAILS */}
      <Typography variant="subtitle1">Package Type Details</Typography>

      <Box
        display="grid"
        gridTemplateColumns={{ xs: '1fr', sm: 'repeat(2,1fr)' }}
        gap={2}
        p={2}
        bgcolor="#F7F7F7"
        borderRadius="8px"
      >
        <InputField
          label="Package Type Name"
          name="name"
          value={formik.values.name}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.name && Boolean(formik.errors.name)}
          helperText={formik.touched.name && formik.errors.name}
          required
          placeholder="Enter Package Type Name"
        />

        <InputField
          label="Description"
          name="description"
          value={formik.values.description}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.description && Boolean(formik.errors.description)}
          helperText={formik.touched.description && formik.errors.description}
          placeholder="Enter Description"
        />
      </Box>

      {/* PACKAGE DIMENSIONS */}
      <Typography variant="subtitle1">Package Dimensions</Typography>

      <Box
        display="grid"
        gridTemplateColumns={{ xs: '1fr', sm: 'repeat(5,1fr)' }}
        gap={2}
        p={2}
        bgcolor="#F7F7F7"
        borderRadius="8px"
      >
        <InputField
          label="Length"
          type="number"
          name="length"
          value={formik.values.length}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.length && Boolean(formik.errors.length)}
          helperText={formik.touched.length && formik.errors.length}
          required
        />

        <InputField
          label="Width"
          type="number"
          name="width"
          value={formik.values.width}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.width && Boolean(formik.errors.width)}
          helperText={formik.touched.width && formik.errors.width}
          required
        />

        <InputField
          label="Height"
          type="number"
          name="height"
          value={formik.values.height}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.height && Boolean(formik.errors.height)}
          helperText={formik.touched.height && formik.errors.height}
          required
        />

        <InputField
          label="Max Weight"
          type="number"
          name="maxWeight"
          value={formik.values.maxWeight}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.maxWeight && Boolean(formik.errors.maxWeight)}
          helperText={formik.touched.maxWeight && formik.errors.maxWeight}
          required
        />

        <InputField
          label="Quantity"
          type="number"
          name="quantity"
          value={formik.values.quantity}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.quantity && Boolean(formik.errors.quantity)}
          helperText={formik.touched.quantity && formik.errors.quantity}
        />
      </Box>

      {/* ACTIONS */}
      <ActionButtons
        onCancel={() => confirmAndNavigate(onBack)}
        onClear={() => formik.resetForm()}
        onSave={formik.handleSubmit}
        isLastTab
      />

      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default PackageTypeForm;
