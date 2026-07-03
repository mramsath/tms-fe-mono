import React from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

export default function UnassignedDriverRoutesDialog({
  open,
  onClose,
  routes = [],
}) {
  const { t } = useTranslation('transportOrder');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>
        {t('jobPlanner.unassignedDriverDialogTitle') ||
          'Driver assignment required'}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t('jobPlanner.unassignedDriverDialogMessage') ||
            'These routes cannot be executed because the assigned vehicle does not have a driver. Please assign a driver before continuing.'}
        </Typography>

        <List dense disablePadding>
          {routes.map((route) => (
            <ListItem key={`${route.scheduleId}-${route.vehicleLabel}`} disableGutters>
              <ListItemText
                primary={route.routeName}
                secondary={
                  t('jobPlanner.unassignedDriverVehicleMessage', {
                    vehicle: route.vehicleLabel,
                    defaultValue: `Vehicle ${route.vehicleLabel} does not have a driver assigned.`,
                  })
                }
              />
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="contained" onClick={onClose}>
          {t('jobPlanner.unassignedDriverDialogClose') || 'OK'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
