import React from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';

const StatusIndicators = ({
  statuses,
  selectedStatus,
  handleStatusClick,
  statusColors = null, // Optional: object mapping status keys to { backgroundColor, color }
  statusKeyMap = null, // Optional: object mapping display names to status keys
  row = false,
}) => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('md')); // For screens smaller than 'md'
  const useRowLayout = row || !isSmallScreen;

  // Helper function to get status colors
  const getStatusColors = (status, statusKey, isSelected) => {
    // Handle "All" status - use default colors
    if (status === 'All' || statusKey === 'All') {
      return {
        backgroundColor: isSelected ? '#E8F5E9' : '#ffffff',
        color: isSelected ? '#1B5E20' : '#2E7D32',
        borderColor: isSelected ? 'transparent' : '#2E7D32',
      };
    }

    // If statusColors and statusKey are provided, use them
    if (statusColors && statusKey) {
      const colors = statusColors[statusKey];
      if (colors) {
        return {
          backgroundColor: isSelected ? colors.backgroundColor : '#ffffff',
          color: isSelected ? colors.color : colors.backgroundColor,
          borderColor: isSelected ? 'transparent' : colors.backgroundColor,
        };
      }
    }

    // Fallback to default colors
    return {
      backgroundColor: isSelected ? '#E8F5E9' : '#ffffff',
      color: isSelected ? '#1B5E20' : '#2E7D32',
      borderColor: isSelected ? 'transparent' : '#2E7D32',
    };
  };

  return (
    <Box
      display="flex"
      flexDirection={useRowLayout ? 'row' : 'column'}
      flexWrap={useRowLayout ? 'wrap' : 'nowrap'}
      gap="8px"
      width={useRowLayout ? 'auto' : '50%'}
    >
      {statuses.map(({ status, count, statusKey }, index) => {
        const isSelected = selectedStatus === status;
        // Use statusKey if available, otherwise try to map it from statusKeyMap
        const keyForColor =
          statusKey || (statusKeyMap ? statusKeyMap[status] : status);
        const colors = getStatusColors(status, keyForColor, isSelected);
        const statusColorData =
          statusColors && keyForColor && keyForColor !== 'All'
            ? statusColors[keyForColor]
            : null;

        return (
          <Box
            key={index}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px 8px',
              borderRadius: '20px',
              border: `1px solid ${colors.borderColor}`,
              backgroundColor: colors.backgroundColor,
              color: colors.color,
              cursor: 'pointer',
            }}
            onClick={() => handleStatusClick(status)}
          >
            <span
              style={{
                marginRight: typeof count !== 'undefined' ? '4px' : '0px',
                fontSize: isSmallScreen ? '10px' : '10px',
              }}
            >
              {status}
            </span>
            {typeof count !== 'undefined' && (
              <span
                style={{
                  backgroundColor: isSelected
                    ? statusColorData?.color || '#1B5E20'
                    : statusColorData?.backgroundColor || '#2E7D32',
                  color: colors.backgroundColor || '#1B5E20',
                  borderRadius: '50%',
                  padding: '4px 8px',
                  fontSize: isSmallScreen ? '9px' : '12px',
                }}
              >
                {count}
              </span>
            )}
          </Box>
        );
      })}
    </Box>
  );
};

export default StatusIndicators;
