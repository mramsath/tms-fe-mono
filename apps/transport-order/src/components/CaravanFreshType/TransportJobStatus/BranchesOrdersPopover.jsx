import React from 'react';
import { Box, Link, Tooltip, Typography } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { navigateToTransportOrderWithFilter } from '@tms/shared';

const isOrderDelivered = (order) =>
  String(order?.orderStatus || '')
    .trim()
    .toUpperCase() === 'DELIVERED';

const BranchesOrdersPopover = ({
  deliveryPoints = [],
  totalCount = 0,
  title = 'Branches',
  trigger,
}) => {
  const handleOrderNavigate = (event, order) => {
    event.preventDefault();
    event.stopPropagation();

    const orderKey = String(order?.orderNo ?? order?.id ?? '').trim();
    if (!orderKey) return;

    navigateToTransportOrderWithFilter(orderKey);
  };

  const getOrderLabel = (order) => order?.orderNo ?? order?.id;

  const tooltipContent = (
    <Box sx={{ minWidth: 200, maxWidth: 300 }}>
      <Typography
        variant="subtitle2"
        sx={{ mb: 1, fontWeight: 'bold', color: 'text.primary' }}
      >
        {title} ({totalCount})
      </Typography>
      {deliveryPoints.map((deliveryPoint, idx) => {
        const orderCount = deliveryPoint.orders?.length || 0;
        return (
          <Box
            key={`${deliveryPoint.name}-${idx}`}
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 1,
              mb: 0.5,
            }}
          >
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: deliveryPoint.orders?.every(isOrderDelivered)
                  ? '#006355'
                  : '#666666',
                flexShrink: 0,
                mt: '6px',
              }}
            />
            <Typography variant="body2" sx={{ color: 'text.primary' }}>
              {deliveryPoint.name} ({orderCount} order
              {orderCount !== 1 ? 's' : ''})
              {orderCount > 0 && (
                <>
                  {' — '}
                  {(deliveryPoint.orders || []).map((order, orderIdx) => (
                    <React.Fragment key={order.id}>
                      {orderIdx > 0 && ', '}
                      <Link
                        component="button"
                        type="button"
                        onMouseDown={(event) => handleOrderNavigate(event, order)}
                        sx={{
                          fontSize: 'inherit',
                          fontWeight: 600,
                          color: '#0E4E97',
                          textDecoration: 'underline',
                          verticalAlign: 'baseline',
                          p: 0,
                          minWidth: 0,
                          border: 'none',
                          bgcolor: 'transparent',
                          cursor: 'pointer',
                          pointerEvents: 'auto',
                          '&:hover': {
                            color: '#053E7F',
                          },
                        }}
                      >
                        #{getOrderLabel(order)}
                      </Link>
                    </React.Fragment>
                  ))}
                </>
              )}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );

  return (
    <Tooltip
      title={tooltipContent}
      placement="top"
      arrow
      enterDelay={300}
      leaveDelay={300}
      disableInteractive={false}
      slotProps={{
        popper: {
          sx: { pointerEvents: 'auto' },
        },
        tooltip: {
          sx: {
            bgcolor: 'white',
            color: 'text.primary',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            borderRadius: 1,
            p: 1.5,
            maxWidth: 320,
            border: '1px solid #E6EEF6',
          },
        },
        arrow: {
          sx: {
            color: 'white',
            '&::before': {
              border: '1px solid #E6EEF6',
            },
          },
        },
      }}
    >
      <Box sx={{ display: 'inline-flex' }}>{trigger}</Box>
    </Tooltip>
  );
};

export const BranchesTrigger = ({ totalCount, label }) => (
  <Box
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 1,
      cursor: 'pointer',
      px: 0.75,
      py: 0.5,
      borderRadius: 1,
      '&:hover': {
        bgcolor: '#f5f5f5',
      },
    }}
  >
    <LocationOnIcon sx={{ color: '#F57C00', fontSize: 16 }} />
    <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
      {totalCount} {label}
    </Typography>
  </Box>
);

export default BranchesOrdersPopover;
