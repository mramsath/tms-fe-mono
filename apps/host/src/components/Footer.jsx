import React from 'react';
import { Box, Typography } from '@mui/material';

const Footer = () => {
  return (
    <Box sx={{ p: 2, backgroundColor: 'grey.200', textAlign: 'center' }}>
      <Typography variant="body2" color="textSecondary">
        © 2025 TMS
      </Typography>
    </Box>
  );
};

export default Footer;