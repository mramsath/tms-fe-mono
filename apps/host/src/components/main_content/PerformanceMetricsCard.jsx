import React from 'react';
import { Box, Typography, Paper, LinearProgress } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { getTenantColors } from '@tms/shared';

const PerformanceMetricsCard = ({ metrics, userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  const labelColor = tenantColors.primaryDark || tenantColors.primary || tenantColors.textPrimary;
  const { ordersCompletedToday = 0, totalOrders = 0, completionRate = 0 } = metrics || {};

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
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
        <Box
          sx={{
            backgroundColor: `${tenantColors.success}15`,
            borderRadius: '50%',
            p: 0.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            '& svg': {
              color: tenantColors.success,
              fontSize: 16,
            },
          }}
        >
          <CheckCircleIcon />
        </Box>
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 600,
            color: labelColor,
            fontSize: '0.75rem'
          }}
        >
          Performance Metrics
        </Typography>
      </Box>

      <Box sx={{ mb: 1.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
          <Typography
            variant="caption"
            sx={{ color: labelColor, fontSize: '0.65rem', fontWeight: 700 }}
          >
            Completion Rate
          </Typography>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              color: tenantColors.primary,
              fontSize: '0.65rem'
            }}
          >
            {completionRate.toFixed(1)}%
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={completionRate}
          sx={{
            height: 4,
            borderRadius: 2,
            backgroundColor: tenantColors.hover,
            '& .MuiLinearProgress-bar': {
              backgroundColor: tenantColors.success,
              borderRadius: 2,
            },
          }}
        />
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 1,
        }}
      >
        <Box>
          <Typography
            variant="caption"
            sx={{ color: labelColor, mb: 0.25, fontSize: '0.65rem', fontWeight: 700 }}
          >
            Completed Today
          </Typography>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              color: tenantColors.success,
              fontSize: '1rem'
            }}
          >
            {ordersCompletedToday}
          </Typography>
        </Box>
        <Box>
          <Typography
            variant="caption"
            sx={{ color: labelColor, mb: 0.25, fontSize: '0.65rem', fontWeight: 700 }}
          >
            Total Orders
          </Typography>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              color: tenantColors.textPrimary,
              fontSize: '1rem'
            }}
          >
            {totalOrders}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
};

export default PerformanceMetricsCard;

