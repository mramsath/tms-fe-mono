import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Box,
  Typography,
  IconButton,
  CircularProgress,
  FormControlLabel,
  Switch,
  Autocomplete,
  TextField
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { getAllVehicles, createRoute, getAllRoutes, createRouteSchedule, getRouteSchedulesByDate } from '../../../../services/CaravanFreshType/RouteService';
import { formatDateForAPI } from '../../../../utils/dateUtils';

const AddRouteModal = ({ open, onClose, onRouteCreated }) => {
  const { t } = useTranslation('transportOrder');
  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [filteredRoutes, setFilteredRoutes] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [loadingRoutes, setLoadingRoutes] = useState(false);
  const [creatingRoute, setCreatingRoute] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState(null); // Track selected route object

  const validationSchema = Yup.object({
    routeName: Yup.string()
      .trim()
      .required(t('jobPlanner.routeNameRequired')),
    vehicleId: Yup.string()
      .required(t('jobPlanner.vehicleRequired')),
    active: Yup.boolean()
  });

  const formik = useFormik({
    initialValues: {
      routeName: '',
      vehicleId: '',
      active: true
    },
    validationSchema,
    onSubmit: async (values) => {
      setCreatingRoute(true);
      try {
        // Check if the route name matches an existing route
        let routeId;
        
        if (selectedRoute && selectedRoute.id) {
          // Use existing route ID from selected route
          routeId = selectedRoute.id;
        } else {
          // Check if typed name matches existing route (search in all routes, not just filtered)
          const existingRoute = routes.find(route => 
            (route.routeName || route.name) === values.routeName.trim()
          );
          
          if (existingRoute) {
            routeId = existingRoute.id;
          } else {
            // Create new route first
            const newRouteData = {
              routeName: values.routeName.trim(),
              active: values.active
            };
            const createdRoute = await createRoute(newRouteData);
            routeId = createdRoute.id;
          }
        }

        // Format current date to YYYY-MM-DD format using timezone-safe formatting
        const formattedDate = formatDateForAPI(new Date());

        // Create route schedule
        const scheduleData = {
          routeId: routeId,
          routeDate: formattedDate,
          vehicleId: parseInt(values.vehicleId),
          branchIds: [] // Empty for now, can be populated later
        };

        const createdSchedule = await createRouteSchedule(scheduleData);
        console.log('Route schedule created successfully:', createdSchedule);

        // Call callback if provided to refresh routes in parent component
        if (onRouteCreated) {
          onRouteCreated(createdSchedule);
        }

        handleClose();
      } catch (error) {
        console.error('Failed to create route schedule:', error);
        // You might want to show a toast/snackbar here
        // For now, we'll just log the error
      } finally {
        setCreatingRoute(false);
      }
    }
  });

  // Fetch vehicles when modal opens
  useEffect(() => {
    if (open) {
      fetchVehicles();
      fetchRoutesAndSchedules();
    }
  }, [open]);

  const fetchVehicles = async () => {
    setLoadingVehicles(true);
    try {
      const vehiclesData = await getAllVehicles({ size: 100 });
      setVehicles(vehiclesData.content || []);
    } catch (error) {
      console.error('Failed to fetch vehicles:', error);
      setVehicles([]);
    } finally {
      setLoadingVehicles(false);
    }
  };

  const fetchRoutesAndSchedules = async () => {
    setLoadingRoutes(true);
    try {
      // Fetch all routes
      const routesData = await getAllRoutes({ size: 100 });
      const allRoutes = routesData.content || [];
      
      // Fetch today's route schedules to filter out duplicate routes
      const today = new Date();
      const todaySchedules = await getRouteSchedulesByDate(today);
      
      // Extract route IDs that already have schedules for today
      const routeIdsWithSchedules = new Set();
      if (Array.isArray(todaySchedules)) {
        todaySchedules.forEach(schedule => {
          if (schedule.routeId) {
            routeIdsWithSchedules.add(schedule.routeId);
          }
          // Handle different response structures
          if (schedule.routeDTO && schedule.routeDTO.id) {
            routeIdsWithSchedules.add(schedule.routeDTO.id);
          }
        });
      }
      
      // Filter out routes that already have schedules for today
      const availableRoutes = allRoutes.filter(route => 
        !routeIdsWithSchedules.has(route.id)
      );
      
      console.log('All routes:', allRoutes.length);
      console.log('Today schedules:', todaySchedules);
      console.log('Route IDs with schedules:', Array.from(routeIdsWithSchedules));
      console.log('Available routes (filtered):', availableRoutes.length);
      
      setRoutes(allRoutes);
      setFilteredRoutes(availableRoutes);
    } catch (error) {
      console.error('Failed to fetch routes and schedules:', error);
      setRoutes([]);
      setFilteredRoutes([]);
    } finally {
      setLoadingRoutes(false);
    }
  };

  const handleClose = () => {
    if (!creatingRoute) {
      formik.resetForm();
      setVehicles([]);
      setRoutes([]);
      setFilteredRoutes([]);
      setSelectedRoute(null);
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.12)'
        }
      }}
    >
      <form onSubmit={formik.handleSubmit}>
        <DialogTitle sx={{ p: 3, pb: 2 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" fontWeight={600}>
              {t('jobPlanner.assignRoute')}
            </Typography>
            <IconButton onClick={handleClose} size="small" disabled={creatingRoute}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 3, pt: 1 }}>
          <Box display="flex" flexDirection="column" gap={3} pt={2}>
            <Autocomplete
              freeSolo
              options={filteredRoutes}
              getOptionLabel={(option) => {
                // Handle both string (when user types) and object (when selecting from dropdown)
                if (typeof option === 'string') {
                  return option;
                }
                return option.routeName || option.name || `Route ${option.id}`;
              }}
              value={formik.values.routeName}
              onChange={(event, newValue) => {
                if (typeof newValue === 'string') {
                  formik.setFieldValue('routeName', newValue);
                  setSelectedRoute(null); // Clear selected route when typing
                } else if (newValue) {
                  const routeName = newValue.routeName || newValue.name || `Route ${newValue.id}`;
                  formik.setFieldValue('routeName', routeName);
                  setSelectedRoute(newValue); // Store the selected route object
                } else {
                  formik.setFieldValue('routeName', '');
                  setSelectedRoute(null);
                }
              }}
              onInputChange={(event, newInputValue) => {
                formik.setFieldValue('routeName', newInputValue);
                // If user is typing and input doesn't match any existing route, clear selectedRoute
                const matchingRoute = filteredRoutes.find(route => 
                  (route.routeName || route.name) === newInputValue
                );
                if (!matchingRoute) {
                  setSelectedRoute(null);
                }
              }}
              loading={loadingRoutes}
              disabled={creatingRoute}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={t('jobPlanner.selectRoute')}
                  variant="outlined"
                  fullWidth
                  error={formik.touched.routeName && Boolean(formik.errors.routeName)}
                  helperText={formik.touched.routeName && formik.errors.routeName}
                  onBlur={formik.handleBlur}
                  name="routeName"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '&:hover fieldset': {
                        borderColor: '#1976d2',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#1976d2',
                      },
                    },
                  }}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loadingRoutes ? <CircularProgress color="inherit" size={20} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
              renderOption={(props, option) => (
                <Box component="li" {...props}>
                  {option.routeName || option.name || `Route ${option.id}`}
                </Box>
              )}
              noOptionsText={
                filteredRoutes.length === 0 && routes.length > 0 
                  ? t('jobPlanner.allRoutesAlreadyScheduled') || 'All routes already have schedules for today'
                  : t('noRoutesAvailable') || 'No routes available'
              }
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#1976d2',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#1976d2',
                  },
                },
              }}
            />

            <FormControl
              fullWidth
              error={formik.touched.vehicleId && Boolean(formik.errors.vehicleId)}
              variant="outlined"
            >
              <InputLabel>{t('jobPlanner.selectVehicle')}</InputLabel>
              <Select
                name="vehicleId"
                value={formik.values.vehicleId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                label={t('jobPlanner.selectVehicle')}
                disabled={loadingVehicles || creatingRoute}
                sx={{
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#1976d2',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#1976d2',
                  },
                }}
              >
                {loadingVehicles ? (
                  <MenuItem disabled>
                    <Box display="flex" alignItems="center" gap={1}>
                      <CircularProgress size={16} />
                      <Typography variant="body2" color="text.secondary">
                        {t('common.loading')}...
                      </Typography>
                    </Box>
                  </MenuItem>
                ) : vehicles.length === 0 ? (
                  <MenuItem disabled>
                    <Typography variant="body2" color="text.secondary">
                      {t('jobPlanner.noVehiclesAvailable')}
                    </Typography>
                  </MenuItem>
                ) : (
                  vehicles.map((vehicle) => (
                    <MenuItem key={vehicle.id} value={vehicle.id}>
                      {(vehicle.name && vehicle.name !== "null" ? `vehicle name: ${vehicle.name}` : null) ||
                        (vehicle.registrationPlate && vehicle.registrationPlate !== "null" ? `vehicle No:${vehicle.registrationPlate}` : null) ||
                        (vehicle.id ? `Vehicle id: ${vehicle.id}` : "Unnamed Vehicle")}
                    </MenuItem>
                  ))
                )}
              </Select>
              {formik.touched.vehicleId && formik.errors.vehicleId && (
                <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                  {formik.errors.vehicleId}
                </Typography>
              )}
            </FormControl>

            <FormControlLabel
              control={
                <Switch
                  name="active"
                  checked={formik.values.active}
                  onChange={formik.handleChange}
                  disabled={creatingRoute}
                  color="primary"
                />
              }
              label={t('jobPlanner.activeRoute')}
              sx={{
                '& .MuiFormControlLabel-label': {
                  fontSize: '0.875rem',
                  fontWeight: 500,
                },
              }}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 2 }}>
          <Button
            type="button"
            onClick={handleClose}
            variant="outlined"
            disabled={creatingRoute}
            sx={{
              borderColor: '#e0e0e0',
              color: '#666',
              '&:hover': {
                borderColor: '#ccc',
                backgroundColor: '#f5f5f5',
              },
            }}
          >
            {t('actions.cancel')}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loadingVehicles || loadingRoutes || creatingRoute}
            sx={{
              backgroundColor: '#1976d2',
              '&:hover': {
                backgroundColor: '#1565c0',
              },
              ml: 1,
            }}
          >
            {creatingRoute ? (
              <Box display="flex" alignItems="center" gap={1}>
                <CircularProgress size={16} color="inherit" />
                {t('jobPlanner.processing')}...
              </Box>
            ) : (
              t('jobPlanner.createRoute')
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AddRouteModal;