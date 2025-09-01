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
        // console.error('Error creating transport order:', error);
        // alert('Failed to create transport order. Please try again.');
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
  }, [customers, formik]);

  // Update editing product when editingProductIndex changes
  useEffect(() => {
    if (editingProductIndex !== null) {
      const product =
        formik.values.packageCreateDTOS[editingProductIndex.packageIndex]
          ?.transportItemCreateDTOS[editingProductIndex.productIndex];

      if (product) {
        const productData = getProductById(product.productId);
        if (productData) {
          setProductCategoryId(productData.categoryId || null);
        }
      }
    }
  }, [editingProductIndex, formik.values.packageCreateDTOS, getProductById]);

  // Sync calendar state with Formik when it changes
  useEffect(() => {
    if (dateRange && dateRange[0] && dateRange[1]) {
      console.log({ dateRange });

      formik.setFieldValue('deliveryDateFrom', dateRange[0]);
      formik.setFieldValue('deliveryDateTo', dateRange[1]);
    } else {
      formik.setFieldValue('deliveryDateFrom', null);
      formik.setFieldValue('deliveryDateTo', null);
    }
  }, [dateRange]);

  // Sync Formik values to calendar state when they change
  useEffect(() => {
    if (formik.values.deliveryDateFrom || formik.values.deliveryDateTo) {
      setDateRange([
        formik.values.deliveryDateFrom,
        formik.values.deliveryDateTo,
      ]);
    }
  }, [formik.values.deliveryDateFrom, formik.values.deliveryDateTo]);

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
        // dateTime={{ date: '2025-01-20', time: '09:30 AM' }}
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
                // If both dates are selected, close the calendar popup
                if (
                  e.value &&
                  e.value[0] &&
                  e.value[1] &&
                  calendarRef.current
                ) {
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
            // masterData={masterData} // Pass masterData directly
            productCategoryId={productCategoryId}
            setProductCategoryId={setProductCategoryId}
            isMobile={isMobile}
            products={products} // Pass products based on selected category
            categories={categories} // Pass categories for selection
            allProducts={allProducts} // Pass all products for selection
            packageType={packageType}
            packageQuantity={packageQuantity}
          />
          <AddedProductList
            formik={formik}
            setEditingProductIndex={setEditingProductIndex}
            editingProductIndex={editingProductIndex}
            products={products} // Pass products based on selected category
            categories={categories} // Pass categories for selection
            allProducts={allProducts} // Pass all products for selection
            // masterData={masterData} // Pass masterData directly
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
            isSaveDisabled={!formik.isValid || formik.isSubmitting} // <-- Pass disabled state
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
