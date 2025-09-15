import React from 'react';
import { Paper, Typography, Box, Chip, CircularProgress, Backdrop } from '@mui/material';
import OutletCard from './OutletCard';
import { useTranslation } from 'react-i18next';

export default function OutletsSection({ outlets, availableTransportOrders, outletsLoading, sx }) {
  const { t } = useTranslation('transportOrder');

  console.log('OutletsSection outlets:', outlets);
  
  // Filter outlets to only show those with available transport orders
  const filteredOutlets = outlets.map(outlet => ({
    ...outlet,
    transportOrderDTOS: outlet.transportOrderDTOS.filter(transportOrder => 
      availableTransportOrders.some(available => available.id === transportOrder.id)
    )
  })).filter(outlet => outlet.transportOrderDTOS.length > 0);
  
  // Calculate statistics
  const totalPackages = availableTransportOrders.reduce((sum, order) => sum + (order.packageQty || 0), 0);
  const uniqueBranches = new Set(availableTransportOrders.map(order => order.branchId)).size;
  const uniqueCustomers = new Set(availableTransportOrders.map(order => order.customerId)).size;
  
  return (
    <Paper elevation={2} sx={{ 
      flex: 0.8, 
      p: 2, 
      width: '240px', 
      display: 'flex', 
      flexDirection: 'column', 
      minHeight: 0, 
      height: '100%', 
      overflow: 'hidden',
      ...sx 
    }}>
      <Typography variant="h5" gutterBottom sx={{ flexShrink: 0 }}>
        {t('jobPlanner.outletsAndTransportOrders')}
      </Typography>
      
      {/* Summary Statistics */}
      <Box sx={{ mb: 2, p: 1.5, bgcolor: 'grey.50', borderRadius: 1, flexShrink: 0 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 'medium' }}>
          Summary
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip 
            label={`${availableTransportOrders.length} Orders`} 
            size="small" 
            color="primary" 
            variant="outlined"
          />
          <Chip 
            label={`${totalPackages} Packages`} 
            size="small" 
            color="secondary" 
            variant="outlined"
          />
          <Chip 
            label={`${uniqueBranches} Branches`} 
            size="small" 
            color="info" 
            variant="outlined"
          />
          <Chip 
            label={`${uniqueCustomers} Customers`} 
            size="small" 
            color="success" 
            variant="outlined"
          />
        </Box>
      </Box>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2, flexShrink: 0 }}>
        {t('jobPlanner.dragTransportOrdersToAssign')}
      </Typography>
      
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', position: 'relative', pr: 1 }}>
        {filteredOutlets.length > 0 ? (
          filteredOutlets.map((outlet) => (
            <OutletCard
              key={outlet.id || outlet.locationId}
              outlet={outlet}
              availableTransportOrders={availableTransportOrders}
            />
          ))
        ) : (
          <Box sx={{ 
            textAlign: 'center', 
            py: 3, 
            color: 'text.secondary',
            fontStyle: 'italic'
          }}>
            No transport orders available
          </Box>
        )}
        
        {/* Loading overlay for outlets section only */}
        {outletsLoading && (
          <Backdrop
            open={outletsLoading}
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: (theme) => theme.zIndex.drawer + 1,
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              borderRadius: 1,
            }}
          >
            <CircularProgress color="primary" />
          </Backdrop>
        )}
      </Box>
    </Paper>
  );
}
