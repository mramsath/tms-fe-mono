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

export default function ClearTempRoutesDialog({
  open,
  onClose,
  onConfirm,
  routeCount = 0,
}) {
  const { t } = useTranslation('transportOrder');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {t('jobPlanner.clearTempRoutesTitle') || 'Clear Temporary Routes'}
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          {t('jobPlanner.clearTempRoutesMessage') ||
            `Are you sure you want to clear the ${routeCount} selected temporary route${
              routeCount === 1 ? '' : 's'
            }?`}
        </DialogContentText>
        <Box sx={{ mt: 2, mb: 2 }}>
          <Typography
            variant="body2"
            sx={{
              p: 2,
              bgcolor: 'warning.light',
              color: 'warning.contrastText',
              borderRadius: 1,
              fontWeight: 'medium',
            }}
          >
            <span role="img" aria-label="warning">
              ⚠️
            </span>{' '}
            {t('jobPlanner.clearTempRoutesWarning') ||
              'This action cannot be undone. Only the selected temporary routes will be removed - other temporary routes and routes from other dates will not be affected.'}
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">
          {'Cancel'}
        </Button>
        <Button onClick={onConfirm} color="warning" variant="contained">
          {t('jobPlanner.clearTempRoutesConfirm') || 'Clear Temporary Routes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

