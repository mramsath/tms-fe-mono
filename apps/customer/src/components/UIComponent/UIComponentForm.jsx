import React, { useEffect, useState } from 'react';
import { Box, Button } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { InputField, ActionButtons, GenericHeader } from '@tms/shared';
import {
  createUIComponent,
  updateUIComponent,
  deleteUIComponent,
} from '../../services/UIComponentService';
import { getAllUITypes } from '../../services/UITypeService';

const UIComponentForm = ({
  onSaveComplete,
  onCancel,
  showSnackbar,
  uiComponent = null, // Pass for edit
  mode = 'add', // 'add' or 'edit'
}) => {
  const [uiTypes, setUiTypes] = useState([]);
  const [loadingUITypes, setLoadingUITypes] = useState(false);

  useEffect(() => {
    const fetchUITypes = async () => {
      setLoadingUITypes(true);
      try {
        const data = await getAllUITypes({ page: 0, size: 1000 });
        const types = Array.isArray(data) ? data : data?.content || [];
        setUiTypes(types);
      } catch (e) {
        setUiTypes([]);
      } finally {
        setLoadingUITypes(false);
      }
    };
    fetchUITypes();
  }, []);

  const formik = useFormik({
    initialValues: {
      uiComponentName: uiComponent?.name || '',
      uiComponentDescription: uiComponent?.description || '',
      // Normalize to strings for reliable checkbox includes() comparison
      allowedUiTypeIds: (() => {
        if (Array.isArray(uiComponent?.allowedUiTypeIds)) {
          return uiComponent.allowedUiTypeIds.map((id) => String(id));
        }
        if (Array.isArray(uiComponent?.uiTypeIds)) {
          return uiComponent.uiTypeIds.map((id) => String(id));
        }
        if (Array.isArray(uiComponent?.allowedUiTypes)) {
          return uiComponent.allowedUiTypes.map((t) => String(t.id));
        }
        return [];
      })(),
    },
    enableReinitialize: true,
    validationSchema: Yup.object({
      uiComponentName: Yup.string().required('UI Component name is required'),
      uiComponentDescription: Yup.string().required(
        'UI Component description is required'
      ),
      // allowedUiTypeIds: Yup.array().min(1, 'Select at least one UI Type'),
    }),
    onSubmit: async (values) => {
      try {
        // Coerce back to numbers if numeric-like for backend compatibility
        const allowedIdsOut = (values.allowedUiTypeIds || []).map((id) =>
          /^\d+$/.test(String(id)) ? Number(id) : id
        );
        if (mode === 'edit' && uiComponent?.id) {
          await updateUIComponent(uiComponent.id, {
            name: values.uiComponentName,
            description: values.uiComponentDescription,
            allowedUiTypeIds: allowedIdsOut,
          });
          showSnackbar &&
            showSnackbar('UI Component updated successfully!', 'success');
        } else {
          await createUIComponent({
            name: values.uiComponentName,
            description: values.uiComponentDescription,
            allowedUiTypeIds: allowedIdsOut,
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
          <Box>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Allowed UI Types</div>
            {loadingUITypes ? (
              <span>Loading UI Types...</span>
            ) : uiTypes.length > 0 ? (
              <Box display="grid" gridTemplateColumns="1fr" gap={1}>
                {uiTypes.map((t) => (
                  <label key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="checkbox"
                      checked={formik.values.allowedUiTypeIds.includes(String(t.id))}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        const current = formik.values.allowedUiTypeIds || [];
                        const next = checked
                          ? [...current, String(t.id)]
                          : current.filter((id) => id !== String(t.id));
                        formik.setFieldValue('allowedUiTypeIds', next);
                      }}
                    />
                    <span>{t.name}</span>
                  </label>
                ))}
              </Box>
            ) : (
              <span>No UI Types found</span>
            )}
            {formik.touched.allowedUiTypeIds && formik.errors.allowedUiTypeIds && (
              <div style={{ color: '#d32f2f', fontSize: 12 }}>
                {formik.errors.allowedUiTypeIds}
              </div>
            )}
          </Box>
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
