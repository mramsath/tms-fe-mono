import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { LoadingSpinner, SnackbarComponentMUI } from '@tms/shared';
import {
  assignDriverToVehicle,
  formatDriverDisplayName,
  formatVehicleDisplayName,
  getUnassignedVehicles,
} from '../../services/UnassignedResourcesService';

const AssignVehicleToDriverModal = ({
  open,
  driver,
  onClose,
  onSuccess,
}) => {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    if (!open || !driver) return;

    setSelectedVehicleId('');
    setError('');

    const fetchVehicles = async () => {
      setLoading(true);
      try {
        const result = await getUnassignedVehicles({ page: 0, size: 5000 });
        setVehicles(Array.isArray(result?.content) ? result.content : []);
      } catch (fetchError) {
        console.error('Failed to load unassigned vehicles:', fetchError);
        setVehicles([]);
        setError(
          fetchError?.response?.data?.message ||
            'Failed to load available vehicles. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, [open, driver]);

  const selectedVehicle = useMemo(
    () =>
      vehicles.find(
        (vehicle) => String(vehicle.id) === String(selectedVehicleId)
      ) || null,
    [selectedVehicleId, vehicles]
  );

  const handleAssign = async () => {
    if (!driver?.id || !selectedVehicleId) {
      setError('Please select a vehicle to assign.');
      return;
    }

    setAssigning(true);
    setError('');

    try {
      await assignDriverToVehicle(selectedVehicleId, driver.id);

      setSnackbar({
        open: true,
        message: 'Vehicle assigned successfully',
        severity: 'success',
      });

      onSuccess?.(driver, selectedVehicle);
      onClose?.();
    } catch (assignError) {
      console.error('Failed to assign vehicle to driver:', assignError);
      const message =
        assignError?.response?.data?.message ||
        assignError?.message ||
        'Failed to assign vehicle. Please try again.';
      setError(message);
      setSnackbar({
        open: true,
        message,
        severity: 'error',
      });
    } finally {
      setAssigning(false);
    }
  };

  if (!driver) return null;

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          Assign vehicle to driver
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Choose an available vehicle for{' '}
            <strong>{formatDriverDisplayName(driver)}</strong>. Only vehicles
            without an assigned driver are listed.
          </Typography>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <LoadingSpinner size="small" message="Loading vehicles…" />
            </Box>
          ) : (
            <FormControl fullWidth size="small" sx={{ mt: 1 }}>
              <InputLabel id="assign-vehicle-select-label">Vehicle</InputLabel>
              <Select
                labelId="assign-vehicle-select-label"
                label="Vehicle"
                value={selectedVehicleId}
                onChange={(event) => setSelectedVehicleId(event.target.value)}
                disabled={assigning || vehicles.length === 0}
              >
                {vehicles.map((vehicle) => (
                  <MenuItem key={vehicle.id} value={vehicle.id}>
                    {formatVehicleDisplayName(vehicle)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {!loading && vehicles.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              No unassigned vehicles are available right now.
            </Typography>
          )}

          {selectedVehicle && (
            <Box
              sx={{
                mt: 2,
                p: 1.5,
                borderRadius: 1,
                bgcolor: 'action.hover',
              }}
            >
              <Typography variant="caption" color="text.secondary">
                Selected vehicle
              </Typography>
              <Typography variant="body2" fontWeight={600}>
                {formatVehicleDisplayName(selectedVehicle)}
              </Typography>
            </Box>
          )}

          {error && (
            <Typography variant="body2" color="error" sx={{ mt: 2 }}>
              {error}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={assigning}>
            Cancel
          </Button>
          <Button
            variant="contained"
            startIcon={<DirectionsCarIcon fontSize="small" />}
            onClick={handleAssign}
            disabled={assigning || loading || !selectedVehicleId}
          >
            {assigning ? 'Assigning…' : 'Assign vehicle'}
          </Button>
        </DialogActions>
      </Dialog>

      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </>
  );
};

export default AssignVehicleToDriverModal;
