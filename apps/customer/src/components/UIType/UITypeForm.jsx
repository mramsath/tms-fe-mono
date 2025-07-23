import React from 'react';
import { Box, Button } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { InputField, ActionButtons, GenericHeader } from '@tms/shared';
import {
  createUIType,
  updateUIType,
  deleteUIType,
} from '../../services/UITypeService';

const UITypeForm = ({
  onSaveComplete,
  onCancel,
  showSnackbar,
  uiType = null, // <-- Pass the UI type object for edit
  mode = 'add', // 'add' or 'edit'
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
          await updateUIType(uiType.id, {
            name: values.uiTypeName,
            description: values.uiTypeDescription,
          });
          showSnackbar &&
            showSnackbar('UI type updated successfully!', 'success');
        } else {
          await createUIType({
            name: values.uiTypeName,
            description: values.uiTypeDescription,
          });
          showSnackbar &&
            showSnackbar('UI type created successfully!', 'success');
        }
        onSaveComplete && onSaveComplete();
      } catch (error) {
        showSnackbar &&
          showSnackbar(error.message || 'Failed to save ui type', 'error');
      }
    },
  });

  // Delete handler
  const handleDelete = async () => {
    if (!uiType?.id) return;
    if (window.confirm('Are you sure you want to delete this UI type?')) {
      try {
        await deleteUIType(uiType.id);
        showSnackbar &&
          showSnackbar('UI type deleted successfully!', 'success');
        onSaveComplete && onSaveComplete();
      } catch (error) {
        showSnackbar &&
          showSnackbar(error.message || 'Failed to delete ui type', 'error');
      }
    }
  };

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
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <ActionButtons
            onCancel={onCancel}
            onClear={() => formik.resetForm()}
            onSave={formik.handleSubmit}
            isLastTab={true}
          />
          {mode === 'edit' && (
            <Button
              variant="outlined"
              color="error"
              onClick={handleDelete}
              sx={{ ml: 2, height: 40 }}
            >
              Delete
            </Button>
          )}
        </Box>
      </form>
    </Box>
  );
};

export default UITypeForm;
