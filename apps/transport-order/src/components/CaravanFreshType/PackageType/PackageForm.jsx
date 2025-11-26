import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material';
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
          await createPackageType({
            name: values.name,
            description: values.description,
          });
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

  // Warn on browser/tab close or refresh if there are unsaved changes
  React.useEffect(() => {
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
    const canLeave =
      !formik.dirty ||
      window.confirm('You have unsaved changes. Discard them?');
    if (canLeave && typeof navigateFn === 'function') navigateFn();
  };

  return (
    <Box
      bgcolor={'#FFFFFF'}
      display={'flex'}
      flexDirection="column"
      gap={2}
      flex={1}
      padding={2}
    >
      <GenericHeader
        title={packageType ? 'Edit Package Type' : 'New Package Type'}
        onBackClick={() => confirmAndNavigate(onBack)}
        isMobile={isMobile}
      />
      <Box display={'flex'} flexDirection="column" gap={2} flex={1}>
        <Typography variant="subtitle1" gutterBottom>
          Package Type Details
        </Typography>
        <Box
          display={'grid'}
          gridTemplateColumns={{
            xs: '1fr',
            sm: 'repeat(2,1fr)',
            md: 'repeat(2, 1fr)',
          }}
          gap={2}
          p={2}
          style={{ backgroundColor: '#F7F7F7', borderRadius: '8px' }}
        >
          <InputField
            label="Package Type Name"
            name="name"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.name && Boolean(formik.errors.name)}
            required={true}
            placeholder="Enter Package Type Name"
            helperText={formik.touched.name && formik.errors.name}
          />
          <InputField
            label="Description"
            name="description"
            value={formik.values.description}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.description && Boolean(formik.errors.description)
            }
            required={false}
            placeholder="Enter Description"
            helperText={formik.touched.description && formik.errors.description}
          />
        </Box>
      </Box>
      <ActionButtons
        onCancel={() => confirmAndNavigate(onBack)}
        onClear={() => formik.resetForm()}
        onSave={formik.handleSubmit}
        isLastTab={true}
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
