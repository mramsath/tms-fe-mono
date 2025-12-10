import React from 'react';
import { Paper, Typography, Box, Chip, Backdrop } from '@mui/material';
import OutletCard from './OutletCard';
import { useTranslation } from 'react-i18next';
import { getTenantColors, LoadingSpinner } from '@tms/shared';

export default function OutletsSection({ outlets, availableTransportOrders, outletsLoading, selectedDate, selectedTime, routeSelectedDate, userEmail, sx }) {
  const { t } = useTranslation('transportOrder');
  const tenantColors = getTenantColors(userEmail);

  console.log('OutletsSection outlets:', outlets);
  console.log('OutletsSection selectedDate:', selectedDate);
  console.log('OutletsSection selectedTime:', selectedTime);
  
  // Helper function to filter transport orders based on date and time
  const filterTransportOrdersByDateTime = (transportOrders) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const normalizedSelectedDate = selectedDate ? new Date(selectedDate) : null;
    if (normalizedSelectedDate) {
      normalizedSelectedDate.setHours(0, 0, 0, 0);
    }
    const isTodayView = !normalizedSelectedDate || normalizedSelectedDate.getTime() === today.getTime();

    // When planning today's job (or no date selected), hide future-dated orders outright
    const transportOrdersForContext = transportOrders.filter((transportOrder) => {
      if (!transportOrder.deliveryDateFrom) return false;
      const deliveryDate = new Date(transportOrder.deliveryDateFrom);
      deliveryDate.setHours(0, 0, 0, 0);
      if (isTodayView && deliveryDate.getTime() > today.getTime()) {
        return false;
      }
      return true;
    });

    if (!selectedDate || !selectedTime) {
      return transportOrdersForContext;
    }

    const selectedDateString = selectedDate.toISOString().split('T')[0]; // YYYY-MM-DD
    const todayString = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    
    // Create start time (selected time)
    const startDateTime = new Date(selectedDate);
    startDateTime.setHours(selectedTime.getHours());
    startDateTime.setMinutes(selectedTime.getMinutes());
    startDateTime.setSeconds(0);
    startDateTime.setMilliseconds(0);
    
    // Create end time (11:00 PM of the same day)
    const endDateTime = new Date(selectedDate);
    endDateTime.setHours(23);
    endDateTime.setMinutes(0);
    endDateTime.setSeconds(0);
    endDateTime.setMilliseconds(0);

    return transportOrdersForContext.filter(transportOrder => {
      if (!transportOrder.deliveryDateFrom) {
        return false;
      }

      const orderDateTime = new Date(transportOrder.deliveryDateFrom);
      const orderDateString = orderDateTime.toISOString().split('T')[0]; // YYYY-MM-DD

      // Rule 1: If the selected date is today, show orders from selected time to end of day (11:00 PM)
      if (selectedDateString === todayString) {
        return orderDateString === todayString && 
               orderDateTime >= startDateTime && 
               orderDateTime <= endDateTime;
      }
      
      // Rule 2: If the selected date is tomorrow or in the future, show all orders for that date
      if (selectedDate > today) {
        return orderDateString === selectedDateString;
      }

      // Rule 3: If the selected date is in the past, show all orders for that date
      return orderDateString === selectedDateString;
    });
  };

  // Filter available transport orders based on date/time rules
  const filteredAvailableOrders = filterTransportOrdersByDateTime(availableTransportOrders);
  
  // Filter outlets to only show those with available transport orders
  const filteredOutlets = outlets.map(outlet => ({
    ...outlet,
    transportOrderDTOS: outlet.transportOrderDTOS.filter(transportOrder => 
      filteredAvailableOrders.some(available => available.id === transportOrder.id)
    )
  })).filter(outlet => outlet.transportOrderDTOS.length > 0);
  
  // Calculate package types with counts
  const getPackageTypeCounts = (orders) => {
    const packageTypeCounts = {};
    
    orders.forEach(order => {
      if (order.packageDTOS && Array.isArray(order.packageDTOS)) {
        order.packageDTOS.forEach(pkg => {
          const packageType = pkg.type || pkg.description || 'Unknown Package';
          const quantity = pkg.packageQty?.parsedValue || pkg.packageQty || 0;
          
          if (packageTypeCounts[packageType]) {
            packageTypeCounts[packageType] += quantity;
          } else {
            packageTypeCounts[packageType] = quantity;
          }
        });
      }
    });
    
    return packageTypeCounts;
  };
  
  // Calculate statistics using filtered transport orders
  const packageTypeCounts = getPackageTypeCounts(filteredAvailableOrders);
  const uniqueBranches = new Set(filteredAvailableOrders.map(order => order.branchId)).size;
  const uniqueCustomers = new Set(filteredAvailableOrders.map(order => order.customerId)).size;
  
  return (
    <Paper elevation={2} sx={{ 
      flex: 0.8, 
      p: { xs: 0.75, sm: 1, md: 1.25 }, 
      width: { xs: '100%', sm: '280px', md: '240px' }, 
      display: 'flex', 
      flexDirection: 'column', 
      minHeight: 0, 
      height: '100%', 
      overflow: 'hidden',
      backgroundColor: tenantColors.cardBackground,
      border: `1px solid ${tenantColors.borderLight}`,
      borderRadius: '16px',
      boxShadow: `0 4px 12px ${tenantColors.shadow}`,
      transition: 'all 0.3s ease',
      ...sx 
    }}>
      <Typography 
        variant="h5" 
        gutterBottom 
        sx={{ 
          flexShrink: 0,
          color: tenantColors.textPrimary,
          transition: 'color 0.3s ease',
          fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' }
        }}
      >
        {t('jobPlanner.outletsOrders')}
      </Typography>
      
      {/* Summary Statistics */}
      <Box sx={{ 
        mb: { xs: 1, sm: 1.5, md: 2 }, 
        p: { xs: 1, sm: 1.25, md: 1.5 }, 
        bgcolor: tenantColors.backgroundTertiary, 
        borderRadius: '12px', 
        flexShrink: 0,
        border: `1px solid ${tenantColors.borderLight}`,
        transition: 'all 0.3s ease'
      }}>
        <Typography 
          variant="body2" 
          sx={{ 
            mb: 1, 
            fontWeight: 'medium',
            color: tenantColors.textMuted,
            transition: 'color 0.3s ease'
          }}
        >
          Summary
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip 
            label={`${filteredAvailableOrders.length} Orders`} 
            size="small" 
            sx={{
              backgroundColor: tenantColors.primary,
              color: 'white',
              border: `1px solid ${tenantColors.primary}`,
              transition: 'all 0.3s ease'
            }}
          />
          {/* Package Types with Counts */}
          {Object.entries(packageTypeCounts).length > 0 ? (
            Object.entries(packageTypeCounts).map(([packageType, count], index) => (
              <Chip 
                key={index}
                label={`${count} ${packageType}`} 
                size="small" 
                sx={{
                  backgroundColor: tenantColors.accent,
                  color: 'white',
                  border: `1px solid ${tenantColors.accent}`,
                  transition: 'all 0.3s ease'
                }}
              />
            ))
          ) : (
            <Chip 
              label="0 Packages" 
              size="small" 
              sx={{
                backgroundColor: tenantColors.accent,
                color: 'white',
                border: `1px solid ${tenantColors.accent}`,
                transition: 'all 0.3s ease'
              }}
            />
          )}
          <Chip 
            label={`${uniqueBranches} Branches`} 
            size="small" 
            sx={{
              backgroundColor: tenantColors.info,
              color: 'white',
              border: `1px solid ${tenantColors.info}`,
              transition: 'all 0.3s ease'
            }}
          />
          <Chip 
            label={`${uniqueCustomers} Customers`} 
            size="small" 
            sx={{
              backgroundColor: tenantColors.success,
              color: 'white',
              border: `1px solid ${tenantColors.success}`,
              transition: 'all 0.3s ease'
            }}
          />
        </Box>
      </Box>
      
      <Typography 
        variant="body2" 
        sx={{ 
          mb: 2, 
          flexShrink: 0,
          color: tenantColors.textMuted,
          transition: 'color 0.3s ease'
        }}
      >
        {t('jobPlanner.dragTransportOrdersToAssign')}
      </Typography>
      
      {/* Date/Time filter info */}
      {selectedDate && selectedTime && (
        <Typography 
          variant="caption" 
          sx={{ 
            mb: 1, 
            flexShrink: 0, 
            fontStyle: 'italic', 
            display: 'block',
            color: tenantColors.textMuted,
            transition: 'color 0.3s ease'
          }}
        >
          {(() => {
            const today = new Date();
            const selectedDateString = selectedDate.toISOString().split('T')[0];
            const todayString = today.toISOString().split('T')[0];
            const timeString = selectedTime.toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit', 
              hour12: true 
            });
            
            if (selectedDateString === todayString) {
              return `Showing orders for today from ${timeString} to 11:00 PM`;
            } else if (selectedDate > today) {
              return `Showing all orders for ${selectedDate.toLocaleDateString()}`;
            } else {
              return `Showing all orders for ${selectedDate.toLocaleDateString()}`;
            }
          })()}
        </Typography>
      )}
      
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', position: 'relative', pr: 1 }}>
        {filteredOutlets.length > 0 ? (
          filteredOutlets.map((outlet) => (
            <OutletCard
              key={outlet.id || outlet.locationId}
              outlet={outlet}
              availableTransportOrders={filteredAvailableOrders}
              userEmail={userEmail}
              selectedDate={routeSelectedDate}
            />
          ))
        ) : (
          <Box sx={{ 
            textAlign: 'center', 
            py: 3, 
            color: tenantColors.textMuted,
            fontStyle: 'italic',
            transition: 'color 0.3s ease'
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
            <LoadingSpinner 
              variant="dotted-circle"
              size={60}
              color={tenantColors.primary}
              message="Loading outlets..."
            />
          </Backdrop>
        )}
      </Box>
    </Paper>
  );
}
