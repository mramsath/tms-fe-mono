import React, { useEffect, useState, useRef, useCallback } from 'react';
import { loadGoogleMapsAPI } from '../../../utils/googleMapsLoader';

const GoogleMapComponent = ({
  onLocationSelect,
  selectedLocation,
  setSelectedLocation,
  query,
  setQuery,
  style = { width: '100%', height: '300px' },
  selectedGeofence,
  mapHeight = '370px', // Add this prop
}) => {
  const mapRef = useRef(null);
  const inputRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const geofenceShapeRef = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const lastGeocodedRef = useRef({ lat: null, lng: null });

  const fetchAddress = useCallback((lat, lng) => {
    if (!window.google || !window.google.maps) return;

    lastGeocodedRef.current = { lat, lng };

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
        if (setSelectedLocation) setSelectedLocation(newLoc);
        if (setQuery) setQuery(address);
        if (onLocationSelect) onLocationSelect(newLoc);
      } else {
        console.error('Reverse geocoding failed with status:', status);
      }
    });
  }, [onLocationSelect, setQuery, setSelectedLocation]);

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

  useEffect(() => {
    if (!mapLoaded || !mapInstance.current || !markerRef.current || !selectedLocation) {
      return;
    }

    const lat = selectedLocation.lat ?? selectedLocation.latitude;
    const lng = selectedLocation.lng ?? selectedLocation.longitude;

    if (lat == null || lng == null) {
      return;
    }

    const position = { lat, lng };
    mapInstance.current.setCenter(position);
    markerRef.current.setPosition(position);
    markerRef.current.setVisible(true);

    const isCoordsChanged =
      Math.abs((lastGeocodedRef.current.lat || 0) - lat) > 0.00001 ||
      Math.abs((lastGeocodedRef.current.lng || 0) - lng) > 0.00001;

    const hasAddress = !!(selectedLocation.address || selectedLocation.street);

    if (isCoordsChanged) {
      if (hasAddress && !selectedLocation.isGeofenceSelect) {
        lastGeocodedRef.current = { lat, lng };
      } else {
        fetchAddress(lat, lng);
      }
    }
  }, [mapLoaded, selectedLocation]);

  // Geofence rendering effect
  useEffect(() => {
    if (!mapLoaded || !mapInstance.current || !selectedGeofence) {
      return;
    }

    // Clear existing geofence
    if (geofenceShapeRef.current) {
      geofenceShapeRef.current.setMap(null);
      geofenceShapeRef.current = null;
    }

    const map = mapInstance.current;

    try {
      if (selectedGeofence.geofenceType === 'polygon' && Array.isArray(selectedGeofence.geofencePoints)) {
        // Handle polygon - geofencePoints is now direct array
        const validPaths = selectedGeofence.geofencePoints.filter(point => 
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

        // Fit bounds
        const bounds = new window.google.maps.LatLngBounds();
        paths.forEach(path => {
          bounds.extend(new window.google.maps.LatLng(path.lat, path.lng));
        });
        map.fitBounds(bounds);

      } else if (selectedGeofence.geofenceType === 'circle' && Array.isArray(selectedGeofence.geofencePoints) && selectedGeofence.geofencePoints.length > 0) {
        // Handle circle - use first point as center
        const center = selectedGeofence.geofencePoints[0];
        
        if (!center.latitude || !center.longitude || !selectedGeofence.radius) {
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
          radius: Number(selectedGeofence.radius), // Convert km to meters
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
