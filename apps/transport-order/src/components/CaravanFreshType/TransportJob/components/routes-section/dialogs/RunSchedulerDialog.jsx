import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function RunSchedulerDialog({
  open,
  onClose,
  onConfirm,
}) {
  const { t } = useTranslation('transportOrder');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {'Run Scheduler Confirmation'}
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          {
            'Running the scheduler will override the existing plan and cannot be undone. Are you sure you want to proceed?'}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          {'Cancel'}
        </Button>
        <Button onClick={onConfirm} color="primary" variant="contained">
          {'Confirm'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

