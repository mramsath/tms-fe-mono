import React, { useRef, useState, useEffect } from 'react';
import { Grid, Typography, Paper, Box } from '@mui/material';
import { StatusIndicators } from '@tms/shared';
import RouteCard from './RouteCard';
import { Calendar } from 'primereact/calendar';
import { useTranslation } from 'react-i18next';

export default function RoutesSection({ routes, onRemoveBranch }) {
  const { t } = useTranslation('transportOrder');
  const [selectedStatus, setSelectedStatus] = useState('Morning');
  const calendarRef = useRef(null);
  const [dateRange, setDateRange] = useState(null);
  const containerRef = useRef(null);
  const [width, setWidth] = useState(272);

  const statuses = [
    { status: t('jobPlanner.all'), count: 10 },
    { status: t('jobPlanner.large'), count: 5 },
    { status: t('jobPlanner.medium'), count: 2 },
    { status: t('jobPlanner.small'), count: 3 },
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

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const width = containerRef.current.offsetWidth;
        if (width < 520) {
          setWidth(400);
        } else if (width < 645) {
          setWidth(250);
        } else if (width < 900) {
          setWidth(300);
        } else if (width < 1200) {
          setWidth(250);
        } else {
          setWidth(270);
        }
      }
    };

    const resizeObserver = new ResizeObserver(updateWidth);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Initial calculation
    updateWidth();

    return () => {
      if (containerRef.current) {
        resizeObserver.unobserve(containerRef.current);
      }
    };
  }, []);

  return (
    <Paper elevation={2} sx={{ flex: 2.2, p: 2 }} ref={containerRef}>
      <Box display={'flex'} sx={{ mb: 2 }} justifyContent={'space-between'}>
        <Box display={'flex'} alignItems={'center'}>
          <Typography fontWeight={600} mr={2}>
            {t('jobPlanner.planYourRoute')}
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
            placeholder={t('jobPlanner.selectDateRange')}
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

      <Grid container spacing={2} sx={{ maxHeight: {lg:'65vh', md:'77vh'}, overflowY: 'auto' }}>
        {routes.map((route) => (
          <Grid item xs={12} sm={6} md={4} lg={4} key={route.id}>
            <RouteCard
              route={route}
              onRemoveBranch={onRemoveBranch}
              showVehicleRemove={false}
              width={width}
            />
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
}
