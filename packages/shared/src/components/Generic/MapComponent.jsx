import React from 'react';
import GoogleMapComponent from './GoogleMapComponent';

const MapComponent = ({
  onLocationSelect,
  locations,
  setLocations,
  selectedLocation,
  setSelectedLocation,
  query,
  setQuery,
  selectedGeofence,
}) => {
  const handleLocationSelect = async ({ lat, lng }) => {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
    );
    const data = await response.json();

    const address = data.display_name;
    const addr = data.address;
    const province = data.address.state || data.address.county || '';

    const newLocation = {
      street:
        addr.road || addr.pedestrian || addr.footway || addr.cycleway || '',
      area:
        addr.suburb || addr.neighbourhood || addr.village || addr.town || '',
      city: addr.city || addr.town || addr.village || '',
      state: addr.state || addr.county || '',
      postalCode: addr.postcode || '',
      country: addr.country || '',
      latitude: lat,
      longitude: lng,
      address,
      lat,
      lng,
      province,
    };

    setSelectedLocation(newLocation);
    onLocationSelect && onLocationSelect(newLocation);
  };

  return (
    <GoogleMapComponent
      onLocationSelect={handleLocationSelect}
      locations={locations}
      setLocations={setLocations}
      selectedLocation={selectedLocation}
      setSelectedLocation={setSelectedLocation}
      query={query}
      setQuery={setQuery}
      selectedGeofence={selectedGeofence}
    />
  );
};

export default MapComponent;
