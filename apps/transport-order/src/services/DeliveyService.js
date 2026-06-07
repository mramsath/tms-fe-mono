import axios from 'axios';

const DEFAULT_FACTORY_ZONE =
  import.meta.env.VITE_FACTORY_GEOFENCE_NAME || 'CARAVAN FRESH FACTORY WATTALA';

export function getGeofenceCallbackUrl() {
  const adminApi = import.meta.env.VITE_ADMIN_API || '';
  if (!adminApi) {
    return 'https://api.admin.dev.tms.kainglobe.com/notifications/geofence/callback';
  }
  const base = adminApi.replace(/\/admin\/api\/?$/, '');
  return `${base}/notifications/geofence/callback`;
}

/**
 * Build a Wialon-style geofence callback body (comma-separated key=value pairs).
 * @param {Object} params
 * @param {'ENTRY'|'EXIT'} params.notificationType - Wialon trigger type
 */
export function buildWialonCallbackBody({
  notificationType,
  unit,
  zone,
  posTime = new Date().toISOString(),
  speed = '0',
  location = '0,0',
  geofenceId,
  vehicleId,
  tenantId,
  transportJobId,
  transportOrderId,
}) {
  const parts = [
    `NOTIFICATION_TYPE=${notificationType}`,
    `UNIT=${unit}`,
    `ZONE=${zone}`,
    `POS_TIME=${posTime}`,
    `SPEED=${speed}`,
    `LOCATION=${location}`,
  ];

  if (geofenceId != null && geofenceId !== '') {
    parts.push(`GeofenceId=${geofenceId}`);
  }
  if (vehicleId != null && vehicleId !== '') {
    parts.push(`VehicleIds=[${vehicleId}]`);
  }
  if (tenantId != null && tenantId !== '') {
    parts.push(`tenantId=${tenantId}`);
  }
  if (transportJobId != null && transportJobId !== '') {
    parts.push(`transportJobId=${transportJobId}`);
  }
  if (transportOrderId != null && transportOrderId !== '') {
    parts.push(`transportOrderId=${transportOrderId}`);
  }

  return parts.join(', ');
}

export function encodeWialonCallbackBody(body) {
  return encodeURIComponent(body).replace(/%20/g, '+');
}

export function getDefaultFactoryZoneName() {
  return DEFAULT_FACTORY_ZONE;
}

export function refreshNotificationBell() {
  window.dispatchEvent(new Event('notifications:refresh'));
}

/**
 * POST a simulated Wialon geofence callback to the unified TMS endpoint.
 * @param {string} body - Raw comma-separated callback body (not pre-encoded)
 */
export const sendGeofenceCallback = async (body) => {
  const encodedBody = encodeWialonCallbackBody(body);
  try {
    const response = await axios.post(getGeofenceCallbackUrl(), encodedBody, {
      headers: {
        'Content-Type': 'text/plain',
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error sending Wialon geofence callback:', error);
    throw error;
  }
};

/** @deprecated Use sendGeofenceCallback with buildWialonCallbackBody */
export const sendDeliveryUpdate = async (encodedParams) => {
  try {
    const response = await axios.post(getGeofenceCallbackUrl(), encodedParams, {
      headers: {
        'Content-Type': 'text/plain',
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error sending Wialon notification:', error);
    throw error;
  }
};

/** @deprecated Use sendGeofenceCallback with buildWialonCallbackBody */
export const sendFactoryExitUpdate = async (encodedParams) => {
  return sendDeliveryUpdate(encodedParams);
};

export default {
  getGeofenceCallbackUrl,
  buildWialonCallbackBody,
  encodeWialonCallbackBody,
  getDefaultFactoryZoneName,
  refreshNotificationBell,
  sendGeofenceCallback,
  sendDeliveryUpdate,
  sendFactoryExitUpdate,
};
