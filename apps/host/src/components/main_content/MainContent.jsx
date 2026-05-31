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
        overflowX: 'hidden',
        overflowY: scrollable ? 'auto' : 'hidden',
        minHeight: 0,
        height: '100%',
        position: 'relative',
        '& > *:not(.dashboard-layout)': {
          flexShrink: 0,
        },
        '& > .dashboard-layout': {
          flex: '1 1 auto',
          minHeight: 0,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
      className="custom-scrollbar"
    >
      {children}
    </Box>
  );
};

export default MainContent;
