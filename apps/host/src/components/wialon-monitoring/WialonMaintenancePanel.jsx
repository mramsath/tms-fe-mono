import React from 'react';
import { Box, Typography, Paper, Chip, Divider } from '@mui/material';
import BuildIcon from '@mui/icons-material/Build';
import PersonIcon from '@mui/icons-material/Person';
import { getTenantColors } from '@tms/shared';
import { getTrackingTypography } from '../vehicle-tracking/vehicleTrackingTheme';
import { getMaintenanceDetail } from './wialonMaintenanceUtils';

const WialonMaintenancePanel = ({ unit, userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  const text = getTrackingTypography(tenantColors);

  if (!unit) {
    return (
      <Paper
        elevation={0}
        sx={{
          height: '100%',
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
          Select a unit to view maintenance state and drivers
        </Typography>
      </Paper>
    );
  }

  const maintenance = unit.maintenance || [];
  const drivers = unit.drivers || [];
  const overdueCount = maintenance.filter((m) => m.status === 'OVERDUE').length;
  const dueSoonCount = maintenance.filter((m) => m.status === 'DUE_SOON').length;

  return (
    <Paper
      elevation={0}
      sx={{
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
          flexShrink: 0,
        }}
      >
        <Typography sx={{ ...text.sectionTitle, mb: 0.25 }}>Maintenance State</Typography>
        <Typography sx={{ ...text.critical, fontSize: '0.9rem' }}>{unit.unitName}</Typography>
        <Box sx={{ display: 'flex', gap: 0.5, mt: 0.75, flexWrap: 'wrap' }}>
          {overdueCount > 0 && (
            <Chip
              label={`${overdueCount} overdue`}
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
          {dueSoonCount > 0 && (
            <Chip
              label={`${dueSoonCount} due soon`}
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
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 1.5 }}>
        {maintenance.length === 0 ? (
          <Typography sx={{ ...text.muted, fontSize: '0.75rem' }}>No maintenance records</Typography>
        ) : (
          maintenance.map((item) => {
            const isOverdue = item.status === 'OVERDUE';
            const isDueSoon = item.status === 'DUE_SOON';
            return (
              <Paper
                key={item.name}
                elevation={0}
                sx={{
                  p: 1.25,
                  mb: 1,
                  borderRadius: '8px',
                  border: `1px solid ${
                    isOverdue ? tenantColors.error : isDueSoon ? tenantColors.warning : tenantColors.borderLight
                  }`,
                  backgroundColor: isOverdue
                    ? `${tenantColors.error}08`
                    : isDueSoon
                    ? `${tenantColors.warning}08`
                    : text.panelHeaderBg,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                  <BuildIcon
                    sx={{
                      color: isOverdue ? tenantColors.error : isDueSoon ? tenantColors.warning : tenantColors.primary,
                      fontSize: 20,
                      mt: 0.15,
                    }}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ ...text.critical, fontSize: '0.78rem', lineHeight: 1.3 }}>
                      {item.name}
                    </Typography>
                    <Typography sx={{ ...text.muted, fontSize: '0.72rem', mt: 0.25 }}>
                      {getMaintenanceDetail(item)}
                    </Typography>
                  </Box>
                  <Chip
                    label={item.status.replace('_', ' ')}
                    size="small"
                    sx={{
                      fontWeight: 700,
                      fontSize: '0.58rem',
                      height: 18,
                      flexShrink: 0,
                      backgroundColor: isOverdue
                        ? `${tenantColors.error}18`
                        : isDueSoon
                        ? `${tenantColors.warning}18`
                        : `${tenantColors.success}18`,
                      color: isOverdue
                        ? tenantColors.error
                        : isDueSoon
                        ? tenantColors.warning
                        : tenantColors.success,
                    }}
                  />
                </Box>
              </Paper>
            );
          })
        )}

        <Divider sx={{ my: 1.5 }} />

        <Typography sx={{ ...text.sectionTitle, mb: 1 }}>Drivers</Typography>
        {drivers.length === 0 ? (
          <Typography sx={{ ...text.muted, fontSize: '0.75rem' }}>No drivers assigned</Typography>
        ) : (
          drivers.map((driver) => (
            <Paper
              key={`${driver.name}-${driver.licenseNo}`}
              elevation={0}
              sx={{
                p: 1.25,
                mb: 1,
                borderRadius: '8px',
                border: `1px solid ${tenantColors.borderLight}`,
                backgroundColor: text.panelHeaderBg,
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1,
              }}
            >
              <PersonIcon sx={{ color: tenantColors.primary, fontSize: 20, mt: 0.25 }} />
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ ...text.critical, fontSize: '0.8rem' }}>{driver.name}</Typography>
                {driver.phone && (
                  <Typography sx={{ ...text.body, fontSize: '0.72rem' }}>{driver.phone}</Typography>
                )}
                {driver.licenseNo && (
                  <Typography sx={{ ...text.muted, fontSize: '0.68rem' }}>License: {driver.licenseNo}</Typography>
                )}
              </Box>
            </Paper>
          ))
        )}
      </Box>
    </Paper>
  );
};

export default WialonMaintenancePanel;
