import React, { useRef, useState, useEffect } from 'react';
import { Grid, Typography, Paper, Box, Button } from '@mui/material';
import { StatusIndicators, OpenFormButton } from '@tms/shared';
import RouteCard from './RouteCard';
import AddRouteModal from './AddRouteModal';
import { Calendar } from 'primereact/calendar';
import { useTranslation } from 'react-i18next';
import { useFormik } from 'formik';
import { updateTransportOrdersOfRoutes } from '../../../../services/CaravanFreshType/RouteService';

export default function RoutesSection({
  routes,
  onRemoveTransportOrder,
  onRouteCreated,
  onDeleteRoute,
  onShowSnackbar, // Add this prop to receive snackbar handler from parent
}) {
  const { t } = useTranslation('transportOrder');
  const [selectedStatus, setSelectedStatus] = useState('Morning');
  const calendarRef = useRef(null);
  const [dateRange, setDateRange] = useState(null);
  const containerRef = useRef(null);
  const [width, setWidth] = useState(272);
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  const handleDeleteRoute = (route) => {
    // Call the parent component's delete handler
    onDeleteRoute?.(route);
  };

  const formik = useFormik({
    initialValues: {
      routes: []
    },
    onSubmit: async (values) => {
      try {
        console.log('Updating all routes with payload:', values);

        await updateTransportOrdersOfRoutes(values.routes);

        // Show success snackbar
        onShowSnackbar?.({
          open: true,
          message: t('jobPlanner.updateAllRoutesSuccess') || 'All routes updated successfully!',
          severity: 'success',
        });

      } catch (error) {
        console.error('Error updating routes:', error);
        
        // Show error snackbar
        onShowSnackbar?.({
          open: true,
          message: t('jobPlanner.updateAllRoutesError') || 'Failed to update routes. Please try again.',
          severity: 'error',
        });
      }
    },
  });

  // Prepare the payload based on current routes
  const prepareRoutesPayload = () => {
    console.log('Preparing routes payload from:', routes);
    const routesPayload = routes.map(route => ({
      routeId: route.id || route.routeId,
      transportIds: route.transportIds || route.transportOrderDTOS?.map(transportOrder => transportOrder.id) || [] // Changed from branchIds to transportIds
    }));

    formik.setFieldValue('routes', routesPayload);
    return routesPayload;
  };

  const handleUpdateAllRoutes = () => {
    const payload = prepareRoutesPayload();
    console.log('Prepared payload:', { routes: payload });

    // Submit the form with the prepared payload
    formik.setFieldValue('routes', payload);
    formik.submitForm();
  };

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
          <Button
            variant="contained"
            color="primary"
            onClick={handleUpdateAllRoutes}
            sx={{
              mr: 1,
              minWidth: '140px',
              fontSize: { xs: "9px", md: "12px" }
            }}
          >
            {t('jobPlanner.updateAllRoutes') || 'Update all routes'}
          </Button>
          <OpenFormButton
            label={t('jobPlanner.createRoute')}
            onClick={() => setIsModalOpen(true)}
          />
        </Box>
      </Box>

      <Grid container spacing={2} sx={{ maxHeight: { lg: '65vh', md: '77vh' }, overflowY: 'auto' }}>
        {routes.map((route) => (
          <Grid item xs={12} sm={6} md={4} lg={4} key={route.id}>
            <RouteCard
              route={route}
              onRemoveTransportOrder={onRemoveTransportOrder}
              onDeleteRoute={handleDeleteRoute}
              onShowSnackbar={onShowSnackbar} // Add this missing prop
              width={width}
            />
          </Grid>
        ))}
      </Grid>

      <AddRouteModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onRouteCreated={onRouteCreated}
      />
    </Paper>
  );
}
