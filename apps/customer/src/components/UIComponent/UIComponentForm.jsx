import React from 'react';
import { Box } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  InputField,
  ActionButtons,
  GenericHeader,
  createBusinessType,
} from '@tms/shared';

const UIComponentForm = ({ onSaveComplete, onCancel, showSnackbar }) => {
  const formik = useFormik({
    initialValues: {
      uiComponentName: '',
      uiComponentDescription: '',
    },
    validationSchema: Yup.object({
      uiComponentName: Yup.string().required('UI Component name is required'),
      uiComponentDescription: Yup.string().required(
        'UI Component description is required'
      ),
    }),
    onSubmit: async (values) => {
      try {
        await createBusinessType(values);
        if (showSnackbar)
          showSnackbar('UI Component created successfully!', 'success');
        if (onSaveComplete) onSaveComplete();
      } catch (error) {
        if (showSnackbar)
          showSnackbar(
            error.message || 'Failed to create ui component ',
            'error'
          );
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
        <GenericHeader title="Add UI Component" onBackClick={onCancel} />
        <Box display="grid" gridTemplateColumns="1fr" gap={2} p={2}>
          <InputField
            label="UI Component Name"
            name="uiComponentName"
            value={formik.values.uiComponentName}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.uiComponentName &&
              Boolean(formik.errors.uiComponentName)
            }
            helperText={
              formik.touched.uiComponentName && formik.errors.uiComponentName
            }
            required
          />
          <InputField
            label="UI Component Description"
            name="uiComponentDescription"
            value={formik.values.uiComponentDescription}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.uiComponentDescription &&
              Boolean(formik.errors.uiComponentDescription)
            }
            helperText={
              formik.touched.uiComponentDescription &&
              formik.errors.uiComponentDescription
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

export default UIComponentForm;
