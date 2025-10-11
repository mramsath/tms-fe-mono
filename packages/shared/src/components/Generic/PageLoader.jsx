import React from 'react';
import { Box, Typography } from '@mui/material';
import LoadingSpinner from './LoadingSpinner';

/**
 * Page-level Loading Component
 * Provides consistent full-page loading experience
 */
const PageLoader = ({
  message = 'Loading...',
  variant = 'dotted-circle',
  size = 60,
  color = '#053E7F',
  height = '100vh',
  backgroundColor = '#f5f5f5',
  sx = {}
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height,
        backgroundColor,
        ...sx
      }}
    >
      <LoadingSpinner
        variant={variant}
        size={size}
        message={message}
        color={color}
        showMessage={!!message}
      />
    </Box>
  );
};

export default PageLoader;
