import axios from 'axios';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';
const Notification_URL = `https://api.admin.dev.tms.kainglobe.com/notifications/geofence/entry/callback`;
/**
 * Send a Wialon geofence entry notification
 * @param {string} encodedParams - URL-encoded notification parameters
 * @returns {Promise<Object>} Response from the API
 */
export const sendWialonNotification = async (encodedParams) => {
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
 * Get notification history for a transport job
 * @param {number} transportJobId - Transport job ID
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number (default: 0)
 * @param {number} params.size - Page size (default: 20)
 * @returns {Promise<Object>} Notification history
 */
export const getNotificationHistory = async (transportJobId, params = {}) => {
  try {
    const { page = 0, size = 20 } = params;
    const response = await axios.get(
      `${API_BASE_URL}/wialon/notifications/history/${transportJobId}`,
      {
        params: { page, size },
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching notification history:', error);
    throw error;
  }
};

/**
 * Get Wialon device status
 * @param {string} wialonId - Wialon device ID
 * @returns {Promise<Object>} Device status
 */
export const getWialonDeviceStatus = async (wialonId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/wialon/device/${wialonId}/status`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching Wialon device status:', error);
    throw error;
  }
};

/**
 * Update notification status (read, acknowledged, etc.)
 * @param {number} notificationId - Notification ID
 * @param {string} status - New status
 * @returns {Promise<Object>} Updated notification
 */
export const updateNotificationStatus = async (notificationId, status) => {
  try {
    const response = await axios.patch(
      `${API_BASE_URL}/wialon/notifications/${notificationId}/status`,
      { status },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error updating notification status:', error);
    throw error;
  }
};

/**
 * Delete a notification
 * @param {number} notificationId - Notification ID
 * @returns {Promise<Object>} Response
 */
export const deleteNotification = async (notificationId) => {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/wialon/notifications/${notificationId}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
};

export default {
  sendWialonNotification,
  getNotificationHistory,
  getWialonDeviceStatus,
  updateNotificationStatus,
  deleteNotification,
};

