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
        boxSizing: 'border-box',
        overflowX: 'hidden', // Prevent horizontal scroll
        overflowY: scrollable ? 'auto' : 'hidden', // Allow vertical scrolling
        minHeight: 0, // Allow flex shrinking
        height: '100%', // Take full height of parent
        position: 'relative',
        '& > *': {
          flexShrink: 0, // Prevent children from shrinking
        }
      }}
      className="custom-scrollbar"
    >
      {children}
    </Box>
  );
};

export default MainContent;
