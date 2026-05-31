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
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PersonIcon from '@mui/icons-material/Person';
import SpeedIcon from '@mui/icons-material/Speed';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { getTenantColors } from '@tms/shared';
import { STATUS_COLORS, STATUS_LABELS } from './VehicleTrackingMap';

const priorityColor = (priority, tenantColors) => {
  const map = {
    HIGH: tenantColors.error,
    MEDIUM: tenantColors.warning || '#ed6c02',
    LOW: tenantColors.success,
  };
  return map[priority] || tenantColors.textMuted;
};

const statusColor = (status, tenantColors) => {
  const map = {
    IN_PROGRESS: tenantColors.info,
    PENDING: tenantColors.warning || '#ed6c02',
    COMPLETED: tenantColors.success,
    DELIVERED: tenantColors.success,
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

const VehicleDetailPanel = ({ vehicle, onClose, userEmail }) => {
  const tenantColors = getTenantColors(userEmail);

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
          <LocalShippingIcon sx={{ fontSize: 48, color: tenantColors.textMuted, mb: 1 }} />
          <Typography variant="body2" sx={{ color: tenantColors.textMuted }}>
            Select a vehicle on the map or list to view orders and cargo details
          </Typography>
        </Box>
      </Paper>
    );
  }

  const statusColorValue = STATUS_COLORS[vehicle.status] || STATUS_COLORS.OFFLINE;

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
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexShrink: 0,
        }}
      >
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>
            {vehicle.registrationPlate}
          </Typography>
          <Typography variant="caption" sx={{ color: tenantColors.textMuted }}>
            {vehicle.name} · {vehicle.vehicleType}
          </Typography>
          <Box sx={{ mt: 0.75 }}>
            <Chip
              label={STATUS_LABELS[vehicle.status] || vehicle.status}
              size="small"
              sx={{
                backgroundColor: `${statusColorValue}18`,
                color: statusColorValue,
                fontWeight: 600,
                fontSize: '0.7rem',
              }}
            />
          </Box>
        </Box>
        <IconButton size="small" onClick={onClose} aria-label="Close panel">
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ p: 1.5, flexShrink: 0 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <PersonIcon sx={{ fontSize: 16, color: tenantColors.primary }} />
            <Box>
              <Typography variant="caption" sx={{ color: tenantColors.textMuted, fontSize: '0.65rem' }}>
                Driver
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
                {vehicle.driver?.name || 'Unassigned'}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <SpeedIcon sx={{ fontSize: 16, color: tenantColors.primary }} />
            <Box>
              <Typography variant="caption" sx={{ color: tenantColors.textMuted, fontSize: '0.65rem' }}>
                Speed
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
                {vehicle.gps?.speed ?? 0} km/h
              </Typography>
            </Box>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1 }}>
          <AccessTimeIcon sx={{ fontSize: 16, color: tenantColors.primary }} />
          <Typography variant="caption" sx={{ color: tenantColors.textMuted, fontSize: '0.75rem' }}>
            Last GPS update: {formatGpsTime(vehicle.gps?.lastUpdated)}
          </Typography>
        </Box>
      </Box>

      <Divider />

      <Box sx={{ flex: 1, overflowY: 'auto', p: 1.5 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5, fontSize: '0.85rem' }}>
          Orders & Transport Items ({vehicle.orders?.length || 0})
        </Typography>

        {!vehicle.orders?.length ? (
          <Typography variant="body2" sx={{ color: tenantColors.textMuted, fontStyle: 'italic' }}>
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
                backgroundColor: tenantColors.backgroundTertiary || '#fafafa',
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    {order.orderNumber}
                  </Typography>
                  <Typography variant="caption" sx={{ color: tenantColors.textMuted }}>
                    {order.customerName} · {order.branchName}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <Chip
                    label={order.status}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.6rem',
                      backgroundColor: `${statusColor(order.status, tenantColors)}18`,
                      color: statusColor(order.status, tenantColors),
                    }}
                  />
                  <Chip
                    label={order.priority}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.6rem',
                      backgroundColor: `${priorityColor(order.priority, tenantColors)}18`,
                      color: priorityColor(order.priority, tenantColors),
                    }}
                  />
                </Box>
              </Box>

              <Typography variant="caption" sx={{ display: 'block', mb: 0.25, fontSize: '0.7rem' }}>
                <strong>From:</strong> {order.pickupAddress}
              </Typography>
              <Typography variant="caption" sx={{ display: 'block', mb: 0.75, fontSize: '0.7rem' }}>
                <strong>To:</strong> {order.deliveryAddress}
              </Typography>
              <Typography variant="caption" sx={{ color: tenantColors.primary, fontWeight: 600, fontSize: '0.7rem' }}>
                ETA: {order.eta}
              </Typography>

              {order.transportItems?.length > 0 && (
                <Table size="small" sx={{ mt: 1 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, fontSize: '0.65rem', py: 0.5 }}>Item</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.65rem', py: 0.5 }}>Qty</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.65rem', py: 0.5 }}>Weight</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {order.transportItems.map((item) => (
                      <TableRow key={item.itemId}>
                        <TableCell sx={{ fontSize: '0.7rem', py: 0.5 }}>{item.name}</TableCell>
                        <TableCell align="right" sx={{ fontSize: '0.7rem', py: 0.5 }}>
                          {item.quantity} {item.unit}
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: '0.7rem', py: 0.5 }}>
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
