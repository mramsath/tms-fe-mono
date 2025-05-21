import React, { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import MapSearchBox from "./MapSearchBox";

// Custom marker icon
const createCustomIcon = (label) =>
  L.divIcon({
    className: "custom-marker",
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

// Component to handle map clicks
// const LocationSelector = ({ setSelectedLocation }) => {
//   useMapEvents({
//     click: async (e) => {
//       const { lat, lng } = e.latlng;

//       // Call Nominatim Reverse Geocoding API
//       const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
//       const data = await response.json();
//       const address = data.display_name;

//       setSelectedLocation({
//         lat,
//         lng,
//         address,
//       });
//     },
//   });

//   return null;
// };

const MapComponent = ({ onLocationSelect, locations, setLocations, selectedLocation, setSelectedLocation, query, setQuery }) => {
  //   const [selectedLocation, setSelectedLocation] = useState(null);

  const handleLocationSelect = async ({ lat, lng }) => {
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
    const data = await response.json();

    const address = data.display_name;
    const addr = data.address;
    const province = data.address.state || data.address.county || "";
    // console.log({ address, addr });

    const newLocation = {
      street: addr.road || addr.pedestrian || addr.footway || addr.cycleway || "",
      area: addr.suburb || addr.neighbourhood || addr.village || addr.town || "",
      city: addr.city || addr.town || addr.village || "",
      state: addr.state || addr.county || "",
      postalCode: addr.postcode || "",
      country: addr.country || "",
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

  const LocationSelector = () => {
    useMapEvents({
      click: (e) => {
        const target = e.originalEvent?.target;

        // Check if the clicked target is inside the search box
        if (target.closest(".search-box")) return;

        const { lat, lng } = e.latlng;
        handleLocationSelect({ lat, lng });
      },
    });
    return null;
  };

  //   const locations = [
  //     { id: 1, lat: 53.3331, lng: -6.2489 },
  //     { id: 2, lat: 53.3244, lng: -6.2297 },
  //     { id: 3, lat: 53.3425, lng: -6.2658 },
  //     { id: 4, lat: 53.3547, lng: -6.2478 },
  //     { id: 5, lat: 53.3489, lng: -6.2405 },
  //   ];

  return (
    <MapContainer center={[5.9774, 80.4288]} zoom={8} style={{ width: "100%", maxHeight: "470px", minWidth: "295px", minHeight: "246px" }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />

      {/* 🔍 Add search input */}
      <MapSearchBox handleLocationSelect={handleLocationSelect} query={query} setQuery={setQuery} />
      {locations.length > 0 &&
        locations.map((location, idx) => {
          if (location.lat != null && location.lng != null) {
            // safe check
            return (
              <Marker key={idx} position={[location.lat, location.lng]} icon={createCustomIcon(idx + 1)}>
                <Popup>Location {idx + 1}: Click for more details.</Popup>
              </Marker>
            );
          }
          return null; // if lat/lng not available, render nothing
        })}

      <LocationSelector />

      {selectedLocation && (
        <Marker position={[selectedLocation.lat, selectedLocation.lng]} icon={createCustomIcon("📍")}>
          <Popup>
            <div>
              <strong>Selected Location:</strong>
              <br />
              {selectedLocation.address}
            </div>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
};

export default MapComponent;
