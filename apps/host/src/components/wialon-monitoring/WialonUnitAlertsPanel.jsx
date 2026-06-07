import React from 'react';
import { Box, Typography, Paper, Chip } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { getTenantColors } from '@tms/shared';
import { getTrackingTypography } from '../vehicle-tracking/vehicleTrackingTheme';
import { ALERTS_PANEL_WIDTH } from './wialonLayoutConstants';

const panelRootSx = {
  width: '100%',
  minWidth: '100%',
  height: '100%',
  boxSizing: 'border-box',
};

const severityColor = (severity, tenantColors) => {
  if (severity === 'HIGH') return tenantColors.error;
  if (severity === 'MEDIUM') return tenantColors.warning;
  return tenantColors.info;
};

const WialonUnitAlertsPanel = ({ unit, userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  const text = getTrackingTypography(tenantColors);

  if (!unit) {
    return (
      <Paper
        elevation={0}
        sx={{
          ...panelRootSx,
          minWidth: { xs: '100%', md: ALERTS_PANEL_WIDTH },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '10px',
          border: `1px dashed ${tenantColors.borderLight}`,
          backgroundColor: text.panelHeaderBg,
          p: 2,
        }}
      >
        <Typography sx={{ ...text.muted, textAlign: 'center', fontSize: '0.8rem' }}>
          Select a unit to view active alerts
        </Typography>
      </Paper>
    );
  }

  const alerts = unit.alerts || [];
  const highCount = alerts.filter((a) => a.severity === 'HIGH').length;
  const mediumCount = alerts.filter((a) => a.severity === 'MEDIUM').length;

  return (
    <Paper
      elevation={0}
      sx={{
        ...panelRootSx,
        minWidth: { xs: '100%', md: ALERTS_PANEL_WIDTH },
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
          borderLeft: `4px solid ${tenantColors.error || '#d32f2f'}`,
          backgroundColor: text.panelHeaderBg,
          flexShrink: 0,
        }}
      >
        <Typography sx={{ ...text.sectionTitle, mb: 0.25 }}>Unit Alerts</Typography>
        <Typography sx={{ ...text.critical, fontSize: '0.9rem' }}>{unit.unitName}</Typography>
        <Box sx={{ display: 'flex', gap: 0.5, mt: 0.75, flexWrap: 'wrap' }}>
          {alerts.length === 0 ? (
            <Chip
              icon={<CheckCircleOutlineIcon sx={{ fontSize: '14px !important' }} />}
              label="No active alerts"
              size="small"
              sx={{
                height: 20,
                fontSize: '0.62rem',
                fontWeight: 600,
                backgroundColor: `${tenantColors.success}18`,
                color: tenantColors.success,
              }}
            />
          ) : (
            <>
              {highCount > 0 && (
                <Chip
                  label={`${highCount} high`}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    backgroundColor: `${tenantColors.error}18`,
                    color: tenantColors.error,
                  }}
                />
              )}
              {mediumCount > 0 && (
                <Chip
                  label={`${mediumCount} medium`}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    backgroundColor: `${tenantColors.warning}18`,
                    color: tenantColors.warning,
                  }}
                />
              )}
            </>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          width: '100%',
          overflowY: 'auto',
          p: 1.5,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {alerts.length === 0 ? (
          <Box
            sx={{
              flex: 1,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              py: 3,
            }}
          >
            <CheckCircleOutlineIcon sx={{ fontSize: 36, color: tenantColors.success, mb: 1 }} />
            <Typography sx={{ ...text.muted, fontSize: '0.78rem', px: 1 }}>
              All clear — no alerts for this unit
            </Typography>
          </Box>
        ) : (
          alerts.map((alert) => {
            const color = severityColor(alert.severity, tenantColors);
            return (
              <Paper
                key={alert.id}
                elevation={0}
                sx={{
                  p: 1.25,
                  mb: 1,
                  borderRadius: '8px',
                  border: `1px solid ${color}40`,
                  borderLeft: `4px solid ${color}`,
                  backgroundColor: `${color}08`,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                  <WarningAmberIcon sx={{ color, fontSize: 20, mt: 0.15, flexShrink: 0 }} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ ...text.critical, fontSize: '0.78rem', lineHeight: 1.35 }}>
                      {alert.message}
                    </Typography>
                    <Typography sx={{ ...text.muted, fontSize: '0.68rem', mt: 0.35 }}>
                      {alert.type} · {alert.severity}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            );
          })
        )}
      </Box>
    </Paper>
  );
};

export default WialonUnitAlertsPanel;
