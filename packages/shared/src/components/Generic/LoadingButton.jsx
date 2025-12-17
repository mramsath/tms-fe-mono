import React from 'react';
import { Button, CircularProgress } from '@mui/material';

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
      case 'small':
        return 16;
      case 'large':
        return 24;
      default:
        return 20;
    }
  };

  // Render loading spinner as startIcon when loading
  const renderStartIcon = () => {
    if (loading) {
      return (
        <CircularProgress
          size={getSpinnerSize()}
          color="inherit"
          sx={{ display: 'block' }}
        />
      );
    }
    return startIcon;
  };

  return (
    <Button
      disabled={disabled || loading}
      startIcon={renderStartIcon()}
      endIcon={loading ? null : endIcon}
      size={size}
      variant={variant}
      color={color}
      fullWidth={fullWidth}
      sx={{
        position: 'relative',
        minWidth: loading ? 120 : 'auto',
        ...sx,
      }}
      {...props}
    >
      {loading ? loadingText : children}
    </Button>
  );
};

export default LoadingButton;
