import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PersonIcon from '@mui/icons-material/Person';
import SpeedIcon from '@mui/icons-material/Speed';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { getTenantColors } from '@tms/shared';
import { STATUS_LABELS } from './VehicleTrackingMap';
import { getTrackingTypography, getStatusColorForTenant } from './vehicleTrackingTheme';

const priorityColor = (priority, tenantColors) => {
  const map = {
    HIGH: tenantColors.error || '#d32f2f',
    MEDIUM: tenantColors.warning || '#ed6c02',
    LOW: tenantColors.success || tenantColors.primary || '#2e7d32',
  };
  return map[priority] || tenantColors.textMuted;
};

const orderStatusColor = (status, tenantColors) => {
  const map = {
    IN_PROGRESS: tenantColors.info || tenantColors.primary,
    PENDING: tenantColors.warning || '#ed6c02',
    COMPLETED: tenantColors.success || tenantColors.primary,
    DELIVERED: tenantColors.success || tenantColors.primary,
  };
  return map[status] || tenantColors.textMuted;
};

const formatGpsTime = (iso) => {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return iso;
  }
};

const OrderItemsTable = ({ order, text }) => {
  if (!order.transportItems?.length) {
    return (
      <Typography variant="caption" sx={{ ...text.muted, fontStyle: 'italic', display: 'block', mt: 0.5 }}>
        No line items on this order
      </Typography>
    );
  }

  return (
    <Table size="small" sx={{ mt: 0.5 }}>
      <TableHead>
        <TableRow>
          <TableCell sx={{ ...text.label, py: 0.5, pl: 0 }}>Item</TableCell>
          <TableCell align="right" sx={{ ...text.label, py: 0.5 }}>Qty</TableCell>
          <TableCell align="right" sx={{ ...text.label, py: 0.5, pr: 0 }}>Weight</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {order.transportItems.map((item) => (
          <TableRow key={item.itemId}>
            <TableCell sx={{ ...text.critical, fontSize: '0.75rem', py: 0.5, pl: 0, fontWeight: 600 }}>
              {item.name}
            </TableCell>
            <TableCell align="right" sx={{ ...text.body, fontSize: '0.75rem', py: 0.5 }}>
              {item.quantity} {item.unit}
            </TableCell>
            <TableCell align="right" sx={{ ...text.body, fontSize: '0.75rem', py: 0.5, pr: 0 }}>
              {item.weightKg ? `${item.weightKg} kg` : '-'}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

const VehicleDetailPanel = ({
  vehicle,
  onClose,
  userEmail,
  gpsLoading = false,
  gpsError = null,
  ordersLoading = false,
  ordersError = null,
}) => {
  const tenantColors = getTenantColors(userEmail);
  const text = getTrackingTypography(tenantColors);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  useEffect(() => {
    if (!vehicle?.orders?.length) {
      setExpandedOrderId(null);
      return;
    }

    if (vehicle.orders.length === 1) {
      setExpandedOrderId(vehicle.orders[0].orderId);
      return;
    }

    setExpandedOrderId(null);
  }, [vehicle?.id, vehicle?.orders]);

  const handleOrderAccordionChange = (orderId) => (_, isExpanded) => {
    setExpandedOrderId(isExpanded ? orderId : null);
  };

  if (!vehicle) {
    return (
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '10px',
          border: `1px solid ${tenantColors.borderLight}`,
          backgroundColor: tenantColors.cardBackground,
          p: 3,
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <LocalShippingIcon sx={{ fontSize: 48, color: tenantColors.primary, mb: 1 }} />
          <Typography variant="body2" sx={text.muted}>
            Select a vehicle on the map or list to view orders and cargo details
          </Typography>
        </Box>
      </Paper>
    );
  }

  const statusColorValue = getStatusColorForTenant(vehicle.status, tenantColors);
  const orderCount = vehicle.orders?.length || 0;

  return (
    <Paper
      elevation={0}
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '10px',
        border: `1px solid ${tenantColors.borderLight}`,
        backgroundColor: tenantColors.cardBackground,
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          p: 1.5,
          borderBottom: `1px solid ${tenantColors.borderLight}`,
          borderLeft: `4px solid ${tenantColors.primary}`,
          backgroundColor: text.panelHeaderBg,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexShrink: 0,
        }}
      >
        <Box>
          <Typography variant="subtitle1" sx={{ ...text.criticalLarge, fontSize: '1.05rem', lineHeight: 1.2 }}>
            {vehicle.registrationPlate}
          </Typography>
          <Typography variant="body2" sx={{ ...text.accent, fontSize: '0.8rem', mt: 0.25 }}>
            {vehicle.name}
          </Typography>
          <Typography variant="caption" sx={{ ...text.muted, fontSize: '0.7rem' }}>
            {vehicle.vehicleType}
          </Typography>
          {vehicle.routeName && (
            <Typography variant="caption" sx={{ ...text.accent, display: 'block', fontSize: '0.72rem', mt: 0.25 }}>
              Route: {vehicle.routeName}
            </Typography>
          )}
          {vehicle.transportJobStatus && (
            <Typography variant="caption" sx={{ ...text.muted, display: 'block', fontSize: '0.68rem' }}>
              Job status: {vehicle.transportJobStatus}
            </Typography>
          )}
          <Box sx={{ mt: 0.75 }}>
            <Chip
              label={STATUS_LABELS[vehicle.status] || vehicle.status}
              size="small"
              sx={{
                backgroundColor: `${statusColorValue}18`,
                color: statusColorValue,
                fontWeight: 700,
                fontSize: '0.7rem',
                border: `1px solid ${statusColorValue}40`,
              }}
            />
          </Box>
        </Box>
        <IconButton size="small" onClick={onClose} aria-label="Close panel" sx={{ color: text.muted.color }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ p: 1.5, flexShrink: 0 }}>
        {gpsLoading && !vehicle.gps?.lastUpdated && (
          <Alert
            severity="info"
            icon={<CircularProgress size={16} />}
            sx={{ mb: 1.5, py: 0.25, fontSize: '0.8rem' }}
          >
            Waiting for GPS from Wialon…
          </Alert>
        )}
        {gpsError && !vehicle.gps?.lastUpdated && (
          <Alert severity="warning" sx={{ mb: 1.5, py: 0.25, fontSize: '0.8rem' }}>
            {gpsError}
          </Alert>
        )}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <PersonIcon sx={{ fontSize: 16, color: tenantColors.primary }} />
            <Box>
              <Typography variant="caption" sx={text.label}>
                Driver
              </Typography>
              <Typography variant="body2" sx={{ ...text.critical, fontSize: '0.85rem' }}>
                {vehicle.driver?.name || 'Unassigned'}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <SpeedIcon sx={{ fontSize: 16, color: tenantColors.primary }} />
            <Box>
              <Typography variant="caption" sx={text.label}>
                Speed
              </Typography>
              <Typography variant="body2" sx={{ ...text.critical, fontSize: '0.85rem' }}>
                {gpsLoading && vehicle.gps?.speed == null ? '—' : `${vehicle.gps?.speed ?? 0} km/h`}
              </Typography>
            </Box>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1 }}>
          <AccessTimeIcon sx={{ fontSize: 16, color: tenantColors.primary }} />
          <Typography variant="caption" sx={{ ...text.muted, fontSize: '0.75rem' }}>
            Last GPS update:{' '}
            <Box component="span" sx={{ ...text.body, fontSize: '0.75rem' }}>
              {gpsLoading && !vehicle.gps?.lastUpdated
                ? 'Waiting…'
                : formatGpsTime(vehicle.gps?.lastUpdated)}
            </Box>
          </Typography>
        </Box>
      </Box>

      <Divider />

      <Box sx={{ flex: 1, overflowY: 'auto', p: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="subtitle2" sx={text.sectionTitle}>
            Orders ({orderCount})
          </Typography>
          {orderCount > 1 && (
            <Typography variant="caption" sx={text.muted}>
              Tap an order to view items
            </Typography>
          )}
        </Box>

        {ordersLoading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <CircularProgress size={18} sx={{ color: tenantColors.primary }} />
            <Typography variant="body2" sx={text.muted}>
              Loading transport orders…
            </Typography>
          </Box>
        )}

        {ordersError && !ordersLoading && (
          <Alert severity="warning" sx={{ mb: 1.5, py: 0.25, fontSize: '0.8rem' }}>
            {ordersError}
          </Alert>
        )}

        {!ordersLoading && !vehicle.orders?.length && !ordersError ? (
          <Typography variant="body2" sx={{ ...text.muted, fontStyle: 'italic' }}>
            No active transport orders for this vehicle today
          </Typography>
        ) : !ordersLoading ? (
          vehicle.orders.map((order) => {
            const itemCount = order.transportItems?.length || 0;
            const isExpanded = expandedOrderId === order.orderId;

            return (
              <Accordion
                key={order.orderId}
                expanded={isExpanded}
                onChange={handleOrderAccordionChange(order.orderId)}
                disableGutters
                elevation={0}
                sx={{
                  mb: 1,
                  borderRadius: '8px !important',
                  border: `1px solid ${tenantColors.borderLight}`,
                  borderLeft: `3px solid ${tenantColors.primary}`,
                  backgroundColor: text.panelHeaderBg,
                  '&:before': { display: 'none' },
                  overflow: 'hidden',
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon sx={{ fontSize: 20 }} />}
                  sx={{
                    minHeight: 48,
                    px: 1.25,
                    py: 0.5,
                    '& .MuiAccordionSummary-content': {
                      my: 0.5,
                      alignItems: 'flex-start',
                    },
                  }}
                >
                  <Box sx={{ flex: 1, minWidth: 0, pr: 0.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 0.5, alignItems: 'flex-start' }}>
                      <Typography variant="body2" sx={{ ...text.critical, fontSize: '0.88rem', lineHeight: 1.25 }}>
                        {order.orderNumber}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.4, flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        <Chip
                          label={order.status}
                          size="small"
                          sx={{
                            height: 18,
                            fontSize: '0.58rem',
                            fontWeight: 600,
                            backgroundColor: `${orderStatusColor(order.status, tenantColors)}18`,
                            color: orderStatusColor(order.status, tenantColors),
                          }}
                        />
                      </Box>
                    </Box>
                    <Typography
                      variant="caption"
                      sx={{
                        ...text.accent,
                        display: 'block',
                        fontSize: '0.72rem',
                        lineHeight: 1.25,
                        mt: 0.25,
                      }}
                      noWrap
                    >
                      {order.branchName}
                    </Typography>
                    <Typography variant="caption" sx={{ ...text.muted, fontSize: '0.68rem' }} noWrap>
                      {order.customerName}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                      <Inventory2OutlinedIcon sx={{ fontSize: 14, color: tenantColors.primary }} />
                      <Typography variant="caption" sx={{ ...text.body, fontSize: '0.68rem' }}>
                        {itemCount} item{itemCount === 1 ? '' : 's'}
                        {!isExpanded && itemCount > 0 ? ' · expand for details' : ''}
                      </Typography>
                    </Box>
                  </Box>
                </AccordionSummary>

                <AccordionDetails sx={{ px: 1.25, pt: 0, pb: 1.25 }}>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 0.75 }}>
                    <Chip
                      label={order.priority}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: '0.6rem',
                        fontWeight: 600,
                        backgroundColor: `${priorityColor(order.priority, tenantColors)}18`,
                        color: priorityColor(order.priority, tenantColors),
                      }}
                    />
                  </Box>

                  <Typography variant="caption" sx={{ display: 'block', mb: 0.25, fontSize: '0.7rem', ...text.body }}>
                    <Box component="span" sx={text.label}>From: </Box>
                    {order.pickupAddress}
                  </Typography>
                  <Typography variant="caption" sx={{ display: 'block', mb: 0.5, fontSize: '0.7rem', ...text.body }}>
                    <Box component="span" sx={text.label}>To: </Box>
                    {order.deliveryAddress}
                  </Typography>
                  <Typography variant="caption" sx={{ ...text.accent, fontSize: '0.78rem', display: 'block', mb: 0.75 }}>
                    ETA:{' '}
                    <Box component="span" sx={{ ...text.critical, fontSize: '0.78rem' }}>
                      {order.eta}
                    </Box>
                  </Typography>

                  <Divider sx={{ mb: 0.75 }} />

                  <Typography variant="caption" sx={{ ...text.label, display: 'block', mb: 0.25 }}>
                    Transport items
                  </Typography>
                  <OrderItemsTable order={order} text={text} />
                </AccordionDetails>
              </Accordion>
            );
          })
        ) : null}
      </Box>
    </Paper>
  );
};

export default VehicleDetailPanel;
