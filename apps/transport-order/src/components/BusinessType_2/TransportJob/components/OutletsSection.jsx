import React from 'react';
import { Paper, Typography, Box } from '@mui/material';
import OutletCard from './OutletCard';
import { useTranslation } from 'react-i18next';

export default function OutletsSection({ outlets, availableBranches }) {
  const { t } = useTranslation('transportOrder');
  return (
    <Paper elevation={2} sx={{ flex: 0.6, p: 2 }}>
      <Typography variant="h5" gutterBottom>
        {t('jobPlanner.outletsAndBranches')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {t('jobPlanner.dragBranchesToAssign')}
      </Typography>
      <Box sx={{ maxHeight: '60vh', overflowY: 'auto' }}>
        {outlets.map((outlet) => (
          <OutletCard
            key={outlet.id}
            outlet={outlet}
            availableBranches={availableBranches}
          />
        ))}
      </Box>
    </Paper>
  );
}
