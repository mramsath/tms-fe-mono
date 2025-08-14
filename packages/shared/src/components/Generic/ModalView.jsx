import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
} from '@mui/material';

const mainBg = '#313131';
const hoverBg = '#222';
const textColor = '#fff';

const ModalView = ({ children, open, onClose, maxWidth }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          backgroundColor: '#fafafa',
        },
      }}
    >
      <DialogTitle
      // sx={{
      //   backgroundColor: mainBg,
      //   color: textColor,
      //   fontWeight: 700,
      //   fontSize: '1.2rem',
      //   letterSpacing: 0.5,
      // }}
      >
        Bulk Upload
      </DialogTitle>
      <DialogContent sx={{ backgroundColor: '#fafafa', p: 3, mt: 2 }}>
        {children}
      </DialogContent>
      <DialogActions sx={{ backgroundColor: '#fafafa', pb: 2, pr: 3 }}>
        <Box flex={1} />
        <Button
          onClick={onClose}
          sx={{
            backgroundColor: mainBg,
            color: textColor,
            fontWeight: 600,
            px: 3,
            borderRadius: 1,
            '&:hover': {
              backgroundColor: hoverBg,
              color: textColor,
            },
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ModalView;
