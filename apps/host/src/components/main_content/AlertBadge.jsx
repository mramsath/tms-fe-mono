import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import InfoIcon from '@mui/icons-material/Info';
import { getTenantColors } from '@tms/shared';

const AlertBadge = ({ label, count, severity = 'info', userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  const labelColor = tenantColors.primaryDark || tenantColors.primary || tenantColors.textPrimary;
  
  const getSeverityConfig = () => {
    switch (severity) {
      case 'error':
        return {
          icon: <ErrorIcon />,
          color: tenantColors.error,
          bgColor: `${tenantColors.error}15`,
        };
      case 'warning':
        return {
          icon: <WarningIcon />,
          color: tenantColors.warning || '#ff9800',
          bgColor: `${tenantColors.warning || '#ff9800'}15`,
        };
      default:
        return {
          icon: <InfoIcon />,
          color: tenantColors.info || tenantColors.primary,
          bgColor: `${tenantColors.info || tenantColors.primary}15`,
        };
    }
  };

  const config = getSeverityConfig();

  return (
    <Paper
      sx={{
        p: { xs: 0.75, sm: 1 },
        backgroundColor: tenantColors.cardBackground,
        borderRadius: '6px',
        border: `1px solid ${tenantColors.borderLight}`,
        boxShadow: `0 1px 4px ${tenantColors.shadow}`,
        transition: 'all 0.3s ease',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        '&:hover': {
          transform: 'translateY(-1px)',
          boxShadow: `0 2px 8px ${tenantColors.shadow}`,
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <Box
          sx={{
            backgroundColor: config.bgColor,
            borderRadius: '50%',
            p: 0.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            '& svg': {
              color: config.color,
              fontSize: 16,
            },
          }}
        >
          {config.icon}
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography
            variant="caption"
            sx={{
              color: labelColor,
              fontWeight: 700,
              fontSize: '0.65rem',
              mb: 0.25,
            }}
          >
            {label}
          </Typography>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              color: config.color,
              fontSize: '1rem'
            }}
          >
            {count}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
};

export default AlertBadge;

