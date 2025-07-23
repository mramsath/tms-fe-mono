import React from 'react';
import { Box, Button } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { InputField, ActionButtons, GenericHeader } from '@tms/shared';
import {
  createUIComponent,
  updateUIComponent,
  deleteUIComponent,
} from '../../services/UIComponentService';

const UIComponentForm = ({
  onSaveComplete,
  onCancel,
  showSnackbar,
  uiComponent = null, // Pass for edit
  mode = 'add', // 'add' or 'edit'
}) => {
  const formik = useFormik({
    initialValues: {
      uiComponentName: uiComponent?.name || '',
      uiComponentDescription: uiComponent?.description || '',
    },
    enableReinitialize: true,
    validationSchema: Yup.object({
      uiComponentName: Yup.string().required('UI Component name is required'),
      uiComponentDescription: Yup.string().required(
        'UI Component description is required'
      ),
    }),
    onSubmit: async (values) => {
      try {
        if (mode === 'edit' && uiComponent?.id) {
          await updateUIComponent(uiComponent.id, {
            name: values.uiComponentName,
            description: values.uiComponentDescription,
          });
          showSnackbar &&
            showSnackbar('UI Component updated successfully!', 'success');
        } else {
          await createUIComponent({
            name: values.uiComponentName,
            description: values.uiComponentDescription,
          });
          showSnackbar &&
            showSnackbar('UI Component created successfully!', 'success');
        }
        onSaveComplete && onSaveComplete();
      } catch (error) {
        showSnackbar &&
          showSnackbar(error.message || 'Failed to save UI Component', 'error');
      }
    },
  });

  // Delete handler
  const handleDelete = async () => {
    if (!uiComponent?.id) return;
    if (window.confirm('Are you sure you want to delete this UI Component?')) {
      try {
        await deleteUIComponent(uiComponent.id);
        showSnackbar &&
          showSnackbar('UI Component deleted successfully!', 'success');
        onSaveComplete && onSaveComplete();
      } catch (error) {
        showSnackbar &&
          showSnackbar(
            error.message || 'Failed to delete UI Component',
            'error'
          );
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
          title={mode === 'edit' ? 'Edit UI Component' : 'Add UI Component'}
          onBackClick={onCancel}
        />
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
