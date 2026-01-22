import React from 'react';
import { Box, Typography, Chip, useMediaQuery, Checkbox } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'react-i18next';
import { ThreeDotMenu, getTenantColors } from '@tms/shared';

const ProductCard = ({
  product,
  onDelete,
  onUpdate,
  isChecked,
  onCheckboxToggle,
  showCheckboxes,
  userEmail,
}) => {
  const { id, name, itemCode, categoryId, categoryName } = product;

  const { t } = useTranslation('transportOrder');

  // Media queries for responsive width
  const isSmallScreen = useMediaQuery('(max-width: 616px)');
  const isMediumScreen = useMediaQuery('(max-width: 1050px)');
  const isLargeScreen = useMediaQuery('(max-width: 1320px)');
  const isExtraLargeScreen = useMediaQuery('(max-width: 1580px)');

  const getWidth = () => {
    if (isSmallScreen) return '100%';
    if (isMediumScreen) return '48.7%';
    if (isLargeScreen) return '31.8%';
    if (isExtraLargeScreen) return '23.8%';
    return '19%';
  };

  const menuOptions = [
    {
      label: t('products.update'),
      action: () => onUpdate(product),
      icon: <EditIcon fontSize="small" />,
    }, // Pass the entire product object
    {
      label: t('products.delete'),
      action: () => onDelete(id),
      icon: <DeleteIcon fontSize="small" />,
    },
  ];

  const themeColors = userEmail ? getTenantColors(userEmail) : {};
  const displayDescription = (
    <>
      {t('products.itemCode')}: {itemCode}
      <br />
      {t('products.category')}: {categoryName || categoryId || '-'}
    </>
  );

  return (
    <Box
      sx={{
        width: getWidth(),
        minHeight: '200px',
        borderRadius: '12px',
        border: `1px solid ${themeColors.borderColor || '#e0e0e0'}`,
        backgroundColor: themeColors.cardBackground || '#FFFFFF',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        fontFamily: 'Lato, sans-serif',
        gap: '12px',
        transition: 'all 0.3s ease-in-out',
        boxSizing: 'border-box',
        overflow: 'hidden',
        '&:hover': {
          boxShadow: `0 8px 24px ${themeColors.shadow || 'rgba(0, 0, 0, 0.1)'}`,
          transform: 'translateY(-2px)',
          borderColor: themeColors.primary || '#1976d2',
        },
      }}
    >
      {/* Top Row: ID and Three Dot Menu */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {showCheckboxes && onCheckboxToggle && (
            <Checkbox
              checked={isChecked || false}
              onChange={() => onCheckboxToggle(id)}
              onClick={(e) => e.stopPropagation()}
              sx={{ padding: 0 }}
            />
          )}
          <Chip
            label={`PRD- ${id}`}
            sx={{
              backgroundColor: '#E5E7EB',
              color: '#1F1E1E',
              fontSize: '12px',
              fontWeight: '600',
              height: '24px',
              borderRadius: '4px',
              fontFamily: 'Lato, sans-serif',
            }}
          />
        </Box>
        <ThreeDotMenu options={menuOptions} />
      </Box>

      {/* Name */}
      <Typography
        variant="h6"
        sx={{
          fontWeight: '600',
          color: '#1F1E1E',
          fontSize: '16px',
          fontFamily: 'Lato, sans-serif',
          lineHeight: '1.5',
        }}
      >
        {name}
      </Typography>

      {/* Description / Details */}
      <Typography
        variant="body2"
        sx={{
          fontWeight: '400',
          color: '#6B7280',
          fontSize: '13px',
          fontFamily: 'Lato, sans-serif',
          lineHeight: '1.6',
          flex: 1,
        }}
      >
        {displayDescription}
      </Typography>
    </Box>
  );
};

export default ProductCard;
