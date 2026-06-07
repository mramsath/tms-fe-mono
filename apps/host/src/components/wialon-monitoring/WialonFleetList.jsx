import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  Chip,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { getTenantColors } from '@tms/shared';
import { getTrackingTypography } from '../vehicle-tracking/vehicleTrackingTheme';

const connectionColor = (status) => {
  if (status === 'ONLINE') return '#2e7d32';
  return '#757575';
};

const UnitListItem = ({ unit, isSelected, onUnitSelect, tenantColors, text }) => {
  const connColor = connectionColor(unit.connectionStatus);
  const alertCount = unit.alerts?.length || 0;

  return (
    <ListItemButton
      selected={isSelected}
      onClick={() => onUnitSelect?.(unit.id)}
      sx={{
        py: 1.25,
        borderBottom: `1px solid ${tenantColors.borderLight}`,
        '&.Mui-selected': {
          backgroundColor: text.selectedBg,
          borderLeft: `4px solid ${text.selectedBorder}`,
        },
      }}
    >
      <ListItemText
        disableTypography
        primary={
          <Typography sx={{ ...text.critical, fontSize: '0.85rem' }}>{unit.unitName}</Typography>
        }
        secondary={
          <Box component="span" sx={{ display: 'block', mt: 0.25 }}>
            <Typography
              component="span"
              variant="caption"
              sx={{ ...text.muted, fontSize: '0.7rem', display: 'block' }}
            >
              {unit.lastSeenAgo} · {unit.speedKmh} km/h
            </Typography>
            <Typography
              component="span"
              variant="caption"
              sx={{
                ...text.body,
                fontSize: '0.68rem',
                display: 'block',
                mt: 0.25,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {unit.location?.address}
            </Typography>
            <Box component="span" sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
              <Chip
                label={unit.connectionStatus}
                size="small"
                sx={{
                  height: 18,
                  fontSize: '0.6rem',
                  fontWeight: 600,
                  backgroundColor: `${connColor}18`,
                  color: connColor,
                }}
              />
              {alertCount > 0 && (
                <Chip
                  label={`${alertCount} alert${alertCount > 1 ? 's' : ''}`}
                  size="small"
                  sx={{
                    height: 18,
                    fontSize: '0.6rem',
                    fontWeight: 600,
                    backgroundColor: `${tenantColors.error}14`,
                    color: tenantColors.error,
                  }}
                />
              )}
            </Box>
          </Box>
        }
      />
    </ListItemButton>
  );
};

const CompactUnitCard = ({ unit, isSelected, onUnitSelect, tenantColors, text }) => {
  const connColor = connectionColor(unit.connectionStatus);
  const alertCount = unit.alerts?.length || 0;

  return (
    <Paper
      elevation={0}
      onClick={() => onUnitSelect?.(unit.id)}
      sx={{
        flex: '0 0 auto',
        width: 148,
        p: 1.25,
        cursor: 'pointer',
        borderRadius: '10px',
        border: `2px solid ${isSelected ? tenantColors.primary : tenantColors.borderLight}`,
        backgroundColor: isSelected ? text.selectedBg : tenantColors.cardBackground,
        transition: 'border-color 0.2s',
      }}
    >
      <Typography sx={{ ...text.critical, fontSize: '0.85rem', mb: 0.25 }} noWrap>
        {unit.unitName}
      </Typography>
      <Typography sx={{ ...text.muted, fontSize: '0.65rem', mb: 0.5 }} noWrap>
        {unit.lastSeenAgo} · {unit.speedKmh} km/h
      </Typography>
      <Box sx={{ display: 'flex', gap: 0.4, flexWrap: 'wrap' }}>
        <Chip
          label={unit.connectionStatus}
          size="small"
          sx={{
            height: 16,
            fontSize: '0.55rem',
            fontWeight: 600,
            backgroundColor: `${connColor}18`,
            color: connColor,
          }}
        />
        {alertCount > 0 && (
          <Chip
            label={alertCount}
            size="small"
            sx={{
              height: 16,
              fontSize: '0.55rem',
              fontWeight: 700,
              backgroundColor: `${tenantColors.error}18`,
              color: tenantColors.error,
            }}
          />
        )}
      </Box>
    </Paper>
  );
};

const WialonFleetList = ({ vehicles = [], selectedUnitId, onUnitSelect, userEmail }) => {
  const theme = useTheme();
  const isCompact = useMediaQuery(theme.breakpoints.down('md'));
  const tenantColors = getTenantColors(userEmail);
  const text = getTrackingTypography(tenantColors);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return vehicles;
    return vehicles.filter(
      (v) =>
        v.unitName?.toLowerCase().includes(q) ||
        v.registrationPlate?.toLowerCase().includes(q) ||
        v.location?.address?.toLowerCase().includes(q)
    );
  }, [vehicles, search]);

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
          p: { xs: 1, sm: 1.5 },
          borderBottom: `1px solid ${tenantColors.borderLight}`,
          backgroundColor: text.panelHeaderBg,
          flexShrink: 0,
        }}
      >
        <Typography variant="subtitle2" sx={{ ...text.accent, mb: 1, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
          Wialon Units ({vehicles.length})
        </Typography>
        <TextField
          size="small"
          fullWidth
          placeholder={isCompact ? 'Search units...' : 'Search unit, plate, location...'}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 18, color: tenantColors.primary }} />
              </InputAdornment>
            ),
          }}
          sx={{ '& .MuiInputBase-input': { fontSize: '0.8rem', py: 0.75, color: '#111' } }}
        />
      </Box>

      {isCompact ? (
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            overflowX: 'auto',
            overflowY: 'hidden',
            p: 1.25,
            flex: 1,
            alignItems: 'stretch',
            WebkitOverflowScrolling: 'touch',
            '&::-webkit-scrollbar': { height: 6 },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: tenantColors.borderLight,
              borderRadius: 3,
            },
          }}
        >
          {filtered.length === 0 ? (
            <Typography sx={{ ...text.muted, fontSize: '0.75rem', p: 1 }}>No units found</Typography>
          ) : (
            filtered.map((unit) => (
              <CompactUnitCard
                key={unit.id}
                unit={unit}
                isSelected={unit.id === selectedUnitId}
                onUnitSelect={onUnitSelect}
                tenantColors={tenantColors}
                text={text}
              />
            ))
          )}
        </Box>
      ) : (
        <List sx={{ flex: 1, overflowY: 'auto', py: 0 }}>
          {filtered.length === 0 ? (
            <Typography sx={{ ...text.muted, fontSize: '0.75rem', p: 2 }}>No units found</Typography>
          ) : (
            filtered.map((unit) => (
              <UnitListItem
                key={unit.id}
                unit={unit}
                isSelected={unit.id === selectedUnitId}
                onUnitSelect={onUnitSelect}
                tenantColors={tenantColors}
                text={text}
              />
            ))
          )}
        </List>
      )}
    </Paper>
  );
};

export default WialonFleetList;
