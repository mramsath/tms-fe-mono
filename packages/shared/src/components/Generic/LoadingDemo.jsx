import React from 'react';
import { Box, Typography, Grid, Paper } from '@mui/material';
import LoadingSpinner from './LoadingSpinner';

/**
 * Demo component to showcase all loading variants
 * Useful for testing and demonstrating different loading animations
 */
const LoadingDemo = () => {
  const variants = [
    { name: 'Circular', variant: 'circular', description: 'Standard Material-UI circular progress' },
    { name: 'Clip', variant: 'clip', description: 'React-spinners clip loader' },
    { name: 'Dots', variant: 'dots', description: 'Three dots with fade pulse effect' },
    { name: 'Dotted Circle', variant: 'dotted-circle', description: 'Rotating circle with fading dots' },
    { name: 'Skeleton', variant: 'skeleton', description: 'Skeleton loading placeholder' },
  ];

  const colors = ['#053E7F', '#1976D2', '#388E3C', '#F57C00', '#D32F2F'];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Loading Spinner Variants Demo
      </Typography>
      
      <Grid container spacing={3}>
        {variants.map(({ name, variant, description }) => (
          <Grid item xs={12} sm={6} md={4} key={variant}>
            <Paper 
              sx={{ 
                p: 3, 
                textAlign: 'center',
                height: '200px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 2
              }}
            >
              <Typography variant="h6" color="primary">
                {name}
              </Typography>
              <LoadingSpinner
                variant={variant}
                size={50}
                color="#053E7F"
                message={`${name} Loading...`}
                showMessage={true}
              />
              <Typography variant="caption" color="text.secondary">
                {description}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Color Variations
        </Typography>
        <Grid container spacing={2}>
          {colors.map((color) => (
            <Grid item xs={12} sm={6} md={2.4} key={color}>
              <Paper 
                sx={{ 
                  p: 2, 
                  textAlign: 'center',
                  height: '150px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 1
                }}
              >
                <LoadingSpinner
                  variant="dotted-circle"
                  size={40}
                  color={color}
                  showMessage={false}
                />
                <Typography variant="caption" color="text.secondary">
                  {color}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Size Variations
        </Typography>
        <Grid container spacing={2} justifyContent="center">
          {[20, 40, 60, 80, 100].map((size) => (
            <Grid item key={size}>
              <Paper 
                sx={{ 
                  p: 2, 
                  textAlign: 'center',
                  height: '120px',
                  width: '120px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 1
                }}
              >
                <LoadingSpinner
                  variant="dotted-circle"
                  size={size}
                  color="#053E7F"
                  showMessage={false}
                />
                <Typography variant="caption" color="text.secondary">
                  {size}px
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};

export default LoadingDemo;
