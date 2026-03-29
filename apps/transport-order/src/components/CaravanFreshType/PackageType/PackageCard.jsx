import React from 'react';
import { Box, Typography, useMediaQuery } from '@mui/material';
import { ThreeDotMenu } from '@tms/shared';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'react-i18next';

const PackageTypeCard = ({ packageType, onDelete, onUpdate, onView }) => {
  const { packageTypeId, name, description } = packageType;
  const { t } = useTranslation('transportOrder');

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
    ...(onView
      ? [
          {
            label: t('packageTypes.view'),
            action: () => onView(packageType),
            icon: <VisibilityIcon fontSize="small" />,
          },
        ]
      : []),
    {
      label: t('actions.edit'),
      action: () => onUpdate(packageType),
      icon: <EditIcon fontSize="small" />,
    },
    {
      label: t('actions.delete'),
      action: () => onDelete(packageTypeId),
      icon: <DeleteIcon fontSize="small" />,
    },
  ];

  return (
    <Box
      sx={{
        width: getWidth(),
        maxHeight: '200px',
        borderRadius: '8px',
        backgroundColor: '#FFFFFF',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        fontFamily: 'Lato, sans-serif',
        gap: '8px',
      }}
    >
      {/* ID */}
      <Box>
        <Typography
          variant="body2"
          sx={{ fontWeight: 400, color: '#4A4A4A', fontSize: '12px' }}
        >
          {t('packageTypes.packageTypeId')}
        </Typography>
        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: '#276CB9', fontSize: '12px' }}
        >
          {packageTypeId}
        </Typography>
      </Box>
      {/* Name */}
      <Box>
        <Typography
          variant="body2"
          sx={{ fontWeight: 400, color: '#4A4A4A', fontSize: '12px' }}
        >
          {t('packageTypes.name')}
        </Typography>
        <Typography
          variant="body1"
          sx={{ fontWeight: 600, color: '#1F1E1E', fontSize: '12px' }}
        >
          {name}
        </Typography>
      </Box>
      {/* Description */}
      <Box>
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '8px',
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{ fontWeight: 400, color: '#4A4A4A', fontSize: '12px' }}
            >
              {t('packageTypes.description')}
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontWeight: 600,
                color: '#1F1E1E',
                fontSize: '12px',
                wordBreak: 'break-word',
              }}
            >
              {description}
            </Typography>
          </Box>
          <Box sx={{ flexShrink: 0 }}>
            <ThreeDotMenu options={menuOptions} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default PackageTypeCard;
