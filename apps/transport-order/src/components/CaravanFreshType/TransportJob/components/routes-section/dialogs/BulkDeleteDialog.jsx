import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Box,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function BulkDeleteDialog({
  open,
  onClose,
  onConfirm,
  routeCount = 0,
}) {
  const { t } = useTranslation('transportOrder');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {t('jobPlanner.bulkDeleteTitle') || 'Delete Permanent Routes'}
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          {t('jobPlanner.bulkDeleteMessage') ||
            `Are you sure you want to delete the ${routeCount} selected permanent route${
              routeCount === 1 ? '' : 's'
            }?`}
        </DialogContentText>
        <Box sx={{ mt: 2, mb: 2 }}>
          <Typography
            variant="body2"
            sx={{
              p: 2,
              bgcolor: 'error.light',
              color: 'error.contrastText',
              borderRadius: 1,
              fontWeight: 'medium',
            }}
          >
            <span role="img" aria-label="warning">
              ⚠️
            </span>{' '}
            {t('jobPlanner.bulkDeleteWarning') ||
              'This action cannot be undone. The selected permanent routes and all their associated data will be permanently deleted.'}
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">
          {'Cancel'}
        </Button>
        <Button onClick={onConfirm} color="error" variant="contained">
          {t('jobPlanner.bulkDeleteConfirm') || 'Delete Routes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

