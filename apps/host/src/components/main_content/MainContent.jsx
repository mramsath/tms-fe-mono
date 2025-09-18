import React from 'react';
import { Box } from '@mui/material';

const MainContent = ({ children }) => {
  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        maxWidth: '100%',
        overflow: 'hidden', // Prevent horizontal overflow
        minHeight: 0, // Allow flex shrinking
      }}
    >
      {children}
    </Box>
  );
};

export default MainContent;
