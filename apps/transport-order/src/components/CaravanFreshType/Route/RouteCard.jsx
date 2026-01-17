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

  const displayDescription = description || 'High-frequency route covering major downtown areas with optimized stops for maximum efficiency and customer satisfaction.';
  const displayStops = route.defaultBranchLocationDTOS?.length || route.branches?.length || route.branchLocations?.length || route.defaultBranches?.length || route.branchLocationDTOList?.length || route.branchLocationDTOS?.length || stops || stopCount || 0;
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
      <Typography
        variant="h6"
        sx={{
          fontWeight: '600',
          color: '#1F1E1E',
          fontSize: '16px',
          fontFamily: 'Lato, sans-serif',
          lineHeight: '1.5',
        }}
      >
        {routeName || name}
      </Typography>

      {/* Description */}
      <Typography
        variant="body2"
        sx={{
          fontWeight: '400',
          color: '#6B7280',
          fontSize: '13px',
          fontFamily: 'Lato, sans-serif',
          lineHeight: '1.6',
          flex: 1,
        }}
      >
        {displayDescription}
      </Typography>

      {/* Bottom Row: Created Date and Stops Count */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <CalendarTodayIcon sx={{ fontSize: '16px', color: '#276CB9' }} />
          <Typography
            variant="body2"
            sx={{
              fontWeight: '400',
              color: '#276CB9',
              fontSize: '12px',
              fontFamily: 'Lato, sans-serif',
            }}
          >
            Created : {formatDate(createdAt)}
          </Typography>
        </Box>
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


