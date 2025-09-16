import React, { useState } from 'react';
import { useFormik } from 'formik';
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material';
import {
  createCategory,
  updateCategory,
} from '../../../services/CategoryService';
import CategoryPageV2 from './CategoryPageV2';

import { useTranslation } from 'react-i18next';
import {
  ActionButtons,
  GenericHeader,
  InputField,
  SnackbarComponentMUI,
} from '@tms/shared';
import { formValidationSchema as categoryFormValidation } from '../../../validation/categoryValidation';

const CategoryForm = ({ category }) => {
  const { t } = useTranslation('transportOrder');

  const [showCategoryPage, setShowCategoryPage] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const formik = useFormik({
    initialValues: {
      name: category?.name || '',
      description: category?.description || '',
    },
    validationSchema: categoryFormValidation,
    onSubmit: async (values) => {
      try {
        if (category) {
          // Update existing category
          await updateCategory(category.id, values);
          setSnackbar({
            open: true,
            message: 'Category updated successfully!',
            severity: 'success',
          });
          // Close the form after successful update
          setTimeout(() => {
            setShowCategoryPage(true);
          }, 1500); // Delay to show the success message
        } else {
          // Create new category
          await createCategory(values);
          setSnackbar({
            open: true,
            message: 'Category created successfully!',
            severity: 'success',
          });
          // Clear the form after successful creation
          formik.resetForm();
        }
      } catch (error) {
        console.error('Error saving category:', error);
        setSnackbar({
          open: true,
          message: 'Error saving category. Please try again.',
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
    const canLeave = !formik.dirty || window.confirm('You have unsaved changes. Discard them?');
    if (canLeave && typeof navigateFn === 'function') navigateFn();
  };

  if (showCategoryPage) {
    return <CategoryPageV2 />;
  }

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
        title={
          category ? t('categories.editCategory') : t('categories.newCategory')
        } // Dynamic title
        onBackClick={() => confirmAndNavigate(() => setShowCategoryPage(true))} // Back button functionality
        isMobile={isMobile} // Responsive behavior
      />

      <Box display={'flex'} flexDirection="column" gap={2} flex={1}>
        <Typography variant="subtitle1" gutterBottom>
          {t('categories.categoryDetails')}
        </Typography>

        <Box
          display={'grid'}
          gridTemplateColumns={{
            xs: '1fr',
            sm: 'repeat(2,1fr)',
            md: 'repeat(2, 1fr)',
          }}
          p={2}
          gap={2}
          style={{ backgroundColor: '#F7F7F7', borderRadius: '8px' }}
        >
          <InputField
            label={t('categories.categoryName')}
            name="name"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.name && Boolean(formik.errors.name)}
            required={true}
            placeholder="Enter Category Name"
            helperText={formik.touched.name && formik.errors.name}
          />
          <InputField
            label={t('categories.description')}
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
        onCancel={() => confirmAndNavigate(() => setShowCategoryPage(true))}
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

export default CategoryForm;
