import React from 'react';
import {
  Box,
  Divider,
  Grid,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import { ModalView } from '@tms/shared';

const attributeOrder = ['Width', 'Length', 'Height', 'Maximum Width', 'Quantity', 'Color'];

const formatLabel = (value) => {
  if (!value) return 'Attribute';
  return String(value)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const normalizeAttribute = (attribute) => {
  if (!attribute) return null;

  const type =
    attribute.type ||
    attribute.name ||
    attribute.attributeType ||
    attribute.label ||
    'Attribute';

  const isColor =
    String(type).toLowerCase() === 'color' ||
    String(attribute.name || '').toLowerCase() === 'color';

  const rawValue =
    attribute.value ??
    attribute.numberValue ??
    attribute.number_value ??
    attribute.textValue ??
    attribute.displayValue ??
    '';

  const unit =
    attribute.unit ||
    attribute.measureUnit ||
    attribute.uom ||
    attribute.unitCode ||
    '';

  return {
    type,
    value: isColor ? rawValue : rawValue,
    unit: isColor ? '' : unit,
  };
};

const formatAttributeValue = (attribute) => {
  const normalized = normalizeAttribute(attribute);
  if (!normalized) return 'N/A';

  const value =
    normalized.value !== undefined &&
    normalized.value !== null &&
    normalized.value !== ''
      ? normalized.value
      : 'N/A';

  if (value === 'N/A') return value;

  if (String(normalized.type).toLowerCase() === 'color') {
    return value;
  }

  return normalized.unit ? `${value} ${normalized.unit}` : String(value);
};

const sortAttributes = (attributes = []) => {
  const normalized = attributes
    .map((attribute) => normalizeAttribute(attribute))
    .filter(Boolean);

  return normalized.sort((a, b) => {
    const aIndex = attributeOrder.findIndex(
      (item) => item.toLowerCase() === String(a.type).toLowerCase()
    );
    const bIndex = attributeOrder.findIndex(
      (item) => item.toLowerCase() === String(b.type).toLowerCase()
    );

    const safeA = aIndex === -1 ? Number.MAX_SAFE_INTEGER : aIndex;
    const safeB = bIndex === -1 ? Number.MAX_SAFE_INTEGER : bIndex;

    if (safeA !== safeB) return safeA - safeB;
    return String(a.type).localeCompare(String(b.type));
  });
};

const DetailField = ({ label, value }) => (
  <Box
    sx={{
      minHeight: 72,
      p: 2,
      borderRadius: 2,
      backgroundColor: '#F7FAFE',
    }}
  >
    <Typography variant="body2" sx={{ color: '#6B7280', mb: 0.5 }}>
      {label}
    </Typography>
    <Typography variant="body1" sx={{ fontWeight: 700, color: '#232323' }}>
      {value !== undefined && value !== null && value !== '' ? value : 'N/A'}
    </Typography>
  </Box>
);

const SectionTitle = ({ children }) => (
  <Typography variant="body1" sx={{ color: '#666', fontWeight: 500 }}>
    {children}
  </Typography>
);

const PackageViewContent = ({ packageType, t }) => {
  const attributes = sortAttributes(
    packageType?.attributes ||
      packageType?.attributeDTOS ||
      packageType?.packageTypeAttributes ||
      []
  );

  const fields = [
    {
      label: t('packageTypes.packageTypeId'),
      value: packageType?.packageTypeId ?? packageType?.id ?? 'N/A',
    },
    {
      label: t('packageTypes.name'),
      value: packageType?.name || 'N/A',
    },
    {
      label: t('packageTypes.description'),
      value: packageType?.description || 'N/A',
    },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 400, color: '#232323' }}>
            {packageType?.name || t('packageTypes.packageTypeDetails')}
          </Typography>
          <Typography variant="body2" sx={{ color: '#7A7A7A', mt: 0.5 }}>
            #{packageType?.packageTypeId ?? packageType?.id ?? 'N/A'}
          </Typography>
        </Box>
      </Stack>

      <Divider sx={{ borderColor: '#E3E3E3' }} />

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <SectionTitle>{t('packageTypes.generalInformation')}</SectionTitle>
        <Grid container spacing={2}>
          {fields.map((field) => (
            <Grid item xs={12} sm={4} key={field.label}>
              <DetailField label={field.label} value={field.value} />
            </Grid>
          ))}
        </Grid>
      </Box>

      <Divider sx={{ borderColor: '#E3E3E3' }} />

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <SectionTitle>{t('packageTypes.attributes')}</SectionTitle>

        {attributes.length > 0 ? (
          <Grid container spacing={2}>
            {attributes.map((attribute) => (
              <Grid
                item
                xs={12}
                sm={String(attribute.type).toLowerCase() === 'color' ? 12 : 4}
                key={`${attribute.type}-${attribute.value}-${attribute.unit || ''}`}
              >
                <DetailField
                  label={formatLabel(attribute.type)}
                  value={formatAttributeValue(attribute)}
                />
              </Grid>
            ))}
          </Grid>
        ) : (
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              backgroundColor: '#F7FAFE',
              color: '#666',
            }}
          >
            {t('packageTypes.noAttributesAdded')}
          </Box>
        )}
      </Box>
    </Box>
  );
};

const PackageViewModal = ({ open, onClose, packageType, t, onEdit }) => {
  return (
    <ModalView
      open={open}
      onClose={onClose}
      maxWidth="md"
      hideActions
      title={t('packageTypes.packageTypeDetails')}
      showTitle={true}
      contentSx={{ p: 2.5 }}
      paperSx={{
        borderRadius: 2,
      }}
      headerActions={
        packageType ? (
          <>
            <IconButton
              size="small"
              aria-label={t('actions.edit')}
              onClick={() => onEdit?.(packageType)}
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              aria-label={t('actions.cancel')}
              onClick={onClose}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </>
        ) : null
      }
    >
      {packageType ? (
        <PackageViewContent packageType={packageType} t={t} />
      ) : (
        <Box sx={{ minHeight: 120 }} />
      )}
    </ModalView>
  );
};

export default PackageViewModal;
