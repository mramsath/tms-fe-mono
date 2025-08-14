import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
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
  Switch
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { getAllVehicles, createRoute } from '../../../../services/CaravanFreshType/RouteService';

const AddRouteModal = ({ open, onClose, onRouteCreated }) => {
  const { t } = useTranslation('transportOrder');
  const [vehicles, setVehicles] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [creatingRoute, setCreatingRoute] = useState(false);

  const validationSchema = Yup.object({
    routeName: Yup.string()
      .trim()
      .required(t('jobPlanner.routeNameRequired')),
    description: Yup.string()
      .trim()
      .max(500, t('jobPlanner.descriptionTooLong'))
      .optional(),
    vehicleId: Yup.string()
      .required(t('jobPlanner.vehicleRequired')),
    capacity: Yup.number()
      .min(1, t('jobPlanner.capacityMinimum'))
      .max(10000, t('jobPlanner.capacityMaximum'))
      .required(t('jobPlanner.capacityRequired')),
    active: Yup.boolean()
  });

  const formik = useFormik({
    initialValues: {
      routeName: '',
      description: '',
      vehicleId: '',
      capacity: '',
      active: true
    },
    validationSchema,
    onSubmit: async (values) => {
      setCreatingRoute(true);
      try {
        const routeData = {
          routeName: values.routeName.trim(),
          description: values.description.trim(),
          vehicleId: values.vehicleId,
          capacity: parseInt(values.capacity),
          active: values.active
        };
        
        const createdRoute = await createRoute(routeData);
        console.log('Route created successfully:', createdRoute);
        
        // Call callback if provided to refresh routes in parent component
        if (onRouteCreated) {
          onRouteCreated(createdRoute);
        }
        
        handleClose();
      } catch (error) {
        console.error('Failed to create route:', error);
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

  const handleClose = () => {
    if (!creatingRoute) {
      formik.resetForm();
      setVehicles([]);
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
              {t('jobPlanner.createNewRoute')}
            </Typography>
            <IconButton onClick={handleClose} size="small" disabled={creatingRoute}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 3, pt: 1 }}>
          <Box display="flex" flexDirection="column" gap={3} pt={2}>
            <TextField
              fullWidth
              name="routeName"
              label={t('jobPlanner.routeName')}
              value={formik.values.routeName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.routeName && Boolean(formik.errors.routeName)}
              helperText={formik.touched.routeName && formik.errors.routeName}
              disabled={creatingRoute}
              variant="outlined"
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
            />

            <TextField
              fullWidth
              name="description"
              label={t('jobPlanner.description')}
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.description && Boolean(formik.errors.description)}
              helperText={formik.touched.description && formik.errors.description}
              disabled={creatingRoute}
              variant="outlined"
              multiline
              rows={3}
              placeholder={t('jobPlanner.descriptionPlaceholder')}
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
                      {vehicle.name + ' : ' + vehicle.registrationPlate || `Vehicle ${vehicle.id}`}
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

            <TextField
              fullWidth
              name="capacity"
              label={t('jobPlanner.capacity')}
              type="number"
              value={formik.values.capacity}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.capacity && Boolean(formik.errors.capacity)}
              helperText={formik.touched.capacity && formik.errors.capacity}
              disabled={creatingRoute}
              variant="outlined"
              placeholder={t('jobPlanner.capacityPlaceholder')}
              inputProps={{ min: 1, max: 10000 }}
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
            />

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
            disabled={loadingVehicles || creatingRoute}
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
                {t('jobPlanner.creating')}...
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