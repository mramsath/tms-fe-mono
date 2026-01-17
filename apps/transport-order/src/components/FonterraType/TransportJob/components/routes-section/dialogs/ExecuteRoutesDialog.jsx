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

export default function ExecuteRoutesDialog({
  open,
  onClose,
  onConfirm,
}) {
  const { t } = useTranslation('transportOrder');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {t('jobPlanner.executeConfirmTitle') || 'Execute Routes Confirmation'}
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          {t('jobPlanner.executeConfirmMessage') ||
            'After executing routes, you will not be able to edit the plan. Are you sure you want to proceed?'}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          {t('jobPlanner.executeConfirmNo') || 'Cancel'}
        </Button>
        <Button onClick={onConfirm} color="primary" variant="contained">
          {t('jobPlanner.executeConfirmYes') || 'Yes, Execute'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

