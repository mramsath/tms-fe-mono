import React, { useRef, useEffect } from 'react';

const GOOGLE_MAPS_API_URL =
  'https://maps.googleapis.com/maps/api/js?key=AIzaSyDTXCGzDQ5zCqQGV3adPFv-MXxbvNXvr2k&libraries=places';

function loadScript(src) {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = resolve;
    document.body.appendChild(script);
  });
}

const GoogleMapComponent = ({
  onLocationSelect,
  locations = [],
  setLocations,
  selectedLocation,
  setSelectedLocation,
  query,
  setQuery,
  style = { width: '100%', height: '400px' },
}) => {
  const mapRef = useRef(null);
  const inputRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    let autocomplete;
    let map;
    let marker;

    loadScript(GOOGLE_MAPS_API_URL).then(() => {
      // Initialize map
      map = new window.google.maps.Map(mapRef.current, {
        center: selectedLocation
          ? { lat: selectedLocation.lat, lng: selectedLocation.lng }
          : { lat: 6.9271, lng: 79.8612 },
        zoom: 10,
      });
      mapInstance.current = map;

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

      // If already selected, pan to it
      if (selectedLocation) {
        map.setCenter({ lat: selectedLocation.lat, lng: selectedLocation.lng });
        marker.setPosition({
          lat: selectedLocation.lat,
          lng: selectedLocation.lng,
        });
        marker.setVisible(true);
      }
    });

    function fetchAddress(lat, lng, placeObj) {
      // Use Google Geocoder to get address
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
      if (markerRef.current) markerRef.current.setMap(null);
    };
  }, [selectedLocation, setSelectedLocation, setQuery, onLocationSelect]);

  return (
    <div style={{ position: 'relative', ...style }}>
      {/* Move input outside of the map container */}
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
        style={{ width: '100%', height: '400px', borderRadius: '8px' }}
      />
    </div>
  );
};

export default GoogleMapComponent;
