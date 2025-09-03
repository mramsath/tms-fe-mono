import React, { useState, useEffect, useRef } from 'react';
import { useFormik } from 'formik';
import {
  createTransportOrder,
  updateTransportOrder,
} from '../../../services/TransportOrderService';
import { Calendar } from 'primereact/calendar';

import {
  Box,
  useMediaQuery,
  useTheme,
  Typography,
} from '@mui/material';
import SelectCustomer from './SelectCustomer';
import AddProduct from './AddProduct';
import AddedProductList from './AddedProductList';
import TransportOrderAllTabs from './TransportOrderAllTabsV2';
import { useTranslation } from 'react-i18next';
import {
  ActionButtons,
  GenericHeader,
  SnackbarComponentMUI,
} from '@tms/shared';
import AddPackage from './AddPackage';

// Import organized modules
import {
  orderFormValidationSchema,
  getFormInitialValues,
  useTransportOrderData,
  MOBILE_BREAKPOINTS
} from '../../../index';

const OrderForm = ({ order }) => {
  const [isEditingOrderName, setIsEditingOrderName] = useState(false);
  const [showTransportOrderTabs, setShowTransportOrderTabs] = useState(false);
  const [editingProductIndex, setEditingProductIndex] = useState(null);

  const [productCategoryId, setProductCategoryId] = useState(null);
  const [dateRange, setDateRange] = useState(null); // Separate state for Calendar
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [products, setProducts] = useState([]); // Store products for selected category
  const [packageType, setPackageType] = useState('');
  const [packageQuantity, setPackageQuantity] = useState('');

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const { t } = useTranslation('transportOrder');

  // Use the centralized data hook
  const {
    masterData,
    categories,
    allProducts,
    customers,
    packageData,
    packageTypeOptions,
    getProductsByCategory,
    getProductById
  } = useTransportOrderData();

  // Update products when category changes
  useEffect(() => {
    if (productCategoryId) {
      const productsData = getProductsByCategory(productCategoryId);
      setProducts(productsData);
    }
  }, [productCategoryId, getProductsByCategory]);

  // Update product category when editing product
  useEffect(() => {
    if (editingProductIndex !== null) {
      const product = getProductById(editingProductIndex.productId);
      if (product) {
        setProductCategoryId(product.categoryId || null);
      }
    }
  }, [editingProductIndex, getProductById]);

  const formik = useFormik({
    initialValues: getFormInitialValues(order),
    validationSchema: orderFormValidationSchema,
    onSubmit: async (values) => {
      console.log('Submitting form with values:', values);
      try {
        if (order) {
          // Update existing order
          const response = await updateTransportOrder(order.id, values);
          setSnackbar({
            open: true,
            message: 'Order updated successfully!',
            severity: 'success',
          });
          // Close the form after successful update
          setTimeout(() => {
            setShowTransportOrderTabs(true);
          }, 1500); // Delay to show the success message
        } else {
          // Create new order
          const response = await createTransportOrder(values);
          setSnackbar({
            open: true,
            message: 'Order created successfully!',
            severity: 'success',
          });
          // Clear the form after successful creation
          formik.resetForm();
          setEditingProductIndex(null);
          setProductCategoryId(null);
          setDateRange(null);
          setPackageType('');
          setPackageQuantity('');
        }
      } catch (error) {
        setSnackbar({
          open: true,
          message: 'Error creating transport order. Please try again.',
          severity: 'error',
        });
      }
    },
  });

  // Set default customer when customers are loaded
  useEffect(() => {
    if (customers.length > 0) {
      formik.setFieldValue('customerId', customers[0]?.id || '');
    }
  }, [customers]);

  // Initialize date range once from initial Formik values (avoid loops)
  useEffect(() => {
    const from = formik.values.deliveryDateFrom
      ? new Date(formik.values.deliveryDateFrom)
      : null;
    const to = formik.values.deliveryDateTo
      ? new Date(formik.values.deliveryDateTo)
      : null;
    if (from || to) {
      setDateRange([from, to]);
    }
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const calendarRef = useRef(null);

  if (showTransportOrderTabs) {
    return <TransportOrderAllTabs />;
  }

  return (
    <Box
      p={4}
      bgcolor={'#ffffff'}
      overflow={'auto'}
      height={{ xs: '79vh', md: '87vh' }}
    >
      <GenericHeader
        title={t('orders.orderName')}
        isEditing={isEditingOrderName}
        setIsEditing={setIsEditingOrderName}
        formik={formik}
        fieldName="orderName"
        placeholder="Click to add order name"
        onBackClick={() => setShowTransportOrderTabs(true)}
      />
      <Box display="flex" gap={4} flexDirection={isMobile ? 'column' : 'row'}>
        <SelectCustomer formik={formik} customers={customers} />
        <Box flex={2} display={'flex'} flexDirection={'column'}>
          <Box
            display="flex"
            flexDirection={'column'}
            alignItems={'flex-end'}
            mb={2}
          >
            {/* PrimeReact Date Range Picker */}
            <Calendar
              ref={calendarRef}
              value={dateRange}
              onChange={(e) => {
                setDateRange(e.value);
                if (e.value && e.value[0]) {
                  formik.setFieldValue('deliveryDateFrom', e.value[0]);
                } else {
                  formik.setFieldValue('deliveryDateFrom', null);
                }
                if (e.value && e.value[1]) {
                  formik.setFieldValue('deliveryDateTo', e.value[1]);
                } else {
                  formik.setFieldValue('deliveryDateTo', null);
                }
                // Close after selecting both dates
                if (e.value && e.value[0] && e.value[1] && calendarRef.current) {
                  calendarRef.current.hide();
                }
              }}
              selectionMode="range"
              placeholder="Select Delivery Date Range"
              showIcon
              style={{ width: '31%', marginBottom: '8px' }}
              dateFormat="yy-mm-dd"
              readOnlyInput
              minDate={new Date()} // <-- Disable past dates
            />
            <Box sx={{ width: '31%' }}>
              {formik.touched.deliveryDateFrom &&
                formik.errors.deliveryDateFrom && (
                  <Typography color="error" variant="body2">
                    {formik.errors.deliveryDateFrom}
                  </Typography>
                )}
            </Box>
            <Box sx={{ width: '31%' }}>
              {formik.touched.deliveryDateTo &&
                formik.errors.deliveryDateTo && (
                  <Typography color="error" variant="body2">
                    {formik.errors.deliveryDateTo}
                  </Typography>
                )}
            </Box>
          </Box>

          <AddPackage
            formik={formik}
            packageType={packageType}
            setPackageType={setPackageType}
            packageErrors={{
              packageType:
                formik.touched.packageType && formik.errors.packageType,
              packageQuantity:
                formik.touched.packageQuantity && formik.errors.packageQuantity,
            }}
            packageQuantity={packageQuantity}
            setPackageQuantity={setPackageQuantity}
            isMobile={isMobile}
            editingProductIndex={editingProductIndex}
            packageData={packageData}
          />
          <AddProduct
            formik={formik}
            setEditingProductIndex={setEditingProductIndex}
            editingProductIndex={editingProductIndex}
            productCategoryId={productCategoryId}
            setProductCategoryId={setProductCategoryId}
            isMobile={isMobile}
            products={products}
            categories={categories}
            allProducts={allProducts}
            packageType={packageType}
            packageQuantity={packageQuantity}
          />
          <AddedProductList
            formik={formik}
            setEditingProductIndex={setEditingProductIndex}
            editingProductIndex={editingProductIndex}
            products={products}
            categories={categories}
            allProducts={allProducts}
          />

          <ActionButtons
            onCancel={() => setShowTransportOrderTabs(true)}
            onClear={() => {
              formik.resetForm();
              setEditingProductIndex(null);
              setProductCategoryId(null);
              setDateRange(null);
            }}
            onSave={formik.handleSubmit}
            isLastTab={true}
            isSaveDisabled={!formik.isValid || formik.isSubmitting}
          />
        </Box>
      </Box>

      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default OrderForm;
