import axios from 'axios';

const Notification_URL = `https://api.admin.dev.tms.kainglobe.com/notifications/geofence/entry/callback`;
const FactoryExit_URL = `https://api.admin.dev.tms.kainglobe.com/notifications/geofence/factory-exit/callback`;

/**
 * Send a Wialon geofence entry notification
 * @param {string} encodedParams - URL-encoded notification parameters
 * @returns {Promise<Object>} Response from the API
 */
export const sendDeliveryUpdate = async (encodedParams) => {
  try {
    const response = await axios.post(
     Notification_URL,
      encodedParams,
      {
        headers: {
          'Content-Type': 'text/plain',
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error sending Wialon notification:', error);
    throw error;
  }
};

/**
 * Send a Wialon factory exit notification
 * @param {string} encodedParams - URL-encoded notification parameters
 * @returns {Promise<Object>} Response from the API
 */
export const sendFactoryExitUpdate = async (encodedParams) => {
  try {
    const response = await axios.post(
      FactoryExit_URL,
      encodedParams,
      {
        headers: {
          'Content-Type': 'text/plain',
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error sending factory exit notification:', error);
    throw error;
  }
};



export default {
  sendDeliveryUpdate,
  sendFactoryExitUpdate
};

