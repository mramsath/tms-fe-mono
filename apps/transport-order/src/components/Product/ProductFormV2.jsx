import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Box, Typography, Tabs, Tab, useMediaQuery, useTheme, Checkbox, FormControlLabel } from '@mui/material';
import ProductPageV2 from './ProductPageV2';
import { createProduct, updateProduct } from '../../services/ProductService';
import { getAllCategories } from '../../services/CategoryService';
import { useTranslation } from 'react-i18next';
import { CheckBox } from '@mui/icons-material';
import CustomTabs from './CustomTabs';
import { ActionButtons, AutocompleteField, GenericHeader, InputField, SnackbarComponent, UnitInput } from '@tms/shared';

// Reusable Circle Component
const TabCircle = ({ number, isSelected }) => (
    <Box
        sx={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            backgroundColor: isSelected ? 'primary.main' : '#E0E0E0',
            color: isSelected ? '#FFFFFF' : '#000000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            fontWeight: 'bold',
        }}
    >
        {number}
    </Box>
);

export const validationSchema = Yup.object({
    name: Yup.string().required('Category name is required'),
    itemCode: Yup.string().required('Description is required'),
    categoryId: Yup.number().required('Category ID is required'),
    uom: Yup.string().required('Unit of Measure is required'),
});

const ProductForm = ({ product }) => {
    const { t } = useTranslation('transportOrder');
    const [showProductPage, setShowProductPage] = useState(false);
    const [tabIndex, setTabIndex] = useState(0); // State for active tab
    const [categoryOptions, setCategoryOptions] = useState([]);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success',
    });

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const categories = await getAllCategories();
                const options = categories.map((category) => ({
                    label: category.name,
                    value: category.id,
                }));
                setCategoryOptions(options);
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };

        fetchCategories();
    }, []);

    const uomOptions = [
        { label: 'KG', value: 'KG' },
        { label: 'LB', value: 'LB' },
        { label: 'L', value: 'L' },
        { label: 'GAL', value: 'GAL' },
        { label: 'M3', value: 'M3' },
        { label: 'CM', value: 'CM' },
        { label: 'INCH', value: 'INCH' },
        { label: 'FT', value: 'FT' },
        { label: 'YD', value: 'YD' },
        { label: 'M', value: 'M' },
        { label: 'MM', value: 'MM' },
    ];

    const transportableVehicleCategoryOptions = [
        { label: 'Truck', value: 'Truck' },
        { label: 'Van', value: 'Van' },
        { label: 'Bike', value: 'Bike' },
    ]

    const formik = useFormik({
        initialValues: {
            name: product?.name || '',
            itemCode: product?.itemCode || '',
            categoryId: product?.categoryId || 0,
            uom: product?.uom || '',
        },
        validationSchema: validationSchema,
        onSubmit: async (values) => {
            try {
                if (product) {
                    await updateProduct(product.id, values);
                    setSnackbar({
                        open: true,
                        message: 'Product updated successfully!',
                        severity: 'success',
                    });
                } else {
                    await createProduct(values);
                    setSnackbar({
                        open: true,
                        message: 'Product created successfully!',
                        severity: 'success',
                    });
                }
            } catch (error) {
                console.error('Error saving product:', error);
                setSnackbar({
                    open: true,
                    message: 'Error saving product. Please try again.',
                    severity: 'error',
                });
            }
        },
    });

    const handleTabChange = (event, newValue) => {
        setTabIndex(newValue);
    };

    const tabs = [
        { label: t('products.productInformation') },
        { label: t('products.unitOfMeasure') },
        { label: t('products.productDimensionInformation') },
        { label: t('products.transportInformation') },
    ];

    if (showProductPage) {
        return <ProductPageV2 />;
    }

    return (
        <Box bgcolor={'#FFFFFF'} display={'flex'} flexDirection="column" gap={2} flex={1} padding={2}>
            <GenericHeader
                title={product ? t('products.editProduct') : t('products.newProduct')}
                onBackClick={() => setShowProductPage(true)}
                isMobile={isMobile}
            />

            <CustomTabs tabs={tabs} value={tabIndex} onChange={handleTabChange} />

            {tabIndex === 0 && (
                <>
                    <Box display={"grid"} gridTemplateColumns={{ xs: "1fr", sm: "repeat(2,1fr)", md: "repeat(3, 1fr)" }} gap={2}  borderRadius={2} p={2}>
                        {/* Category Field */}
                        <AutocompleteField
                            label={t('products.category')}
                            name="categoryId"
                            options={categoryOptions}
                            getOptionLabel={(option) => option.label || ''}
                            renderOption={(props, option) => (
                                <li {...props} key={option.label}>
                                    {option.label}
                                </li>
                            )}
                            value={categoryOptions.find(option => option.value === formik.values.categoryId) || null}
                            onChange={(event, value) => formik.setFieldValue('categoryId', value ? value.value : '')}
                            error={formik.touched.categoryId && Boolean(formik.errors.categoryId)}
                            required={true}
                            placeholder={t('products.selectCategory')}
                        />
                        {/* Product Name Field */}
                        <InputField
                            label={t('products.productName')}
                            name="name"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={formik.touched.name && Boolean(formik.errors.name)}
                            required={true}
                            placeholder={t('products.enterProductName')}
                        />

                        {/* Item Code Field */}
                        <InputField
                            label={t('products.itemCode')}
                            name="itemCode"
                            value={formik.values.itemCode}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={formik.touched.itemCode && Boolean(formik.errors.itemCode)}
                            required={true}
                            placeholder={t('products.enterItemCode')}
                        />
                    </Box>

                    <Box display="flex" alignItems="center" gap={1} p={2}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={formik.values.isPerishable || false}
                                    onChange={(event) => formik.setFieldValue('isPerishable', event.target.checked)}
                                    color="primary"
                                />
                            }
                            label={t('products.perishableProduct')}
                        />
                    </Box>

                    <Box display={"grid"} gridTemplateColumns={{ xs: "1fr", sm: "repeat(2,1fr)", md: "repeat(3, 1fr)" }} gap={2}  borderRadius={2} p={2}>
                        {/* Product Name Field */}
                        <InputField
                            label={t('products.expiryDate')}
                            name="name"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={formik.touched.name && Boolean(formik.errors.name)}
                            required={true}
                            placeholder={t('products.enterProductName')}
                        />

                        {/* Item Code Field */}
                        <InputField
                            label={t('products.erpReference')}
                            name="itemCode"
                            value={formik.values.itemCode}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={formik.touched.itemCode && Boolean(formik.errors.itemCode)}
                            required={true}
                            placeholder={t('products.enterItemCode')}
                        />
                    </Box>
                </>
            )}

            {tabIndex === 1 && (
                <Box display={"grid"} gridTemplateColumns={"0.3fr"} gap={2} borderRadius={2} p={2} height={"100%"}>
                    {/* Category Field */}
                    <AutocompleteField
                        label={t('products.transportableVehicleCategory')}
                        name="categoryId"
                        options={transportableVehicleCategoryOptions}
                        getOptionLabel={(option) => option.label || ''}
                        renderOption={(props, option) => (
                            <li {...props} key={option.label}>
                                {option.label}
                            </li>
                        )}
                        // value={categoryOptions.find(option => option.value === formik.values.categoryId) || null}
                        // onChange={(event, value) => formik.setFieldValue('categoryId', value ? value.value : '')}
                        // error={formik.touched.categoryId && Boolean(formik.errors.categoryId)}
                        // required={true}
                        placeholder={t('products.selectCategory')}
                    />
                </Box>
            )}

            {tabIndex === 2 && (
                <Box display={"grid"} gridTemplateColumns={{ xs: "1fr", sm: "repeat(2,1fr)", md: "repeat(3, 1fr)" }} gap={2}  borderRadius={2} p={2}>
                    {/* Category Field */}
                    <UnitInput units={['cm', 'm', 'ft', 'inch']} label="height" required />

                    {/* Category Field */}
                    <UnitInput units={['kg', 'g', 'mg']} label="Weight" required />

                    {/* Category Field */}
                    <UnitInput units={['m^3', 'cm^3']} label="volume" required />

                    {/* Category Field */}
                    {/* <DateInputField
                        label={t("revenueLicenseValidity")}
                        // name="revenueLicenseValidity"
                        // value={formik.values.revenueLicenseValidity}
                        // onChange={(name, value) => formik.setFieldValue(name, value)}
                        // error={formik.touched.revenueLicenseValidity && formik.errors.revenueLicenseValidity}
                        required={true}
                    /> */}
                </Box>
            )}

            {tabIndex === 3 && (
                <Box display={"grid"} gridTemplateColumns={"0.3fr"} gap={2}  borderRadius={2} p={2} height={"100%"}>
                    {/* Category Field */}
                    <AutocompleteField
                        label={t('products.transportableVehicleCategory')}
                        name="categoryId"
                        options={transportableVehicleCategoryOptions}
                        getOptionLabel={(option) => option.label || ''}
                        renderOption={(props, option) => (
                            <li {...props} key={option.label}>
                                {option.label}
                            </li>
                        )}
                        // value={categoryOptions.find(option => option.value === formik.values.categoryId) || null}
                        // onChange={(event, value) => formik.setFieldValue('categoryId', value ? value.value : '')}
                        // error={formik.touched.categoryId && Boolean(formik.errors.categoryId)}
                        // required={true}
                        placeholder={t('products.selectCategory')}
                    />
                </Box>
            )}

            <ActionButtons
                onCancel={() => setShowProductPage(true)}
                onClear={() => formik.resetForm()}
                onSave={formik.handleSubmit}
            />

            <SnackbarComponent
                open={snackbar.open}
                handleClose={() => setSnackbar({ ...snackbar, open: false })}
                message={snackbar.message}
                severity={snackbar.severity}
            />
        </Box>
    );
};

export default ProductForm;