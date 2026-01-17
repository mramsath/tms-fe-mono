import React from 'react';
import { Box, Typography } from '@mui/material';

export default function EmptyState({ isToday, isTomorrow, isFutureDate, routesLoading, visibleRoutesCount = 0 }) {
  // Don't show empty state if loading or there are routes
  if (routesLoading || visibleRoutesCount > 0) {
    return null;
  }

  // Only show empty state for today, tomorrow, or future dates
  if (!isToday && !isTomorrow && !isFutureDate) {
    return null;
  }

  // Determine the message based on the date
  let title = '';
  let description = '';

  if (isToday) {
    title = 'No route plans found for today';
    description = 'You can view and copy plans from any past date using the calendar.';
  } else if (isTomorrow) {
    title = 'No route plans found for tomorrow';
    description = 'You can create new routes or copy plans from any past date using the calendar.';
  } else if (isFutureDate) {
    title = 'No route plans found for this date';
    description = 'You can create new routes or copy plans from any past date using the calendar.';
  }

  return (
    <Box
      sx={{
        gridColumn: '1 / -1',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
        p: 4,
        textAlign: 'center',
      }}
    >
      <Typography
        variant="h6"
        sx={{
          mb: 2,
          color: 'text.secondary',
          fontWeight: 600,
        }}
      >
        {title}
      </Typography>
      <Typography
        variant="body1"
        sx={{
          color: 'text.secondary',
          maxWidth: 520,
        }}
      >
        {description}
      </Typography>
    </Box>
  );
}

