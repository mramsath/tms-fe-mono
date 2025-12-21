import React from 'react';
import { Box, Typography } from '@mui/material';

export default function EmptyState({ isToday, routesLoading, visibleRoutesCount = 0 }) {
  if (!isToday || routesLoading || visibleRoutesCount > 0) {
    return null;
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
        {'No route plans found for today'}
      </Typography>
      <Typography
        variant="body1"
        sx={{
          color: 'text.secondary',
          maxWidth: 520,
        }}
      >
        {
          `You can view and copy plans from any past date using the calendar.`}
      </Typography>
    </Box>
  );
}

