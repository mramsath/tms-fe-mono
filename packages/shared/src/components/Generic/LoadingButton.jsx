import React from 'react';
import { Button, CircularProgress, Box } from '@mui/material';

/**
 * Enhanced Button Component with built-in loading state
 * Provides consistent button loading experience across the application
 */
const LoadingButton = ({
  loading = false,
  loadingText = 'Loading...',
  children,
  startIcon,
  endIcon,
  disabled,
  size = 'medium',
  variant = 'contained',
  color = 'primary',
  fullWidth = false,
  sx = {},
  ...props
}) => {
  const getSpinnerSize = () => {
    switch (size) {
      case 'small': return 16;
      case 'large': return 24;
      default: return 20;
    }
  };

  const renderStartIcon = () => {
    if (loading) {
      return (
        <CircularProgress 
          size={getSpinnerSize()} 
          color="inherit" 
          sx={{ mr: 1 }}
        />
      );
    }
    return startIcon;
  };

  const renderEndIcon = () => {
    if (loading) return null;
    return endIcon;
  };

  return (
    <Button
      disabled={disabled || loading}
      startIcon={renderStartIcon()}
      endIcon={renderEndIcon()}
      size={size}
      variant={variant}
      color={color}
      fullWidth={fullWidth}
      sx={{
        position: 'relative',
        ...sx
      }}
      {...props}
    >
      {loading ? loadingText : children}
    </Button>
  );
};

export default LoadingButton;
