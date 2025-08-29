import React, { useEffect, useState } from 'react';
import { Box, Button, TextField, Typography, MenuItem } from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import { useTranslation } from 'react-i18next';
import { AutocompleteField, InputField } from '@tms/shared';

const AddProduct = ({
  formik,
  setEditingProductIndex,
  editingProductIndex,
  productCategoryId,
  setProductCategoryId,
  isMobile,
  categories = [],
  products = [],
  packageType,
  packageQuantity,
}) => {
  const { t } = useTranslation('transportOrder');

  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [uom, setUom] = useState('');
  const [errors, setErrors] = useState({});

  // Find selected product and its uomData
  const selectedProduct = products.find((prod) => prod.id === productId);
  const uomOptions = selectedProduct?.uomData || [];

  // Populate fields when editingProductIndex changes
  useEffect(() => {
    if (editingProductIndex !== null) {
      const product =
        formik.values.packageCreateDTOS[editingProductIndex.packageIndex]
          ?.transportItemCreateDTOS[editingProductIndex.productIndex];

      if (product) {
        const product_data = products.find(
          (prod) => prod.id === product.productId
        );

        setProductCategoryId(product.categoryId || null);
        setProductId(product.productId);
        setQuantity(product.totalItemQty.toString());
        setUom(product.uomId || '');
      }
    } else if (
      editingProductIndex === null &&
      productId === '' &&
      quantity === ''
    ) {
      handleClear();
    }
  }, [editingProductIndex, formik.values.transportItemCreateDTOS]);

  const validateFields = () => {
    const newErrors = {};
    if (!productCategoryId)
      newErrors.productCategory = 'Product Category is required';
    if (!productId) newErrors.productId = 'Product is required';
    //  if (!packageType) newErrors.productId = 'Package type is required';
    if (!quantity) newErrors.quantity = 'Quantity is required';
    else if (!/^\d+$/.test(quantity))
      newErrors.quantity = 'Quantity must be a number';
    if (uomOptions.length > 0 && !uom) newErrors.uom = 'UOM is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddProduct = () => {
    if (!validateFields()) return;

    const newProduct = {
      productId: productId,
      totalItemQty: parseInt(quantity, 10),
      uomId: uomOptions.length > 0 ? uom : selectedProduct?.uom || '',
    };

    // If packageType is passed via props or exists in initialValues
    if (packageType) {
      const updatedPackages = [...formik.values.packageCreateDTOS];
      const packageIndex = updatedPackages.findIndex(
        (pkg) => pkg.type === packageType
      );

      if (packageIndex > -1) {
        // Package exists
        const updatedTransportList = [
          ...updatedPackages[packageIndex].transportItemCreateDTOS,
        ];

        if (editingProductIndex !== null) {
          updatedTransportList[editingProductIndex.productIndex] = newProduct;
          setEditingProductIndex(null);
        } else {
          updatedTransportList.push(newProduct);
        }

        updatedPackages[packageIndex].transportItemCreateDTOS =
          updatedTransportList;
      } else {
        // Package doesn't exist — create it
        updatedPackages.push({
          type: packageType,
          packageQty: packageQuantity, // or default value
          transportItemCreateDTOS: [newProduct],
        });
      }

      formik.setFieldValue('packageCreateDTOS', updatedPackages);
    }
    // else {
    //   // Fallback: old logic without packageType
    //   if (editingProductIndex !== null) {
    //     const updatedList = [...formik.values.transportItemCreateDTOS];
    //     updatedList[editingProductIndex] = newProduct;
    //     formik.setFieldValue('transportItemCreateDTOS', updatedList);
    //     setEditingProductIndex(null);
    //   } else {
    //     formik.setFieldValue('transportItemCreateDTOS', [
    //       ...formik.values.transportItemCreateDTOS,
    //       newProduct,
    //     ]);
    //   }
    // }

    handleClear();
  };

  const handleClear = () => {
    setProductCategoryId(null);
    setProductId('');
    setQuantity('');
    setUom('');
    setErrors({});
    setEditingProductIndex(null);
  };

  return (
    <Box display={'flex'} flexDirection="column" flex={1}>
      <Typography variant="subtitle1" gutterBottom fontWeight={600}>
        {t('orders.addProducts')}
      </Typography>
      <Box
        p={2}
        display={'flex'}
        flexDirection={'column'}
        style={{ backgroundColor: '#F7F7F7', borderRadius: '8px' }}
      >
        <Box
          display="flex"
          gap={2}
          mb={2}
          flexDirection={isMobile ? 'column' : 'row'}
        >
          <Box flex={1}>
            <AutocompleteField
              label={t('orders.productCategory')}
              options={categories}
              value={productCategoryId}
              onChange={(event, value) => setProductCategoryId(value)}
              placeholder={t('orders.selectCategory')}
              error={!!errors.productCategory}
              // required
              labelKey="name"
              valueKey="id"
            />
          </Box>
          <Box flex={1}>
            <AutocompleteField
              label={t('orders.product')}
              options={products || []}
              value={productId}
              onChange={(event, value) => {
                setProductId(value || '');
                setUom(''); // Reset UOM when product changes
              }}
              placeholder={t('orders.selectProduct')}
              error={!!errors.productId}
              // required
              disabled={!productCategoryId}
              labelKey="name"
              valueKey="id"
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.name}
                </li>
              )}
            />
          </Box>
        </Box>

        <Box
          display="flex"
          gap={2}
          mb={2}
          flexDirection={isMobile ? 'column' : 'row'}
        >
          <Box flex={1}>
            <InputField
              label={t('orders.qty')}
              name="quantity"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              error={!!errors.quantity}
              // required
              placeholder={t('orders.enterQuantity')}
              allowOnlyNumbers
            />
          </Box>
          <Box flex={1}>
            {/* {uomOptions.length > 0 ? ( */}
            <AutocompleteField
              label={t('orders.uom')}
              options={uomOptions}
              value={uom}
              onChange={(event, value) => setUom(value)}
              placeholder={t('orders.selectUom')}
              error={!!errors.uom}
              // required
              labelKey="uomCode"
              valueKey="id"
            />
            {/* <TextField
              select
              label={t('orders.uom')}
              name="uom"
              value={uom}
              onChange={(e) => setUom(e.target.value)}
              error={!!errors.uom}
              helperText={errors.uom}
              required
              fullWidth
              placeholder={t('orders.selectUom')}
              sx={{ backgroundColor: '#FFFFFF', borderRadius: '8px' }}
              size="small"
            >
              <MenuItem value="">-- {t('orders.selectUom')} --</MenuItem>
              {uomOptions.map((u) => (
                <MenuItem key={u.id} value={u.uomCode}>
                  {u.uomName}
                </MenuItem>
              ))}
            </TextField> */}
            {/* ) : (
              <InputField
                label={t('orders.uom')}
                name="uom"
                size="small"
                value={
                  productId
                    ? products.find((prod) => prod.id === productId)?.uom ||
                      'Not Found'
                    : ''
                }
                disabled
                placeholder={t('orders.selectAProduct1st')}
              />
            )} */}
          </Box>
        </Box>

        <Box display="flex" justifyContent="flex-end" gap={2}>
          <Button variant="outlined" color="secondary" onClick={handleClear}>
            Clear
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleAddProduct}
            disabled={
              !productCategoryId ||
              !productId ||
              !quantity ||
              (uomOptions.length > 0 && !uom) ||
              packageType === '' ||
              packageQuantity === ''
            }
          >
            {editingProductIndex !== null ? 'Update' : 'Add'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default AddProduct;
