import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material';
import { createPackage, updatePackage } from '../../../services/packageService';
import {
  ActionButtons,
  GenericHeader,
  InputField,
  SnackbarComponentMUI,
} from '@tms/shared';

const validationSchema = Yup.object({
  name: Yup.string().required('Package type name is required'),
  description: Yup.string().required('Description is required'),
});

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
    validationSchema,
    onSubmit: async (values) => {
      try {
        if (packageType) {
          await updatePackage(packageType.id, values);
          setSnackbar({
            open: true,
            message: 'Package type updated successfully!',
            severity: 'success',
          });
        } else {
          await createPackage({
            type: values.name,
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
        onBackClick={onBack}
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
            required={true}
            placeholder="Enter Description"
          />
        </Box>
      </Box>
      <ActionButtons
        onCancel={onBack}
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
