import React from 'react';
import { Snackbar, Alert, useMediaQuery } from '@mui/material';

const SnackbarComponentMUI = ({ open, handleClose, message, severity }) => {
  const isMobile = useMediaQuery('(max-width: 600px)'); // Detect mobile screen size

  const getAnchorOrigin = () => {
    return isMobile 
      ? { vertical: 'top', horizontal: 'center' }
      : { vertical: 'top', horizontal: 'right' };
  };

  return (
    <Snackbar
      open={open}
      autoHideDuration={6000}
      onClose={handleClose}
      anchorOrigin={getAnchorOrigin()}
      sx={{
        width: isMobile ? '70%' : 'auto',
        '& .MuiSnackbarContent-root': {
          fontSize: isMobile ? '10px' : '14px',
        },
        '& .MuiAlert-root': {
          fontSize: isMobile ? '10px' : '14px',
        }
      }}
    >
      <Alert 
        onClose={handleClose} 
        severity={severity} 
        variant="filled"
        sx={{
          width: '100%',
          fontSize: isMobile ? '10px' : '14px',
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};

export default SnackbarComponentMUI;