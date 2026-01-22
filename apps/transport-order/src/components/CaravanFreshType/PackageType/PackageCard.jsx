import React from 'react';
import { Box, Typography, useMediaQuery, Checkbox } from '@mui/material';
import { ThreeDotMenu, getTenantColors } from '@tms/shared';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const PackageTypeCard = ({
  packageType,
  onDelete,
  onUpdate,
  userEmail,
  isChecked,
  onCheckboxToggle,
  showCheckboxes,
}) => {
  const { packageTypeId, name, description } = packageType;

  // Responsive width logic (reuse from CategoryCard)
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
      label: 'Update',
      action: () => onUpdate(packageType),
      icon: <EditIcon fontSize="small" />,
    },
    {
      label: 'Delete',
      action: () => onDelete(packageTypeId),
      icon: <DeleteIcon fontSize="small" />,
    },
  ];

  const themeColors = userEmail ? getTenantColors(userEmail) : {};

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
        justifyContent: 'flex-start',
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
      {/* Top Row: Checkbox and Three Dot Menu */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box sx={{ height: '24px', display: 'flex', alignItems: 'center' }}>
          {showCheckboxes && onCheckboxToggle && (
            <Checkbox
              checked={isChecked || false}
              onChange={() => onCheckboxToggle(packageTypeId)}
              sx={{ padding: 0 }}
            />
          )}
        </Box>
        <ThreeDotMenu options={menuOptions} />
      </Box>

      {/* Content Fields */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

        {/* Package Type ID */}
        <Box>
          <Typography
            sx={{
              fontWeight: '600',
              color: '#9CA3AF',
              fontSize: '12px',
              fontFamily: 'Lato, sans-serif',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Package Type ID
          </Typography>
          <Typography
            sx={{
              fontWeight: '700',
              color: '#1F1E1E',
              fontSize: '14px',
              fontFamily: 'Lato, sans-serif',
              mt: '4px',
            }}
          >
            {packageTypeId}
          </Typography>
        </Box>

        {/* Name */}
        <Box>
          <Typography
            sx={{
              fontWeight: '600',
              color: '#9CA3AF',
              fontSize: '12px',
              fontFamily: 'Lato, sans-serif',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Name
          </Typography>
          <Typography
            sx={{
              fontWeight: '700',
              color: '#1F1E1E',
              fontSize: '16px',
              fontFamily: 'Lato, sans-serif',
              mt: '4px',
            }}
          >
            {name}
          </Typography>
        </Box>

        {/* Description */}
        <Box>
          <Typography
            sx={{
              fontWeight: '600',
              color: '#9CA3AF',
              fontSize: '12px',
              fontFamily: 'Lato, sans-serif',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Description
          </Typography>
          <Typography
            sx={{
              fontWeight: '400',
              color: '#6B7280',
              fontSize: '14px',
              fontFamily: 'Lato, sans-serif',
              mt: '4px',
              lineHeight: '1.5',
            }}
          >
            {description || 'No description available'}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default PackageTypeCard;
