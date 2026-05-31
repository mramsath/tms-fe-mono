import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Box, Typography, Chip } from '@mui/material';

const STATUS_COLORS = {
  IN_TRANSIT: '#2e7d32',
  IDLE: '#ed6c02',
  OFFLINE: '#9e9e9e',
};

const STATUS_LABELS = {
  IN_TRANSIT: 'In Transit',
  IDLE: 'Idle',
  OFFLINE: 'Offline',
};

const createVehicleIcon = (status, isSelected) => {
  const color = STATUS_COLORS[status] || STATUS_COLORS.OFFLINE;
  const size = isSelected ? 36 : 28;
  const border = isSelected ? '3px solid #1565c0' : '2px solid #fff';

  return L.divIcon({
    className: 'vehicle-tracking-marker',
    html: `<div style="
      width:${size}px;height:${size}px;
      background:${color};
      border:${border};
      border-radius:50%;
      box-shadow:0 2px 6px rgba(0,0,0,0.35);
      display:flex;align-items:center;justify-content:center;
      font-size:${isSelected ? 16 : 13}px;
    ">🚛</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
};

const FitBounds = ({ vehicles }) => {
  const map = useMap();
  const positions = useMemo(
    () => vehicles.map((v) => [v.gps.latitude, v.gps.longitude]),
    [vehicles]
  );

  useEffect(() => {
    if (positions.length === 0) return;
    if (positions.length === 1) {
      map.setView(positions[0], 13);
      return;
    }
    map.fitBounds(L.latLngBounds(positions), { padding: [48, 48], maxZoom: 13 });
  }, [map, positions]);

  return null;
};

const PanToVehicle = ({ vehicle }) => {
  const map = useMap();

  useEffect(() => {
    if (!vehicle?.gps) return;
    map.flyTo([vehicle.gps.latitude, vehicle.gps.longitude], 14, { duration: 0.8 });
  }, [vehicle?.id, map, vehicle?.gps]);

  return null;
};

const MapResizeHandler = ({ layoutKey }) => {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize({ animate: true });
    }, 320);
    return () => clearTimeout(timer);
  }, [layoutKey, map]);

  return null;
};

const VehicleTrackingMap = ({
  vehicles = [],
  selectedVehicleId,
  onVehicleSelect,
  layoutKey,
}) => {
  const defaultCenter = [6.9271, 79.8612];

  return (
    <Box sx={{ width: '100%', height: '100%', borderRadius: '10px', overflow: 'hidden' }}>
      <MapContainer
        center={defaultCenter}
        zoom={11}
        style={{ width: '100%', height: '100%' }}
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds vehicles={vehicles} />
        <MapResizeHandler layoutKey={layoutKey} />
        {selectedVehicleId && (
          <PanToVehicle vehicle={vehicles.find((v) => v.id === selectedVehicleId)} />
        )}
        {vehicles.map((vehicle) => {
          const isSelected = vehicle.id === selectedVehicleId;
          return (
            <Marker
              key={vehicle.id}
              position={[vehicle.gps.latitude, vehicle.gps.longitude]}
              icon={createVehicleIcon(vehicle.status, isSelected)}
              eventHandlers={{
                click: () => onVehicleSelect?.(vehicle.id),
              }}
            >
              <Popup>
                <Box sx={{ minWidth: 180 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {vehicle.registrationPlate}
                  </Typography>
                  <Typography variant="caption" sx={{ display: 'block', mb: 0.5 }}>
                    {vehicle.name}
                  </Typography>
                  <Chip
                    label={STATUS_LABELS[vehicle.status] || vehicle.status}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.65rem',
                      backgroundColor: `${STATUS_COLORS[vehicle.status]}20`,
                      color: STATUS_COLORS[vehicle.status],
                    }}
                  />
                  {vehicle.gps.speed > 0 && (
                    <Typography variant="caption" sx={{ display: 'block', mt: 0.5 }}>
                      Speed: {vehicle.gps.speed} km/h
                    </Typography>
                  )}
                </Box>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </Box>
  );
};

export { STATUS_COLORS, STATUS_LABELS };
export default VehicleTrackingMap;
