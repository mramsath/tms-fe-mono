import React from 'react';
import { Box, Typography, useMediaQuery, IconButton } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import EditIcon from '@mui/icons-material/Edit';
import { useTranslation } from 'react-i18next';
import { ThreeDotMenu } from '@tms/shared';

const ParameterCard = ({
  parameter,
  onEdit,
  onDelete,
  onToggleReveal,
  showSensitive,
}) => {
  const { id, paramKey, paramValue, categoryId, paramDescription, isSensitive } = parameter;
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
      label: t('actions.edit'),
      action: () => onEdit(parameter),
      icon: <EditIcon fontSize="small" />,
    },
  ];

  return (
    <Box
      sx={{
        width: getWidth(),
        height: 'fit-content',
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
      {/* Description as Name */}
      <Box>
        <Typography variant="body2" sx={{ fontWeight: '400', color: '#4A4A4A', fontSize: '11px' }}>
          Description
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: '600', color: '#1F1E1E', fontSize: '12px', minHeight: '1.5em' }}>
          {paramDescription || '-'}
        </Typography>
      </Box>

      {/* Param Key as Key ID */}
      <Box>
        <Typography variant="body2" sx={{ fontWeight: '400', color: '#4A4A4A', fontSize: '11px' }}>
          Key ID (Technical Key)
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: '600', color: '#276CB9', fontSize: '12px' }}>
          {paramKey}
        </Typography>
      </Box>

      {/* Category ID */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '8px' }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: '400', color: '#4A4A4A', fontSize: '11px' }}>
            Category ID
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: '600', color: '#1F1E1E', fontSize: '12px' }}>
            {categoryId || '-'}
          </Typography>
        </Box>
        <Box sx={{ flexShrink: 0 }}>
          <ThreeDotMenu options={menuOptions} />
        </Box>
      </Box>

      {/* Value */}
      <Box>
        <Typography variant="body2" sx={{ fontWeight: '400', color: '#4A4A4A', fontSize: '11px' }}>
          Value
        </Typography>
        <Box display="flex" alignItems="center" gap={0.5}>
          <Typography variant="body1" sx={{ fontWeight: '600', color: '#1F1E1E', fontSize: '12px', wordBreak: 'break-all' }}>
            {isSensitive && !showSensitive[id] ? '••••••••' : paramValue}
          </Typography>
          {isSensitive && (
            <IconButton size="small" onClick={() => onToggleReveal(id)} sx={{ p: 0.5 }}>
              {showSensitive[id] ? <VisibilityOffIcon sx={{ fontSize: '14px' }} /> : <VisibilityIcon sx={{ fontSize: '14px' }} />}
            </IconButton>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default ParameterCard;
