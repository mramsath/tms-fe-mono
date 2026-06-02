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
  const [geofences, setGeofences] = useState([]); // Add this state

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

export const extractCityFromName = (name) => {
  if (!name) return '';
  const cities = ['Colombo', 'Kandy', 'Galle', 'Negombo', 'Hambantota', 'Jaffna', 'Trincomalee'];
  for (const city of cities) {
    if (name.toLowerCase().includes(city.toLowerCase())) {
      return city;
    }
  }
  return '';
};

export const extractProvinceFromName = (name) => {
  if (!name) return '';
  const nameLower = name.toLowerCase();
  if (nameLower.includes('colombo') || nameLower.includes('negombo')) return 'Western';
  if (nameLower.includes('kandy')) return 'Central';
  if (nameLower.includes('galle') || nameLower.includes('hambantota')) return 'Southern';
  if (nameLower.includes('jaffna')) return 'Northern';
  if (nameLower.includes('trincomalee')) return 'Eastern';
  return '';
};