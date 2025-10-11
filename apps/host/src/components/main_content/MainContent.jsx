import React from 'react';
import { Box } from '@mui/material';

const MainContent = ({ children, scrollable = true }) => {
  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        maxWidth: '100%',
        overflow: scrollable ? 'auto' : 'hidden', // Allow scrolling for content
        minHeight: 0, // Allow flex shrinking
        height: '100%', // Take full height of parent
      }}
      className="custom-scrollbar"
    >
      {children}
    </Box>
  );
};

export default MainContent;
