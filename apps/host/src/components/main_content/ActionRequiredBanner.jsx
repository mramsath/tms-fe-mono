import React from 'react';
import { Box, Typography, Paper, Button, Divider } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { getTenantColors } from '@tms/shared';
import {
  navigateToTransportOrdersWithFilter,
  DASHBOARD_ORDER_FILTER_SOURCES,
} from '../../constants/dashboardOrderFilter';

const AlertItem = ({ label, count, color, onClick }) => (
  <Box
    onClick={onClick}
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    onKeyDown={
      onClick
        ? (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onClick();
            }
          }
        : undefined
    }
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1,
      cursor: onClick ? 'pointer' : 'default',
      px: 1.5,
      py: 0.75,
      borderRadius: '6px',
      transition: 'background-color 0.2s ease',
      '&:hover': onClick ? { backgroundColor: 'rgba(0,0,0,0.04)' } : {},
    }}
  >
    <Typography
      variant="h5"
      sx={{ fontWeight: 700, color, lineHeight: 1, minWidth: '1.5rem', textAlign: 'center' }}
    >
      {count}
    </Typography>
    <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.8rem' }}>
      {label}
    </Typography>
  </Box>
);

const ActionRequiredBanner = ({ alertIndicators, userEmail, onViewOrders }) => {
  const tenantColors = getTenantColors(userEmail);

  if (!alertIndicators) return null;

  const overdue = alertIndicators.overdueOrdersCount || 0;
  const highPriority = alertIndicators.highPriorityPendingCount || 0;
  const attention = alertIndicators.ordersRequiringAttention || 0;
  const totalAlerts = overdue + highPriority + attention;
  const allClear = totalAlerts === 0;

  const handleNavigateOverdue = () => {
    navigateToTransportOrdersWithFilter(
      { orderStatus: 'PENDING' },
      DASHBOARD_ORDER_FILTER_SOURCES.OVERDUE,
      'Overdue pending orders (all dates)'
    );
  };

  const handleNavigateNeedAttention = () => {
    navigateToTransportOrdersWithFilter(
      { orderStatus: 'PENDING', priority: 'HIGH' },
      DASHBOARD_ORDER_FILTER_SOURCES.NEED_ATTENTION,
      'Orders needing attention (pending, high priority)'
    );
  };

  const handleNavigateHighPriority = () => {
    navigateToTransportOrdersWithFilter(
      { orderStatus: 'PENDING', priority: 'HIGH' },
      DASHBOARD_ORDER_FILTER_SOURCES.HIGH_PRIORITY,
      'High-priority pending orders (all dates)'
    );
  };

  const handleNavigateAll = () => {
    if (typeof window !== 'undefined' && window.setActiveTab) {
      window.setActiveTab('Transport Orders');
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'stretch', sm: 'center' },
        justifyContent: 'space-between',
        gap: { xs: 1, sm: 2 },
        p: { xs: 1.5, sm: 2 },
        borderRadius: '10px',
        border: `1px solid ${allClear ? tenantColors.success : tenantColors.warning || '#ff9800'}40`,
        backgroundColor: allClear
          ? `${tenantColors.success}08`
          : `${tenantColors.warning || '#ff9800'}08`,
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        {allClear ? (
          <CheckCircleOutlineIcon sx={{ color: tenantColors.success, fontSize: 28 }} />
        ) : (
          <WarningAmberIcon sx={{ color: tenantColors.warning || '#ff9800', fontSize: 28 }} />
        )}
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.875rem' }}>
            {allClear ? 'All Clear' : 'Action Required'}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
            {allClear
              ? 'No overdue or high-priority orders need attention'
              : 'Orders that need your immediate review'}
          </Typography>
        </Box>
      </Box>

      {!allClear && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 0.5,
          }}
        >
          {overdue > 0 && (
            <>
              <AlertItem
                label="Overdue"
                count={overdue}
                color={tenantColors.info || tenantColors.primary}
                onClick={handleNavigateOverdue}
              />
              {(highPriority > 0 || attention > 0) && (
                <Divider orientation="vertical" flexItem sx={{ mx: 0.5, display: { xs: 'none', sm: 'block' } }} />
              )}
            </>
          )}
          {highPriority > 0 && (
            <>
              <AlertItem
                label="High Priority"
                count={highPriority}
                color={tenantColors.warning || '#ff9800'}
                onClick={handleNavigateHighPriority}
              />
              {attention > 0 && (
                <Divider orientation="vertical" flexItem sx={{ mx: 0.5, display: { xs: 'none', sm: 'block' } }} />
              )}
            </>
          )}
          {attention > 0 && (
            <AlertItem
              label="Need Attention"
              count={attention}
              color={tenantColors.error}
              onClick={handleNavigateNeedAttention}
            />
          )}
        </Box>
      )}

      {!allClear && (
        <Button
          variant="outlined"
          size="small"
          onClick={handleNavigateAll}
          sx={{
            alignSelf: { xs: 'stretch', sm: 'center' },
            borderColor: tenantColors.primary,
            color: tenantColors.primary,
            fontSize: '0.8rem',
            whiteSpace: 'nowrap',
            '&:hover': {
              borderColor: tenantColors.primaryDark,
              backgroundColor: tenantColors.hover,
            },
          }}
        >
          View Orders
        </Button>
      )}
    </Paper>
  );
};

export default ActionRequiredBanner;
