import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const OpenStreetMapWithGeofence = ({
  onLocationSelect,
  selectedLocation,
  setSelectedLocation,
  query,
  setQuery,
  style = { width: '100%', height: '400px' },
  selectedGeofence,
}) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const geofenceLayerRef = useRef(null);
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);

  // Initialize map
  useEffect(() => {
    if (mapInstance.current) return;

    const defaultCenter = selectedLocation 
      ? [selectedLocation.lat, selectedLocation.lng]
      : [6.9271, 79.8612];

    const map = L.map(mapRef.current).setView(defaultCenter, 10);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    mapInstance.current = map;

    // Add marker if location is selected
    if (selectedLocation) {
      const marker = L.marker([selectedLocation.lat, selectedLocation.lng], {
        draggable: true
      }).addTo(map);
      markerRef.current = marker;

      marker.on('dragend', (e) => {
        const { lat, lng } = e.target.getLatLng();
        fetchAddress(lat, lng);
      });
    }

    // Handle map click
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      
      if (markerRef.current) {
        map.removeLayer(markerRef.current);
      }

      const marker = L.marker([lat, lng], {
        draggable: true
      }).addTo(map);
      markerRef.current = marker;

      marker.on('dragend', (e) => {
        const { lat, lng } = e.target.getLatLng();
        fetchAddress(lat, lng);
      });

      fetchAddress(lat, lng);
    });

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Geofence rendering effect
  useEffect(() => {
    if (!mapInstance.current) return;

    // Clear existing geofence
    if (geofenceLayerRef.current) {
      mapInstance.current.removeLayer(geofenceLayerRef.current);
      geofenceLayerRef.current = null;
    }

    if (!selectedGeofence || !selectedGeofence.geofencePoints) {
      return;
    }

    const { geofencePoints } = selectedGeofence;
    const map = mapInstance.current;

    try {
      if (geofencePoints.geofenceType === 'polygon' && geofencePoints.polygon && Array.isArray(geofencePoints.polygon)) {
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

        const latlngs = validPaths.map(point => [
          Number(point.latitude),
          Number(point.longitude)
        ]);

        const polygon = L.polygon(latlngs, {
          color: '#FF0000',
          weight: 3,
          opacity: 0.8,
          fillColor: '#FF0000',
          fillOpacity: 0.35,
        }).addTo(map);

        geofenceLayerRef.current = polygon;

        // Fit map to polygon bounds
        map.fitBounds(polygon.getBounds());

      } else if (geofencePoints.geofenceType === 'circle' && geofencePoints.circleCenter) {
        const center = geofencePoints.circleCenter;
        
        if (!center.latitude || !center.longitude || !geofencePoints.radius) {
          console.warn('Invalid circle geofence data');
          return;
        }

        const circle = L.circle([Number(center.latitude), Number(center.longitude)], {
          color: '#FF0000',
          weight: 3,
          opacity: 0.8,
          fillColor: '#FF0000',
          fillOpacity: 0.35,
          radius: Number(geofencePoints.radius) * 1000, // Convert km to meters
        }).addTo(map);

        geofenceLayerRef.current = circle;

        // Center map on circle
        map.setView([Number(center.latitude), Number(center.longitude)], 13);
      }
    } catch (error) {
      console.error('Error rendering geofence:', error);
    }
  }, [selectedGeofence]);

  const fetchAddress = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
      );
      const data = await response.json();
      
      if (data && data.display_name) {
        const newLocation = {
          address: data.display_name,
          street: data.address?.road || '',
          area: data.address?.suburb || data.address?.neighbourhood || '',
          city: data.address?.city || data.address?.town || data.address?.village || '',
          state: data.address?.state || '',
          province: data.address?.state || '',
          postalCode: data.address?.postcode || '',
          country: data.address?.country || '',
          lat,
          lng,
          latitude: lat,
          longitude: lng,
        };

        setSelectedLocation && setSelectedLocation(newLocation);
        setQuery && setQuery(data.display_name);
        onLocationSelect && onLocationSelect(newLocation);
      }
    } catch (error) {
      console.error('Error fetching address:', error);
    }
  };

  const searchLocation = async (searchQuery) => {
    if (!searchQuery || searchQuery.length < 3) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&addressdetails=1&limit=5`
      );
      const results = await response.json();
      setSearchResults(results);
      setShowResults(true);
    } catch (error) {
      console.error('Error searching locations:', error);
      setSearchResults([]);
      setShowResults(false);
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setQuery && setQuery(value);
    searchLocation(value);
  };

  const handleResultSelect = (result) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    
    if (markerRef.current && mapInstance.current) {
      mapInstance.current.removeLayer(markerRef.current);
    }

    if (mapInstance.current) {
      const marker = L.marker([lat, lng], {
        draggable: true
      }).addTo(mapInstance.current);
      markerRef.current = marker;

      marker.on('dragend', (e) => {
        const { lat, lng } = e.target.getLatLng();
        fetchAddress(lat, lng);
      });

      mapInstance.current.setView([lat, lng], 15);
    }

    fetchAddress(lat, lng);
    setShowResults(false);
  };

  return (
    <div style={{ position: 'relative', ...style }}>
      <div style={{ marginBottom: '12px', position: 'relative' }}>
        <input
          type="text"
          placeholder="Search location"
          value={query || ''}
          onChange={handleSearchChange}
          onBlur={() => setTimeout(() => setShowResults(false), 200)}
          onFocus={() => searchResults.length > 0 && setShowResults(true)}
          style={{
            width: '320px',
            padding: '8px 12px',
            borderRadius: '4px',
            border: '1px solid #ccc',
            background: '#fff',
          }}
        />
        
        {showResults && searchResults.length > 0 && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            maxWidth: '320px',
            backgroundColor: 'white',
            border: '1px solid #ccc',
            borderTop: 'none',
            borderRadius: '0 0 4px 4px',
            maxHeight: '200px',
            overflowY: 'auto',
            zIndex: 1000,
          }}>
            {searchResults.map((result, index) => (
              <div
                key={index}
                onClick={() => handleResultSelect(result)}
                style={{
                  padding: '8px 12px',
                  cursor: 'pointer',
                  borderBottom: index < searchResults.length - 1 ? '1px solid #eee' : 'none',
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f5f5f5'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
              >
                {result.display_name}
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div
        ref={mapRef}
        style={{ width: '100%', height: '400px', borderRadius: '8px' }}
      />
    </div>
  );
};

export default OpenStreetMapWithGeofence;