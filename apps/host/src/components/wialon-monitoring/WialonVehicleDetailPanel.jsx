import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Chip,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import BatteryChargingFullIcon from '@mui/icons-material/BatteryChargingFull';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import RouterIcon from '@mui/icons-material/Router';
import PlaceIcon from '@mui/icons-material/Place';
import SpeedIcon from '@mui/icons-material/Speed';
import { getTenantColors } from '@tms/shared';
import { getTrackingTypography } from '../vehicle-tracking/vehicleTrackingTheme';
import { getSensorTheme } from './sensorTheme';

const formatDateTime = (iso) => {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
};

const KeyValue = ({ label, value, highlight, text }) => (
  <Box sx={{ mb: 0.75 }}>
    <Typography variant="caption" sx={text.label}>
      {label}
    </Typography>
    <Typography
      sx={{
        ...(highlight ? text.critical : text.body),
        fontSize: highlight ? '0.85rem' : '0.8rem',
        wordBreak: 'break-word',
      }}
    >
      {value ?? '—'}
    </Typography>
  </Box>
);

const SensorTile = ({ icon, label, value, sub, sensorType, rawValue, userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  const text = getTrackingTypography(tenantColors);
  const theme = getSensorTheme(sensorType, rawValue);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 1.25,
        borderRadius: '10px',
        border: `1px solid ${theme.border}`,
        backgroundColor: theme.bg,
        height: '100%',
        transition: 'border-color 0.2s, background-color 0.2s',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.75 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: 28,
            borderRadius: '8px',
            backgroundColor: theme.iconBg,
            color: theme.main,
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
        <Typography
          variant="caption"
          sx={{
            color: theme.labelColor,
            fontWeight: 700,
            fontSize: '0.65rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            lineHeight: 1.2,
          }}
        >
          {label}
        </Typography>
      </Box>
      <Typography sx={{ color: '#111111', fontWeight: 700, fontSize: '1rem' }}>{value}</Typography>
      {sub && (
        <Typography variant="caption" sx={{ ...text.muted, mt: 0.25, display: 'block' }}>
          {sub}
        </Typography>
      )}
    </Paper>
  );
};

const WialonVehicleDetailPanel = ({ unit, onClose, userEmail, compact = false }) => {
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
          border: `1px solid ${tenantColors.borderLight}`,
          p: 3,
        }}
      >
        <Typography sx={text.muted}>Select a Wialon unit to view sensors and parameters</Typography>
      </Paper>
    );
  }

  const sensors = unit.sensors || {};
  const conn = unit.connectivity || {};
  const params = unit.parameters || {};

  return (
    <Paper
      elevation={0}
      sx={{
        width: '100%',
        height: '100%',
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '10px',
        border: `1px solid ${tenantColors.borderLight}`,
        backgroundColor: tenantColors.cardBackground,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: compact ? 1 : 1.5,
          borderBottom: `1px solid ${tenantColors.borderLight}`,
          borderLeft: `4px solid ${tenantColors.primary}`,
          backgroundColor: text.panelHeaderBg,
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography sx={{ ...text.criticalLarge, fontSize: compact ? '1rem' : '1.1rem' }}>
              {unit.unitName}
            </Typography>
            <Typography sx={{ ...text.accent, fontSize: compact ? '0.72rem' : '0.8rem' }}>
              {unit.lastSeenAgo} · {formatDateTime(unit.lastMessageAt)}
            </Typography>
            {!compact && (
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, mt: 0.75 }}>
                <PlaceIcon sx={{ fontSize: 16, color: tenantColors.primary, mt: 0.2 }} />
                <Typography sx={{ ...text.body, fontSize: '0.75rem' }}>{unit.location?.address}</Typography>
              </Box>
            )}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: compact ? 0.5 : 0.5, flexWrap: 'wrap' }}>
              {compact && (
                <Typography sx={{ ...text.body, fontSize: '0.68rem' }} noWrap>
                  {unit.location?.address}
                </Typography>
              )}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <SpeedIcon sx={{ fontSize: 16, color: tenantColors.primary }} />
                <Typography sx={{ ...text.critical, fontSize: '0.85rem' }}>{unit.speedKmh} km/h</Typography>
              </Box>
              <Chip
                label={unit.connectionStatus}
                size="small"
                sx={{
                  fontWeight: 700,
                  height: compact ? 18 : 24,
                  fontSize: compact ? '0.62rem' : '0.75rem',
                  backgroundColor:
                    unit.connectionStatus === 'ONLINE'
                      ? `${tenantColors.success || '#2e7d32'}18`
                      : '#75757518',
                  color:
                    unit.connectionStatus === 'ONLINE' ? tenantColors.success || '#2e7d32' : '#757575',
                }}
              />
            </Box>
          </Box>
          {!compact && (
            <IconButton size="small" onClick={onClose}>
              <CloseIcon fontSize="small" />
            </IconButton>
          )}
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch', p: compact ? 1 : 1.5 }}>
        {/* Sensors */}
        <Typography sx={{ ...text.sectionTitle, mb: 1 }}>Sensor Values</Typography>
        <Grid container spacing={1} sx={{ mb: 2 }}>
          <Grid item xs={6}>
            <SensorTile
              sensorType="temperature"
              rawValue={sensors.temperatureC}
              icon={<ThermostatIcon sx={{ fontSize: 16 }} />}
              label="Temperature"
              value={sensors.temperatureC != null ? `${sensors.temperatureC.toFixed(2)} °C` : 'N/A'}
              userEmail={userEmail}
            />
          </Grid>
          <Grid item xs={6}>
            <SensorTile
              sensorType="engine"
              rawValue={sensors.engine}
              icon={<PowerSettingsNewIcon sx={{ fontSize: 16 }} />}
              label="Engine"
              value={sensors.engine || '—'}
              userEmail={userEmail}
            />
          </Grid>
          <Grid item xs={6}>
            <SensorTile
              sensorType="power"
              rawValue={sensors.power}
              icon={<BatteryChargingFullIcon sx={{ fontSize: 16 }} />}
              label="Power"
              value={sensors.power || '—'}
              userEmail={userEmail}
            />
          </Grid>
          <Grid item xs={6}>
            <SensorTile
              sensorType="fuel"
              rawValue={sensors.fuelLevelLiters}
              icon={<LocalGasStationIcon sx={{ fontSize: 16 }} />}
              label="FLS"
              value={sensors.fuelLevelLiters != null ? `${sensors.fuelLevelLiters.toFixed(2)} l` : '—'}
              userEmail={userEmail}
            />
          </Grid>
        </Grid>

        {/* Connectivity */}
        <Typography sx={{ ...text.sectionTitle, mb: 1 }}>Connectivity Settings</Typography>
        <Paper
          elevation={0}
          sx={{
            p: 1.25,
            mb: 2,
            borderRadius: '8px',
            border: `1px solid ${tenantColors.borderLight}`,
            backgroundColor: text.panelHeaderBg,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
            <RouterIcon sx={{ color: tenantColors.primary, fontSize: 18 }} />
            <Typography sx={{ ...text.accent, fontSize: '0.8rem' }}>Device</Typography>
          </Box>
          <KeyValue label="Device Type" value={conn.deviceType} highlight text={text} />
          <KeyValue label="Phone" value={conn.phone} highlight text={text} />
          <KeyValue label="Unique ID" value={conn.uniqueId} highlight text={text} />
        </Paper>

        {/* Parameters — expanded by default on compact/mobile for visibility */}
        <Accordion
          defaultExpanded={compact}
          elevation={0}
          sx={{
            mb: 2,
            border: `1px solid ${tenantColors.borderLight}`,
            borderRadius: '8px !important',
            '&:before': { display: 'none' },
          }}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: tenantColors.primary }} />}>
            <Typography sx={{ ...text.accent, fontSize: '0.85rem' }}>
              Parameters ({Object.keys(params).length})
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ pt: 0 }}>
            <Grid container spacing={1}>
              {Object.entries(params).map(([key, value]) => (
                <Grid item xs={6} sm={4} key={key}>
                  <Typography variant="caption" sx={{ ...text.label, display: 'block' }}>
                    {key}
                  </Typography>
                  <Typography sx={{ ...text.body, fontSize: '0.75rem' }}>
                    {value != null ? String(value) : '—'}
                  </Typography>
                </Grid>
              ))}
            </Grid>
          </AccordionDetails>
        </Accordion>
      </Box>
    </Paper>
  );
};

export default WialonVehicleDetailPanel;
