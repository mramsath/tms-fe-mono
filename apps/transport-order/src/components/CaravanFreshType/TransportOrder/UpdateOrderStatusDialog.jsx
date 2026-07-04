import React from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import {
  ORDER_STATUS_DISPLAY_NAMES,
} from '../../../constants/transportOrderConstants';

const UpdateOrderStatusDialog = ({
  open,
  order,
  nextStatus,
  submitting = false,
  onClose,
  onConfirm,
}) => {
  if (!order || !nextStatus) return null;

  const currentLabel =
    ORDER_STATUS_DISPLAY_NAMES[(order.orderStatus || '').toUpperCase()] ||
    order.orderStatus ||
    'Unknown';
  const nextLabel =
    ORDER_STATUS_DISPLAY_NAMES[nextStatus] || nextStatus;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Update order status</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          Update order <strong>#{order.orderNo || order.id}</strong> from{' '}
          <strong>{currentLabel}</strong> to <strong>{nextLabel}</strong>?
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button variant="contained" onClick={onConfirm} disabled={submitting}>
          {submitting ? 'Updating…' : 'Confirm update'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UpdateOrderStatusDialog;
