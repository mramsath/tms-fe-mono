import React from 'react';
import { Box } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  InputField,
  ActionButtons,
  GenericHeader,
  AutocompleteField,
} from '@tms/shared';
import { createTenant } from '../../services/UserService';

// Dummy options for demonstration. Replace with your actual options or fetch from API.
const resourceIdOptions = [
  { label: 'Resource 1', value: 9007199254740991 },
  { label: 'Resource 2', value: 9007199254740992 },
];
const wialonAccessTokenIdOptions = [
  { label: 'Token A', value: 'token_a' },
  { label: 'Token B', value: 'token_b' },
];

const TenantForm = ({ onSaveComplete, onCancel, showSnackbar }) => {
  const formik = useFormik({
    initialValues: {
      tenantName: '',
      tenantDescription: '',
      resourceId: '',
      wialonAccessTokenId: '',
    },

    validationSchema: Yup.object({
      tenantName: Yup.string().required('Tenant name is required'),
      tenantDescription: Yup.string().required(
        'Tenant description is required'
      ),
      resourceId: Yup.number()
        .typeError('Resource ID must be a number')
        .required('Resource ID is required'),
      wialonAccessTokenId: Yup.string().required(
        'Wialon Access Token ID is required'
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
          <AutocompleteField
            label="Resource ID"
            name="resourceId"
            options={resourceIdOptions}
            value={formik.values.resourceId}
            onChange={(event, value) =>
              formik.setFieldValue('resourceId', value)
            }
            onBlur={formik.handleBlur}
            error={
              formik.touched.resourceId && Boolean(formik.errors.resourceId)
            }
            helperText={formik.touched.resourceId && formik.errors.resourceId}
            required
            placeholder="Select Resource ID"
          />
          <AutocompleteField
            label="Wialon Access Token ID"
            name="wialonAccessTokenId"
            options={wialonAccessTokenIdOptions}
            value={formik.values.wialonAccessTokenId}
            onChange={(event, value) =>
              formik.setFieldValue('wialonAccessTokenId', value)
            }
            onBlur={formik.handleBlur}
            error={
              formik.touched.wialonAccessTokenId &&
              Boolean(formik.errors.wialonAccessTokenId)
            }
            helperText={
              formik.touched.wialonAccessTokenId &&
              formik.errors.wialonAccessTokenId
            }
            required
            placeholder="Select Wialon Access Token ID"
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
