import React, { useState, useEffect } from 'react';
import { 
  FormControl, 
  Select, 
  MenuItem, 
  Typography, 
  Box
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import { LoadingSpinner } from '@tms/shared';

// Dummy drivers data
const DUMMY_DRIVERS = [
  { id: 1, name: 'John Smith', licenseNumber: 'DL001', status: 'Available' },
  { id: 2, name: 'Sarah Johnson', licenseNumber: 'DL002', status: 'Available' },
  { id: 3, name: 'Mike Wilson', licenseNumber: 'DL003', status: 'Assigned' },
  { id: 4, name: 'Emily Davis', licenseNumber: 'DL004', status: 'Available' },
  { id: 5, name: 'David Brown', licenseNumber: 'DL005', status: 'Available' },
];

// Dummy API function that always fails
const getAllDrivers = async () => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      reject(new Error('API endpoint not implemented yet'));
    }, 1000);
  });
};

// Dummy assign driver API
const assignDriverToVehicle = async (vehicleId, driverId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, vehicleId, driverId });
    }, 500);
  });
};

const DriverAssignment = ({ vehicleId, currentDriverId = null, vehicle = null, disabled = false }) => {
  const [drivers, setDrivers] = useState([]);
  const [selectedDriverId, setSelectedDriverId] = useState(currentDriverId || vehicle?.driver?.id || '');
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);

  // Fetch drivers on component mount
  useEffect(() => {
    fetchDrivers();
  }, []);

  // Update selected driver when vehicle changes
  useEffect(() => {
    const driverId = vehicle?.driver?.id || currentDriverId || '';
    setSelectedDriverId(driverId);
  }, [vehicle, currentDriverId]);

  const fetchDrivers = async () => {
    setLoading(true);
    try {
      const response = await getAllDrivers();
      setDrivers(response.data || []);
    } catch (error) {
      console.log('getAllDrivers API failed, using dummy data:', error.message);
      // Set dummy drivers when API fails
      setDrivers(DUMMY_DRIVERS);
    } finally {
      setLoading(false);
    }
  };

  const handleDriverChange = async (event) => {
    const newDriverId = event.target.value;
    setSelectedDriverId(newDriverId);

    if (newDriverId) {
      setAssigning(true);
      try {
        // For now, just log the assignment
        console.log('Assigning driver to vehicle:', {
          vehicleId,
          driverId: newDriverId,
          driverName: drivers.find(d => d.id === newDriverId)?.name
        });
        
        // Uncomment when real API is available
        // await assignDriverToVehicle(vehicleId, newDriverId);
        
        // Simulate API call
        await assignDriverToVehicle(vehicleId, newDriverId);
        
        console.log('Driver assigned successfully!');
      } catch (error) {
        console.error('Error assigning driver:', error);
        // Reset selection on error
        setSelectedDriverId(currentDriverId || '');
      } finally {
        setAssigning(false);
      }
    }
  };

  // Get available drivers (not assigned to other vehicles)
  const availableDrivers = drivers.filter(driver => 
    driver.status === 'Available' || driver.id === selectedDriverId
  );

  return (
    <Box>
      <Typography
        variant="body2"
        sx={{
          fontWeight: '400',
          color: '#4A4A4A',
          fontSize: '12px',
          mb: 0.5,
        }}
      >
        Assigned Driver
      </Typography>
      
      <FormControl size="small" fullWidth disabled={disabled || assigning}>
        <Select
          value={selectedDriverId}
          onChange={handleDriverChange}
          displayEmpty
          sx={{
            fontSize: '12px',
            height: '32px',
            '& .MuiSelect-select': {
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            },
          }}
          renderValue={(selected) => {
            if (assigning) {
              return (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LoadingSpinner variant="dotted-circle" size={16} />
                  <Typography sx={{ fontSize: '12px' }}>Assigning...</Typography>
                </Box>
              );
            }
            
            if (loading) {
              return (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LoadingSpinner variant="dotted-circle" size={16} />
                  <Typography sx={{ fontSize: '12px' }}>Loading...</Typography>
                </Box>
              );
            }
            
            if (!selected) {
              return (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PersonIcon sx={{ fontSize: 16, color: '#4A4A4A' }} />
                  <Typography sx={{ fontSize: '12px', color: '#4A4A4A' }}>
                    Select Driver
                  </Typography>
                </Box>
              );
            }
            
            const driver = drivers.find(d => d.id === selected);
            return (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PersonIcon sx={{ fontSize: 16, color: '#276CB9' }} />
                <Typography sx={{ fontSize: '12px', fontWeight: 500 }}>
                  {driver?.name || 'Unknown Driver'}
                </Typography>
              </Box>
            );
          }}
        >
          <MenuItem value="">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <PersonIcon sx={{ fontSize: 16, color: '#4A4A4A' }} />
              <Typography sx={{ fontSize: '12px' }}>No Driver</Typography>
            </Box>
          </MenuItem>
          
          {availableDrivers.map((driver) => (
            <MenuItem key={driver.id} value={driver.id}>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PersonIcon sx={{ fontSize: 16, color: '#276CB9' }} />
                  <Typography sx={{ fontSize: '12px', fontWeight: 500 }}>
                    {driver.name}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: '10px', color: '#4A4A4A', ml: 3 }}>
                  {driver.licenseNumber} • {driver.status}
                </Typography>
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
};

export default DriverAssignment;