export const normalizeGeofenceAbstract = (geofence = {}) => ({
  id: geofence.id ?? geofence.geofenceId ?? null,
  zoneId: geofence.zoneId ?? null,
  resourceId: geofence.resourceId ?? null,
  name: geofence.name || geofence.geofenceName || '—',
  description: geofence.description || '',
  type: geofence.type || geofence.geofenceType || '—',
  radius: geofence.radius ?? null,
  points: geofence.points || geofence.geofencePoints || [],
  lastWialonSync: geofence.lastWialonSync ?? null,
  geofenceType: geofence.type || geofence.geofenceType,
  geofencePoints: geofence.points || geofence.geofencePoints || [],
});

export const parseGeofenceListResponse = (data) => {
  if (!data) return [];

  if (Array.isArray(data)) {
    return data.map(normalizeGeofenceAbstract);
  }

  if (Array.isArray(data.unassignedGeofences)) {
    return data.unassignedGeofences.map(normalizeGeofenceAbstract);
  }

  if (Array.isArray(data.content)) {
    return data.content.map(normalizeGeofenceAbstract);
  }

  return [];
};

export const getGeofenceCenterPoint = (geofence = {}) => {
  const points = geofence.points || geofence.geofencePoints || [];
  const first = points[0];
  if (!first) return { latitude: 0, longitude: 0 };

  return {
    latitude: first.latitude ?? first.lat ?? 0,
    longitude: first.longitude ?? first.lng ?? 0,
  };
};

export const buildBranchPayloadFromGeofence = (geofence = {}) => {
  const center = getGeofenceCenterPoint(geofence);

  return {
    branchName: geofence.name || `Branch ${geofence.id}`,
    geofenceId: geofence.id,
    addressDTO: {
      latitude: center.latitude,
      longitude: center.longitude,
    },
    primaryContactDTO: {},
  };
};
