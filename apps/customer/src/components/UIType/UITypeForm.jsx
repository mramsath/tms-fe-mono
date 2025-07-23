import React from 'react';
import { Box } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { InputField, ActionButtons, GenericHeader } from '@tms/shared';
import { createUIType } from '../../services/UITypeService';

const UITypeForm = ({ onSaveComplete, onCancel, showSnackbar }) => {
  const formik = useFormik({
    initialValues: {
      uiTypeName: '',
      uiTypeDescription: '',
    },
    validationSchema: Yup.object({
      uiTypeName: Yup.string().required('UI type name is required'),
      uiTypeDescription: Yup.string().required(
        'UI type description is required'
      ),
    }),
    onSubmit: async (values) => {
      try {
        await createUIType({
          name: values.uiTypeName,
          description: values.uiTypeDescription,
        });
        if (showSnackbar)
          showSnackbar('UI type created successfully!', 'success');
        if (onSaveComplete) onSaveComplete();
      } catch (error) {
        if (showSnackbar)
          showSnackbar(error.message || 'Failed to create ui type', 'error');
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
        <GenericHeader title="Add UI Type" onBackClick={onCancel} />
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
