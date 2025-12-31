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

const emptyCrate = {
  crateName: '',
  length: '',
  width: '',
  height: '',
  maxWeight: '',
  quantity: '',
};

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
      crateDefinitions: Array.isArray(packageType?.crateDefinitions)
        ? packageType.crateDefinitions
        : [emptyCrate],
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

  const addCrate = () => {
    formik.setFieldValue('crateDefinitions', [
      ...formik.values.crateDefinitions,
      emptyCrate,
    ]);
  };

  const removeCrate = (index) => {
    const updated = [...formik.values.crateDefinitions];
    updated.splice(index, 1);
    formik.setFieldValue('crateDefinitions', updated);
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

 {/* CRATE DEFINITIONS */}
<Typography variant="subtitle1">Crate Definitions</Typography>

<Box display="flex" flexDirection="column" gap={1}>
  {formik.values.crateDefinitions.map((crate, index) => (
    <Box
      key={index}
      display="grid"
      gridTemplateColumns={{
        xs: '1fr',
        sm: '2.5fr repeat(5,1fr) auto',
      }}
      gap={1}
      alignItems="center"
      px={1.5}
      py={1}
      // border="1px solid #E0E0E0"
      borderRadius="6px"
       bgcolor="#F7F7F7"
    >
      <InputField
        label="Crate Name"
        name={`crateDefinitions[${index}].crateName`}
        value={crate.crateName}
        onChange={formik.handleChange}
        required
      />

      <InputField
        label="Length"
        type="number"
        name={`crateDefinitions[${index}].length`}
        value={crate.length}
        onChange={formik.handleChange}
        required
      />

      <InputField
        label="Width"
        type="number"
        name={`crateDefinitions[${index}].width`}
        value={crate.width}
        onChange={formik.handleChange}
        required
      />

      <InputField
        label="Height"
        type="number"
        name={`crateDefinitions[${index}].height`}
        value={crate.height}
        onChange={formik.handleChange}
        required
      />

      <InputField
        label="Max Weight"
        type="number"
        name={`crateDefinitions[${index}].maxWeight`}
        value={crate.maxWeight}
        onChange={formik.handleChange}
        required
      />

      <InputField
        label="Quantity"
        type="number"
        name={`crateDefinitions[${index}].quantity`}
        value={crate.quantity}
        onChange={formik.handleChange}
      />

      {formik.values.crateDefinitions.length > 1 && (
        <Button
          color="error"
          size="small"
          onClick={() => removeCrate(index)}
        >
          ✕
        </Button>
      )}
    </Box>
  ))}
</Box>

<Box display="flex" justifyContent="flex-end" mt={1}>
  <Button variant="contained" size="small" onClick={addCrate}>
    + Add Crate
  </Button>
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
