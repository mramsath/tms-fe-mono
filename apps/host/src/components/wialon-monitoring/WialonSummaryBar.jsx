import React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import SensorsIcon from '@mui/icons-material/Sensors';
import WifiIcon from '@mui/icons-material/Wifi';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import BuildIcon from '@mui/icons-material/Build';
import { getTenantColors } from '@tms/shared';
import { getTrackingTypography } from '../vehicle-tracking/vehicleTrackingTheme';

const SummaryCard = ({ label, value, icon, color, userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  const text = getTrackingTypography(tenantColors);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 1.5,
        borderRadius: '10px',
        border: `1px solid ${tenantColors.borderLight}`,
        backgroundColor: tenantColors.cardBackground,
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        minWidth: 0,
      }}
    >
      <Box
        sx={{
          p: 1,
          borderRadius: '8px',
          backgroundColor: `${color}18`,
          color,
          display: 'flex',
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="caption" sx={text.label}>
          {label}
        </Typography>
        <Typography sx={{ ...text.criticalLarge, fontSize: '1.35rem', lineHeight: 1.2 }}>
          {value}
        </Typography>
      </Box>
    </Paper>
  );
};

const WialonSummaryBar = ({ summary, userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  const primary = tenantColors.primaryDark || tenantColors.primary;

  if (!summary) return null;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2, 1fr)',
          sm: 'repeat(3, 1fr)',
          lg: 'repeat(5, 1fr)',
        },
        gap: 1.25,
        mb: 1.5,
        flexShrink: 0,
      }}
    >
      <SummaryCard
        label="Total Units"
        value={summary.totalUnits ?? 0}
        icon={<SensorsIcon fontSize="small" />}
        color={primary}
        userEmail={userEmail}
      />
      <SummaryCard
        label="Online"
        value={summary.online ?? 0}
        icon={<WifiIcon fontSize="small" />}
        color={tenantColors.success || '#2e7d32'}
        userEmail={userEmail}
      />
      <SummaryCard
        label="Offline"
        value={summary.offline ?? 0}
        icon={<WifiOffIcon fontSize="small" />}
        color="#757575"
        userEmail={userEmail}
      />
      <SummaryCard
        label="Maint. Overdue"
        value={summary.maintenanceOverdue ?? 0}
        icon={<BuildIcon fontSize="small" />}
        color={tenantColors.warning || '#ed6c02'}
        userEmail={userEmail}
      />
      <SummaryCard
        label="Active Alerts"
        value={summary.activeAlerts ?? 0}
        icon={<WarningAmberIcon fontSize="small" />}
        color={tenantColors.error || '#d32f2f'}
        userEmail={userEmail}
      />
    </Box>
  );
};

export default WialonSummaryBar;
