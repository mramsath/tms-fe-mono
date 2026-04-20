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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import { Delete as DeleteIcon, Edit as EditIcon, Save as SaveIcon, Close as CloseIcon } from '@mui/icons-material';

import {
  createPackageType,
  updatePackageType,
} from '../../../services/packageTypeService';
import { createColor, getAllColors, updateColor, deleteColor } from '../../../services/colorsService';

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
  const [colors, setColors] = useState([]);
  const [creatingColor, setCreatingColor] = useState(false);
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

  // Custom color modal state
  const [customColorOpen, setCustomColorOpen] = useState(false);
  const [customColor, setCustomColor] = useState({
    name: '',
    hexCode: '',
  });
  const [editingColor, setEditingColor] = useState(null);
  const [editingLoading, setEditingLoading] = useState(false);

  const openCustomColor = () => setCustomColorOpen(true);
  const closeCustomColor = () => setCustomColorOpen(false);

  const resetCustomColor = () => setCustomColor({ name: '', hexCode: '' });

  const normalizeHex = (h) => {
    if (!h) return '';
    let hex = h.trim();
    if (hex[0] !== '#') hex = `#${hex}`;
    if (hex.length === 4) {
      // expand #abc -> #aabbcc
      hex = `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
    }
    return hex.length === 7 ? hex.toLowerCase() : hex;
  };

  const hexToRgb = (hex) => {
    const n = normalizeHex(hex);
    if (!n || n.length !== 7) return { r: 0, g: 0, b: 0 };
    const r = parseInt(n.slice(1, 3), 16);
    const g = parseInt(n.slice(3, 5), 16);
    const b = parseInt(n.slice(5, 7), 16);
    return { r, g, b };
  };

  const handleAddCustomColor = () => {
    return (async () => {
      const { name, hexCode } = customColor;
      if (!name) return setSnackbar({ open: true, message: 'Name is required', severity: 'error' });
      const normalizedHex = normalizeHex(hexCode);
      if (!normalizedHex || normalizedHex.length !== 7)
        return setSnackbar({ open: true, message: 'Enter a valid hex code (e.g. #rrggbb)', severity: 'error' });

      const { r, g, b } = hexToRgb(normalizedHex);
      const payload = {
        // API expects shape: { id, name, red, green, blue, hexCode }
        name,
        red: r,
        green: g,
        blue: b,
        hexCode: normalizedHex,
      };

      try {
        setCreatingColor(true);
        const res = await createColor(payload);
        const created = res || payload;
        const option = {
          label: created.name || name,
          value: created.name || name,
          hexCode: created.hexCode || normalizedHex,
          id: created.id,
        };
        // Only add to the visible colors list when the attribute type is Color
        if (selectedAttributeType === 'Color') {
          setColors((prev) => [...prev, option]);
            // setAttributeValue(option.value); // Remove auto-select of newly created color
        }
        closeCustomColor();
        resetCustomColor();
        setSnackbar({ open: true, message: 'Custom color added', severity: 'success' });
      } catch (error) {
        console.error('Error creating color:', error);
        setSnackbar({ open: true, message: 'Failed to create color', severity: 'error' });
      } finally {
        setCreatingColor(false);
      }
    })();
  };

  // Load colors from API on mount
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await getAllColors();
        if (!mounted) return;
        const mapped = (data || []).map((c) => ({
          label: c.name || c.label || c.value,
          value: c.name || c.value,
          hexCode: c.hexCode || c.hex || '',
          id: c.id,
        }));
        setColors(mapped);
      } catch (err) {
        console.error('Failed to load colors:', err);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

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
              <Box display="flex" gap={1} alignItems="flex-end" sx={{ flexWrap: 'nowrap' }}>
                <Box flex={1}>
                  <AutocompleteField
                    label="Color"
                    options={colors}
                    value={attributeValue}
                    onChange={(event, value) => setAttributeValue(value)}
                    placeholder="Select Color"
                    size="small"
                    fullWidth
                  />
                </Box>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={openCustomColor}
                  sx={{ alignSelf: 'flex-end', height: 40, minWidth: 110, whiteSpace: 'nowrap' }}
                >
                  Custom Color
                </Button>
              </Box>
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

      <Dialog open={customColorOpen} onClose={closeCustomColor} fullWidth maxWidth="sm">
        <DialogTitle>Add Custom Color</DialogTitle>
        <DialogContent>
          <Box display="grid" gap={2} mt={1} gridTemplateColumns={{ xs: '1fr', sm: '2fr 1fr' }} alignItems="center">
            <Box>
              <TextField
                label="Name"
                value={customColor.name}
                onChange={(e) => setCustomColor({ ...customColor, name: e.target.value })}
                fullWidth
                size="small"
                sx={{ mb: 1 }}
              />
              <TextField
                label="Hex Code"
                value={customColor.hexCode}
                onChange={(e) => setCustomColor({ ...customColor, hexCode: e.target.value })}
                placeholder="#rrggbb"
                fullWidth
                size="small"
              />
            </Box>
            <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center">
              <Box sx={{ width: 72, height: 72, borderRadius: 1, border: '1px solid #ccc', bgcolor: normalizeHex(customColor.hexCode) || '#ffffff' }} />
              <Box sx={{ mt: 1, typography: 'caption' }}>{normalizeHex(customColor.hexCode) || 'Preview'}</Box>
            </Box>
          </Box>
          <Box mt={2}>
            <Typography variant="subtitle2">Existing Colors</Typography>
            <Box display="flex" flexDirection="column" gap={1} mt={1}>
              {colors.map((c) => (
                <Box key={c.id || c.value} display="flex" alignItems="center" gap={1} p={1} borderRadius={1} sx={{ bgcolor: '#fafafa', border: '1px solid #eee' }}>
                  <Box sx={{ width: 28, height: 28, borderRadius: 0.5, border: '1px solid #ccc', bgcolor: normalizeHex(c.hexCode) || '#ffffff' }} />
                  <Box sx={{ flex: 1 }}>
                    {editingColor && editingColor.id === c.id ? (
                      <Box display="flex" gap={1}>
                        <TextField size="small" value={editingColor.label} onChange={(e) => setEditingColor({ ...editingColor, label: e.target.value })} sx={{ minWidth: 160 }} />
                        <TextField size="small" value={editingColor.hexCode} onChange={(e) => setEditingColor({ ...editingColor, hexCode: e.target.value })} sx={{ width: 120 }} />
                      </Box>
                    ) : (
                      <Box>
                        <Typography variant="body2">{c.label}</Typography>
                        <Typography variant="caption" color="text.secondary">{c.hexCode}</Typography>
                      </Box>
                    )}
                  </Box>
                  {editingColor && editingColor.id === c.id ? (
                    <>
                      <IconButton size="small" onClick={async () => {
                        // Save edit
                        const name = (editingColor.label || '').trim();
                        const normalizedHex = normalizeHex(editingColor.hexCode);
                        if (!name) return setSnackbar({ open: true, message: 'Name is required', severity: 'error' });
                        if (!normalizedHex) return setSnackbar({ open: true, message: 'Invalid hex', severity: 'error' });
                        const { r, g, b } = hexToRgb(normalizedHex);
                        try {
                          setEditingLoading(true);
                          const payload = { name, red: r, green: g, blue: b, hexCode: normalizedHex };
                          const res = await updateColor(editingColor.id, payload);
                          const updated = res || payload;
                          setColors((prev) => prev.map((x) => (x.id === editingColor.id ? { ...x, label: updated.name || name, value: updated.name || name, hexCode: updated.hexCode || normalizedHex } : x)));
                          setSnackbar({ open: true, message: 'Color updated', severity: 'success' });
                          setEditingColor(null);
                        } catch (err) {
                          console.error('Failed to update color', err);
                          setSnackbar({ open: true, message: 'Failed to update color', severity: 'error' });
                        } finally {
                          setEditingLoading(false);
                        }
                      }} disabled={editingLoading}>
                        <SaveIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => setEditingColor(null)} disabled={editingLoading}><CloseIcon fontSize="small" /></IconButton>
                    </>
                  ) : (
                    <>
                      <IconButton size="small" onClick={() => setEditingColor({ id: c.id, label: c.label, hexCode: c.hexCode })}><EditIcon fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={async () => {
                        if (!c.id) return;
                        if (!window.confirm('Delete this color?')) return;
                        try {
                          await deleteColor(c.id);
                          setColors((prev) => prev.filter((x) => x.id !== c.id));
                          if (attributeValue === c.value) setAttributeValue('');
                          setSnackbar({ open: true, message: 'Color deleted', severity: 'success' });
                        } catch (err) {
                          console.error('Failed to delete color', err);
                          setSnackbar({ open: true, message: 'Failed to delete color', severity: 'error' });
                        }
                      }}><DeleteIcon fontSize="small" /></IconButton>
                    </>
                  )}
                </Box>
              ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { closeCustomColor(); resetCustomColor(); }}>Cancel</Button>
          <Button variant="contained" onClick={handleAddCustomColor} disabled={creatingColor}>
            {creatingColor ? 'Adding...' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>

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
