import React, { useState } from 'react';
import {
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Box,
  Typography,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { deleteClearVehicleLog } from '../../../services/VehicleService';
import { SnackbarComponentMUI } from '@tms/shared';

const ClearVehicleAllocation = () => {
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteClearVehicleLog();

      setSnackbar({
        open: true,
        message: 'Vehicle logs cleared successfully',
        severity: 'success',
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message:
          error?.response?.data?.message || 'Failed to clear vehicle logs',
        severity: 'error',
      });
    } finally {
      setLoading(false);
      setOpenDialog(false);
    }
  };

  return (
    <Box display="flex" justifyContent="flex-end" alignItems="center" p={2}>
      {/* Action Section */}
      <Box display="flex" flexDirection="column" alignItems="flex-end" gap={1}>
        <Typography variant="body2" color="text.secondary">
          Clear all vehicle allocation logs
        </Typography>

        <Button
          variant="outlined"
          color="error"
          size="small"
          startIcon={
            loading ? <CircularProgress size={16} /> : <DeleteOutlineIcon />
          }
          onClick={() => setOpenDialog(true)}
          disabled={loading}
          sx={{
            textTransform: 'none',
            borderRadius: 2,
            px: 2,
          }}
        >
          Clear Logs
        </Button>
      </Box>

      {/* Confirmation Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => !loading && setOpenDialog(false)}
      >
        <DialogTitle>Delete Vehicle Logs?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will permanently remove all vehicle allocation logs. This
            action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenDialog(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            color="error"
            variant="contained"
            disabled={loading}
            startIcon={
              loading ? <CircularProgress size={16} color="inherit" /> : null
            }
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default ClearVehicleAllocation;
