import { adminApiClient } from '@tms/shared';

/**
 * Message Service
 * Handles all message-related API calls
 */

/**
 * Get all messages for the current user
 * @param {Object} params - Query parameters (page, limit, status, etc.)
 * @returns {Promise<Object>} Paginated messages data
 */
export const getAllMessages = async (params = {}) => {
  try {
    const queryParams = {
      page: params.page || 1,
      limit: params.limit || 10,
      ...params
    };

    const response = await adminApiClient.get('/messages', { params: queryParams });
    return response.data;
  } catch (error) {
    console.error('Error fetching messages:', error);
    throw error;
  }
};

/**
 * Get unread message count
 * @returns {Promise<number>} Count of unread messages
 */
export const getUnreadMessageCount = async () => {
  try {
    const response = await adminApiClient.get('/messages/unread-count');
    return response.data.count || 0;
  } catch (error) {
    console.error('Error fetching unread message count:', error);
    throw error;
  }
};

/**
 * Mark message as read
 * @param {string} messageId - ID of the message to mark as read
 * @returns {Promise<Object>} Updated message data
 */
export const markMessageAsRead = async (messageId) => {
  try {
    const response = await adminApiClient.patch(`/messages/${messageId}/read`);
    return response.data;
  } catch (error) {
    console.error('Error marking message as read:', error);
    throw error;
  }
};

/**
 * Mark all messages as read
 * @returns {Promise<Object>} Success response
 */
export const markAllMessagesAsRead = async () => {
  try {
    const response = await adminApiClient.patch('/messages/mark-all-read');
    return response.data;
  } catch (error) {
    console.error('Error marking all messages as read:', error);
    throw error;
  }
};

/**
 * Send a new message
 * @param {Object} messageData - Message data (recipient, content, etc.)
 * @returns {Promise<Object>} Created message data
 */
export const sendMessage = async (messageData) => {
  try {
    const response = await adminApiClient.post('/messages', messageData);
    return response.data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

/**
 * Reply to a message
 * @param {string} messageId - ID of the message to reply to
 * @param {Object} replyData - Reply data
 * @returns {Promise<Object>} Created reply data
 */
export const replyToMessage = async (messageId, replyData) => {
  try {
    const response = await adminApiClient.post(`/messages/${messageId}/reply`, replyData);
    return response.data;
  } catch (error) {
    console.error('Error replying to message:', error);
    throw error;
  }
};

/**
 * Delete a message
 * @param {string} messageId - ID of the message to delete
 * @returns {Promise<Object>} Success response
 */
export const deleteMessage = async (messageId) => {
  try {
    const response = await adminApiClient.delete(`/messages/${messageId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting message:', error);
    throw error;
  }
};

/**
 * Get conversation thread
 * @param {string} conversationId - ID of the conversation
 * @returns {Promise<Object>} Conversation data with messages
 */
export const getConversation = async (conversationId) => {
  try {
    const response = await adminApiClient.get(`/messages/conversations/${conversationId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching conversation:', error);
    throw error;
  }
};

