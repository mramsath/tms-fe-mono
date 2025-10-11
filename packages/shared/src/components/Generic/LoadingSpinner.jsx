import React from 'react';
import { Box, CircularProgress, Typography, Skeleton } from '@mui/material';
import { ClipLoader } from 'react-spinners';

/**
 * Enhanced Loading Spinner Component with multiple variants
 * Provides consistent loading experience across the application
 */
const LoadingSpinner = ({ 
  variant = 'circular', // 'circular', 'clip', 'skeleton', 'dots', 'dotted-circle'
  size = 40,
  message = 'Loading...',
  color = '#053E7F',
  fullScreen = false,
  height = 'auto',
  showMessage = true,
  sx = {}
}) => {
  const containerStyles = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    ...(fullScreen && {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      zIndex: 9999,
    }),
    ...(height !== 'auto' && { height }),
    ...sx
  };

  const renderSpinner = () => {
    switch (variant) {
      case 'clip':
        return <ClipLoader color={color} size={size} />;
      case 'skeleton':
        return (
          <Box sx={{ width: '100%' }}>
            <Skeleton variant="rectangular" width="100%" height={60} sx={{ mb: 2 }} />
            <Skeleton variant="text" width="80%" />
            <Skeleton variant="text" width="60%" />
          </Box>
        );
      case 'dots':
        return (
          <Box sx={{ display: 'flex', gap: 1 }}>
            {[0, 1, 2].map((index) => (
              <Box
                key={index}
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: color,
                  animation: 'fadePulse 1.4s ease-in-out infinite both',
                  animationDelay: `${index * 0.16}s`,
                  '@keyframes fadePulse': {
                    '0%, 80%, 100%': {
                      opacity: 0.3,
                      transform: 'scale(0.8)',
                    },
                    '40%': {
                      opacity: 1,
                      transform: 'scale(1.2)',
                    },
                  },
                }}
              />
            ))}
          </Box>
        );
      case 'dotted-circle':
        return (
          <Box
            sx={{
              position: 'relative',
              width: size,
              height: size,
              '@keyframes rotate': {
                '0%': {
                  transform: 'rotate(0deg)',
                },
                '100%': {
                  transform: 'rotate(360deg)',
                },
              },
              '@keyframes fadeInOut': {
                '0%, 100%': {
                  opacity: 0.3,
                },
                '50%': {
                  opacity: 1,
                },
              },
              animation: 'rotate 2s linear infinite',
            }}
          >
            {Array.from({ length: 12 }, (_, index) => (
              <Box
                key={index}
                sx={{
                  position: 'absolute',
                  width: 4,
                  height: 4,
                  borderRadius: '50%',
                  backgroundColor: color,
                  top: '50%',
                  left: '50%',
                  transformOrigin: '0 0',
                  transform: `rotate(${index * 30}deg) translateY(-${size / 2 - 2}px)`,
                  animation: 'fadeInOut 1.5s ease-in-out infinite',
                  animationDelay: `${index * 0.1}s`,
                }}
              />
            ))}
          </Box>
        );
      default:
        return <CircularProgress size={size} sx={{ color }} />;
    }
  };

  return (
    <Box sx={containerStyles}>
      {renderSpinner()}
      {showMessage && message && (
        <Typography 
          variant="body2" 
          color="text.secondary"
          sx={{ textAlign: 'center' }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );
};

export default LoadingSpinner;
