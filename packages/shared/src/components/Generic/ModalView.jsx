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

const ModalView = ({
  children,
  open,
  onClose,
  maxWidth,
  fullWidth = true,
  title = 'Bulk Upload',
  showTitle = true,
  btnSx = {},
  hideActions = false,
  headerActions = null,
  contentSx = {},
  titleSx = {},
  paperSx = {},
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      PaperProps={{
        sx: {
          borderRadius: 2,
          backgroundColor: '#fafafa',
          ...paperSx,
        },
      }}
    >
      {showTitle && (
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            ...titleSx,
          }}
        >
          <Box>{title}</Box>
          {headerActions && (
            <Box sx={{ display: 'flex', gap: 0.5 }}>{headerActions}</Box>
          )}
        </DialogTitle>
      )}
      <DialogContent sx={{ backgroundColor: '#fafafa', p: 3, ...contentSx }}>
        {children}
      </DialogContent>
      {!hideActions && (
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
              ...btnSx,
            }}
          >
            Close
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
};

export default ModalView;
