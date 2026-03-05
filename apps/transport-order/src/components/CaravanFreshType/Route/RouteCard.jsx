import React from 'react';
import { Box, Typography, Chip, useMediaQuery, Checkbox } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { ThreeDotMenu, getTenantColors } from '@tms/shared';

const RouteCard = ({ route, onDelete, onUpdate, onView, userEmail, isChecked, onCheckboxToggle, showCheckboxes }) => {
  const { id, routeName, name, active, createdAt, description, stops, stopCount } = route;

  const isSmallScreen = useMediaQuery('(max-width: 616px)');
  const isMediumScreen = useMediaQuery('(max-width: 1050px)');
  const isLargeScreen = useMediaQuery('(max-width: 1320px)');
  const isExtraLargeScreen = useMediaQuery('(max-width: 1580px)');

  const getWidth = () => {
    if (isSmallScreen) return '100%';
    if (isMediumScreen) return '48.7%';
    if (isLargeScreen) return '31.8%';
    if (isExtraLargeScreen) return '23.8%';
    return '19%';
  };

  const formatDate = (date) => {
    if (!date) return '-';
    const d = new Date(date);
    const day = d.getDate();
    const month = d.toLocaleString('en-US', { month: 'short' });
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const menuOptions = [
    { label: 'View', action: () => onView && onView(route), icon: <VisibilityIcon fontSize="small" /> },
    { label: 'Update', action: () => onUpdate(route), icon: <EditIcon fontSize="small" /> },
    { label: 'Delete', action: () => onDelete(id), icon: <DeleteIcon fontSize="small" /> },
  ];

  const branches = route.defaultBranchLocationDTOS || route.branches || route.branchLocations || route.defaultBranches || route.branchLocationDTOList || route.branchLocationDTOS || [];
  const displayStops = branches.length || stops || stopCount || 0;
  const themeColors = userEmail ? getTenantColors(userEmail) : {};

  return (
    <Box
      sx={{
        width: getWidth(),
        minHeight: '200px',
        borderRadius: '12px',
        border: `1px solid ${themeColors.borderColor || '#e0e0e0'}`,
        backgroundColor: themeColors.cardBackground || '#FFFFFF',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        fontFamily: 'Lato, sans-serif',
        gap: '12px',
        transition: 'all 0.3s ease-in-out',
        boxSizing: 'border-box',
        overflow: 'hidden',
        '&:hover': {
          boxShadow: `0 8px 24px ${themeColors.shadow || 'rgba(0, 0, 0, 0.1)'}`,
          transform: 'translateY(-2px)',
          borderColor: themeColors.primary || '#1976d2',
        },
      }}
    >
      {/* Top Row: Route ID, Status Badge, and Three Dot Menu */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {showCheckboxes && onCheckboxToggle && (
            <Checkbox
              checked={isChecked || false}
              onChange={() => onCheckboxToggle(id)}
              sx={{ padding: 0 }}
            />
          )}
          <Chip
            label={`RT- ${id}`}
            sx={{
              backgroundColor: '#E5E7EB',
              color: '#1F1E1E',
              fontSize: '12px',
              fontWeight: '600',
              height: '24px',
              borderRadius: '4px',
              fontFamily: 'Lato, sans-serif',
            }}
          />
          <Chip
            label={active ? 'Active' : 'Inactive'}
            sx={{
              backgroundColor: active ? '#059669' : '#991B1B',
              color: '#FFFFFF',
              fontSize: '12px',
              fontWeight: '600',
              height: '24px',
              borderRadius: '4px',
              fontFamily: 'Lato, sans-serif',
            }}
          />
        </Box>
        <ThreeDotMenu options={menuOptions} />
      </Box>

      {/* Route Name */}
      <Box>
        <Typography
          variant="body2"
          sx={{
            fontWeight: '400',
            color: '#4A4A4A',
            fontSize: '12px',
            fontFamily: 'Lato, sans-serif',
            mb: 0.5,
          }}
        >
          Route Name
        </Typography>
        <Typography
          variant="h6"
          sx={{
            fontWeight: '600',
            color: '#1F1E1E',
            fontSize: '16px',
            fontFamily: 'Lato, sans-serif',
            lineHeight: '1.2',
          }}
        >
          {routeName || name}
        </Typography>
      </Box>

      {/* Associated Branches */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Typography
          variant="body2"
          sx={{
            fontWeight: '400',
            color: '#4A4A4A',
            fontSize: '12px',
            fontFamily: 'Lato, sans-serif',
          }}
        >
          Branches
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
            maxHeight: '100px',
            overflowY: 'auto',
            alignContent: 'flex-start',
            '&::-webkit-scrollbar': {
              width: '4px',
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: '#E5E7EB',
              borderRadius: '10px',
            },
          }}
        >
          {branches.length > 0 ? (
            branches.map((branch, index) => (
              <Chip
                key={branch.id || branch.branchId || index}
                label={branch.name || branch.branchName || 'N/A'}
                variant="outlined"
                size="small"
                sx={{
                  fontSize: '11px',
                  fontWeight: '500',
                  height: '22px',
                  borderColor: '#D1D5DB',
                  color: '#4B5563',
                  fontFamily: 'Lato, sans-serif',
                  '&:hover': {
                    backgroundColor: '#F3F4F6',
                    borderColor: themeColors.primary || '#1976d2',
                  }
                }}
              />
            ))
          ) : (
            <Typography
              variant="body2"
              sx={{
                fontWeight: '400',
                color: '#9CA3AF',
                fontSize: '13px',
                fontFamily: 'Lato, sans-serif',
                fontStyle: 'italic',
              }}
            >
              No branches associated
            </Typography>
          )}
        </Box>
      </Box>

      {/* Bottom Row: Stops Count */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mt: 'auto' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <LocationOnIcon sx={{ fontSize: '16px', color: '#6B7280' }} />
          <Typography
            variant="body2"
            sx={{
              fontWeight: '400',
              color: '#1F1E1E',
              fontSize: '12px',
              fontFamily: 'Lato, sans-serif',
            }}
          >
            {displayStops} stops
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default RouteCard;


