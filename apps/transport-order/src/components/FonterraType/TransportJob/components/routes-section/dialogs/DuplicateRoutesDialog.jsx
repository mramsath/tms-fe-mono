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

export default function DuplicateRoutesDialog({
  open,
  onClose,
  onConfirm,
  duplicateRoutes = [],
  executedDuplicates = [],
  hasExecutedDuplicates = false,
}) {
  const { t } = useTranslation('transportOrder');

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        {hasExecutedDuplicates
          ? t('jobPlanner.executedRoutesConflict') ||
            'Executed Routes Conflict'
          : t('jobPlanner.duplicateRoutesFound') || 'Duplicate Routes Found'}
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          {hasExecutedDuplicates
            ? t('jobPlanner.executedRoutesMessage') ||
              `The following routes are already executed and will be kept as-is. Other duplicate routes can still be overridden:`
            : t('jobPlanner.duplicateRoutesMessage') ||
              `The following routes already exist in today's plan:`}
        </DialogContentText>

        {/* Show executed routes if any */}
        {hasExecutedDuplicates &&
          executedDuplicates &&
          executedDuplicates.length > 0 && (
            <Box sx={{ mt: 2, mb: 2 }}>
              <Typography
                variant="subtitle2"
                sx={{ mb: 1, fontWeight: 'bold', color: 'error.main' }}
              >
                {t('jobPlanner.executedRoutes') || 'Executed Routes:'}
              </Typography>
              {executedDuplicates.map((routeName, index) => (
                <Typography
                  key={`executed-${index}`}
                  variant="body2"
                  sx={{
                    p: 1,
                    bgcolor: 'error.light',
                    color: 'error.contrastText',
                    borderRadius: 1,
                    mb: 1,
                    fontWeight: 'medium',
                  }}
                >
                  • {routeName}
                </Typography>
              ))}
            </Box>
          )}

        {/* Show regular duplicate routes (only if there are non-executed duplicates) */}
        {duplicateRoutes && duplicateRoutes.length > 0 && (
          <Box sx={{ mt: 2, mb: 2 }}>
            <Typography
              variant="subtitle2"
              sx={{ mb: 1, fontWeight: 'bold' }}
            >
              {hasExecutedDuplicates
                ? t('jobPlanner.otherDuplicateRoutes') ||
                  'Other Duplicate Routes:'
                : t('jobPlanner.duplicateRoutes') || 'Duplicate Routes:'}
            </Typography>
            {duplicateRoutes.map((routeName, index) => (
              <Typography
                key={index}
                variant="body2"
                sx={{
                  p: 1,
                  bgcolor: 'warning.light',
                  color: 'warning.contrastText',
                  borderRadius: 1,
                  mb: 1,
                  fontWeight: 'medium',
                }}
              >
                • {routeName}
              </Typography>
            ))}
          </Box>
        )}

        <DialogContentText>
          {hasExecutedDuplicates
            ? t('jobPlanner.executedRoutesConfirmation') ||
              'You cannot override executed routes. Please select different routes or execute the current plan first.'
            : t('jobPlanner.duplicateRoutesConfirmation') ||
              'Do you want to override these existing routes with the new ones?'}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">
          {'Cancel'}
        </Button>
        <Button
          onClick={onConfirm}
          color="primary"
          variant="contained"
          disabled={hasExecutedDuplicates}
          sx={{
            opacity: hasExecutedDuplicates ? 0.6 : 1,
          }}
        >
          {hasExecutedDuplicates
            ? t('jobPlanner.cannotOverride') || 'Cannot Override'
            : t('jobPlanner.override') || 'Override'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

