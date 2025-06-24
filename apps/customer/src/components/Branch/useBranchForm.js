import { useState, useEffect } from 'react';
import { dummyGeofences } from './dummyGeofences';

export const useBranchForm = (initialValues = {}) => {
  // Map/Location state
  const [isShowMap, setIsShowMap] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locations, setLocations] = useState([]);
  const [query, setQuery] = useState('');
  
  // Geofence state
  const [addNewGeofence, setAddNewGeofence] = useState(false);
  const [selectedGeofence, setSelectedGeofence] = useState(null);
  const [geofences, setGeofences] = useState(dummyGeofences); // Add this state

  const handleLocationSelect = (location) => {
    setSelectedLocation(location);
    setQuery(location.address || '');
  };

  // Updated to use the actual geofences state
  const handleGeofenceChange = (geofenceId, geofencesArray = geofences) => {
    const selectedGeofenceObject = geofencesArray.find(geo => geo.id === geofenceId);
    setSelectedGeofence(selectedGeofenceObject || null);
    return geofenceId;
  };

  const handleToggleAddNewGeofence = (e) => {
    setAddNewGeofence(e.target.checked);
    if (e.target.checked) {
      setSelectedGeofence(null);
    }
  };

  const clearFormState = () => {
    setSelectedLocation(null);
    setLocations([]);
    setQuery('');
    setSelectedGeofence(null);
    setAddNewGeofence(false);
  };

  return {
    // Map/Location
    isShowMap,
    setIsShowMap,
    selectedLocation,
    setSelectedLocation,
    locations,
    setLocations,
    query,
    setQuery,
    handleLocationSelect,
    
    // Geofence
    addNewGeofence,
    setAddNewGeofence,
    selectedGeofence,
    setSelectedGeofence,
    geofences,
    setGeofences,
    handleGeofenceChange,
    handleToggleAddNewGeofence,
    
    // Utilities
    clearFormState,
  };
};