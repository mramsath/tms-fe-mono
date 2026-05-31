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
import { STATUS_COLORS, STATUS_LABELS } from './VehicleTrackingMap';

const VehicleListSidebar = ({ vehicles = [], selectedVehicleId, onVehicleSelect, userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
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
      <Box sx={{ p: 1.5, borderBottom: `1px solid ${tenantColors.borderLight}`, flexShrink: 0 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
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
                <SearchIcon sx={{ fontSize: 18, color: tenantColors.textMuted }} />
              </InputAdornment>
            ),
          }}
          sx={{ '& .MuiInputBase-input': { fontSize: '0.8rem', py: 0.75 } }}
        />
      </Box>

      <List sx={{ flex: 1, overflowY: 'auto', py: 0 }}>
        {filtered.map((vehicle) => {
          const isSelected = vehicle.id === selectedVehicleId;
          const color = STATUS_COLORS[vehicle.status] || STATUS_COLORS.OFFLINE;
          const orderCount = vehicle.orders?.length || 0;

          return (
            <ListItemButton
              key={vehicle.id}
              selected={isSelected}
              onClick={() => onVehicleSelect?.(vehicle.id)}
              sx={{
                py: 1,
                borderBottom: `1px solid ${tenantColors.borderLight}`,
                '&.Mui-selected': {
                  backgroundColor: `${tenantColors.primary}12`,
                  borderLeft: `3px solid ${tenantColors.primary}`,
                },
              }}
            >
              <ListItemText
                primary={
                  <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem' }}>
                    {vehicle.registrationPlate}
                  </Typography>
                }
                secondary={
                  <Box component="span" sx={{ display: 'block' }}>
                    <Typography component="span" variant="caption" sx={{ display: 'block', color: tenantColors.textMuted }}>
                      {vehicle.driver?.name || 'No driver'}
                    </Typography>
                    <Box component="span" sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                      <Chip
                        label={STATUS_LABELS[vehicle.status] || vehicle.status}
                        size="small"
                        sx={{
                          height: 18,
                          fontSize: '0.6rem',
                          backgroundColor: `${color}18`,
                          color,
                        }}
                      />
                      {orderCount > 0 && (
                        <Chip
                          label={`${orderCount} order${orderCount > 1 ? 's' : ''}`}
                          size="small"
                          sx={{ height: 18, fontSize: '0.6rem' }}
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
            <Typography variant="caption" sx={{ color: tenantColors.textMuted }}>
              No vehicles match your search
            </Typography>
          </Box>
        )}
      </List>
    </Paper>
  );
};

export default VehicleListSidebar;
