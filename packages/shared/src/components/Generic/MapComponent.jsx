import React, { useState } from 'react';
import GoogleMapComponent from './GoogleMapComponent';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import MapSearchBox from './MapSearchBox';

// Custom marker icon
const createCustomIcon = (label) =>
  L.divIcon({
    className: 'custom-marker',
    html: `<div style="
        background-color: #8B0000;
        color: white;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        display: flex;
        justify-content: center;
        align-items: center;
        font-weight: bold;
        font-size: 14px;
    ">${label}</div>`,
  });

const MapComponent = ({
  onLocationSelect,
  locations,
  setLocations,
  selectedLocation,
  setSelectedLocation,
  query,
  setQuery,
}) => {
  //   const [selectedLocation, setSelectedLocation] = useState(null);

  const handleLocationSelect = async ({ lat, lng }) => {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
    );
    const data = await response.json();

    const address = data.display_name;
    const addr = data.address;
    const province = data.address.state || data.address.county || '';
    // console.log({ address, addr });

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

    // console.log({ newLocation });

    setSelectedLocation(newLocation);
    onLocationSelect(newLocation); // Send back to parent
  };

  //   const locations = [
  //     { id: 1, lat: 53.3331, lng: -6.2489 },
  //     { id: 2, lat: 53.3244, lng: -6.2297 },
  //     { id: 3, lat: 53.3425, lng: -6.2658 },
  //     { id: 4, lat: 53.3547, lng: -6.2478 },
  //     { id: 5, lat: 53.3489, lng: -6.2405 },
  //   ];

  return (
    <GoogleMapComponent
      {...{
        onLocationSelect,
        locations,
        setLocations,
        selectedLocation,
        setSelectedLocation,
        query,
        setQuery,
      }}
    />
  );
};

export default MapComponent;
