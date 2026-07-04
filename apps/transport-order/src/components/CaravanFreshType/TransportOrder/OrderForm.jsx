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
  Button,
  CircularProgress,
} from '@mui/material';
import SelectCustomer from './SelectCustomer';
import AddProduct from './AddProduct';
import AddedProductList from './AddedProductList';
import TransportOrderAllTabs from './TransportOrderAllTabsV2';
import { useTranslation } from 'react-i18next';
import {
  GenericHeader,
  SnackbarComponentMUI,
  LoadingButton,
} from '@tms/shared';
import AddPackage from './AddPackage';

// Import organized modules
import {
  orderFormValidationSchema,
  getFormInitialValues,
  useTransportOrderData,
} from '../../../index';
import { processTransportOrderPayload } from '../../../utils/transportOrderUtils';
import { canModifyTransportOrder } from '../../../utils/orderStatusUpdateUtils';

const OrderForm = ({ order, packageData = [], userEmail }) => {
  const [isEditingOrderName, setIsEditingOrderName] = useState(false);
  const [showTransportOrderTabs, setShowTransportOrderTabs] = useState(false);
  const [editingProductIndex, setEditingProductIndex] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false); // Loading state for form submission

  const [productCategoryId, setProductCategoryId] = useState(null);
  const [deliveryDate, setDeliveryDate] = useState(null); // Delivery date (existing)
  const [deliveryTime, setDeliveryTime] = useState(''); // Delivery time (HH:mm)
  const [orderDate, setOrderDate] = useState(null); // Order Date (new)
  const [orderTime, setOrderTime] = useState(''); // Order Time (new HH:mm)
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [products, setProducts] = useState([]); // Store products for selected category
  const [packageType, setPackageType] = useState('');
  const [packageQuantity, setPackageQuantity] = useState('');
  const [selectedPackageId, setSelectedPackageId] = useState(null);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const { t } = useTranslation('transportOrder');

  // Use the centralized data hook
  const {
    categories,
    allProducts,
    customers,
    getProductsByCategory,
    getProductById,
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
      // Enforce required delivery date and time
      const deliveryErrors = {};
      if (!values.deliveryDateFrom) {
        deliveryErrors.deliveryDateFrom = 'Delivery date is required';
      }
      if (!values.deliveryTime) {
        deliveryErrors.deliveryTime = 'Delivery time is required';
      }
      // Cross-field: orderDate/time must not be later than deliveryDateFrom/time
      if (values.orderDate && values.deliveryDateFrom) {
        const orderDateOnly = new Date(values.orderDate);
        const deliveryDateOnly = new Date(values.deliveryDateFrom);
        const o = new Date(
          orderDateOnly.getFullYear(),
          orderDateOnly.getMonth(),
          orderDateOnly.getDate()
        );
        const d = new Date(
          deliveryDateOnly.getFullYear(),
          deliveryDateOnly.getMonth(),
          deliveryDateOnly.getDate()
        );
        if (o > d) {
          deliveryErrors.orderDate =
            'Order date cannot be later than delivery date';
        } else if (o.getTime() === d.getTime()) {
          // Same day – compare times HH:mm
          const parseHhMm = (hhmm) => {
            if (!hhmm || typeof hhmm !== 'string') return { h: 0, m: 0 };
            const parts = hhmm.split(':');
            const h = Number.parseInt(parts[0], 10) || 0;
            const m = Number.parseInt(parts[1], 10) || 0;
            return { h, m };
          };
          const ot = parseHhMm(values.orderTime);
          const dt = parseHhMm(values.deliveryTime);
          const orderLater = ot.h > dt.h || (ot.h === dt.h && ot.m > dt.m);
          if (orderLater) {
            deliveryErrors.orderDate =
              'Order time cannot be later than delivery time on the same day';
          }
        }
      }
      if (Object.keys(deliveryErrors).length > 0) {
        formik.setTouched({
          ...formik.touched,
          orderDate: true,
          deliveryDateFrom: true,
          deliveryTime: true,
        });
        formik.setErrors({ ...formik.errors, ...deliveryErrors });
        return;
      }
      setIsSubmitting(true);
      try {
        if (order) {
          if (!canModifyTransportOrder(order)) {
            setSnackbar({
              open: true,
              message: t('orders.confirmedOrderLocked'),
              severity: 'warning',
            });
            return;
          }
          // Update existing order - process payload for update
          const processedValues = processTransportOrderPayload(values, true);
          console.log('Processed values for update:', processedValues);
          await updateTransportOrder(order.id, processedValues);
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
          // Create new order - process payload for creation
          const processedValues = processTransportOrderPayload(values, false);
          console.log('Processed values for creation:', processedValues);
          const response = await createTransportOrder(processedValues);
          console.log('response', response);

          // Check if response is valid (not null/undefined and has expected structure)
          if (response) {
            setSnackbar({
              open: true,
              message: 'Order created successfully!',
              severity: 'success',
            });
            // Clear the form after successful creation
            formik.resetForm();
            setEditingProductIndex(null);
            setProductCategoryId(null);
            setDeliveryDate(null);
            setPackageType('');
            setPackageQuantity('');
            setSelectedPackageId(null);
          } else {
            throw new Error('Invalid response from server');
          }
        }
      } catch (error) {
        console.error('Form submission error:', error);
        setSnackbar({
          open: true,
          message:
            error.message ||
            'Error creating transport order. Please try again.',
          severity: 'error',
        });
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  // Cross-field derived validation: orderDate must not be later than deliveryDateFrom
  const isOrderAfterDelivery = (() => {
    const o = formik.values.orderDate
      ? new Date(formik.values.orderDate)
      : null;
    const d = formik.values.deliveryDateFrom
      ? new Date(formik.values.deliveryDateFrom)
      : null;
    if (!o || !d || Number.isNaN(o.getTime()) || Number.isNaN(d.getTime()))
      return false;
    const oDay = new Date(o.getFullYear(), o.getMonth(), o.getDate());
    const dDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (oDay > dDay) return true;
    if (oDay < dDay) return false;
    // Same day – compare times HH:mm
    const parseHhMm = (hhmm) => {
      if (!hhmm || typeof hhmm !== 'string') return { h: 0, m: 0 };
      const parts = hhmm.split(':');
      const h = Number.parseInt(parts[0], 10) || 0;
      const m = Number.parseInt(parts[1], 10) || 0;
      return { h, m };
    };
    const ot = parseHhMm(formik.values.orderTime);
    const dt = parseHhMm(formik.values.deliveryTime);
    if (ot.h > dt.h) return true;
    if (ot.h < dt.h) return false;
    return ot.m > dt.m;
  })();

  // Warn on browser/tab close or refresh if there are unsaved changes
  useEffect(() => {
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
    const canLeave =
      !formik.dirty ||
      window.confirm('You have unsaved changes. Discard them?');
    if (canLeave && typeof navigateFn === 'function') navigateFn();
  };

  // Set default customer when customers are loaded
  useEffect(() => {
    if (customers.length > 0 && !defaultCustomerSetRef.current) {
      formik.setFieldValue('customerId', customers[0]?.id || '');
      defaultCustomerSetRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customers]); // Intentionally exclude formik to avoid infinite loop

  // Initialize single date once from initial Formik values (avoid loops)
  useEffect(() => {
    const from = formik.values.deliveryDateFrom
      ? new Date(formik.values.deliveryDateFrom)
      : null;
    if (from) setDeliveryDate(from);
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const calendarRef = useRef(null);
  const defaultCustomerSetRef = useRef(false);

  if (showTransportOrderTabs) {
    return <TransportOrderAllTabs userEmail={userEmail} />;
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
        onBackClick={() =>
          confirmAndNavigate(() => setShowTransportOrderTabs(true))
        }
      />
      <Box display="flex" gap={4} flexDirection={isMobile ? 'column' : 'row'}>
        <SelectCustomer formik={formik} customers={customers} />
        <Box flex={2} display={'flex'} flexDirection={'column'}>
          {/* Row 1: Order Date and Order Time */}
          <Box display="flex" gap={2} alignItems={'flex-start'} mb={2}>
            {/* Order Date */}
            <Box flex={1} display={'flex'} flexDirection={'column'}>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                Order Date
              </Typography>
              <Calendar
                value={orderDate ?? formik.values.orderDate}
                onChange={(e) => {
                  setOrderDate(e.value);
                  formik.setFieldValue('orderDate', e.value || null);
                  // Mark touched so cross-field error can display immediately
                  formik.setFieldTouched('orderDate', true, false);
                }}
                selectionMode="single"
                placeholder="Select Order Date"
                showIcon
                style={{ width: '100%' }}
                dateFormat="yy-mm-dd"
                minDate={new Date()}
                readOnlyInput
              />
              {formik.touched.orderDate &&
                (formik.errors.orderDate || isOrderAfterDelivery) && (
                  <Typography color="error" variant="body2" sx={{ mt: 0.5 }}>
                    {formik.errors.orderDate ||
                      'Order date cannot be later than delivery date'}
                  </Typography>
                )}
            </Box>

            {/* Order Time */}
            <Box flex={1} display={'flex'} flexDirection={'column'}>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                Order Time
              </Typography>
              <input
                type="time"
                value={orderTime || formik.values.orderTime}
                onChange={(e) => {
                  setOrderTime(e.target.value);
                  formik.setFieldValue('orderTime', e.target.value || '');
                }}
                style={{
                  width: '100%',
                  height: 40,
                  padding: '0 8px',
                  border: '1px solid #ccc',
                  borderRadius: 4,
                }}
              />
              {formik.touched.orderTime && formik.errors.orderTime && (
                <Typography color="error" variant="body2" sx={{ mt: 0.5 }}>
                  {formik.errors.orderTime}
                </Typography>
              )}
            </Box>
          </Box>
          {/* Row 2: Delivery Date and Delivery Time */}
          <Box display="flex" gap={2} alignItems={'flex-start'} mb={2}>
            {/* Delivery Date (required) */}
            <Box flex={1} display={'flex'} flexDirection={'column'}>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                Delivery Date <span style={{ color: '#d32f2f' }}>*</span>
              </Typography>
              <Calendar
                ref={calendarRef}
                value={deliveryDate}
                onChange={(e) => {
                  setDeliveryDate(e.value);
                  formik.setFieldValue('deliveryDateFrom', e.value || null);
                }}
                selectionMode="single"
                placeholder="Select Delivery Date"
                showIcon
                style={{ width: '100%' }}
                dateFormat="yy-mm-dd"
                readOnlyInput
                minDate={new Date()}
              />
              {formik.touched.deliveryDateFrom &&
                formik.errors.deliveryDateFrom && (
                  <Typography color="error" variant="body2" sx={{ mt: 0.5 }}>
                    {formik.errors.deliveryDateFrom}
                  </Typography>
                )}
            </Box>
            {/* Delivery Time (required) */}
            <Box flex={1} display={'flex'} flexDirection={'column'}>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                Delivery Time <span style={{ color: '#d32f2f' }}>*</span>
              </Typography>
              <input
                type="time"
                value={deliveryTime || formik.values.deliveryTime}
                onChange={(e) => {
                  setDeliveryTime(e.target.value);
                  formik.setFieldValue('deliveryTime', e.target.value || '');
                }}
                style={{
                  width: '100%',
                  height: 40,
                  padding: '0 8px',
                  border: '1px solid #ccc',
                  borderRadius: 4,
                }}
              />
              {formik.touched.deliveryTime && formik.errors.deliveryTime && (
                <Typography color="error" variant="body2" sx={{ mt: 0.5 }}>
                  {formik.errors.deliveryTime}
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
            onPackageIdChange={setSelectedPackageId}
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
            selectedPackageId={selectedPackageId}
          />
          <AddedProductList
            formik={formik}
            setEditingProductIndex={setEditingProductIndex}
            editingProductIndex={editingProductIndex}
            products={products}
            categories={categories}
            allProducts={allProducts}
          />

          <Box display="flex" gap={2} p={2} bgcolor={'#F7F7F7'}>
            <Button
              variant="outlined"
              color="error"
              onClick={() =>
                confirmAndNavigate(() => setShowTransportOrderTabs(true))
              }
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Box
              gap={2}
              display="flex"
              justifyContent="flex-end"
              width={'100%'}
            >
              <Button
                variant="contained"
                style={{ backgroundColor: 'black', color: 'white' }}
                onClick={() => {
                  formik.resetForm();
                  setEditingProductIndex(null);
                  setProductCategoryId(null);
                  setDeliveryDate(null);
                  setSelectedPackageId(null);
                }}
                disabled={isSubmitting}
              >
                Clear
              </Button>
              <LoadingButton
                onClick={formik.handleSubmit}
                variant="contained"
                color="primary"
                disabled={
                  isSubmitting || !formik.isValid || isOrderAfterDelivery
                }
                startIcon={
                  isSubmitting ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : null
                }
                // disabled={!formik.isValid}
                loading={isSubmitting}
                loadingText={
                  order
                    ? t('actions.updatingOrder')
                    : t('actions.creatingOrder')
                }
              >
                {t('actions.save')}
              </LoadingButton>
            </Box>
          </Box>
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
