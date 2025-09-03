import React from 'react';
import { Paper, Typography, Box, FormControl, Select, MenuItem, FormHelperText, Chip } from '@mui/material';
import OutletCard from './OutletCard';
import { useTranslation } from 'react-i18next';

export default function OutletsSection({ outlets, availableTransportOrders }) {
  const { t } = useTranslation('transportOrder');
  const [dateFilter, setDateFilter] = React.useState('future'); // 'all', 'future', 'today', 'past'

  console.log('OutletsSection outlets:', outlets);
  
  // Filter transport orders based on date filter
  const filterTransportOrdersByDate = (transportOrders) => {
    if (dateFilter === 'all') return transportOrders;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of today
    
    return transportOrders.filter(order => {
      if (!order.deliveryDateFrom) return false;
      
      const deliveryDate = new Date(order.deliveryDateFrom);
      deliveryDate.setHours(0, 0, 0, 0);
      
      switch (dateFilter) {
        case 'future':
          return deliveryDate > today;
        case 'today':
          return deliveryDate.getTime() === today.getTime();
        case 'past':
          return deliveryDate < today;
        default:
          return true;
      }
    });
  };

  // Apply date filter to available transport orders
  const filteredAvailableTransportOrders = filterTransportOrdersByDate(availableTransportOrders);
  
  // Filter outlets to only show those with available transport orders after date filtering
  const filteredOutlets = outlets.map(outlet => ({
    ...outlet,
    transportOrderDTOS: outlet.transportOrderDTOS.filter(transportOrder => 
      filteredAvailableTransportOrders.some(available => available.id === transportOrder.id)
    )
  })).filter(outlet => outlet.transportOrderDTOS.length > 0);

  // Calculate statistics
  const totalPackages = filteredAvailableTransportOrders.reduce((sum, order) => sum + (order.packageQty || 0), 0);
  const uniqueBranches = new Set(filteredAvailableTransportOrders.map(order => order.branchId)).size;
  const uniqueCustomers = new Set(filteredAvailableTransportOrders.map(order => order.customerId)).size;
  
  return (
    <Paper elevation={2} sx={{ flex: 0.8, p: 2, width: '240px' }}>
      <Typography variant="h5" gutterBottom>
        {t('jobPlanner.outletsAndTransportOrders')}
      </Typography>
      
      {/* Summary Statistics */}
      <Box sx={{ mb: 2, p: 1.5, bgcolor: 'grey.50', borderRadius: 1 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 'medium' }}>
          Summary
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip 
            label={`${filteredAvailableTransportOrders.length} Orders`} 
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
      
      {/* Date Filter */}
      <Box sx={{ mb: 2 }}>
        <FormControl size="small" fullWidth>
          <Select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            displayEmpty
            sx={{ fontSize: '0.875rem' }}
          >
            <MenuItem value="all">All Dates</MenuItem>
            <MenuItem value="future">Future Dates Only</MenuItem>
            <MenuItem value="today">Today Only</MenuItem>
            <MenuItem value="past">Past Dates Only</MenuItem>
          </Select>
          <FormHelperText>
            {dateFilter === 'future' && 'Showing transport orders with future delivery dates'}
            {dateFilter === 'today' && 'Showing transport orders for today'}
            {dateFilter === 'past' && 'Showing transport orders with past delivery dates'}
            {dateFilter === 'all' && 'Showing all transport orders'}
          </FormHelperText>
        </FormControl>
      </Box>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {t('jobPlanner.dragTransportOrdersToAssign')}
        {dateFilter !== 'all' && (
          <span style={{ fontWeight: 'bold', color: 'primary.main' }}>
            {' '}({filteredAvailableTransportOrders.length} available)
          </span>
        )}
      </Typography>
      
      <Box sx={{ maxHeight: {lg:'55vh', md:'75vh'}, overflowY: 'auto' }}>
        {filteredOutlets.length > 0 ? (
          filteredOutlets.map((outlet) => (
            <OutletCard
              key={outlet.id || outlet.locationId}
              outlet={outlet}
              availableTransportOrders={filteredAvailableTransportOrders}
            />
          ))
        ) : (
          <Box sx={{ 
            textAlign: 'center', 
            py: 3, 
            color: 'text.secondary',
            fontStyle: 'italic'
          }}>
            No transport orders available for selected date filter
          </Box>
        )}
      </Box>
    </Paper>
  );
}
