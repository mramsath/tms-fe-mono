import React, { useEffect, useState } from 'react';
import { Box, Button, TextField, Typography } from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import { useTranslation } from 'react-i18next';
import { AutocompleteField, InputField } from '@tms/shared';


const AddProduct = ({
    formik,
    setEditingProductIndex,
    editingProductIndex,
    masterData,
    productCategoryId,
    setProductCategoryId,
    isMobile
}) => {

    const { t } = useTranslation('transportOrder');

    const [productId, setProductId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [errors, setErrors] = useState({});



    // Extract categories from masterData
    const categories = masterData.map((category) => ({
        id: category.id,
        name: category.name,
    }));

    // Extract products for the selected category
    const products =
        masterData.find((category) => category.id === productCategoryId)?.products || [];

    // Populate fields when editingProductIndex changes
    useEffect(() => {
        if (editingProductIndex !== null) {
            const product = formik.values.transportItemCreateDTOList[editingProductIndex];
            if (product) {
                // Find the categoryId from the masterData
                const category = masterData.find((cat) =>
                    cat.products.some((prod) => prod.id === product.productId)
                );
                setProductCategoryId(category?.id || null);
                setProductId(product.productId);
                setQuantity(product.quantity.toString());
            }
        } else if (editingProductIndex === null && productId === '' && quantity === '') {
            // Only clear fields if they are already empty
            handleClear();
        }
    }, [editingProductIndex, formik.values.transportItemCreateDTOList]);

    const validateFields = () => {
        const newErrors = {};
        if (!productCategoryId) newErrors.productCategory = 'Product Category is required';
        if (!productId) newErrors.productId = 'Product is required';
        if (!quantity) newErrors.quantity = 'Quantity is required';
        else if (!/^\d+$/.test(quantity)) newErrors.quantity = 'Quantity must be a number';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleAddProduct = () => {
        if (!validateFields()) return;

        const newProduct = {
            productId: productId,
            quantity: parseInt(quantity, 10),
        };

        if (editingProductIndex !== null) {
            const updatedList = [...formik.values.transportItemCreateDTOList];
            updatedList[editingProductIndex] = newProduct;
            formik.setFieldValue('transportItemCreateDTOList', updatedList);
            setEditingProductIndex(null);
        } else {
            formik.setFieldValue('transportItemCreateDTOList', [
                ...formik.values.transportItemCreateDTOList,
                newProduct,
            ]);
        }

        handleClear();
    };

    const handleClear = () => {
        setProductCategoryId(null);
        setProductId('');
        setQuantity('');
        setErrors({});
        setEditingProductIndex(null);
    };

    return (
        <Box display={'flex'} flexDirection="column" gap={2} flex={1}>
            <Typography variant="subtitle1" gutterBottom>
                {t('orders.addProducts')}
            </Typography>
            <Box p={2} display={'flex'} flexDirection={'column'} style={{ backgroundColor: '#F7F7F7', borderRadius: '8px' }}>
                <Box display="flex" gap={2} mb={2} flexDirection={isMobile ? 'column' : 'row'}>
                    <Box flex={1}>
                        <AutocompleteField
                            label={t("orders.productCategory")}
                            options={categories}
                            value={categories.find((cat) => cat.id === productCategoryId) || null}
                            onChange={(event, newValue) => setProductCategoryId(newValue ? newValue.id : null)}
                            placeholder={t("orders.selectCategory")}
                            error={!!errors.productCategory}
                            required
                            showChipInBox
                        />
                    </Box>
                    <Box flex={1}>
                        <AutocompleteField
                            label={t("orders.product")}
                            options={products || []}
                            value={(products || []).find((prod) => prod.id === productId) || null}
                            onChange={(event, newValue) => setProductId(newValue ? newValue.id : "")}
                            placeholder={t("orders.selectProduct")}
                            error={!!errors.productId}
                            required
                            disabled={!productCategoryId}
                            showChipInBox={true}
                        />
                    </Box>
                </Box>

                <Box display="flex" gap={2} mb={2} flexDirection={isMobile ? 'column' : 'row'}>
                    <Box flex={1}>
                        <InputField
                            label={t('orders.qty')}
                            name="quantity"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            error={!!errors.quantity}
                            required
                            placeholder={t('orders.enterQuantity')}
                        // inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
                        />
                    </Box>
                    <Box flex={1}>
                        <InputField
                            label={t('orders.uom')}
                            name="uom"
                            value={
                                productId
                                    ? products.find((prod) => prod.id === productId)?.uom || 'Not Found'
                                    : ''
                            }
                            disabled
                            placeholder={t('orders.selectAProduct1st')}
                        // sx={{ bgcolor: '#CACACA' }}
                        />
                    </Box>
                </Box>

                <Box display="flex" justifyContent="flex-end" gap={2}>
                    <Button variant="outlined" color="secondary" onClick={handleClear}>
                        Clear
                    </Button>
                    <Button variant="contained" color="primary" onClick={handleAddProduct}>
                        {editingProductIndex !== null ? 'Update' : 'Add'}
                    </Button>
                </Box>
            </Box>
        </Box>
    );
};

export default AddProduct;