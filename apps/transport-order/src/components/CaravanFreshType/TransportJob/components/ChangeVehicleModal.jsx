import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Box,
  Alert,
  CircularProgress,
} from '@mui/material';
import { LocalShipping, Info } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

export default function ChangeVehicleModal({
  open,
  onClose,
  route,
  vehicles = [],
  onVehicleChange,
  loading = false,
  assignedVehicleIds = new Set(), // Add assigned vehicle IDs to filter out assigned vehicles
}) {
  const assignedVehicleSet = new Set(assignedVehicleIds);

  const { t } = useTranslation('transportOrder');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  // Get current vehicle ID from route
  const getCurrentVehicleId = useCallback(() => {
    return route?.vehicleId || route?.transportJobDTO?.vehicleId || null;
  }, [route]);

  // Initialize selected vehicle when modal opens
  useEffect(() => {
    if (open && route) {
      const currentVehicleId = getCurrentVehicleId();
      setSelectedVehicleId(currentVehicleId || '');
      
      // Find and set the current vehicle details
      if (currentVehicleId && vehicles.length > 0) {
        const vehicle = vehicles.find(v => v.id === currentVehicleId);
        setSelectedVehicle(vehicle || null);
      }
    }
  }, [open, route, vehicles, getCurrentVehicleId]);

  // Handle vehicle selection change
  const handleVehicleChange = (event) => {
    const vehicleId = event.target.value;
    setSelectedVehicleId(vehicleId);
    
    // Find and set the selected vehicle details
    const vehicle = vehicles.find(v => v.id === vehicleId);
    setSelectedVehicle(vehicle || null);
  };

  // Handle update button click
  const handleUpdate = () => {
    if (!selectedVehicleId) {
      return;
    }

    onVehicleChange(selectedVehicleId, selectedVehicle);
  };

  // Handle cancel
  const handleCancel = () => {
    setSelectedVehicleId('');
    setSelectedVehicle(null);
    onClose();
  };

  // Get route name
  const getRouteName = () => {
    return route?.routeDTO?.routeName || route?.routeName || route?.name || 'Route';
  };

  // Get current vehicle name (using same display logic as AddRouteModal)
  const getCurrentVehicleName = () => {
    const vehicleName = route?.transportJobDTO?.vehicleName;
    const vehicleRegistration = route?.transportJobDTO?.vehicleRegistration;
    const vehicleCapacity = route?.transportJobDTO?.vehicleCapacity || route?.vehicleCapacity;
    
    const baseLabel = vehicleName || 
                      (vehicleRegistration ? `vehicle No:${vehicleRegistration}` : null) ||
                      route?.vehicleName || 
                      'No vehicle assigned';
    
    // Add capacity if available and vehicle is assigned
    if (baseLabel !== 'No vehicle assigned' && vehicleCapacity !== undefined && vehicleCapacity !== null && vehicleCapacity !== '') {
      return `${baseLabel} (Capacity: ${vehicleCapacity})`;
    }
    
    return baseLabel;
  };

  // Calculate total items in route
  const getTotalItems = () => {
    const transportOrders = route?.transportJobDTO?.transportOrders || 
                           route?.transportOrderDTOS || 
                           [];
    
    return transportOrders.reduce((total, order) => {
      if (order.packageDTOS && Array.isArray(order.packageDTOS)) {
        return total + order.packageDTOS.reduce((sum, pkg) => sum + (pkg.packageQty || 0), 0);
      }
      return total;
    }, 0);
  };

  const totalItems = getTotalItems();
  const currentVehicleId = getCurrentVehicleId();
  const isVehicleChanged = selectedVehicleId && selectedVehicleId !== currentVehicleId;

  return (
    <Dialog 
      open={open} 
      onClose={handleCancel}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <LocalShipping color="primary" />
          <Typography variant="h6">
            {t('jobPlanner.changeVehicle') || 'Change Vehicle'}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        {/* Route Information */}
        <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2, border: '1px solid', borderColor: 'grey.200' }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ fontWeight: 600 }}>
            Route Information
          </Typography>
          <Typography variant="body1" fontWeight="medium" gutterBottom sx={{ color: 'primary.main', fontSize: '1rem' }}>
            {getRouteName()}
          </Typography>
          <Box display="flex" flexDirection="column" gap={0.5} sx={{ mt: 1.5 }}>
            <Box display="flex" alignItems="center" gap={1}>
              <Typography variant="body2" color="text.secondary" sx={{ minWidth: '100px', fontWeight: 500 }}>
                Total Items:
              </Typography>
              <Typography variant="body2" fontWeight="medium" color="primary.main">
                {totalItems}
              </Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Typography variant="body2" color="text.secondary" sx={{ minWidth: '100px', fontWeight: 500 }}>
                Current Vehicle:
              </Typography>
              <Typography variant="body2" fontWeight="medium">
                {getCurrentVehicleName()}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Current Vehicle Capacity Info */}
        {selectedVehicle && (
          <Alert 
            severity={totalItems > (selectedVehicle.capacity || 0) ? 'warning' : 'info'}
            icon={<Info />}
            sx={{ mb: 2 }}
          >
            {totalItems > (selectedVehicle.capacity || 0) ? (
              <>
                <strong>Warning:</strong> Selected vehicle capacity ({selectedVehicle.capacity || 0}) 
                is less than total items ({totalItems}). Route will be overloaded.
              </>
            ) : (
              <>
                Vehicle capacity: {selectedVehicle.capacity || 0} items. 
                Available space: {(selectedVehicle.capacity || 0) - totalItems} items.
              </>
            )}
          </Alert>
        )}

        {/* Vehicle Selection */}
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel id="vehicle-select-label">
            {t('jobPlanner.selectVehicle') || 'Select Vehicle'}
          </InputLabel>
          <Select
            labelId="vehicle-select-label"
            value={selectedVehicleId}
            onChange={handleVehicleChange}
            label={t('jobPlanner.selectVehicle') || 'Select Vehicle'}
            disabled={loading || vehicles.length === 0}
            sx={{
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: '#1976d2',
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: '#1976d2',
              },
            }}
          >
            <MenuItem value="">
              <em>Select a vehicle</em>
            </MenuItem>
            {vehicles.map((vehicle) => (
              <MenuItem 
                key={vehicle.id} 
                value={vehicle.id}
                disabled={assignedVehicleSet.has(vehicle.id)}
              >
                {(() => {
                  // Use same display logic as AddRouteModal for consistency
                  const baseLabel =
                    (vehicle.name && vehicle.name !== "null" ? vehicle.name : null) ||
                    (vehicle.registrationPlate && vehicle.registrationPlate !== "null" ? `vehicle No:${vehicle.registrationPlate}` : null) ||
                    (vehicle.registrationNo && vehicle.registrationNo !== "null" ? `vehicle No:${vehicle.registrationNo}` : null) ||
                    (vehicle.vehicleName && vehicle.vehicleName !== "null" ? vehicle.vehicleName : null) ||
                    (vehicle.id ? `Vehicle id: ${vehicle.id}` : "Unnamed Vehicle");
                  
                  const capacity = vehicle.capacity ?? vehicle.vehicleCapacity;
                  
                  return capacity !== undefined && capacity !== null && capacity !== ''
                    ? `${baseLabel}  (Capacity: ${capacity})`
                    : baseLabel;
                })()}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {vehicles.length === 0 && (
          <Alert severity="warning">
            No vehicles available. Please add vehicles before changing.
          </Alert>
        )}

        {isVehicleChanged && selectedVehicle && (
          <Alert severity="success" sx={{ mt: 2 }}>
            Vehicle will be changed from <strong>{getCurrentVehicleName()}</strong> to{' '}
            <strong>
              {(() => {
                const baseLabel =
                  (selectedVehicle.name && selectedVehicle.name !== "null" ? selectedVehicle.name : null) ||
                  (selectedVehicle.registrationPlate && selectedVehicle.registrationPlate !== "null" ? `vehicle No:${selectedVehicle.registrationPlate}` : null) ||
                  (selectedVehicle.registrationNo && selectedVehicle.registrationNo !== "null" ? `vehicle No:${selectedVehicle.registrationNo}` : null) ||
                  (selectedVehicle.vehicleName && selectedVehicle.vehicleName !== "null" ? selectedVehicle.vehicleName : null) ||
                  'Selected Vehicle';
                
                const capacity = selectedVehicle.capacity ?? selectedVehicle.vehicleCapacity;
                
                return capacity !== undefined && capacity !== null && capacity !== ''
                  ? `${baseLabel} (Capacity: ${capacity})`
                  : baseLabel;
              })()}
            </strong>
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button 
          onClick={handleCancel} 
          color="inherit"
          disabled={loading}
        >
          Cancel
        </Button>
        <Button 
          onClick={handleUpdate}
          variant="contained"
          color="primary"
          disabled={!selectedVehicleId || !isVehicleChanged || loading}
          startIcon={loading ? <CircularProgress size={20} /> : <LocalShipping />}
        >
          {loading ? 'Updating...' : 'Update Vehicle'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

