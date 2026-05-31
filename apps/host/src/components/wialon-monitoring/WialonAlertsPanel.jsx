import React, { useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
  TableContainer,
} from '@mui/material';
import { getTenantColors } from '@tms/shared';
import { getTrackingTypography } from '../vehicle-tracking/vehicleTrackingTheme';

const severityColor = (severity, tenantColors) => {
  const map = {
    HIGH: tenantColors.error,
    MEDIUM: tenantColors.warning || '#ed6c02',
    LOW: tenantColors.info || tenantColors.primary,
  };
  return map[severity] || tenantColors.textMuted;
};

const WialonAlertsPanel = ({ vehicles = [], onUnitSelect, userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  const text = getTrackingTypography(tenantColors);

  const alerts = useMemo(
    () =>
      vehicles.flatMap((v) =>
        (v.alerts || []).map((a) => ({
          ...a,
          unitId: v.id,
          unitName: v.unitName,
          connectionStatus: v.connectionStatus,
        }))
      ),
    [vehicles]
  );

  if (alerts.length === 0) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 4,
          textAlign: 'center',
          borderRadius: '10px',
          border: `1px solid ${tenantColors.borderLight}`,
        }}
      >
        <Typography sx={{ ...text.accent, fontSize: '1rem' }}>No active alerts</Typography>
        <Typography sx={{ ...text.muted, mt: 0.5 }}>All Wialon units are operating normally</Typography>
      </Paper>
    );
  }

  return (
    <TableContainer
      component={Paper}
      elevation={0}
      sx={{
        borderRadius: '10px',
        border: `1px solid ${tenantColors.borderLight}`,
        maxHeight: '100%',
      }}
    >
      <Table stickyHeader size="small">
        <TableHead>
          <TableRow>
            <TableCell sx={{ ...text.label, backgroundColor: text.panelHeaderBg }}>Unit</TableCell>
            <TableCell sx={{ ...text.label, backgroundColor: text.panelHeaderBg }}>Type</TableCell>
            <TableCell sx={{ ...text.label, backgroundColor: text.panelHeaderBg }}>Severity</TableCell>
            <TableCell sx={{ ...text.label, backgroundColor: text.panelHeaderBg }}>Message</TableCell>
            <TableCell sx={{ ...text.label, backgroundColor: text.panelHeaderBg }}>Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {alerts.map((alert) => {
            const color = severityColor(alert.severity, tenantColors);
            return (
              <TableRow
                key={`${alert.unitId}-${alert.id}`}
                hover
                sx={{ cursor: 'pointer' }}
                onClick={() => onUnitSelect?.(alert.unitId)}
              >
                <TableCell sx={{ ...text.critical, fontSize: '0.8rem' }}>{alert.unitName}</TableCell>
                <TableCell sx={{ ...text.body, fontSize: '0.75rem' }}>{alert.type}</TableCell>
                <TableCell>
                  <Chip
                    label={alert.severity}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.6rem',
                      fontWeight: 700,
                      backgroundColor: `${color}18`,
                      color,
                    }}
                  />
                </TableCell>
                <TableCell sx={{ ...text.body, fontSize: '0.75rem' }}>{alert.message}</TableCell>
                <TableCell>
                  <Chip
                    label={alert.connectionStatus}
                    size="small"
                    sx={{ height: 18, fontSize: '0.6rem' }}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default WialonAlertsPanel;
