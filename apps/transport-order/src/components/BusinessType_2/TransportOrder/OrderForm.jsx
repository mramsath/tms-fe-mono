import React, { useState, useEffect, useRef } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  createTransportOrder,
  updateTransportOrder,
} from '../../../services/TransportOrderService';
// Removed unused imports since we're using hardcoded data
import { getAllCustomers } from '../../../services/TransportOrderService';
import { Calendar } from 'primereact/calendar';

import {
  Box,
  Button,
  Typography,
  TextField,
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
  InputField,
  SnackbarComponentMUI,
} from '@tms/shared';
import AddPackage from './AddPackage';
import { is, se } from 'date-fns/locale';

export const validationSchema = Yup.object({
  customerId: Yup.number()
    .min(1, 'Customer is required')
    .required('Customer is required'),
  branchId: Yup.number()
    .min(1, 'Branch is required')
    .required('Branch is required'),
  // transportItemCreateDTOS: Yup.array().min(
  //   1,
  //   'At least one product is required'
  // ),
  deliveryDateFrom: Yup.date()
    .nullable()
    .typeError('Invalid start date')
    .required('Start delivery date is required'),
  deliveryDateTo: Yup.date()
    .nullable()
    .typeError('Invalid end date')
    .min(
      Yup.ref('deliveryDateFrom'),
      'End delivery date must be after start delivery date'
    )
    .required('End delivery date is required'),
  // packageType: Yup.string().required('Package type is required'),
  // packageQuantity: Yup.number()
  //   .typeError('Package quantity must be a number')
  //   .required('Package quantity is required')
  //   .min(1, 'Package quantity must be at least 1'),
});

const OrderForm = ({ order }) => {
  const [isEditingOrderName, setIsEditingOrderName] = useState(false);
  const [showTransportOrderTabs, setShowTransportOrderTabs] = useState(false);
  const [editingProductIndex, setEditingProductIndex] = useState(null);

  const [masterData, setMasterData] = useState([]); // Store the master data
  const [productCategoryId, setProductCategoryId] = useState(null);
  const [dateRange, setDateRange] = useState(null); // Separate state for Calendar
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [categories, setCategories] = useState([]); // Store categories
  const [products, setProducts] = useState([]); // Store products for selected category
  const [allProducts, setAllProducts] = useState([]); // Store products for selected category
  const [customers, setCustomers] = useState([]);
  const [packageType, setPackageType] = useState('');
  const [packageQuantity, setPackageQuantity] = useState('');
  // const isMobile = useMediaQuery('(max-width: 690px)');
  // const isMobile = useMediaQuery('(max-width: 1300px)')
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const { t } = useTranslation('transportOrder');

  // Fetch master data on component mount
  // useEffect(() => {
  //   const fetchMasterData = async () => {
  //     try {
  //       const data = await getProductMasterData();
  //       setMasterData(data);
  //     } catch (error) {
  //       console.error('Error fetching master data:', error);
  //     }
  //   };
  //   fetchMasterData();
  // }, []);

  // Hardcoded data
  const hardcodedData = {
    categories: [
      {
        categoryId: 1,
        categoryName: "Beverages",
        products: [
          {
            productId: 101,
            productName: "Coca Cola",
            uoms: [
              { uomId: 1, uomName: "Bottle (500ml)" },
              { uomId: 2, uomName: "Can (330ml)" },
              { uomId: 3, uomName: "Pack (6 x 330ml)" }
            ]
          },
          {
            productId: 102,
            productName: "Orange Juice",
            uoms: [
              { uomId: 1, uomName: "Bottle (1L)" },
              { uomId: 4, uomName: "Carton (250ml)" }
            ]
          },
          {
            productId: 103,
            productName: "Green Tea",
            uoms: [
              { uomId: 5, uomName: "Box (25 Bags)" },
              { uomId: 6, uomName: "Box (100 Bags)" }
            ]
          }
        ]
      },
      {
        categoryId: 2,
        categoryName: "Snacks",
        products: [
          {
            productId: 201,
            productName: "Potato Chips",
            uoms: [
              { uomId: 7, uomName: "Pack (50g)" },
              { uomId: 8, uomName: "Pack (100g)" }
            ]
          },
          {
            productId: 202,
            productName: "Chocolate Bar",
            uoms: [
              { uomId: 9, uomName: "Piece (40g)" },
              { uomId: 10, uomName: "Box (12 x 40g)" }
            ]
          }
        ]
      },
      {
        categoryId: 3,
        categoryName: "Dairy Products",
        products: [
          {
            productId: 301,
            productName: "Milk",
            uoms: [
              { uomId: 1, uomName: "Bottle (500ml)" },
              { uomId: 11, uomName: "Carton (1L)" }
            ]
          },
          {
            productId: 302,
            productName: "Cheese",
            uoms: [
              { uomId: 12, uomName: "Pack (200g)" },
              { uomId: 13, uomName: "Pack (500g)" }
            ]
          }
        ]
      },
      {
        categoryId: 4,
        categoryName: "Bakery",
        products: [
          {
            productId: 401,
            productName: "Bread",
            uoms: [
              { uomId: 14, uomName: "Loaf (400g)" },
              { uomId: 15, uomName: "Loaf (800g)" }
            ]
          },
          {
            productId: 402,
            productName: "Croissant",
            uoms: [
              { uomId: 16, uomName: "Piece" },
              { uomId: 17, uomName: "Pack (6 Pieces)" }
            ]
          }
        ]
      }
    ]
  };

  const fetchAllCategories = async () => {
    try {
      // Use hardcoded data instead of API call
      const categoriesData = hardcodedData.categories.map(cat => ({
        id: cat.categoryId,
        name: cat.categoryName
      }));
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error setting categories:', error);
    }
  };

  const fetchAllProducts = async () => {
    try {
      // Use hardcoded data instead of API call
      const allProductsData = hardcodedData.categories.flatMap(cat => 
        cat.products.map(prod => ({
          id: prod.productId,
          name: prod.productName,
          categoryId: cat.categoryId,
          uomData: prod.uoms.map(uom => ({
            id: uom.uomId,
            uomCode: uom.uomName,
            uomName: uom.uomName
          }))
        }))
      );
      setAllProducts(allProductsData);
    } catch (error) {
      console.error('Error setting products:', error);
    }
  };

  const fetchAllProductsByCategory = async (categoryId) => {
    try {
      // Use hardcoded data instead of API call
      const category = hardcodedData.categories.find(cat => cat.categoryId === categoryId);
      if (category) {
        const productsData = category.products.map(prod => ({
          id: prod.productId,
          name: prod.productName,
          categoryId: category.categoryId,
          uomData: prod.uoms.map(uom => ({
            id: uom.uomId,
            uomCode: uom.uomName,
            uomName: uom.uomName
          }))
        }));
        setProducts(productsData);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error setting products by category:', error);
    }
  };

  const fetchProductsById = async (productId) => {
    try {
      // Use hardcoded data instead of API call
      const product = hardcodedData.categories.flatMap(cat => cat.products).find(prod => prod.productId === productId);
      if (product) {
        const category = hardcodedData.categories.find(cat => 
          cat.products.some(prod => prod.productId === productId)
        );
        setProductCategoryId(category?.categoryId || null);
      }
    } catch (error) {
      console.error('Error setting product category:', error);
    }
  };

  // Extract categories from master data
  // const categories = masterData.map((category) => ({
  //   id: category.id,
  //   name: category.name,
  // }));

  // Extract products for the selected category
  // const products =
  //   masterData.find((category) => category.id === productCategoryId)
  //     ?.products || [];

  const formik = useFormik({
    initialValues: {
      customerId: customers[0]?.id || '',
      branchId: order?.branchId || 0,
      orderName: order?.orderName || '',
      orderDate: order?.orderDate || new Date().toISOString().slice(0, 16),
      pickupLocationId: order?.pickupLocationId || 0,
      deliveryLocationId: order?.deliveryLocationId || 0,
      priority: order?.priority || 'LOW',
      packageCreateDTOS:
        order?.packageDTOS?.map((pkg) => ({
          type: pkg.type,
          packageQty: pkg.packageQty,
          transportItemCreateDTOS:
            pkg?.transportItemDTOS?.map((item) => ({
              productId: item.product?.id,
              name: item.product?.name,
              categoryId: item.product?.categoryId,
              uomId: item?.uomId,
              totalItemQty: item?.totalItemQty,
            })) || [],
        })) || [],
      deliveryDateFrom: order?.deliveryDateFrom
        ? new Date(order.deliveryDateFrom)
        : null,
      deliveryDateTo: order?.deliveryDateTo
        ? new Date(order.deliveryDateTo)
        : null,
      // packageType: order?.packageType || '',
      // packageQuantity: order?.packageQuantity || '',
    },
    validationSchema,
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

  useEffect(() => {
    fetchAllCategories();
    fetchAllProducts();
  }, []); // Fetch categories on mount

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await getAllCustomers();
        setCustomers(res.content);
        formik.setFieldValue('customerId', res.content[0]?.id || ''); // Set first customer as default
      } catch (error) {
        console.error('Error fetching customers:', error);
      }
    };
    fetchCustomers();
  }, []);

  useEffect(() => {
    if (productCategoryId) {
      fetchAllProductsByCategory(productCategoryId);
    } // Fetch products when category changes
  }, [productCategoryId]);

  useEffect(() => {
    if (editingProductIndex !== null) {
      const product =
        formik.values.packageCreateDTOS[editingProductIndex.packageIndex]
          ?.transportItemCreateDTOS[editingProductIndex.productIndex];

      if (product) {
        fetchProductsById(product.productId);
      }
    }
  }, [editingProductIndex]);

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
