import React, { useState } from 'react';
import { Alert, Box } from '@mui/material';
import {
  GoogleMapGeofenceDrawer,
  OpenStreetMapGeofenceDrawer,
  useSetupParameter,
  SETUP_PARAM_KEYS,
  SETUP_PARAM_DEFAULTS,
  isGoogleMapsConfigured,
} from '@tms/shared';
import { createGeofenceByCustomerId } from '../../services/BranchGeofenceService';

const GeofenceDrawer = ({
  onGeofenceCreated,
  customerId,
  existingGeofences = [],
  isActive = true,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [mapProvider] = useSetupParameter(
    SETUP_PARAM_KEYS.GEOFENCE_MAP_PROVIDER,
    SETUP_PARAM_DEFAULTS[SETUP_PARAM_KEYS.GEOFENCE_MAP_PROVIDER]
  );

  const useGoogleMaps =
    mapProvider === 'google_maps' && isGoogleMapsConfigured();

  const handleGeofenceCreate = async (geofence) => {
    if (!customerId) {
      return Promise.reject(new Error('Please select a customer first.'));
    }

    try {
      setIsCreating(true);

      const normalizedGeofence = {
        ...geofence,
        type: geofence.geofenceType,
        points: geofence.geofencePoints,
      };

      delete normalizedGeofence.geofenceType;
      delete normalizedGeofence.geofencePoints;

      const response = await createGeofenceByCustomerId(
        customerId,
        normalizedGeofence
      );

      onGeofenceCreated?.(response);
      return response;
    } catch (error) {
      console.error('Failed to create geofence:', error);
      return Promise.reject(
        new Error(
          error?.response?.data?.message ||
            error.message ||
            'Failed to create geofence'
        )
      );
    } finally {
      setIsCreating(false);
    }
  };

  const drawerProps = {
    onGeofenceCreate: handleGeofenceCreate,
    onGeofenceUpdate: () => {},
    onGeofenceClear: () => {},
    existingGeofences,
    isActive,
    initialCenter: { lat: 6.9271, lng: 79.8612 },
    initialZoom: 12,
    title: isCreating ? 'Creating Geofence…' : 'Draw New Geofence Polygon',
    showNameField: true,
    validateName: true,
    customValidation: (_name, polygon) => {
      if (polygon.length < 4) {
        return 'Polygon must have at least 3 points';
      }
      return null;
    },
  };

  if (mapProvider === 'google_maps' && !isGoogleMapsConfigured()) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Google Maps is selected but no API key is configured. Add your key in
          Setup Parameters → Maps & Geofencing, or switch to OpenStreetMap.
        </Alert>
        <OpenStreetMapGeofenceDrawer {...drawerProps} />
      </Box>
    );
  }

  if (useGoogleMaps) {
    return <GoogleMapGeofenceDrawer {...drawerProps} />;
  }

  return <OpenStreetMapGeofenceDrawer {...drawerProps} />;
};

export default GeofenceDrawer;
