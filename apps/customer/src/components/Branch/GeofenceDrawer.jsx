import React, { useState } from 'react';
import { GoogleMapGeofenceDrawer } from '@tms/shared';
import { dummyGeofences } from './dummyGeofences';
import { createGeofenceByCustomerId } from '../../services/GeofenceService';

const GeofenceDrawer = ({
  onGeofenceCreated,
  customerId,
  existingGeofences,
  isActive = true,
}) => {
  const [isCreating, setIsCreating] = useState(false);


  const handleGeofenceCreate = async (geofence) => {
    try {
      setIsCreating(true);
      
      // Normalize geofence data for API (convert from internal format to API format)
      const normalizedGeofence = {
        ...geofence,
        type: geofence.geofenceType,
        points: geofence.geofencePoints
      };
      
      // Remove internal properties that shouldn't be sent to API
      delete normalizedGeofence.geofenceType;
      delete normalizedGeofence.geofencePoints;
      
      const response = await createGeofenceByCustomerId(customerId, normalizedGeofence);

      console.log('Geofence created successfully:', response);
      
      // Notify parent to refresh data
      if (onGeofenceCreated) {
        onGeofenceCreated(response);
      }
      
      return Promise.resolve(response);
    } catch (error) {
      console.error('Failed to create geofence:', error);
      
      // Return rejected promise to trigger error message
      return Promise.reject(new Error(error.message || 'Failed to create geofence'));
    } finally {
      setIsCreating(false);
    }
  };

  const handleGeofenceUpdate = (coordinates) => {
    console.log('Geofence updated:', coordinates);
  };

  const handleGeofenceClear = () => {
    console.log('Geofence cleared');
  };

  return (
    <GoogleMapGeofenceDrawer
      onGeofenceCreate={handleGeofenceCreate}
      onGeofenceUpdate={handleGeofenceUpdate}
      onGeofenceClear={handleGeofenceClear}
      existingGeofences={existingGeofences}
      isActive={isActive}
      initialCenter={{ lat: 6.9271, lng: 79.8612 }}
      initialZoom={12}
      title={isCreating ? "Creating Geofence..." : "Draw New Geofence Polygon"}
      showNameField={true}
      validateName={true}
      customValidation={(name, polygon) => {
        if (polygon.length < 4) {
          return 'Polygon must have at least 3 points';
        }
        return null;
      }}
    />
  );
};

export default GeofenceDrawer;