import React from 'react';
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
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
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

const VehicleDetailPanel = ({ vehicle, onClose, userEmail, gpsLoading = false, gpsError = null }) => {
  const tenantColors = getTenantColors(userEmail);
  const text = getTrackingTypography(tenantColors);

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
        <Typography variant="subtitle2" sx={{ ...text.sectionTitle, mb: 1.5 }}>
          Orders & Transport Items ({vehicle.orders?.length || 0})
        </Typography>

        {!vehicle.orders?.length ? (
          <Typography variant="body2" sx={{ ...text.muted, fontStyle: 'italic' }}>
            No active orders assigned to this vehicle
          </Typography>
        ) : (
          vehicle.orders.map((order) => (
            <Paper
              key={order.orderId}
              elevation={0}
              sx={{
                p: 1.5,
                mb: 1.5,
                borderRadius: '8px',
                border: `1px solid ${tenantColors.borderLight}`,
                borderLeft: `3px solid ${tenantColors.primary}`,
                backgroundColor: text.panelHeaderBg,
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                <Box>
                  <Typography variant="body2" sx={{ ...text.critical, fontSize: '0.9rem' }}>
                    {order.orderNumber}
                  </Typography>
                  <Typography variant="caption" sx={{ ...text.accent, display: 'block', fontSize: '0.75rem' }}>
                    {order.customerName}
                  </Typography>
                  <Typography variant="caption" sx={{ ...text.muted, fontSize: '0.7rem' }}>
                    {order.branchName}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <Chip
                    label={order.status}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.6rem',
                      fontWeight: 600,
                      backgroundColor: `${orderStatusColor(order.status, tenantColors)}18`,
                      color: orderStatusColor(order.status, tenantColors),
                    }}
                  />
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
              </Box>

              <Typography variant="caption" sx={{ display: 'block', mb: 0.25, fontSize: '0.7rem', ...text.body }}>
                <Box component="span" sx={text.label}>From: </Box>
                {order.pickupAddress}
              </Typography>
              <Typography variant="caption" sx={{ display: 'block', mb: 0.75, fontSize: '0.7rem', ...text.body }}>
                <Box component="span" sx={text.label}>To: </Box>
                {order.deliveryAddress}
              </Typography>
              <Typography variant="caption" sx={{ ...text.accent, fontSize: '0.8rem' }}>
                ETA:{' '}
                <Box component="span" sx={{ ...text.critical, fontSize: '0.8rem' }}>
                  {order.eta}
                </Box>
              </Typography>

              {order.transportItems?.length > 0 && (
                <Table size="small" sx={{ mt: 1 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ ...text.label, py: 0.5 }}>Item</TableCell>
                      <TableCell align="right" sx={{ ...text.label, py: 0.5 }}>Qty</TableCell>
                      <TableCell align="right" sx={{ ...text.label, py: 0.5 }}>Weight</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {order.transportItems.map((item) => (
                      <TableRow key={item.itemId}>
                        <TableCell sx={{ ...text.critical, fontSize: '0.75rem', py: 0.5, fontWeight: 600 }}>
                          {item.name}
                        </TableCell>
                        <TableCell align="right" sx={{ ...text.body, fontSize: '0.75rem', py: 0.5 }}>
                          {item.quantity} {item.unit}
                        </TableCell>
                        <TableCell align="right" sx={{ ...text.body, fontSize: '0.75rem', py: 0.5 }}>
                          {item.weightKg ? `${item.weightKg} kg` : '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Paper>
          ))
        )}
      </Box>
    </Paper>
  );
};

export default VehicleDetailPanel;
