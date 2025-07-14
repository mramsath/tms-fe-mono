import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material';
import { createCategory, updateCategory } from '../../../services/CategoryService';
import CategoryPageV2 from './CategoryPageV2';

import { useTranslation } from 'react-i18next';
import { ActionButtons, GenericHeader, InputField, SnackbarComponent, SnackbarComponentMUI } from '@tms/shared';

export const validationSchema = Yup.object({
    name: Yup.string().required('Category name is required'),
    description: Yup.string().required('Description is required'),
});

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
        validationSchema: validationSchema,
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

    if (showCategoryPage) {
        return <CategoryPageV2 />;
    }

    return (
        <Box bgcolor={'#FFFFFF'} display={'flex'} flexDirection="column" gap={2} flex={1} padding={2}>
            <GenericHeader
                title={category ? t('categories.editCategory') : t('categories.newCategory')} // Dynamic title
                onBackClick={() => setShowCategoryPage(true)} // Back button functionality
                isMobile={isMobile} // Responsive behavior
            />

            <Box display={'flex'} flexDirection="column" gap={2} flex={1}>
                <Typography variant="subtitle1" gutterBottom>
                    {t('categories.categoryDetails')}
                </Typography>

                <Box p={2} display={'flex'} gap={2} style={{ backgroundColor: '#F7F7F7', borderRadius: '8px' }}>
                    <InputField
                        label={t('categories.categoryName')}
                        name="name"
                        value={formik.values.name}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        error={formik.touched.name && Boolean(formik.errors.name)}
                        required={true}
                        placeholder="Enter Category Name"
                    />
                    <InputField
                        label={t('categories.description')}
                        name="description"
                        value={formik.values.description}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        error={formik.touched.description && Boolean(formik.errors.description)}
                        required={true}
                        placeholder="Enter Description"
                    />
                </Box>
            </Box>

            <ActionButtons
                onCancel={() => setShowCategoryPage(true)}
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