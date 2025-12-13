import React from 'react';
import { Box } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { InputField, ActionButtons, GenericHeader, authApiClient } from '@tms/shared';

const UITypeForm = ({
  onSaveComplete,
  onCancel,
  showSnackbar,
  uiType = null,
  mode = 'add',
}) => {
  const formik = useFormik({
    initialValues: {
      uiTypeName: uiType?.name || '',
      uiTypeDescription: uiType?.description || '',
    },
    enableReinitialize: true,
    validationSchema: Yup.object({
      uiTypeName: Yup.string().required('UI type name is required'),
      uiTypeDescription: Yup.string().required(
        'UI type description is required'
      ),
    }),
    onSubmit: async (values) => {
      try {
        if (mode === 'edit' && uiType?.id) {
          await authApiClient.put(`/ui-type/${uiType.id}`, {
            name: values.uiTypeName,
            description: values.uiTypeDescription,
          });
          showSnackbar &&
            showSnackbar('UI type updated successfully!', 'success');
        } else {
          await authApiClient.post('/ui-type', {
            name: values.uiTypeName,
            description: values.uiTypeDescription,
          });
          showSnackbar &&
            showSnackbar('UI type created successfully!', 'success');
        }
        onSaveComplete && onSaveComplete();
      } catch (error) {
        showSnackbar &&
          showSnackbar(error?.response?.data?.message || error?.message || 'Failed to save ui type', 'error');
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
        <GenericHeader
          title={mode === 'edit' ? 'Edit UI Type' : 'Add UI Type'}
          onBackClick={onCancel}
        />
        <Box display="grid" gridTemplateColumns="1fr" gap={2} p={2}>
          <InputField
            label="UI Type Name"
            name="uiTypeName"
            value={formik.values.uiTypeName}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.uiTypeName && Boolean(formik.errors.uiTypeName)
            }
            helperText={formik.touched.uiTypeName && formik.errors.uiTypeName}
            required
          />
          <InputField
            label="UI Type Description"
            name="uiTypeDescription"
            value={formik.values.uiTypeDescription}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.uiTypeDescription &&
              Boolean(formik.errors.uiTypeDescription)
            }
            helperText={
              formik.touched.uiTypeDescription &&
              formik.errors.uiTypeDescription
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

export default UITypeForm;

