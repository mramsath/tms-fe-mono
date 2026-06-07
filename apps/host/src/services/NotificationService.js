import { adminApiClient } from '@tms/shared';

/**
 * Notification Service
 * Handles all notification-related API calls
 */

/**
 * Get all notifications for the current user
 * @param {Object} params - Query parameters (page, limit, status, etc.)
 * @returns {Promise<Object>} Paginated notifications data
 */
export const getAllNotifications = async (params = {}) => {
  try {
    const queryParams = {
      ...params,
    };

    const response = await adminApiClient.get('/notifications', {
      params: queryParams,
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw error;
  }
};

/**
 * Get unread notification count
 * @returns {Promise<number>} Count of unread notifications
 */
export const getUnreadNotificationCount = async () => {
  try {
    const response = await adminApiClient.get('/notifications/count/unread');
    const data = response.data;
    if (typeof data === 'number') {
      return data;
    }
    if (data && typeof data === 'object') {
      return data.count ?? data.unreadCount ?? 0;
    }
    return 0;
  } catch (error) {
    console.error('Error fetching unread notification count:', error);
    throw error;
  }
};

/**
 * Mark notification as read
 * @param {string} notificationId - ID of the notification to mark as read
 * @returns {Promise<Object>} Updated notification data
 */
export const markNotificationAsRead = async (notificationId) => {
  try {
    const response = await adminApiClient.patch(
      `/notifications/${notificationId}/read`
    );
    return response.data;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

export const markNotificationAsUnRead = async (notificationId) => {
  try {
    const response = await adminApiClient.patch(
      `/notifications/${notificationId}/unread`
    );
    return response.data;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};
/**
 * Mark all notifications as read
 * @returns {Promise<Object>} Success response
 */
export const markAllNotificationsAsRead = async () => {
  try {
    const response = await adminApiClient.patch('/notifications/mark-all-read');
    return response.data;
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
};

/**
 * Delete a notification
 * @param {string} notificationId - ID of the notification to delete
 * @returns {Promise<Object>} Success response
 */
export const deleteNotification = async (notificationId) => {
  try {
    const response = await adminApiClient.delete(
      `/notifications/${notificationId}`
    );
    return response.data;
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
};

export const bulkDeleteNotifications = async (ids) => {
  try {
    const response = await adminApiClient.post('/notifications/bulk-delete', {
      ids,
    });
    return response.data;
  } catch (error) {
    console.error('Error bulk deleting notifications:', error);
    throw error;
  }
};

/**
 * Create a new notification (for admin/system use)
 * @param {Object} notificationData - Notification data
 * @returns {Promise<Object>} Created notification data
 */
export const createNotification = async (notificationData) => {
  try {
    const response = await adminApiClient.post(
      '/notifications',
      notificationData
    );
    return response.data;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};
