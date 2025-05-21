import React, { useRef, useEffect } from 'react';
import { Toast } from 'primereact/toast';
import { useMediaQuery } from '@mui/material';

const SnackbarComponent = ({ open, handleClose, message, severity }) => {
  const toast = useRef(null);
  const isMobile = useMediaQuery('(max-width: 600px)'); // Detect mobile screen size

  useEffect(() => {
    if (open) {
      toast.current.show({
        severity: severity,
        summary: severity.charAt(0).toUpperCase() + severity.slice(1),
        detail: message,
        life: 6000,
      });
      handleClose(); // Close the snackbar after showing the toast
    }
  }, [open, severity, message, handleClose]);

  return (
    <Toast
      ref={toast}
      position={isMobile ? 'top-center' : 'top-right'} // Adjust position for mobile
      style={{
        width: isMobile ? '70%' : 'auto', // Smaller width for mobile
        fontSize: isMobile ? '10px' : '14px', // Smaller font size for mobile
      }}
    />
  );
};

export default SnackbarComponent;