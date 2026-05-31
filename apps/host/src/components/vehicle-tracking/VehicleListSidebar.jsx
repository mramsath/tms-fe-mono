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
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { getTenantColors } from '@tms/shared';
import { STATUS_LABELS } from './VehicleTrackingMap';
import { getTrackingTypography, getStatusColorForTenant } from './vehicleTrackingTheme';

const VehicleListSidebar = ({ vehicles = [], selectedVehicleId, onVehicleSelect, userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  const text = getTrackingTypography(tenantColors);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return vehicles;
    return vehicles.filter(
      (v) =>
        v.registrationPlate?.toLowerCase().includes(q) ||
        v.name?.toLowerCase().includes(q) ||
        v.driver?.name?.toLowerCase().includes(q)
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
          p: 1.5,
          borderBottom: `1px solid ${tenantColors.borderLight}`,
          backgroundColor: text.panelHeaderBg,
          flexShrink: 0,
        }}
      >
        <Typography variant="subtitle2" sx={{ ...text.accent, fontSize: '0.9rem', mb: 1 }}>
          Fleet ({vehicles.length})
        </Typography>
        <TextField
          size="small"
          fullWidth
          placeholder="Search plate, name, driver..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 18, color: tenantColors.primary }} />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiInputBase-input': { fontSize: '0.8rem', py: 0.75, color: '#111111' },
            '& .MuiOutlinedInput-root': {
              '& fieldset': { borderColor: tenantColors.borderLight },
              '&:hover fieldset': { borderColor: tenantColors.primary },
              '&.Mui-focused fieldset': { borderColor: tenantColors.primary },
            },
          }}
        />
      </Box>

      <List sx={{ flex: 1, overflowY: 'auto', py: 0 }}>
        {filtered.map((vehicle) => {
          const isSelected = vehicle.id === selectedVehicleId;
          const statusColor = getStatusColorForTenant(vehicle.status, tenantColors);
          const orderCount = vehicle.orders?.length || 0;

          return (
            <ListItemButton
              key={vehicle.id}
              selected={isSelected}
              onClick={() => onVehicleSelect?.(vehicle.id)}
              sx={{
                py: 1.25,
                borderBottom: `1px solid ${tenantColors.borderLight}`,
                '&.Mui-selected': {
                  backgroundColor: text.selectedBg,
                  borderLeft: `4px solid ${text.selectedBorder}`,
                },
                '&:hover': {
                  backgroundColor: `${tenantColors.primary}0a`,
                },
              }}
            >
              <ListItemText
                disableTypography
                primary={
                  <Typography variant="body2" sx={{ ...text.critical, fontSize: '0.85rem', lineHeight: 1.3 }}>
                    {vehicle.registrationPlate}
                  </Typography>
                }
                secondary={
                  <Box component="span" sx={{ display: 'block', mt: 0.25 }}>
                    <Typography
                      component="span"
                      variant="caption"
                      sx={{ display: 'block', ...text.accent, fontSize: '0.75rem' }}
                    >
                      {vehicle.name}
                    </Typography>
                    <Typography
                      component="span"
                      variant="caption"
                      sx={{ display: 'block', ...text.muted, fontSize: '0.7rem', mt: 0.25 }}
                    >
                      {vehicle.driver?.name || 'No driver'}
                    </Typography>
                    <Box component="span" sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                      <Chip
                        label={STATUS_LABELS[vehicle.status] || vehicle.status}
                        size="small"
                        sx={{
                          height: 18,
                          fontSize: '0.6rem',
                          fontWeight: 600,
                          backgroundColor: `${statusColor}18`,
                          color: statusColor,
                          border: `1px solid ${statusColor}35`,
                        }}
                      />
                      {orderCount > 0 && (
                        <Chip
                          label={`${orderCount} order${orderCount > 1 ? 's' : ''}`}
                          size="small"
                          sx={{
                            height: 18,
                            fontSize: '0.6rem',
                            fontWeight: 600,
                            backgroundColor: `${tenantColors.primary}14`,
                            color: tenantColors.primaryDark || tenantColors.primary,
                          }}
                        />
                      )}
                    </Box>
                  </Box>
                }
              />
            </ListItemButton>
          );
        })}
        {filtered.length === 0 && (
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="caption" sx={text.muted}>
              No vehicles match your search
            </Typography>
          </Box>
        )}
      </List>
    </Paper>
  );
};

export default VehicleListSidebar;
