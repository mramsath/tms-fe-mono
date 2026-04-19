import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  Typography,
  useMediaQuery,
  useTheme,
  Button,
  IconButton,
} from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';

import {
  createPackageType,
  updatePackageType,
} from '../../../services/packageTypeService';

import {
  ActionButtons,
  GenericHeader,
  InputField,
  SnackbarComponentMUI,
  CustomTabs,
  AutocompleteField,
  ConfirmationDialog,
} from '@tms/shared';
import { useTranslation } from 'react-i18next';

const attributeTypeOptions = [
  { label: 'Length', value: 'Length' },
  { label: 'Width', value: 'Width' },
  { label: 'Height', value: 'Height' },
  { label: 'Maximum Width', value: 'Maximum Width' },
  { label: 'Quantity', value: 'Quantity' },
  { label: 'Color', value: 'Color' },
];

const colorOptions = [
  { label: 'Green', value: 'Green' },
  { label: 'Blue', value: 'Blue' },
  { label: 'Red', value: 'Red' },
  { label: 'Yellow', value: 'Yellow' },
  { label: 'Light Yellow', value: 'Light Yellow' },
];

const unitOptions = [
  { label: 'CM', value: 'CM' },
  { label: 'M', value: 'M' },
  { label: 'FT', value: 'FT' },
  { label: 'INCH', value: 'INCH' },
  { label: 'MM', value: 'MM' },
];

const validationSchema = Yup.object({
  name: Yup.string().required('Package name is required'),
  description: Yup.string(),
  attributes: Yup.array(),
});

const attributeNameMap = {
  Length: 'length',
  Width: 'width',
  Height: 'height',
  'Maximum Width': 'maximumWidth',
  Quantity: 'quantity',
  Color: 'color',
};

const unitValueMap = {
  CM: 'cm',
  M: 'm',
  FT: 'ft',
  INCH: 'inch',
  MM: 'mm',
};

const attributeTypeMap = Object.fromEntries(
  Object.entries(attributeNameMap).map(([type, name]) => [name, type])
);

const unitLabelMap = Object.fromEntries(
  Object.entries(unitValueMap).map(([label, value]) => [value, label])
);

const normalizeAttributesFromApi = (attributes = []) =>
  attributes
    .map((attr) => {
      if (!attr) return null;

      // Supports both shapes:
      // - UI/internal: { type, value, unit }
      // - API: { name, value | numberValue, unit }
      if (attr.type) {
        return {
          type: attr.type,
          value: attr.value ?? '',
          unit: attr.unit ?? '',
        };
      }

      const type = attributeTypeMap[attr.name] || attr.name;
      const isColor = type === 'Color' || attr.name === 'color';

      return {
        type,
        value: isColor
          ? attr.value ?? ''
          : attr.numberValue ?? attr.value ?? '',
        unit: attr.unit
          ? unitLabelMap[attr.unit] || attr.unit.toString().toUpperCase()
          : '',
      };
    })
    .filter(Boolean);

const formatAttributesForApi = (attributes = []) =>
  attributes.map((attr) => {
    const name =
      attributeNameMap[attr.type] || attr.type?.toString().toLowerCase();

    if (attr.type === 'Color') {
      return {
        name,
        value: attr.value,
      };
    }

    const hasUnit = attr.type !== 'Quantity';

    return {
      name,
      numberValue:
        typeof attr.value === 'number' ? attr.value : Number(attr.value),
      ...(hasUnit && attr.unit
        ? {
            unit: unitValueMap[attr.unit] || attr.unit.toString().toLowerCase(),
          }
        : {}),
    };
  });

const PackageTypeForm = ({ packageType, onBack, onSuccess }) => {
  const [tabIndex, setTabIndex] = useState(0);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [selectedAttributeType, setSelectedAttributeType] = useState('');
  const [attributeValue, setAttributeValue] = useState('');
  const [attributeUnit, setAttributeUnit] = useState('');
  const { t } = useTranslation('transportOrder');

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: packageType?.name || '',
      description: packageType?.description || '',
      attributes: normalizeAttributesFromApi(packageType?.attributes || []),
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      console.log('Submitting values:', values);
      const apiValues = {
        name: values.name,
        description: values.description,
        attributes: formatAttributesForApi(values.attributes),
      };
      try {
        setSubmitting(true);
        if (packageType) {
          console.log('Updating package type');
          await updatePackageType(packageType.packageTypeId, apiValues);
          setSnackbar({
            open: true,
            message: 'Package type updated successfully!',
            severity: 'success',
          });
        } else {
          console.log('Creating package type');
          await createPackageType(apiValues);
          setSnackbar({
            open: true,
            message: 'Package type created successfully!',
            severity: 'success',
          });
          formik.resetForm();
          setTabIndex(0);
        }
        if (onSuccess) setTimeout(onSuccess, 1200);
      } catch (error) {
        console.error('Error saving package type:', error);
        setSnackbar({
          open: true,
          message: 'Error saving package type. Please try again.',
          severity: 'error',
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleSaveWithValidation = async () => {
    const errors = await formik.validateForm();
    formik.setTouched({
      name: true,
      description: true,
      attributes: true,
    });
    if (Object.keys(errors).length > 0) {
      const firstErrorKey = Object.keys(errors)[0];
      const errorMessage = errors[firstErrorKey];
      setSnackbar({
        open: true,
        message: `Validation Error: ${errorMessage}`,
        severity: 'error',
      });
      if (['name', 'description'].includes(firstErrorKey)) {
        setTabIndex(0);
      } else if (firstErrorKey === 'attributes') {
        setTabIndex(1);
      }
      return;
    }
    formik.handleSubmit();
  };

  const tabs = [
    { label: t('packageTypes.packageInformation') },
    { label: t('packageTypes.attributes') },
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

  const selectedAttributeTypeSet = new Set(
    (formik.values.attributes || []).map((attr) => attr?.type).filter(Boolean)
  );

  const availableAttributeTypeOptions = attributeTypeOptions.filter(
    (option) => !selectedAttributeTypeSet.has(option.value)
  );

  const handleAddAttribute = () => {
    if (!selectedAttributeType) return;
    if (selectedAttributeTypeSet.has(selectedAttributeType)) return;
    const newAttribute = { type: selectedAttributeType };
    if (selectedAttributeType === 'Color') {
      newAttribute.value = attributeValue;
    } else {
      newAttribute.value = parseFloat(attributeValue);
      if (selectedAttributeType !== 'Quantity') {
        newAttribute.unit = attributeUnit;
      }
    }
    formik.setFieldValue('attributes', [
      ...formik.values.attributes,
      newAttribute,
    ]);
    setSelectedAttributeType('');
    setAttributeValue('');
    setAttributeUnit('');
  };

  const [removeAttributeConfirm, setRemoveAttributeConfirm] = useState({
    visible: false,
    index: null,
  });

  const requestRemoveAttribute = (index) => {
    setRemoveAttributeConfirm({ visible: true, index });
  };

  const handleConfirmRemoveAttribute = () => {
    const { index } = removeAttributeConfirm;
    if (index === null || index === undefined) return;
    const newAttributes = formik.values.attributes.filter((_, i) => i !== index);
    formik.setFieldValue('attributes', newAttributes);
    setRemoveAttributeConfirm({ visible: false, index: null });
  };

  const handleCancelRemoveAttribute = () => {
    setRemoveAttributeConfirm({ visible: false, index: null });
  };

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
    if (
      !formik.dirty ||
      window.confirm('You have unsaved changes. Discard them?')
    ) {
      navigateFn?.();
    }
  };

  return (
    <Box
      bgcolor="#FFFFFF"
      display="flex"
      flexDirection="column"
      gap={2}
      flex={1}
      p={2}
      overflow="auto"
    >
      <GenericHeader
        title={packageType ? 'Edit Package Type' : 'New Package Type'}
        onBackClick={() => confirmAndNavigate(onBack)}
        isMobile={isMobile}
      />

      <CustomTabs tabs={tabs} value={tabIndex} onChange={handleTabChange} />

      {tabIndex === 0 && (
        <Box
          display="grid"
          gridTemplateColumns={{ xs: '1fr', sm: 'repeat(2,1fr)' }}
          gap={2}
          p={2}
          bgcolor="#F7F7F7"
          borderRadius="8px"
        >
          <InputField
            label="Package Type Name"
            name="name"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.name && Boolean(formik.errors.name)}
            helperText={formik.touched.name && formik.errors.name}
            required
            placeholder="Enter Package Type Name"
          />

          <InputField
            label="Description"
            name="description"
            value={formik.values.description}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.description && Boolean(formik.errors.description)
            }
            helperText={formik.touched.description && formik.errors.description}
            placeholder="Enter Description"
          />
        </Box>
      )}

      {tabIndex === 1 && (
        <Box p={2} bgcolor="#F7F7F7" borderRadius="8px">
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
          >
            <Typography variant="subtitle1">{t('packageTypes.addAttributes')}</Typography>

            <Button
              variant="contained"
              size="small"
              onClick={handleAddAttribute}
              disabled={
                !selectedAttributeType ||
                (selectedAttributeType !== 'Color' && !attributeValue) ||
                (selectedAttributeType !== 'Color' &&
                  selectedAttributeType !== 'Quantity' &&
                  !attributeUnit)
              }
              sx={{ minWidth: 60, px: 1.5 }}
            >
              Add
            </Button>
          </Box>
          <Box
            display="grid"
            gridTemplateColumns={{ xs: '1fr', sm: 'repeat(3,1fr)' }}
            gap={2}
            mt={2}
          >
            <AutocompleteField
              label="Attribute Type"
              options={availableAttributeTypeOptions}
              value={selectedAttributeType}
              onChange={(event, value) => setSelectedAttributeType(value)}
              placeholder="Select Attribute Type"
            />
            {selectedAttributeType === 'Color' ? (
              <AutocompleteField
                label="Color"
                options={colorOptions}
                value={attributeValue}
                onChange={(event, value) => setAttributeValue(value)}
                placeholder="Select Color"
              />
            ) : selectedAttributeType ? (
              <>
                <InputField
                  label="Value"
                  type="number"
                  value={attributeValue}
                  onChange={(e) => setAttributeValue(e.target.value)}
                  placeholder="Enter Value"
                />
                {selectedAttributeType !== 'Quantity' && (
                  <AutocompleteField
                    label="Unit"
                    options={unitOptions}
                    value={attributeUnit}
                    onChange={(event, value) => setAttributeUnit(value)}
                    placeholder="Select Unit"
                  />
                )}
              </>
            ) : null}
          </Box>
          <Box mt={2}>
            <Typography variant="subtitle1">{t('packageTypes.selectedAttributes')}</Typography>
            {formik.values.attributes.map((attr, index) => (
              <Box
                key={index}
                display="flex"
                alignItems="center"
                gap={2}
                mt={1}
                p={1}
                bgcolor="#E0E0E0"
                borderRadius="4px"
              >
                <Typography>
                  {attr.type}:{' '}
                  {attr.type === 'Color'
                    ? attr.value
                    : `${attr.value} ${attr.unit || ''}`}
                </Typography>
                <IconButton onClick={() => requestRemoveAttribute(index)}>
                  <DeleteIcon />
                </IconButton>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      <ActionButtons
        onCancel={() => confirmAndNavigate(onBack)}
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

      <ConfirmationDialog
        visible={removeAttributeConfirm.visible}
        onAccept={handleConfirmRemoveAttribute}
        onReject={handleCancelRemoveAttribute}
        message={
          removeAttributeConfirm.index !== null &&
          removeAttributeConfirm.index !== undefined
            ? `Are you sure you want to remove the "${
                formik.values.attributes?.[removeAttributeConfirm.index]?.type ||
                'attribute'
              }" attribute?`
            : 'Are you sure you want to remove this attribute?'
        }
        header="Remove Attribute"
      />
    </Box>
  );
};

export default PackageTypeForm;
