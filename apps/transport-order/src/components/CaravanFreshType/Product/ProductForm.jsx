import React, { useState, useEffect } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup';
import { Box, TextField, Typography, useMediaQuery, useTheme, Autocomplete, Button, Select, MenuItem, InputAdornment } from '@mui/material'
import ProductPageV2 from './ProductPageV2';
import { createProduct, updateProduct, getAllColors, getAllMetricUnits } from '../../../services/ProductService';
import { getAllCategories } from '../../../services/CategoryService';
import { useTranslation } from 'react-i18next';
import { ActionButtons, AutocompleteField, DateInputField, GenericHeader, InputField, SnackbarComponent, UnitInput } from '@tms/shared';

export const validationSchema = Yup.object({
    name: Yup.string().required('Category name is required'),
    itemCode: Yup.string(),
    categoryId: Yup.number().required('Category ID is required'),
    uom: Yup.string().required('Unit of Measure is required'),
})

const ProductForm = ({ product }) => {
    const { t } = useTranslation('transportOrder');

    const [showProductPage, setShowProductPage] = useState(false);
    const [categoryOptions, setCategoryOptions] = useState([]);
    const [colorOptions, setColorOptions] = useState([]);
    const [uomOptions, setUomOptions] = useState([]);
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
                const res = await getAllCategories();
                const categories = res.content;
                const options = categories.map((category) => ({
                    label: category.name,
                    value: category.id,
                }));
                setCategoryOptions(options);
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };

        const fetchColors = async () => {
            try {
                const colors = await getAllColors();
                const options = colors.map((color) => ({
                    label: color,
                    value: color,
                }));
                setColorOptions(options);
            } catch (error) {
                console.error('Error fetching colors:', error);
            }
        };

        const fetchMetricUnits = async () => {
            try {
                const units = await getAllMetricUnits();
                const options = units.map((unit) => ({
                    label: unit,
                    value: unit,
                }));
                setUomOptions(options);
            } catch (error) {
                console.error('Error fetching metric units:', error);
            }
        };

        fetchCategories();
        fetchColors();
        fetchMetricUnits();
    }, []);

    // const uomOptions = [
    //     { label: 'KG', value: 'KG' },
    //     { label: 'LB', value: 'LB' },
    //     { label: 'L', value: 'L' },
    //     { label: 'GAL', value: 'GAL' },
    //     { label: 'M3', value: 'M3' },
    //     { label: 'CM', value: 'CM' },
    //     { label: 'INCH', value: 'INCH' },
    //     { label: 'FT', value: 'FT' },
    //     { label: 'YD', value: 'YD' },
    //     { label: 'M', value: 'M' },
    //     { label: 'MM', value: 'MM' },
    // ];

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
            color: product?.color || '',
        },
        validationSchema: validationSchema,
        onSubmit: async (values) => {
            try {
                if (product) {
                    // Update existing product
                    await updateProduct(product.id, values);
                    setSnackbar({
                        open: true,
                        message: 'Product updated successfully!',
                        severity: 'success',
                    });
                } else {
                    // Create new product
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

    if (showProductPage) {
        return <ProductPageV2 />;
    }

    return (
        <Box bgcolor={'#FFFFFF'} display={'flex'} flexDirection="column" gap={2} flex={1} padding={2}>
            <GenericHeader
                title={product ? t('products.editProduct') : t('products.newProduct')} // Dynamic title
                onBackClick={() => setShowProductPage(true)} // Back button functionality
                isMobile={isMobile} // Responsive behavior
            />

            <Box display={"grid"} gridTemplateColumns={{ xs: "1fr", sm: "2fr 1fr", md: "2fr 1fr" }} gap={2} borderRadius={2} p={2}>
                <Box display={'flex'} flexDirection="column" gap={2} flex={1}>
                    <Typography variant="subtitle1" gutterBottom>
                        {t('products.productDetails')}
                    </Typography>

                    <Box display={"grid"} gridTemplateColumns={{ xs: "1fr", sm: "repeat(2,1fr)", md: "repeat(2, 1fr)" }} gap={2} bgcolor={"#F7F7F7"} borderRadius={2} p={2}>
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
                            required={false}
                            placeholder={t('products.enterItemCode')}
                        />

                        {/* Category Field */}
                        {/* <AutocompleteField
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
                        /> */}
                        <AutocompleteField
                            label={t('products.category')}
                            name="categoryId"
                            options={categoryOptions}
                            value={formik.values.categoryId}
                            onChange={(event, value) => formik.setFieldValue('categoryId', value)}
                            onBlur={formik.handleBlur}
                            error={formik.touched.categoryId && Boolean(formik.errors.categoryId)}
                            required={true}
                            placeholder={t('products.selectCategory')}
                            labelKey="label"
                            valueKey="value"
                        />

                        {/* Unit of Measure Field */}
                        <AutocompleteField
                            label={t('products.unitOfMeasure')}
                            name="uom"
                            options={uomOptions}
                            value={formik.values.uom}
                            onChange={(event, value) => formik.setFieldValue('uom', value)}
                            onBlur={formik.handleBlur}
                            error={formik.touched.uom && Boolean(formik.errors.uom)}
                            helperText={formik.touched.uom && formik.errors.uom}
                            required={true}
                            placeholder={t('products.selectUnitOfMeasure')}
                            labelKey="label"
                            valueKey="value"
                        />

                        {/* Color Field */}
                        <AutocompleteField
                            label={t('products.color')}
                            name="color"
                            options={colorOptions}
                            value={formik.values.color}
                            onChange={(event, value) => formik.setFieldValue('color', value)}
                            onBlur={formik.handleBlur}
                            error={formik.touched.color && Boolean(formik.errors.color)}
                            required={false}
                            placeholder={t('products.selectColor')}
                            labelKey="label"
                            valueKey="value"
                        />
                    </Box>
                </Box>
                <Box display={'flex'} flexDirection="column" gap={2} flex={1}>
                    {/* <Typography variant="subtitle1" gutterBottom>
                        {t('products.transportInformation')}
                    </Typography> */}
                    {/* <Box display={"grid"} gridTemplateColumns={"1fr"} gap={2} bgcolor={"#F7F7F7"} borderRadius={2} p={2} height={"100%"}> */}
                        {/* Category Field */}
                        {/* <AutocompleteField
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
                        /> */}
                    {/* </Box> */}

                </Box>
                <Box display={'flex'} flexDirection="column" gap={2} flex={1}>
                    {/* <Typography variant="subtitle1" gutterBottom>
                        {t('products.productDimensionInformation')}
                    </Typography> */}

                    {/* <Box display={"grid"} gridTemplateColumns={{ xs: "1fr", sm: "repeat(2,1fr)", md: "repeat(2, 1fr)" }} gap={2} bgcolor={"#F7F7F7"} borderRadius={2} p={2}> */}
                        {/* Category Field */}
                        {/* <UnitInput units={['cm', 'm', 'ft', 'inch']} label="height"  /> */}

                        {/* Category Field */}
                        {/* <UnitInput units={['kg', 'g', 'mg']} label="Weight"  /> */}

                        {/* Category Field */}
                        {/* <UnitInput units={['m^3', 'cm^3']} label="volume"  /> */}

                        {/* Category Field */}
                        {/* <DateInputField
                            label={t("revenueLicenseValidity")}
                            // name="revenueLicenseValidity"
                            // value={formik.values.revenueLicenseValidity}
                            // onChange={(name, value) => formik.setFieldValue(name, value)}
                            // error={formik.touched.revenueLicenseValidity && formik.errors.revenueLicenseValidity}
                            // required={true}
                        /> */}
                    {/* </Box> */}
                </Box>
            </Box>




            <ActionButtons
                onCancel={() => setShowProductPage(true)}
                onClear={() => formik.resetForm()}
                onSave={formik.handleSubmit}
                isLastTab={true}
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