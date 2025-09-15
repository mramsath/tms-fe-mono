import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { AutocompleteField, InputField } from '@tms/shared';
import { validateProductFields } from '../../../index';

const AddProduct = ({
  formik,
  setEditingProductIndex,
  editingProductIndex,
  productCategoryId,
  setProductCategoryId,
  isMobile,
  categories = [],
  products = [],
  allProducts = [],
  packageType,
  packageQuantity,
  selectedPackageId,
}) => {
  // Debug logs removed to prevent noisy console and potential reflows
  
  const { t } = useTranslation('transportOrder');

  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [uom, setUom] = useState('');
  const [errors, setErrors] = useState({});
  const prefillKeyRef = useRef(null);

  // Find selected product and its uomData
  const selectedProduct = products.find((prod) => prod.id === productId);
  const uomOptions = selectedProduct?.uomData || [];

  const handleClear = useCallback(() => {
    setProductCategoryId(null);
    setProductId('');
    setQuantity('');
    setUom('');
    setErrors({});
    setEditingProductIndex(null);
  }, [setProductCategoryId, setEditingProductIndex]);

  // Populate fields when editingProductIndex changes
  useEffect(() => {
    if (editingProductIndex !== null) {
      const product =
        formik.values.packageCreateDTOS[editingProductIndex.packageIndex]
          ?.transportItemCreateDTOS[editingProductIndex.productIndex];

      if (product) {
        const newKey = `${editingProductIndex.packageIndex}-${editingProductIndex.productIndex}`;
        if (prefillKeyRef.current === newKey) {
          return;
        }
        // Prefer master list to resolve categoryId by productId
        const product_data = (allProducts || []).find((p) => p.id === product.productId) ||
          (products || []).find((p) => p.id === product.productId);

        const resolvedCategoryId = (product_data && product_data.categoryId) || product.categoryId || null;
        if (resolvedCategoryId !== productCategoryId) {
          setProductCategoryId(resolvedCategoryId);
        }
        if (product.productId !== productId) {
          setProductId(product.productId);
        }
        const resolvedQty = ((product.totalItemQty ?? product.quantity) ?? '').toString();
        if (resolvedQty !== quantity) {
          setQuantity(resolvedQty);
        }
        const resolvedUom = product.uomId || '';
        if (resolvedUom !== uom) {
          setUom(resolvedUom);
        }
        prefillKeyRef.current = newKey;
      }
    } else if (
      editingProductIndex === null &&
      productId === '' &&
      quantity === ''
    ) {
      handleClear();
      prefillKeyRef.current = null;
    }
  }, [editingProductIndex, handleClear]); // eslint-disable-line react-hooks/exhaustive-deps

  const validateFields = () => {
    const validationValues = {
      productCategoryId,
      productId,
      quantity,
      uom,
      uomOptions
    };
    
    const newErrors = validateProductFields(validationValues);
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

    // If editing an existing item, preserve the transportItemId
    if (editingProductIndex !== null) {
      const existingItem = formik.values.packageCreateDTOS[editingProductIndex.packageIndex]
        ?.transportItemCreateDTOS[editingProductIndex.productIndex];
      if (existingItem?.transportItemId) {
        newProduct.transportItemId = existingItem.transportItemId;
      }
    }

    // If packageType is passed via props or exists in initialValues
    if (packageType) {
      const updatedPackages = [...formik.values.packageCreateDTOS];
      const packageIndex = updatedPackages.findIndex(
        (pkg) => pkg.type === packageType
      );

      if (packageIndex > -1) {
        // Package exists - update the productPackageId if it's not set
        if (!updatedPackages[packageIndex].productPackageId && selectedPackageId) {
          updatedPackages[packageIndex].productPackageId = selectedPackageId;
        }
        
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
        // For new packages, don't set productPackageId (will be handled by payload processing)
        const newPackage = {
          type: packageType,
          packageQty: packageQuantity, // or default value
          transportItemCreateDTOS: [newProduct],
        };
        
        // Only set productPackageId if we're editing an existing package
        if (editingProductIndex !== null && selectedPackageId) {
          newPackage.productPackageId = selectedPackageId;
        }
        
        updatedPackages.push(newPackage);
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
