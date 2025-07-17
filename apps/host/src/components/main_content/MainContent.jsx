import React from 'react';
import { Box } from '@mui/material';

const MainContent = ({ children }) => {
  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'grid',
        gridTemplateAreas: `
          "notifications notifications"
          "card chart"
          "table table"
        `,
        gridTemplateColumns: '1fr 1fr',
        gridTemplateRows: 'auto',
        gap: 2,
      }}
    >
      {children}
    </Box>
  );
};

export default MainContent;
