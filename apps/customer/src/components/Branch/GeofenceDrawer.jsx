import React from 'react';
import { GoogleMapGeofenceDrawer } from '@tms/shared';
import { dummyGeofences } from './dummyGeofences';

const GeofenceDrawer = () => {
  const handleGeofenceCreate = (geofence) => {
    // Generate new ID
    const newId = Math.max(...dummyGeofences.map(g => g.id)) + 1;
    
    // Add to dummy geofences array
    const newGeofence = {
      ...geofence,
      id: newId,
    };
    
    dummyGeofences.push(newGeofence);
    
    console.log('Geofence created:', newGeofence);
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
      existingGeofences={dummyGeofences}
      initialCenter={{ lat: 6.9271, lng: 79.8612 }}
      initialZoom={12}
      title="Draw New Geofence Polygon"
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