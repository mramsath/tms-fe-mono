import React from 'react';
import { Paper, Typography, Box } from '@mui/material';
import OutletCard from './OutletCard';
import { useTranslation } from 'react-i18next';

export default function OutletsSection({ outlets, availableTransportOrders }) {
  const { t } = useTranslation('transportOrder');

  console.log('OutletsSection outlets:', outlets);
  
  return (
    <Paper elevation={2} sx={{ flex: 0.8, p: 2, width: '240px' }}>
      <Typography variant="h5" gutterBottom>
        {t('jobPlanner.outletsAndTransportOrders')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {t('jobPlanner.dragTransportOrdersToAssign')}
      </Typography>
      <Box sx={{ maxHeight: {lg:'55vh', md:'75vh'}, overflowY: 'auto' }}>
        {outlets.map((outlet) => (
          <OutletCard
            key={outlet.id || outlet.locationId}
            outlet={outlet}
            availableTransportOrders={availableTransportOrders}
          />
        ))}
      </Box>
    </Paper>
  );
}
