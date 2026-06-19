import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Divider,
  Grid,
  Stack,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { useTranslation } from 'react-i18next';
import { getAllDrivers } from '../../../services/DriverService';
import { LoadingSpinner } from '@tms/shared';
import { assignDriverToVehicle } from '../../../services/VehicleService';

const DriverAssignmentModal = ({ 
  open, 
  onClose, 
  vehicle, 
  onSuccess 
}) => {
  const { t } = useTranslation('vehicle');
  const [drivers, setDrivers] = useState([]);
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState('');

  // Check if vehicle has an assigned driver
  const assignedDriverId = vehicle?.driverDTO?.id || vehicle?.driverId || '';

  // Reset state when modal opens/closes
  useEffect(() => {
    if (open) {
      
      setSelectedDriverId(assignedDriverId);
      setError('');
      fetchDrivers();
    } else {
      setSelectedDriverId('');
      setError('');
    }
  }, [open, vehicle]);

  const fetchDrivers = async () => {
    setLoading(true);
    try {
      const response = await getAllDrivers({ 
        page: 0, 
        size: 1000 // Get all drivers for selection
      });
      // console.log('Raw driver response:', response);
      // console.log('Driver content:', response.content);
      
      // Transform driver data to include a 'name' field for display
      const transformedDrivers = (response.content || []).map(driver => ({
        ...driver,
        name: driver.firstName ? 
          (driver.lastName ? `${driver.firstName} ${driver.lastName}` : driver.firstName) : 
          'Unknown Driver'
      }));
      
      console.log('Transformed drivers:', transformedDrivers);
      
      // If no drivers returned, use the provided driver data as fallback
      if (transformedDrivers.length === 0) {
        console.log('No drivers from API, using fallback data');
        const fallbackDriver = {
          id: 91,
          firstName: "deepika nadula deepika",
          lastName: null,
          name: "deepika nadula deepika",
          gender: "Male",
          bloodGroup: "O+",
          licenseNumber: null,
          primaryPhoneNumber: "+987347432334",
          email: "john.doe@example.com",
          address: "123 Main Street, City",
          vehicleCategories: ["Heavy Truck", "Bus"],
          active: true,
          tenantId: 24
        };
        setDrivers([fallbackDriver]);
      } else {
        setDrivers(transformedDrivers);
      }
    } catch (error) {
      console.error('Error fetching drivers:', error);
      let errorMessage = 'Failed to load drivers. Please try again.';
      if (error.response?.status === 404) {
        errorMessage = 'Driver service not available.';
      } else if (error.response?.status === 403) {
        errorMessage = 'Access denied. Please check your permissions.';
      } else if (error.message) {
        errorMessage = `Error: ${error.message}`;
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignDriver = async () => {
    if (!selectedDriverId) {
      setError('Please select a driver to assign.');
      return;
    }

    setAssigning(true);
    setError('');
let isAssigned = false;
    try {
      if (assignedDriverId  === selectedDriverId){
        isAssigned = false;
      } else {
        isAssigned = true;
      }
      await assignDriverToVehicle(vehicle.id, selectedDriverId, isAssigned);
      
      // Call success callback to refresh vehicle data
      if (onSuccess) {
        onSuccess();
      }
      
      // Close modal
      onClose();
    } catch (error) {
      console.error('Error assigning driver:', error);
      setError(error.response?.data?.message || 'Failed to assign driver. Please try again.');
    } finally {
      setAssigning(false);
    }
  };

  const handleClose = () => {
    if (!assigning) {
      onClose();
    }
  };

  const selectedDriver = drivers.find(
    (driver) => String(driver.id) === String(selectedDriverId)
  );

  const isDriverAssignedElsewhere = (driver) => {
    if (driver.vehicleDTO == null) {
      return false;
    }
    if (vehicle?.id && String(driver.vehicleDTO?.id) === String(vehicle.id)) {
      return false;
    }
    if (assignedDriverId && String(driver.id) === String(assignedDriverId)) {
      return false;
    }
    return true;
  };

  const isSameDriver = assignedDriverId === selectedDriverId;
const isAssigned = Boolean(assignedDriverId);

// Determine the button label
let buttonLabel = "Assign Driver";

if (assigning) {
  buttonLabel = isSameDriver ? "Unassigning..." : "Assigning...";
} else {
  buttonLabel = isSameDriver && isAssigned ? "Unassign Driver" : "Assign Driver";
}

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      disableEscapeKeyDown={assigning}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          bgcolor: '#f5f7fa',
        }}
      >
        <DirectionsCarIcon color="primary" />
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Assign Driver to Vehicle
        </Typography>
        <Button
          aria-label="close"
          onClick={handleClose}
          disabled={assigning}
          sx={{ minWidth: 'auto', p: 1 }}
        >
          <CloseIcon />
        </Button>
      </DialogTitle>

      <DialogContent dividers sx={{ bgcolor: '#f9fbfd' }}>
        {/* Vehicle Information */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
            Vehicle Information
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Vehicle Name
              </Typography>
              <Typography variant="body1" fontWeight={600}>
                {vehicle?.name || 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Registration Plate
              </Typography>
              <Chip
                label={vehicle?.registrationPlate || 'N/A'}
                color="primary"
                variant="filled"
                sx={{ fontWeight: 600 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Model
              </Typography>
              <Typography variant="body1" fontWeight={600}>
                {vehicle?.model || 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="text.secondary">
                Brand
              </Typography>
              <Typography variant="body1" fontWeight={600}>
                {vehicle?.brand || 'N/A'}
              </Typography>
            </Grid>
          </Grid>
        </Box>

        {/* Current Driver Assignment */}
        {vehicle?.driverDTO && (
          <Box sx={{ mb: 3, p: 2, bgcolor: '#e8f5e8', borderRadius: 1 }}>
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
              Currently Assigned Driver
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Driver Name
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {vehicle.driverDTO.firstName} {vehicle.driverDTO.lastName || ''}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Phone Number
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {vehicle.driverDTO.primaryPhoneNumber || 'N/A'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  License Number
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {vehicle.driverDTO.licenseNumber || 'N/A'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Status
                </Typography>
                <Chip
                  label={vehicle.driverDTO.active ? 'Active' : 'Inactive'}
                  color={vehicle.driverDTO.active ? 'success' : 'default'}
                  size="small"
                />
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Driver Selection */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
            Select Driver
          </Typography>
          <Divider sx={{ mb: 2 }} />
          
          {loading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
              <LoadingSpinner variant="dotted-circle" size={20} showMessage={false}/>
              <Typography>Loading drivers...</Typography>
            </Box>
          ) : drivers.length === 0 ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
              <Typography color="text.secondary">No drivers available</Typography>
            </Box>
          ) : (
            <FormControl fullWidth size="medium">
              <InputLabel>Choose a driver</InputLabel>
              <Select
                value={selectedDriverId}
                onChange={(e) => setSelectedDriverId(e.target.value)}
                label="Choose a driver"
                disabled={assigning}
                sx={{
                  '& .MuiSelect-select': {
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  },
                }}
                renderValue={(selected) => {
                  if (!selected) {
                    return (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PersonIcon sx={{ fontSize: 20, color: '#4A4A4A' }} />
                        <Typography color="text.secondary">
                          Select a driver
                        </Typography>
                      </Box>
                    );
                  }
                  
                  const driver = drivers.find((d) => String(d.id) === String(selected));
                  return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <PersonIcon sx={{ fontSize: 20, color: '#276CB9' }} />
                      <Typography fontWeight={500}>
                        {driver?.name || 'Unknown Driver'}
                      </Typography>
                    </Box>
                  );
                }}
              >
                
                {drivers.map((driver) => {
                  const assignedElsewhere = isDriverAssignedElsewhere(driver);

                  return (
                  <MenuItem
                    key={driver.id}
                    value={driver.id}
                    disabled={assignedElsewhere}
                  >
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: '100%' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PersonIcon sx={{ fontSize: 20, color: '#276CB9' }} />
                        <Typography fontWeight={500}>
                          {driver.name}
                        </Typography>
                        {driver.active && (
                          <Chip
                            label="Active"
                            size="small"
                            color="success"
                            sx={{ ml: 1 }}
                          />
                        )}
                      </Box>
                      <Stack direction="row" spacing={1} sx={{ ml: 3, mt: 0.5 }}>
                        {driver.licenseNumber && (
                          <Chip
                            label={`License: ${driver.licenseNumber}`}
                            size="small"
                            variant="outlined"
                            color="info"
                          />
                        )}
                        {driver.primaryPhoneNumber && (
                          <Chip
                            label={`Phone: ${driver.primaryPhoneNumber}`}
                            size="small"
                            variant="outlined"
                            color="secondary"
                          />
                        )}
                        {driver.vehicleCategories && driver.vehicleCategories.length > 0 && (
                          <Chip
                            label={`Vehicle Categories: ${driver.vehicleCategories.join(', ')}`}
                            size="small"
                            variant="outlined"
                            color="primary"
                          />
                        )}
                        {assignedElsewhere && driver.vehicleDTO?.registrationPlate && (
                          <Chip
                            label={`Assigned: ${driver.vehicleDTO.registrationPlate}`}
                            size="small"
                            variant="outlined"
                            color="warning"
                          />
                        )}
                      </Stack>
                    </Box>
                  </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
          )}
        </Box>

        {/* Selected Driver Preview */}
        {selectedDriver && (
          <Box sx={{ mt: 2, p: 2, bgcolor: '#e3f2fd', borderRadius: 1 }}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
              Selected Driver Details:
            </Typography>
            <Grid container spacing={1}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Name: <strong>{selectedDriver.name}</strong>
                </Typography>
              </Grid>
              {selectedDriver.licenseNumber && (
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    License: <strong>{selectedDriver.licenseNumber}</strong>
                  </Typography>
                </Grid>
              )}
              {selectedDriver.primaryPhoneNumber && (
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Phone: <strong>{selectedDriver.primaryPhoneNumber}</strong>
                  </Typography>
                </Grid>
              )}
              {selectedDriver.email && (
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Email: <strong>{selectedDriver.email}</strong>
                  </Typography>
                </Grid>
              )}
              {selectedDriver.gender && (
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Gender: <strong>{selectedDriver.gender}</strong>
                  </Typography>
                </Grid>
              )}
              {selectedDriver.bloodGroup && (
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Blood Group: <strong>{selectedDriver.bloodGroup}</strong>
                  </Typography>
                </Grid>
              )}
              {selectedDriver.vehicleCategories && selectedDriver.vehicleCategories.length > 0 && (
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Vehicle Categories: <strong>{selectedDriver.vehicleCategories.join(', ')}</strong>
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Box>
        )}

        {/* Error Message */}
        {error && (
          <Box sx={{ mt: 2, p: 2, bgcolor: '#ffebee', borderRadius: 1 }}>
            <Typography variant="body2" color="error">
              {error}
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2, bgcolor: '#f5f7fa' }}>
        <Button
          onClick={handleClose}
          disabled={assigning}
          color="inherit"
        >
          Cancel
        </Button>
        <Button
  onClick={handleAssignDriver}
  variant="contained"
  disabled={assigning || !selectedDriverId}
  startIcon={
    assigning
      ? <LoadingSpinner variant="dotted-circle" size={16} showMessage={false} />
      : <PersonIcon />
  }
>
  {buttonLabel}
</Button>

      </DialogActions>
    </Dialog>
  );
};

export default DriverAssignmentModal;
