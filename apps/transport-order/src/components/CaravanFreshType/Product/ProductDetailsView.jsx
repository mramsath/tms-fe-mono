import React from 'react';
import { Box, Divider, Stack, Typography } from '@mui/material';

const formatDateTimeForView = (value) => {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatUomSummary = (uomData = []) => {
  if (!Array.isArray(uomData) || uomData.length === 0) return 'N/A';
  const parts = uomData.map((uom) => {
    const code = uom?.uomCode || uom?.uomName || 'N/A';
    const factor =
      typeof uom?.factor !== 'undefined'
        ? ` (${uom.factor})`
        : typeof uom?.qtyPerBase !== 'undefined'
        ? ` (${uom.qtyPerBase})`
        : '';
    return `${code}${factor}`;
  });
  if (parts.length <= 5) {
    return parts.join(', ');
  }
  return `${parts.slice(0, 5).join(', ')} +${parts.length - 5}`;
};

const InfoRow = ({ label, value }) => {
  const displayValue =
    value !== undefined && value !== null && value !== '' ? value : 'N/A';
  return (
    <Box
      sx={{
        borderRadius: 1,
        p: 0.75,
        backgroundColor: '#F7F9FB',
      }}
    >
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={600}>
        {displayValue}
      </Typography>
    </Box>
  );
};

const InfoSection = ({ title, rows }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
    <Typography variant="subtitle2" color="text.secondary">
      {title}
    </Typography>
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
        gap: 0.75,
      }}
    >
      {rows.map((row) => (
        <InfoRow key={row.label} label={row.label} value={row.value} />
      ))}
    </Box>
  </Box>
);

const resolveDefaultPackageDisplay = (product, packageTypeNameById) => {
  const explicit =
    product?.defaultPackage ||
    product?.defaultPackageType ||
    product?.packageTypeName ||
    product?.packageType?.name;

  if (explicit !== undefined && explicit !== null && explicit !== '') return explicit;

  const id =
    product?.packageTypeId ?? product?.defaultPackageTypeId ?? product?.defaultPackageId;
  if (id === undefined || id === null || id === '') return '-';

  const resolved =
    packageTypeNameById?.get?.(String(id)) || packageTypeNameById?.get?.(Number(id));
  return resolved || '-';
};

const ProductDetailsView = ({ product, t, packageTypeNameById }) => {
  if (!product) return null;

  const basicRows = [
    { label: t('products.itemCode'), value: product.itemCode },
    {
      label: t('products.category'),
      value: product.categoryName || product.categoryId,
    },
    { label: t('products.erpReference'), value: product.erpReference },
    {
      label: t('products.defaultPackage'),
      value: resolveDefaultPackageDisplay(product, packageTypeNameById),
    },
  ];

  const transportRows = [
    { label: t('products.baseUnitOfMeasure'), value: product.baseUom },
    {
      label: t('products.transportableVehicleCategory'),
      value: product.transportableVehicleCategory,
    },
    {
      label: t('products.perishableProduct'),
      value: product.isPerishable ? t('products.yes') : t('products.no'),
    },
    {
      label: t('products.expiryDate'),
      value: formatDateTimeForView(product.expiryDate) || t('products.notAvailable'),
    },
  ];

  const dimensionRows = [
    {
      label: t('products.productItemHeight'),
      value: product.height
        ? `${product.height} ${product.heightUnit || ''}`.trim()
        : t('products.notAvailable'),
    },
    {
      label: t('products.productItemWeight'),
      value: product.weight
        ? `${product.weight} ${product.weightUnit || ''}`.trim()
        : t('products.notAvailable'),
    },
    {
      label: t('products.productItemVolume'),
      value: product.volume
        ? `${product.volume} ${product.volumeUnit || ''}`.trim()
        : t('products.notAvailable'),
    },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography variant="h6">{product.name || t('products.itemDetails')}</Typography>
          <Typography variant="body2" color="text.secondary">
            #{product.id}
          </Typography>
        </Box>
      </Stack>
      <Divider />
      <InfoSection title={t('products.productInformation')} rows={basicRows} />
      <InfoSection title={t('products.transportInformation')} rows={transportRows} />
      <InfoSection
        title={t('products.productDimensionInformation')}
        rows={dimensionRows}
      />
      <InfoSection
        title={t('products.unitOfMeasure')}
        rows={[
          {
            label: t('products.unitOfMeasure'),
            value: formatUomSummary(product.uomData),
          },
        ]}
      />
    </Box>
  );
};

export default ProductDetailsView;
