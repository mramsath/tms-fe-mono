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

export default function PreviousWeekDialog({
  open,
  onClose,
  onConfirm,
  previousWeekDate,
}) {
  const { t } = useTranslation('transportOrder');

  // Helper function to format date for display (e.g., "Nov 5th")
  const formatDateForDisplay = (date) => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[date.getMonth()];
    const day = date.getDate();
    
    // Add ordinal suffix (st, nd, rd, th)
    const getOrdinalSuffix = (day) => {
      if (day > 3 && day < 21) return 'th';
      switch (day % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
      }
    };
    
    return `${month} ${day}${getOrdinalSuffix(day)}`;
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {t('jobPlanner.previousWeekConfirmTitle') || 'Get Previous Week Schedule'}
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          {t('jobPlanner.previousWeekConfirmMessage', {
            date: formatDateForDisplay(previousWeekDate),
            dayOfWeek: previousWeekDate.toLocaleDateString('en-US', { weekday: 'long' })
          }) ||
            `Are you sure you want to load the schedule from ${formatDateForDisplay(previousWeekDate)} (${previousWeekDate.toLocaleDateString('en-US', { weekday: 'long' })})? This will create new routes for today based on the previous week's schedule.`}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          {t('jobPlanner.cancel') || 'Cancel'}
        </Button>
        <Button onClick={onConfirm} color="primary" variant="contained">
          {t('jobPlanner.confirm') || 'Confirm'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

