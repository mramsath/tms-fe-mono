import React from 'react';
import { Box } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { InputField, ActionButtons, GenericHeader } from '@tms/shared';
import { createTenant } from '../../services/UserService';

const TenantForm = ({ onSaveComplete, onCancel, showSnackbar }) => {
  const formik = useFormik({
    initialValues: {
      tenantName: '',
      tenantDescription: '',
    },

    validationSchema: Yup.object({
      tenantName: Yup.string().required('Tenant name is required'),
      tenantDescription: Yup.string().required(
        'Tenant description is required'
      ),
    }),
    onSubmit: async (values) => {
      try {
        await createTenant(values);
        if (showSnackbar)
          showSnackbar('Tenant created successfully!', 'success');
        if (onSaveComplete) onSaveComplete();
      } catch (error) {
        if (showSnackbar)
          showSnackbar(error.message || 'Failed to create tenant', 'error');
      }
    },
  });

  return (
    <Box
      bgcolor="#FFFFFF"
      m={{ xs: 0, md: 2 }}
      p={2}
      borderRadius={2}
      minHeight="30vh"
    >
      <form onSubmit={formik.handleSubmit}>
        <GenericHeader title="Add Tenant" onBackClick={onCancel} />
        <Box display="grid" gridTemplateColumns="1fr" gap={2} p={2}>
          <InputField
            label="Tenant Name"
            name="tenantName"
            value={formik.values.tenantName}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.tenantName && Boolean(formik.errors.tenantName)
            }
            helperText={formik.touched.tenantName && formik.errors.tenantName}
            required
          />
          <InputField
            label="Tenant Description"
            name="tenantDescription"
            value={formik.values.tenantDescription}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.tenantDescription &&
              Boolean(formik.errors.tenantDescription)
            }
            helperText={
              formik.touched.tenantDescription &&
              formik.errors.tenantDescription
            }
            required
          />
        </Box>
        <ActionButtons
          onCancel={onCancel}
          onClear={() => formik.resetForm()}
          onSave={formik.handleSubmit}
          isLastTab={true}
        />
      </form>
    </Box>
  );
};

export default TenantForm;
