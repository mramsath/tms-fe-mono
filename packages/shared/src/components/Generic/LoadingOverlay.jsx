import React from 'react';
import { Box, Backdrop, CircularProgress, Typography } from '@mui/material';
import LoadingSpinner from './LoadingSpinner';

/**
 * Loading Overlay Component for covering content during loading
 * Provides consistent overlay loading experience across the application
 */
const LoadingOverlay = ({
  open = false,
  message = 'Loading...',
  variant = 'circular',
  size = 40,
  color = '#053E7F',
  backdrop = true,
  transparent = false,
  children,
  sx = {}
}) => {
  if (!open) return children;

  const overlayStyles = {
    position: 'relative',
    ...sx
  };

  const backdropStyles = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: transparent ? 'transparent' : 'rgba(255, 255, 255, 0.8)',
    zIndex: 1000,
  };

  return (
    <Box sx={overlayStyles}>
      {children}
      {backdrop && (
        <Box sx={backdropStyles}>
          <LoadingSpinner
            variant={variant}
            size={size}
            message={message}
            color={color}
            showMessage={!!message}
          />
        </Box>
      )}
    </Box>
  );
};

export default LoadingOverlay;
