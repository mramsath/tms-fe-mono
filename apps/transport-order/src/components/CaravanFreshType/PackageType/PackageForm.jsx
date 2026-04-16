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
import { Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';

import {
  createPackageType,
  updatePackageType,
} from '../../../services/packageTypeService';
import {
  getPackageColors,
  createPackageColor,
  updatePackageColor,
  deletePackageColor,
} from '../../../services/packageColorService';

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

const defaultColorOptions = [
  { label: 'Green', value: 'Green' },
  { label: 'Blue', value: 'Blue' },
  { label: 'Red', value: 'Red' },
  { label: 'Yellow', value: 'Yellow' },
  { label: 'Light Yellow', value: 'Light Yellow' },
];

const defaultColorHexMap = {
  green: '#4CAF50',
  blue: '#2196F3',
  red: '#F44336',
  yellow: '#FFC107',
  'light yellow': '#FFEB3B',
};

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

const normalizeColorItem = (color) => {
  const colorId = color?.colorId ?? color?.id ?? color?.uuid ?? null;
  const colorName = color?.name ?? color?.colorName ?? color?.value ?? '';
  const colorCode =
    color?.colorCode ?? color?.code ?? color?.hexCode ?? color?.hex ?? '';

  return {
    colorId,
    name: colorName,
    colorCode: colorCode || defaultColorHexMap[colorName.toLowerCase()] || '',
    label: colorName,
    value: colorName,
    isDefault: false,
  };
};

const createDefaultColorItems = () =>
  defaultColorOptions.map((color, index) => ({
    colorId: `default-${index}`,
    name: color.label,
    colorCode: defaultColorHexMap[color.label.toLowerCase()] || '',
    label: color.label,
    value: color.value,
    isDefault: true,
  }));

const normalizeCssColor = (rawColorCode = '') => {
  const colorCode = rawColorCode.toString().trim();
  if (!colorCode) return '';

  if (/^rgb\(/i.test(colorCode)) return colorCode;
  if (/^#[0-9a-fA-F]{6}$/.test(colorCode)) return colorCode;
  if (/^[0-9a-fA-F]{6}$/.test(colorCode)) return `#${colorCode}`;
  if (/^#[0-9a-fA-F]{3}$/.test(colorCode)) return colorCode;
  if (/^[0-9a-fA-F]{3}$/.test(colorCode)) return `#${colorCode}`;

  return colorCode;
};

const toRgbString = (rawColorCode = '') => {
  const cssColor = normalizeCssColor(rawColorCode);
  if (!cssColor) return '';

  const rgbMatch = cssColor.match(
    /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i
  );
  if (rgbMatch) {
    return `rgb(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]})`;
  }

  const hexMatch = cssColor.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
  if (!hexMatch) return cssColor;

  let hex = hexMatch[1];
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((char) => char + char)
      .join('');
  }

  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `rgb(${r}, ${g}, ${b})`;
};

const getApiErrorMessage = (error, fallbackMessage) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  fallbackMessage;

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
  const [colorRows, setColorRows] = useState(() => createDefaultColorItems());
  const [customColorPanelOpen, setCustomColorPanelOpen] = useState(false);
  const [newColorName, setNewColorName] = useState('');
  const [newColorCode, setNewColorCode] = useState('');
  const [isSavingColor, setIsSavingColor] = useState(false);
  const [editingColorId, setEditingColorId] = useState(null);
  const { t } = useTranslation('transportOrder');

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const colorOptions = colorRows.map(({ label, value }) => ({ label, value }));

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

  const syncColorsFromApi = async () => {
    try {
      const responseColors = await getPackageColors();
      const normalized = (responseColors || [])
        .map(normalizeColorItem)
        .filter((color) => color.name);

      if (normalized.length > 0) {
        setColorRows(normalized);
      } else {
        setColorRows(createDefaultColorItems());
      }
    } catch (error) {
      console.error('Failed to fetch colors:', error);
      setColorRows(createDefaultColorItems());
    }
  };

  const handleAddCustomColor = async () => {
    const colorName = newColorName.trim();
    const colorCode = newColorCode.trim();

    if (!colorName || !colorCode) {
      setSnackbar({
        open: true,
        message: 'Color name and color code are required.',
        severity: 'error',
      });
      return;
    }

    setIsSavingColor(true);
    try {
      await createPackageColor({ name: colorName, colorCode });
      setSnackbar({
        open: true,
        message: 'Custom color added successfully.',
        severity: 'success',
      });
      setNewColorName('');
      setNewColorCode('');
      setEditingColorId(null);
      await syncColorsFromApi();
    } catch (error) {
      console.error('Failed to add custom color:', error);
      setSnackbar({
        open: true,
        message: getApiErrorMessage(
          error,
          'Failed to add custom color. Please try again.'
        ),
        severity: 'error',
      });
    } finally {
      setIsSavingColor(false);
    }
  };

  const handleEditCustomColor = (index, field, value) => {
    setColorRows((prev) =>
      prev.map((color, currentIndex) =>
        currentIndex === index ? { ...color, [field]: value } : color
      )
    );
  };

  const handleDeleteCustomColor = async (color, index) => {
    const shouldDelete = window.confirm(`Delete "${color.name}"?`);
    if (!shouldDelete) return;

    setIsSavingColor(true);
    try {
      if (color?.isDefault || !color?.colorId) {
        setColorRows((prev) =>
          prev.filter((_, currentIndex) => currentIndex !== index)
        );
      } else {
        await deletePackageColor(color.colorId);
        await syncColorsFromApi();
      }

      if (editingColorId === color.colorId) {
        setEditingColorId(null);
      }

      setSnackbar({
        open: true,
        message: 'Color deleted successfully.',
        severity: 'success',
      });
    } catch (error) {
      console.error('Failed to delete custom color:', error);
      setSnackbar({
        open: true,
        message: getApiErrorMessage(
          error,
          'Failed to delete custom color. Please try again.'
        ),
        severity: 'error',
      });
    } finally {
      setIsSavingColor(false);
    }
  };

  const handleUpdateCustomColor = async (color) => {
    const colorId = color.colorId;
    const colorName = color.name?.trim();
    const colorCode = color.colorCode?.trim();

    if (!colorName || !colorCode) {
      setSnackbar({
        open: true,
        message: 'Color name and color code are required.',
        severity: 'error',
      });
      return;
    }

    setIsSavingColor(true);
    try {
      if (color?.isDefault || !colorId) {
        setColorRows((prev) =>
          prev.map((item) =>
            item.colorId === colorId
              ? {
                  ...item,
                  name: colorName,
                  colorCode,
                  label: colorName,
                  value: colorName,
                }
              : item
          )
        );
      } else {
        await updatePackageColor(colorId, { name: colorName, colorCode });
        await syncColorsFromApi();
      }

      setSnackbar({
        open: true,
        message: 'Custom color updated successfully.',
        severity: 'success',
      });
      setEditingColorId(null);
    } catch (error) {
      console.error('Failed to update custom color:', error);
      setSnackbar({
        open: true,
        message: getApiErrorMessage(
          error,
          'Failed to update custom color. Please try again.'
        ),
        severity: 'error',
      });
    } finally {
      setIsSavingColor(false);
    }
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

  useEffect(() => {
    syncColorsFromApi();
  }, []);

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
                !attributeValue ||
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
              <>
                <AutocompleteField
                  label="Color"
                  options={colorOptions}
                  value={attributeValue}
                  onChange={(event, value) => setAttributeValue(value)}
                  placeholder="Select Color"
                />
                <Box display="flex" alignItems="flex-end">
                  <Button
                    variant="outlined"
                    fullWidth
                    onClick={() => setCustomColorPanelOpen((prev) => !prev)}
                  >
                    Custom Color
                  </Button>
                </Box>
              </>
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
          {selectedAttributeType === 'Color' && customColorPanelOpen && (
            <Box mt={2} p={2} bgcolor="#FFFFFF" borderRadius="8px">
              <Typography variant="subtitle1" mb={2}>
                Custom Colors
              </Typography>

              <Box
                display="grid"
                gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr auto' }}
                gap={2}
                mb={2}
              >
                <InputField
                  label="Color Name"
                  value={newColorName}
                  onChange={(e) => setNewColorName(e.target.value)}
                  placeholder="Enter Color Name"
                />
                <InputField
                  label="Color Code"
                  value={newColorCode}
                  onChange={(e) => setNewColorCode(e.target.value)}
                  placeholder="e.g. #1F8FFF"
                />
                <Box display="flex" alignItems="flex-end">
                  <Button
                    variant="contained"
                    onClick={handleAddCustomColor}
                    disabled={isSavingColor || !newColorName.trim() || !newColorCode.trim()}
                    fullWidth
                  >
                    Add Custom Color
                  </Button>
                </Box>
              </Box>
              <Box display="flex" alignItems="center" gap={1.5} mb={2}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '6px',
                    border: '1px solid #C8CDD2',
                    backgroundColor: normalizeCssColor(newColorCode) || '#FFFFFF',
                  }}
                />
                <Typography variant="body2" color="text.secondary">
                  Preview: {toRgbString(newColorCode) || 'rgb(0, 0, 0)'}
                </Typography>
              </Box>

              <Typography variant="subtitle2" mb={1}>
                Added Colors
              </Typography>

              {colorRows.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No custom colors available.
                </Typography>
              ) : (
                colorRows.map((color, index) => (
                  <Box
                    key={color.colorId || `${color.name}-${index}`}
                    display="grid"
                    gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr 1fr auto' }}
                    gap={2}
                    mb={1.5}
                  >
                    {editingColorId === color.colorId ? (
                      <>
                        <InputField
                          label="Color Name"
                          value={color.name}
                          onChange={(e) =>
                            handleEditCustomColor(index, 'name', e.target.value)
                          }
                          placeholder="Enter Color Name"
                        />
                        <InputField
                          label="Color Code"
                          value={color.colorCode || ''}
                          onChange={(e) =>
                            handleEditCustomColor(index, 'colorCode', e.target.value)
                          }
                          placeholder="e.g. #1F8FFF"
                        />
                        <Box display="flex" alignItems="center" gap={1}>
                          <Box
                            sx={{
                              width: 28,
                              height: 28,
                              borderRadius: '4px',
                              border: '1px solid #C8CDD2',
                              backgroundColor:
                                normalizeCssColor(color.colorCode) || '#FFFFFF',
                            }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            {toRgbString(color.colorCode) || 'N/A'}
                          </Typography>
                        </Box>
                        <Box display="flex" alignItems="flex-end" gap={1}>
                          <Button
                            variant="outlined"
                            onClick={() => setEditingColorId(null)}
                            disabled={isSavingColor}
                            fullWidth
                          >
                            Cancel
                          </Button>
                          <Button
                            variant="contained"
                            onClick={() => handleUpdateCustomColor(color)}
                            disabled={
                              isSavingColor ||
                              !color.name?.trim() ||
                              !color.colorCode?.trim()
                            }
                            fullWidth
                          >
                            Update
                          </Button>
                        </Box>
                      </>
                    ) : (
                      <>
                        <Box display="flex" alignItems="center" gap={1.5}>
                          <Box
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: '6px',
                              border: '1px solid #C8CDD2',
                              backgroundColor:
                                normalizeCssColor(color.colorCode) || '#FFFFFF',
                              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08)',
                            }}
                          />
                          <Box>
                            <Typography variant="subtitle2" fontWeight={600}>
                              {color.name}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ fontFamily: 'monospace' }}
                            >
                              {color.colorCode || 'N/A'}
                            </Typography>
                          </Box>
                        </Box>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="body2" color="text.secondary">
                            {toRgbString(color.colorCode) || 'N/A'}
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() => setEditingColorId(color.colorId)}
                            disabled={isSavingColor}
                            aria-label="edit color"
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteCustomColor(color, index)}
                            disabled={isSavingColor}
                            aria-label="delete color"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </>
                    )}
                  </Box>
                ))
              )}
            </Box>
          )}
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
