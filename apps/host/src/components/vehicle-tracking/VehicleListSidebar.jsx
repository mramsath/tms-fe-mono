import React, { useMemo, useState } from 'react';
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
import {
  getTrackingTypography,
  getStatusColorForTenant,
  sortVehiclesByTrackingStatus,
} from './vehicleTrackingTheme';

const STATUS_FILTERS = ['IN_TRANSIT', 'IDLE', 'OFFLINE'];

const STATUS_FILTER_LABELS = {
  IN_TRANSIT: 'Transit',
  IDLE: 'Idle',
  OFFLINE: 'Offline',
};

const VehicleListSidebar = ({
  vehicles = [],
  selectedVehicleId,
  statusFilter = null,
  statusCounts = {},
  onStatusFilterChange,
  onVehicleSelect,
  userEmail,
}) => {
  const tenantColors = getTenantColors(userEmail);
  const text = getTrackingTypography(tenantColors);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = vehicles;

    if (statusFilter) {
      list = list.filter((vehicle) => vehicle.status === statusFilter);
    }

    if (q) {
      list = list.filter(
        (vehicle) =>
          vehicle.registrationPlate?.toLowerCase().includes(q) ||
          vehicle.name?.toLowerCase().includes(q) ||
          vehicle.driver?.name?.toLowerCase().includes(q)
      );
    }

    return sortVehiclesByTrackingStatus(list);
  }, [vehicles, search, statusFilter]);

  const handleStatusSelect = (status) => {
    onStatusFilterChange?.(status);
  };

  const renderFilterChip = (key, label, count, isActive, onClick, activeColor) => (
    <Chip
      key={key}
      label={
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.1 }}>
          <Box component="span" sx={{ fontSize: '0.62rem', fontWeight: 700 }}>
            {label}
          </Box>
          <Box component="span" sx={{ fontSize: '0.68rem', fontWeight: 800 }}>
            {count}
          </Box>
        </Box>
      }
      size="small"
      clickable
      onClick={onClick}
      sx={{
        flex: 1,
        minWidth: 0,
        height: 40,
        borderRadius: '8px',
        fontWeight: 700,
        backgroundColor: isActive ? `${activeColor}28` : `${activeColor}10`,
        color: activeColor,
        border: `1px solid ${isActive ? activeColor : `${activeColor}35`}`,
        boxShadow: isActive ? `0 0 0 1px ${activeColor}30` : 'none',
        '& .MuiChip-label': {
          px: 0.5,
          width: '100%',
        },
        '&:hover': {
          backgroundColor: `${activeColor}20`,
        },
      }}
    />
  );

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

        <Box
          sx={{
            display: 'flex',
            flexWrap: 'nowrap',
            gap: 0.5,
            mb: 1,
          }}
        >
          {renderFilterChip(
            'all',
            'All',
            vehicles.length,
            statusFilter == null,
            () => handleStatusSelect(null),
            tenantColors.primaryDark || tenantColors.primary
          )}
          {STATUS_FILTERS.map((status) =>
            renderFilterChip(
              status,
              STATUS_FILTER_LABELS[status],
              statusCounts[status] || 0,
              statusFilter === status,
              () => handleStatusSelect(status),
              getStatusColorForTenant(status, tenantColors)
            )
          )}
        </Box>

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
              No vehicles match your filters
            </Typography>
          </Box>
        )}
      </List>
    </Paper>
  );
};

export default VehicleListSidebar;
