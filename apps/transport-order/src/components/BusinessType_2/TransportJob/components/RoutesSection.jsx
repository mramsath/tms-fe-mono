import React, { useRef, useState } from 'react';
import { Grid, Typography, Paper, Box } from '@mui/material';
import { StatusIndicators } from '@tms/shared';
import RouteCard from './RouteCard';
import { Calendar } from 'primereact/calendar';

export default function RoutesSection({ routes, onRemoveBranch }) {
  const [selectedStatus, setSelectedStatus] = useState('Morning');
  const calendarRef = useRef(null);
  const [dateRange, setDateRange] = useState(null);

  const statuses = [
    { status: 'All', count: 10 },
    { status: 'Large', count: 5 },
    { status: 'Medium', count: 2 },
    { status: 'Small', count: 3 },
  ];

  const handleStatusClick = (shift) => {
    setSelectedStatus(shift);
  };

  const handleDateRangeChange = (e) => {
    setDateRange(e.value);
    if (e.value && e.value[0] && e.value[1] && calendarRef.current) {
      calendarRef.current.hide();
    }
  };

  return (
    <Paper elevation={2} sx={{ flex: 2.4, p: 2 }}>
      <Box display={'flex'} sx={{ mb: 2 }} justifyContent={'space-between'}>
        <Box display={'flex'} alignItems={'center'}>
          <Typography fontWeight={600} mr={2}>
            Plan Your Route
          </Typography>
          <StatusIndicators
            statuses={statuses}
            selectedStatus={selectedStatus}
            handleStatusClick={handleStatusClick}
          />
        </Box>
        <Box sx={{ width: { xs: '30%', md: 'auto' } }}>
          <Calendar
            ref={calendarRef}
            value={dateRange}
            onChange={handleDateRangeChange}
            selectionMode="range"
            placeholder="Select Date Range"
            showIcon
            dateFormat="yy-mm-dd"
            style={{
              width: '100%',
              borderColor: '#0056b3',
              color: '#0056b3',
              backgroundColor: 'transparent',
            }}
            inputStyle={{ backgroundColor: '#ffffff', color: '#276CB9' }}
          />
        </Box>
      </Box>

      <Grid container spacing={3} sx={{ maxHeight: '65vh', overflowY: 'auto' }}>
        {routes.map((route) => (
          <Grid item xs={12} md={6} key={route.id}>
            <RouteCard
              route={route}
              onRemoveBranch={onRemoveBranch}
              showVehicleRemove={false}
            />
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
}
