import React, { useEffect, useState, useRef } from 'react';
import { loadGoogleMapsAPI } from '../../../utils/googleMapsLoader';

const GoogleMapComponent = ({
  onLocationSelect,
  locations = [],
  setLocations,
  selectedLocation,
  setSelectedLocation,
  query,
  setQuery,
  style = { width: '100%', height: '300px' },
  selectedGeofence,
  mapHeight = '300px', // Add this prop
}) => {
  const mapRef = useRef(null);
  const inputRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const geofenceShapeRef = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Initialize map
  useEffect(() => {
    let autocomplete;
    let map;
    let marker;
    let isMounted = true;

    loadGoogleMapsAPI()
      .then(() => {
        if (!isMounted) return;

        // Initialize map
        map = new window.google.maps.Map(mapRef.current, {
          center: selectedLocation
            ? { lat: selectedLocation.lat, lng: selectedLocation.lng }
            : { lat: 6.9271, lng: 79.8612 },
          zoom: 10,
        });
        mapInstance.current = map;
        setMapLoaded(true);

        // Marker for selected location
        marker = new window.google.maps.Marker({
          map,
          position: selectedLocation
            ? { lat: selectedLocation.lat, lng: selectedLocation.lng }
            : null,
          draggable: true,
          visible: !!selectedLocation,
        });
        markerRef.current = marker;

        // Update marker and location on map click
        map.addListener('click', (e) => {
          const lat = e.latLng.lat();
          const lng = e.latLng.lng();
          marker.setPosition({ lat, lng });
          marker.setVisible(true);
          fetchAddress(lat, lng);
        });

        // Update location on marker drag
        marker.addListener('dragend', (e) => {
          const lat = e.latLng.lat();
          const lng = e.latLng.lng();
          fetchAddress(lat, lng);
        });

        // Places Autocomplete
        if (inputRef.current) {
          autocomplete = new window.google.maps.places.Autocomplete(
            inputRef.current,
            {
              fields: ['geometry', 'formatted_address', 'address_components'],
            }
          );
          autocomplete.addListener('place_changed', () => {
            const place = autocomplete.getPlace();
            if (!place.geometry) return;
            const lat = place.geometry.location.lat();
            const lng = place.geometry.location.lng();
            map.setCenter({ lat, lng });
            marker.setPosition({ lat, lng });
            marker.setVisible(true);
            fetchAddress(lat, lng, place);
          });
        }

        // If already selected, pan to it
        if (selectedLocation) {
          map.setCenter({ lat: selectedLocation.lat, lng: selectedLocation.lng });
          marker.setPosition({
            lat: selectedLocation.lat,
            lng: selectedLocation.lng,
          });
          marker.setVisible(true);
        }
      })
      .catch((error) => {
        console.error('Failed to load Google Maps API:', error);
      });

    function fetchAddress(lat, lng, placeObj) {
      if (!window.google || !window.google.maps) return;
      
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const address = results[0].formatted_address;
          const addrComp = results[0].address_components || [];
          const get = (type) => {
            const comp = addrComp.find((c) => c.types.includes(type));
            return comp ? comp.long_name : '';
          };
          const newLoc = {
            address,
            street: get('route'),
            area: get('sublocality') || get('locality'),
            city: get('locality') || get('administrative_area_level_2'),
            state: get('administrative_area_level_1'),
            province: get('administrative_area_level_1'),
            postalCode: get('postal_code'),
            country: get('country'),
            lat,
            lng,
            latitude: lat,
            longitude: lng,
          };
          setSelectedLocation && setSelectedLocation(newLoc);
          setQuery && setQuery(address);
          onLocationSelect && onLocationSelect(newLoc);
        }
      });
    }

    // Cleanup
    return () => {
      isMounted = false;
      if (markerRef.current) {
        markerRef.current.setMap(null);
        markerRef.current = null;
      }
      if (geofenceShapeRef.current) {
        geofenceShapeRef.current.setMap(null);
        geofenceShapeRef.current = null;
      }
    };
  }, []);

  // Geofence rendering effect
  useEffect(() => {
    if (!mapLoaded || !mapInstance.current || !window.google || !window.google.maps) {
      return;
    }

    // Clear existing geofence shape
    if (geofenceShapeRef.current) {
      geofenceShapeRef.current.setMap(null);
      geofenceShapeRef.current = null;
    }

    if (!selectedGeofence || !selectedGeofence.geofencePoints) {
      return;
    }

    const { geofencePoints } = selectedGeofence;
    const map = mapInstance.current;

    try {
      if (geofencePoints.geofenceType === 'polygon' && geofencePoints.polygon && Array.isArray(geofencePoints.polygon)) {
        // Validate polygon data
        const validPaths = geofencePoints.polygon.filter(point => 
          point && 
          typeof point.latitude === 'number' && 
          typeof point.longitude === 'number' &&
          !isNaN(point.latitude) && 
          !isNaN(point.longitude)
        );

        if (validPaths.length < 3) {
          console.warn('Invalid polygon: need at least 3 valid points');
          return;
        }

        const paths = validPaths.map((point) => ({
          lat: Number(point.latitude),
          lng: Number(point.longitude),
        }));

        const polygon = new window.google.maps.Polygon({
          paths: paths,
          strokeColor: '#FF0000',
          strokeOpacity: 0.8,
          strokeWeight: 3,
          fillColor: '#FF0000',
          fillOpacity: 0.35,
          clickable: false,
        });

        polygon.setMap(map);
        geofenceShapeRef.current = polygon;

        // Center map on polygon with better bounds handling
        if (paths.length > 0) {
          const bounds = new window.google.maps.LatLngBounds();
          paths.forEach(path => {
            bounds.extend(new window.google.maps.LatLng(path.lat, path.lng));
          });
          map.fitBounds(bounds);
        }

      } else if (geofencePoints.geofenceType === 'circle' && geofencePoints.circleCenter) {
        const center = geofencePoints.circleCenter;
        
        // Validate circle data
        if (!center.latitude || !center.longitude || !geofencePoints.radius) {
          console.warn('Invalid circle geofence data');
          return;
        }

        const circle = new window.google.maps.Circle({
          strokeColor: '#FF0000',
          strokeOpacity: 0.8,
          strokeWeight: 3,
          fillColor: '#FF0000',
          fillOpacity: 0.35,
          map: map,
          center: {
            lat: Number(center.latitude),
            lng: Number(center.longitude),
          },
          radius: Number(geofencePoints.radius) * 1000, // Convert km to meters
          clickable: false,
        });

        geofenceShapeRef.current = circle;

        // Center map on circle
        map.setCenter({
          lat: Number(center.latitude),
          lng: Number(center.longitude),
        });
        map.setZoom(13);
      }
    } catch (error) {
      console.error('Error rendering geofence:', error);
    }
  }, [selectedGeofence, mapLoaded]);

  return (
    <div style={{ position: 'relative', ...style }}>
      <div style={{ marginBottom: '12px' }}>
        <input
          ref={inputRef}
          type="text"
          placeholder="Search location"
          value={query || ''}
          onChange={(e) => setQuery && setQuery(e.target.value)}
          style={{
            width: '320px',
            padding: '8px 12px',
            borderRadius: '4px',
            border: '1px solid #ccc',
            background: '#fff',
          }}
        />
      </div>
      <div
        ref={mapRef}
        style={{ width: '100%', height: mapHeight, borderRadius: '8px' }}
      />
    </div>
  );
};

export default GoogleMapComponent;
