import { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  useMediaQuery,
  useTheme,
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import ProductPageV2 from './ProductPageV2';
import UomTable from './UomTable';
import { createProduct, updateProduct } from '../../../services/ProductService';
import { getAllCategories } from '../../../services/CategoryService';
import { useTranslation } from 'react-i18next';
import {
  ActionButtons,
  AutocompleteField,
  CustomTabs,
  GenericHeader,
  InputField,
  SnackbarComponent,
  SnackbarComponentMUI,
  UnitInput,
  DateInputField,
} from '@tms/shared';
import { getAllPackageTypes } from '../../../services/packageTypeService';

export const validationSchema = Yup.object({
  name: Yup.string().required('Product name is required'),
  itemCode: Yup.string(),
  categoryId: Yup.number()
    .min(1, 'Category is required')
    .required('Category is required'),
  baseUom: Yup.string().required('Base unit of measure is required'),
  uomData: Yup.array().min(1, 'At least one unit of measure is required'),
  transportableVehicleCategory: Yup.string().required(
    'Transportable vehicle category is required'
  ),
  packageTypeId: Yup.string().required('Default package is required'),
  height: Yup.number()
    .positive('Height must be positive')
    .required('Height is required'),
  heightUnit: Yup.string().required('Height unit is required'),
  weight: Yup.number()
    .positive('Weight must be positive')
    .required('Weight is required'),
  weightUnit: Yup.string().required('Weight unit is required'),
  volume: Yup.number()
    .positive('Volume must be positive')
    .required('Volume is required'),
  volumeUnit: Yup.string().required('Volume unit is required'),
  expiryDate: Yup.string().when('isPerishable', {
    is: true,
    then: (schema) =>
      schema
        .required('Expiry date is required for perishable products')
        .test(
          'is-future-date',
          'Expiry date must be in the future',
          function (value) {
            if (!value) return false;
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Reset time to start of day for accurate comparison
            const expiryDate = new Date(value);
            return expiryDate > today;
          }
        ),
    otherwise: (schema) => schema,
  }),
  // erpReference: Yup.string().required('ERP reference is required'),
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
  const [packageTypes, setPackageTypes] = useState([]);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categories = await getAllCategories({ page: 0, size: 100 });
        console.log('Fetched categories:', categories.content);
        setCategoryOptions(categories.content);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);

  const fetchPackageTypes = async () => {
    try {
      setLoading(true);
      const params = {
        page: 0,
        size: 100,
      };

      const response = await getAllPackageTypes(params);
      console.log({ response });

      setPackageTypes(response.content);
    } catch (error) {
      setPackageTypes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackageTypes();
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
  ];

  const baseUomOptions = [
    { label: 'Piece', value: 'piece' },
    { label: 'Box', value: 'box' },
    { label: 'Pallet', value: 'pallet' },
    { label: 'Bundle', value: 'bundle' },
    { label: 'Set', value: 'set' },
  ];

  const formik = useFormik({
    initialValues: {
      name: product?.name || '',
      itemCode: product?.itemCode || '',
      categoryId: product?.categoryId || 0,
      uomData: product?.uomData || [],
      baseUom: product?.baseUom || baseUomOptions[0]?.value || '',
      transportableVehicleCategory:
        product?.transportableVehicleCategory ||
        transportableVehicleCategoryOptions[0]?.value ||
        '',
      isPerishable: product?.isPerishable || false,
      groupTogether: product?.groupTogether || false,
      expiryDate: product?.expiryDate || '',
      erpReference: product?.erpReference || '',
      height: product?.height || 1,
      heightUnit: product?.heightUnit || 'cm',
      weight: product?.weight || 1,
      weightUnit: product?.weightUnit || 'kg',
      volume: product?.volume || 1,
      volumeUnit: product?.volumeUnit || 'm³',
      packageTypeId: product?.packageTypeId || '',
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      console.log('Form values:', values);
      try {
        setSubmitting(true);

        if (product) {
          await updateProduct(product.id, values);
          setSnackbar({
            open: true,
            message: 'Product updated successfully!',
            severity: 'success',
          });
          // Close the form after successful update
          setTimeout(() => {
            setShowProductPage(true);
          }, 1500); // Delay to show the success message
        } else {
          await createProduct(values);
          setSnackbar({
            open: true,
            message: 'Product created successfully!',
            severity: 'success',
          });
          // Clear the form after successful creation
          formik.resetForm();
          setTabIndex(0); // Reset to first tab
        }
      } catch (error) {
        console.error('Error saving product:', error);
        setSnackbar({
          open: true,
          message:
            error.response?.data?.message ||
            'Error saving product. Please try again.',
          severity: 'error',
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleSaveWithValidation = async () => {
    // Trigger validation manually
    const errors = await formik.validateForm();
    formik.setTouched({
      name: true,
      itemCode: true,
      categoryId: true,
      baseUom: true,
      uomData: true,
      transportableVehicleCategory: true,
      packageTypeId: true,
      isPerishable: true,
      expiryDate: true,
      erpReference: true,
      height: true,
      heightUnit: true,
      weight: true,
      weightUnit: true,
      volume: true,
      volumeUnit: true,
    });

    if (Object.keys(errors).length > 0) {
      // Get the first error message
      const firstErrorKey = Object.keys(errors)[0];
      const errorMessage = errors[firstErrorKey];

      setSnackbar({
        open: true,
        message: `Validation Error: ${errorMessage}`,
        severity: 'error',
      });

      // Optional: Navigate to the tab with the error
      if (
        [
          'name',
          'itemCode',
          'categoryId',
          'isPerishable',
          'expiryDate',
          'erpReference',
        ].includes(firstErrorKey)
      ) {
        setTabIndex(0); // Product Information tab
      } else if (
        [
          'height',
          'heightUnit',
          'weight',
          'weightUnit',
          'volume',
          'volumeUnit',
        ].includes(firstErrorKey)
      ) {
        setTabIndex(1); // Product Dimension Information tab
      } else if (['baseUom', 'uomData'].includes(firstErrorKey)) {
        setTabIndex(2); // Unit of Measure tab
      } else if (
        ['transportableVehicleCategory', 'packageTypeId'].includes(
          firstErrorKey
        )
      ) {
        setTabIndex(3); // Transport Information tab
      }

      return;
    }

    // If validation passes, submit the form
    formik.handleSubmit();
  };

  const tabs = [
    { label: t('products.productInformation') },
    { label: t('products.productDimensionInformation') },
    { label: t('products.unitOfMeasure') },
    { label: t('products.transportInformation') },
  ];

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
  };

  const handleNext = () => {
    if (tabIndex < tabs.length - 1) {
      setTabIndex(tabIndex + 1);
    }
  };

  const isLastTab = tabIndex === tabs.length - 1;

  const handleUomDataChange = (newUomData) => {
    formik.setFieldValue('uomData', newUomData);
  };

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

  if (showProductPage) {
    return <ProductPageV2 />;
  }

  return (
    <Box
      bgcolor={'#FFFFFF'}
      display={'flex'}
      flexDirection="column"
      gap={2}
      flex={1}
      padding={2}
    >
      <GenericHeader
        title={product ? t('products.editProduct') : t('products.newProduct')}
        onBackClick={() => confirmAndNavigate(() => setShowProductPage(true))}
        isMobile={isMobile}
      />

      <CustomTabs tabs={tabs} value={tabIndex} onChange={handleTabChange} />

      {tabIndex === 0 && (
        <>
          <Box
            display={'grid'}
            gridTemplateColumns={{
              xs: '1fr',
              sm: 'repeat(2,1fr)',
              md: 'repeat(3, 1fr)',
            }}
            gap={2}
            borderRadius={2}
            p={2}
          >
            {/* Category Field */}
            <AutocompleteField
              label={t('products.category')}
              name="categoryId"
              options={categoryOptions}
              value={formik.values.categoryId}
              onChange={(event, value) =>
                formik.setFieldValue('categoryId', value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.categoryId && Boolean(formik.errors.categoryId)
              }
              helperText={formik.touched.categoryId && formik.errors.categoryId}
              required={true}
              labelKey="name"
              valueKey="id"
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
              helperText={formik.touched.name && formik.errors.name}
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
              helperText={formik.touched.itemCode && formik.errors.itemCode}
              required={false}
              placeholder={t('products.enterItemCode')}
            />
          </Box>

          <Box
            display="grid"
            gridTemplateColumns={{
              xs: '1fr',
              sm: 'repeat(2,1fr)',
              md: 'repeat(3,1fr)',
            }}
            gap={2}
            p={2}
          >
            <Box>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formik.values.isPerishable || false}
                    onChange={(event) =>
                      formik.setFieldValue('isPerishable', event.target.checked)
                    }
                    color="primary"
                  />
                }
                label={t('products.perishableProduct')}
              />
            </Box>
            <Box
              sx={{
                gridColumn: {
                  xs: '1 / -1',
                  sm: '2 / 3',
                  md: '2 / 3',
                },
              }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formik.values.groupTogether || false}
                    onChange={(event) =>
                      formik.setFieldValue(
                        'groupTogether',
                        event.target.checked
                      )
                    }
                    color="primary"
                  />
                }
                label={t('Group Together')}
              />
            </Box>
          </Box>

          <Box
            display={'grid'}
            gridTemplateColumns={{
              xs: '1fr',
              sm: 'repeat(2,1fr)',
              md: 'repeat(3, 1fr)',
            }}
            gap={2}
            borderRadius={2}
            p={2}
          >
            {/* Expiry Date Field */}
            <DateInputField
              label={t('products.expiryDate')}
              name="expiryDate"
              value={formik.values.expiryDate}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.expiryDate && formik.errors.expiryDate}
              required={formik.values.isPerishable}
              placeholder={t('products.enterExpiryDate')}
              minDate={new Date()} // Prevent selecting past dates
              dateFormat="yy-mm-dd"
            />

            {/* ERP Reference Field */}
            <InputField
              label={t('products.erpReference')}
              name="erpReference"
              value={formik.values.erpReference}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.erpReference &&
                Boolean(formik.errors.erpReference)
              }
              // required={true}
              placeholder={t('products.enterErpReference')}
            />
          </Box>
        </>
      )}

      {tabIndex === 2 && (
        <Box
          display={'grid'}
          gridTemplateColumns={'1fr'}
          gap={2}
          borderRadius={2}
          p={2}
          height={'100%'}
        >
          <AutocompleteField
            label={t('products.baseUnitOfMeasure')}
            name="baseUom"
            options={baseUomOptions}
            value={formik.values.baseUom}
            onChange={(event, value) => formik.setFieldValue('baseUom', value)}
            onBlur={formik.handleBlur}
            error={formik.touched.baseUom && Boolean(formik.errors.baseUom)}
            helperText={formik.touched.baseUom && formik.errors.baseUom}
            required={true}
            placeholder={t('products.selectBaseUnitOfMeasure')}
            labelKey="label"
            valueKey="value"
          />

          <UomTable
            initialData={formik.values.uomData}
            onChange={handleUomDataChange}
            baseUom={formik.values.baseUom}
          />
        </Box>
      )}

      {tabIndex === 1 && (
        <Box
          display={'grid'}
          gridTemplateColumns={{
            xs: '1fr',
            sm: 'repeat(2,1fr)',
            md: 'repeat(3, 1fr)',
          }}
          gap={2}
          borderRadius={2}
          p={2}
        >
          {/* Height Field */}
          <UnitInput
            units={['cm', 'm', 'ft', 'inch']}
            label="Height"
            name="height"
            value={formik.values.height}
            unitValue={formik.values.heightUnit}
            onValueChange={formik.handleChange}
            onUnitChange={(event) =>
              formik.setFieldValue('heightUnit', event.target.value)
            }
            error={
              (formik.touched.height && Boolean(formik.errors.height)) ||
              (formik.touched.heightUnit && Boolean(formik.errors.heightUnit))
            }
            helperText={
              (formik.touched.height && formik.errors.height) ||
              (formik.touched.heightUnit && formik.errors.heightUnit)
            }
            placeholder="Enter height"
            required
          />

          {/* Weight Field */}
          <UnitInput
            units={['kg', 'g', 'mg']}
            label="Weight"
            name="weight"
            value={formik.values.weight}
            unitValue={formik.values.weightUnit}
            onValueChange={formik.handleChange}
            onUnitChange={(event) =>
              formik.setFieldValue('weightUnit', event.target.value)
            }
            error={
              (formik.touched.weight && Boolean(formik.errors.weight)) ||
              (formik.touched.weightUnit && Boolean(formik.errors.weightUnit))
            }
            helperText={
              (formik.touched.weight && formik.errors.weight) ||
              (formik.touched.weightUnit && formik.errors.weightUnit)
            }
            placeholder="Enter weight"
            required
          />

          {/* Volume Field */}
          <UnitInput
            units={['m³', 'cm³']}
            label="Volume"
            name="volume"
            value={formik.values.volume}
            unitValue={formik.values.volumeUnit}
            onValueChange={formik.handleChange}
            onUnitChange={(event) =>
              formik.setFieldValue('volumeUnit', event.target.value)
            }
            error={
              (formik.touched.volume && Boolean(formik.errors.volume)) ||
              (formik.touched.volumeUnit && Boolean(formik.errors.volumeUnit))
            }
            helperText={
              (formik.touched.volume && formik.errors.volume) ||
              (formik.touched.volumeUnit && formik.errors.volumeUnit)
            }
            placeholder="Enter volume"
            required
          />
        </Box>
      )}

      {tabIndex === 3 && (
        <Box
          display={'grid'}
          gridTemplateColumns={'1fr 1fr'}
          gap={2}
          borderRadius={2}
          p={2}
          height={'100%'}
        >
          <AutocompleteField
            label={t('products.transportableVehicleCategory')}
            name="transportableVehicleCategory"
            options={transportableVehicleCategoryOptions}
            value={formik.values.transportableVehicleCategory}
            onChange={(event, value) =>
              formik.setFieldValue('transportableVehicleCategory', value)
            }
            onBlur={formik.handleBlur}
            error={
              formik.touched.transportableVehicleCategory &&
              Boolean(formik.errors.transportableVehicleCategory)
            }
            helperText={
              formik.touched.transportableVehicleCategory &&
              formik.errors.transportableVehicleCategory
            }
            required={true}
            placeholder={t('products.selectCategory')}
          />
          <AutocompleteField
            label={t('products.defaultPackage')}
            name="packageTypeId"
            options={packageTypes}
            value={formik.values.packageTypeId}
            onChange={(event, value) =>
              formik.setFieldValue('packageTypeId', value)
            }
            onBlur={formik.handleBlur}
            error={
              formik.touched.packageTypeId &&
              Boolean(formik.errors.packageTypeId)
            }
            helperText={
              formik.touched.packageTypeId && formik.errors.packageTypeId
            }
            required={true}
            placeholder={t('products.selectDefaultPackage')}
            labelKey="name"
            valueKey="packageTypeId"
          />
        </Box>
      )}

      <ActionButtons
        onCancel={() => confirmAndNavigate(() => setShowProductPage(true))}
        onClear={() => formik.resetForm()}
        onSave={handleSaveWithValidation}
        isLastTab={isLastTab}
        onNext={handleNext}
        loading={formik.isSubmitting}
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

export default ProductForm;
