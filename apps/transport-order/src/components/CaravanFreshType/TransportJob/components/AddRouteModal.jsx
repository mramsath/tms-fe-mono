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
  FormControlLabel,
  Switch,
  Autocomplete,
  TextField,
  Alert,
} from '@mui/material';
import { LoadingSpinner } from '@tms/shared';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  createRoute,
  getAllRouteswithbranch,
  createRouteSchedule,
  getRouteSchedulesByDate,
  getAllRoutes,
} from '../../../../services/CaravanFreshType/RouteService';
import { getAllVehicles } from '../../../../services/TransportOrderService';
import { formatDateForAPI } from '../../../../utils/dateUtils';
import { getTempRoutes } from '../../../../utils/tempRouteStorage';

const AddRouteModal = ({ open, onClose, onRouteCreated, selectedDate }) => {
  const { t } = useTranslation('transportOrder');
  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [filteredRoutes, setFilteredRoutes] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [loadingRoutes, setLoadingRoutes] = useState(false);
  const [creatingRoute, setCreatingRoute] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState(null); // Track selected route object
  const [hasTempRoutes, setHasTempRoutes] = useState(false); // Track if temp routes exist for today
  const [scheduledVehicleIds, setScheduledVehicleIds] = useState(new Set());

  // Determine initial timeSchedule based on current time
  const getInitialTimeSchedule = () => {
    const now = new Date();
    return now.getHours() < 12 ? 'MORNING' : 'EVENING';
  };

  const validationSchema = Yup.object({
    routeName: Yup.string().trim().required(t('jobPlanner.routeNameRequired')),
    vehicleId: Yup.string().required(t('jobPlanner.vehicleRequired')),
    timeSchedule: Yup.string()
      .oneOf(
        ['MORNING', 'EVENING', 'ON_DEMAND'],
        t('jobPlanner.timeScheduleRequired')
      )
      .required(t('jobPlanner.timeScheduleRequired')),
    active: Yup.boolean(),
  });

  const formik = useFormik({
    initialValues: {
      routeName: '',
      vehicleId: '',
      timeSchedule: getInitialTimeSchedule(),
      active: true,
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
          const existingRoute = routes.find(
            (route) =>
              (route.routeName || route.name) === values.routeName.trim()
          );

          if (existingRoute) {
            routeId = existingRoute.id;
          } else {
            // Create new route first
            const newRouteData = {
              routeName: values.routeName.trim(),
              active: values.active,
            };
            const createdRoute = await createRoute(newRouteData);
            routeId = createdRoute.id;
          }
        }

        // Format selected date to YYYY-MM-DD format using timezone-safe formatting
        // Use selectedDate if provided, otherwise fallback to today
        const dateToUse = selectedDate || new Date();
        const formattedDate = formatDateForAPI(dateToUse);

        // Create route schedule
        const scheduleData = {
          routeId: routeId,
          routeDate: formattedDate,
          vehicleId: parseInt(values.vehicleId),
          routeScheduleTime: values.timeSchedule,
          branchIds: selectedRoute?.branchIds || [], // Include branch IDs from selected route for auto-assignment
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
    },
  });

  // Fetch vehicles and routes when modal opens or selectedDate changes
  useEffect(() => {
    if (open) {
      fetchVehiclesAndRoutesWithSchedules();
      // Check if temporary routes exist for the selected date
      const dateToCheck = selectedDate || new Date();
      const tempRoutes = getTempRoutes(dateToCheck);
      setHasTempRoutes(tempRoutes.length > 0);
    }
  }, [open, selectedDate]);

  const fetchVehiclesAndRoutesWithSchedules = async () => {
    setLoadingVehicles(true);
    setLoadingRoutes(true);
    try {
      // Fetch all vehicles and routes in parallel
      // Use selectedDate if provided, otherwise use today for schedule filtering
      const dateForSchedules = selectedDate || new Date();
      const [vehiclesData, routesData, todaySchedules] = await Promise.all([
        getAllVehicles({ size: 100 }),
        getAllRouteswithbranch({ size: 100 }),
        getRouteSchedulesByDate(dateForSchedules),
      ]);

      // console.log('=== API RESPONSE DEBUG ===');
      // console.log('Vehicles response:', vehiclesData);
      // console.log('Routes response:', routesData);
      // console.log('Today schedules response:', todaySchedules);
      // console.log('==========================');

      // Extract vehicles - handle different response structures
      const allVehicles = Array.isArray(vehiclesData)
        ? vehiclesData
        : vehiclesData?.content ||
          vehiclesData?.data?.content ||
          vehiclesData?.data ||
          [];

      // Extract routes - handle different response structures
      const allRoutes = Array.isArray(routesData)
        ? routesData
        : routesData?.content ||
          routesData?.data?.content ||
          routesData?.data ||
          [];

      // console.log('Extracted vehicles count:', allVehicles.length);
      // console.log('Extracted routes count:', allRoutes.length);

      // Validate that we have arrays
      if (!Array.isArray(allVehicles)) {
        console.error('Vehicles data is not an array:', allVehicles);
      }
      if (!Array.isArray(allRoutes)) {
        console.error('Routes data is not an array:', allRoutes);
      }

      // Extract route IDs that already have schedules for today
      const routeIdsWithSchedules = new Set();
      // Extract vehicle IDs that are already assigned to routes for today
      const vehicleIdsWithSchedules = new Set();

      if (Array.isArray(todaySchedules)) {
        todaySchedules.forEach((schedule) => {
          // Filter route IDs
          if (schedule.routeId) {
            routeIdsWithSchedules.add(schedule.routeId);
          }
          if (schedule.routeDTO && schedule.routeDTO.id) {
            routeIdsWithSchedules.add(schedule.routeDTO.id);
          }

          // Filter vehicle IDs - match the same extraction logic used in RouteScheduleCard
          // From getAllRouteSchedules API response: transportJobDTO.vehicleId is the most common
          const vehicleId =
            schedule.transportJobDTO?.vehicleId ||
            schedule.vehicleId ||
            schedule.vehicle?.id ||
            schedule.vehicleDTO?.id;

          if (vehicleId != null) {
            // Store both string and number versions to handle type mismatches
            vehicleIdsWithSchedules.add(vehicleId);
            vehicleIdsWithSchedules.add(String(vehicleId));
            vehicleIdsWithSchedules.add(Number(vehicleId));
          }
        });
      }

      // Filter out routes that already have schedules for today
      // const availableRoutes = allRoutes.filter(route =>
      //   !routeIdsWithSchedules.has(route.id)
      // );

      // Filter out vehicles that are already assigned to routes for today
      // const availableVehicles = allVehicles.filter(vehicle =>
      //   !vehicleIdsWithSchedules.has(vehicle.id)
      // );
      const availableVehicles = allVehicles;
      // console.log('=== VEHICLE AND ROUTE FILTERING DEBUG ===');
      // console.log('All vehicles:', allVehicles.length);
      // console.log('All routes:', allRoutes.length);
      // console.log(
      //   'Today schedules count:',
      //   Array.isArray(todaySchedules) ? todaySchedules.length : 'Not an array'
      // );
      // console.log('Today schedules data:', todaySchedules);

      // Log detailed vehicle ID extraction
      if (Array.isArray(todaySchedules)) {
        todaySchedules.forEach((schedule, index) => {
          const vehicleId =
            schedule.transportJobDTO?.vehicleId ||
            schedule.vehicleId ||
            schedule.vehicle?.id ||
            schedule.vehicleDTO?.id;
          // console.log(`Schedule ${index}:`, {
          //   'transportJobDTO.vehicleId': schedule.transportJobDTO?.vehicleId,
          //   vehicleId: schedule.vehicleId,
          //   'vehicle.id': schedule.vehicle?.id,
          //   'vehicleDTO.id': schedule.vehicleDTO?.id,
          //   extracted_vehicleId: vehicleId,
          // });
        });
      }

      // console.log(
      //   'Vehicle IDs with schedules:',
      //   Array.from(vehicleIdsWithSchedules)
      // );
      // console.log(
      //   'Route IDs with schedules:',
      //   Array.from(routeIdsWithSchedules)
      // );
      // console.log('Available vehicles (filtered):', availableVehicles.length);
      // console.log('Available routes:', allRoutes.length);
      // console.log(
      //   'Filtered out vehicles:',
      //   allVehicles
      //     .filter((v) => vehicleIdsWithSchedules.has(v.id))
      //     .map((v) => `${v.id}: ${v.name || v.registrationPlate || 'Unnamed'}`)
      // );
      // console.log(
      //   'Available vehicles list:',
      //   availableVehicles.map(
      //     (v) => `${v.id}: ${v.name || v.registrationPlate || 'Unnamed'}`
      //   )
      // );
      // console.log('=======================================');

      setVehicles(allVehicles);
      setFilteredVehicles(availableVehicles);
      setRoutes(allRoutes);
      setFilteredRoutes(allRoutes);
      setScheduledVehicleIds(vehicleIdsWithSchedules);
    } catch (error) {
      console.error('Failed to fetch vehicles, routes and schedules:', error);
      console.error('Error details:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
      });
      // Set empty arrays on error
      setVehicles([]);
      setFilteredVehicles([]);
      setRoutes([]);
      setFilteredRoutes([]);
      setScheduledVehicleIds(new Set());
    } finally {
      setLoadingVehicles(false);
      setLoadingRoutes(false);
    }
  };

  const handleClose = () => {
    if (!creatingRoute) {
      formik.resetForm();
      setVehicles([]);
      setFilteredVehicles([]);
      setRoutes([]);
      setFilteredRoutes([]);
      setSelectedRoute(null);
      // Reset timeSchedule to current time-based value
      formik.setFieldValue('timeSchedule', getInitialTimeSchedule());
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
          boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.12)',
        },
      }}
    >
      <form onSubmit={formik.handleSubmit}>
        <DialogTitle sx={{ p: 3, pb: 2 }}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography variant="h6" fontWeight={600}>
              {t('jobPlanner.assignRoute')}
            </Typography>
            <IconButton
              onClick={handleClose}
              size="small"
              disabled={creatingRoute}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 3, pt: 1 }}>
          {hasTempRoutes && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              {t('jobPlanner.assignRouteWarning')}
            </Alert>
          )}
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
                  const routeName =
                    newValue.routeName ||
                    newValue.name ||
                    `Route ${newValue.id}`;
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
                const matchingRoute = filteredRoutes.find(
                  (route) => (route.routeName || route.name) === newInputValue
                );
                if (!matchingRoute) {
                  setSelectedRoute(null);
                }
              }}
              loading={loadingRoutes}
              disabled={creatingRoute || hasTempRoutes}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={t('jobPlanner.selectRoute')}
                  variant="outlined"
                  fullWidth
                  error={
                    formik.touched.routeName && Boolean(formik.errors.routeName)
                  }
                  helperText={
                    formik.touched.routeName && formik.errors.routeName
                  }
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
                        {/* {loadingRoutes ? <LoadingSpinner variant="dotted-circle" size={20} color="inherit" /> : null} */}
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
                  ? t('jobPlanner.allRoutesAlreadyScheduled') ||
                    'All routes already have schedules for today'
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
              error={
                formik.touched.vehicleId && Boolean(formik.errors.vehicleId)
              }
              variant="outlined"
            >
              <InputLabel>{t('jobPlanner.selectVehicle')}</InputLabel>
              <Select
                name="vehicleId"
                value={formik.values.vehicleId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                label={t('jobPlanner.selectVehicle')}
                disabled={loadingVehicles || creatingRoute || hasTempRoutes}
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
                      <LoadingSpinner
                        variant="dotted-circle"
                        size={16}
                        color="#053E7F"
                      />
                      <Typography variant="body2" color="text.secondary">
                        {t('common.loading')}...
                      </Typography>
                    </Box>
                  </MenuItem>
                ) : filteredVehicles.length === 0 ? (
                  <MenuItem disabled>
                    <Typography variant="body2" color="text.secondary">
                      {vehicles.length > 0
                        ? t('jobPlanner.allVehiclesAlreadyAssigned') ||
                          'All vehicles already assigned for today'
                        : t('jobPlanner.noVehiclesAvailable') ||
                          'No vehicles available'}
                    </Typography>
                  </MenuItem>
                ) : (
                  filteredVehicles.map((vehicle) => {
                    const isScheduled = scheduledVehicleIds.has(vehicle.id);

                    const baseLabel =
                      (vehicle.name && vehicle.name !== 'null'
                        ? vehicle.name
                        : null) ||
                      (vehicle.registrationPlate &&
                      vehicle.registrationPlate !== 'null'
                        ? `Vehicle No: ${vehicle.registrationPlate}`
                        : null) ||
                      (vehicle.id
                        ? `Vehicle ID: ${vehicle.id}`
                        : 'Unnamed Vehicle');

                    const capacity =
                      vehicle.capacity ?? vehicle.vehicleCapacity;
                    const label = capacity
                      ? `${baseLabel} (Capacity: ${capacity})`
                      : baseLabel;

                    return (
                      <MenuItem key={vehicle.id} value={vehicle.id}>
                        {/* Colored dot for availability */}
                        <span
                          style={{
                            display: 'inline-block',
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            backgroundColor: isScheduled ? 'red' : 'green',
                            marginRight: 8,
                          }}
                        ></span>
                        {label}
                      </MenuItem>
                    );
                  })
                )}
              </Select>
              {formik.touched.vehicleId && formik.errors.vehicleId && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ mt: 0.5, ml: 1.5 }}
                >
                  {formik.errors.vehicleId}
                </Typography>
              )}
            </FormControl>

            <FormControl
              fullWidth
              error={
                formik.touched.timeSchedule &&
                Boolean(formik.errors.timeSchedule)
              }
              variant="outlined"
            >
              <InputLabel>{'Time Schedule'}</InputLabel>
              <Select
                name="timeSchedule"
                value={formik.values.timeSchedule}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                label={'Time Schedule'}
                disabled={creatingRoute || hasTempRoutes}
                sx={{
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#1976d2',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#1976d2',
                  },
                }}
              >
                <MenuItem value="MORNING">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="body2">Morning</Typography>
                  </Box>
                </MenuItem>
                <MenuItem value="EVENING">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="body2">Evening</Typography>
                  </Box>
                </MenuItem>
                <MenuItem value="ON_DEMAND">
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="body2">On Demand</Typography>
                  </Box>
                </MenuItem>
              </Select>
              {formik.touched.timeSchedule && formik.errors.timeSchedule && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ mt: 0.5, ml: 1.5 }}
                >
                  {formik.errors.timeSchedule}
                </Typography>
              )}
            </FormControl>

            <FormControlLabel
              control={
                <Switch
                  name="active"
                  checked={formik.values.active}
                  onChange={formik.handleChange}
                  disabled={creatingRoute || hasTempRoutes}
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
            disabled={
              loadingVehicles || loadingRoutes || creatingRoute || hasTempRoutes
            }
            sx={{
              backgroundColor: '#1976d2',
              '&:hover': {
                backgroundColor: '#1565c0',
              },
              ml: 1,
              minWidth: '120px', // Ensure consistent button width
              height: '36px', // Fixed height to prevent expansion
            }}
          >
            {creatingRoute ? (
              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                gap={1}
                sx={{ width: '100%' }}
              >
                {/* <LoadingSpinner variant="dotted-circle" size={16} color="inherit" /> */}
                <Typography
                  variant="button"
                  sx={{ fontSize: '0.875rem', textTransform: 'none' }}
                >
                  {t('jobPlanner.processing')}...
                </Typography>
              </Box>
            ) : (
              <Typography
                variant="button"
                sx={{ fontSize: '0.875rem', textTransform: 'none' }}
              >
                {t('jobPlanner.createRoute')}
              </Typography>
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AddRouteModal;
