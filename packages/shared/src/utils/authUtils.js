/**
 * Authentication utility functions for handling session management
 */
import { refreshSession } from '../services/tokenRefreshService';

/**
 * Clears all authentication data from localStorage
 */
export const clearAuthData = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('tenantId');
  localStorage.removeItem('userId');
  localStorage.removeItem('userRoles');
  console.log('Authentication data cleared from localStorage');
};

/**
 * Handles session timeout by clearing auth data and notifying the UI
 * @param {Object} keycloak - Keycloak instance
 */
export const handleSessionTimeout = (keycloak) => {
  console.log('🚨 Session timeout detected, notifying UI...');
  
  // Clear local authentication data - keep it for now so we can potentially "Extend"
  // If we clear it immediately, "Extend" might be harder if it needs old info
  // But standard practice is to clear it when session is dead.
  // clearAuthData();
  
  // Dispatch custom event for the UI to show a popup
  const event = new CustomEvent('tms-session-expired', { 
    detail: { keycloak } 
  });
  window.dispatchEvent(event);
};

/**
 * Checks if an error is an authentication error (401, 403)
 * @param {Object} error - Error object
 * @returns {boolean} - True if it's an auth error
 */
export const isAuthError = (error) => {
  const status = error?.response?.status || error?.status;
  return status === 401 || status === 403;
};

/**
 * Creates a response interceptor for handling authentication errors
 * @param {Object} keycloak - Keycloak instance
 * @returns {Function} - Response interceptor function
 */
export const createAuthErrorInterceptor = (keycloak) => {
  return async (error) => {
    if (isAuthError(error)) {
      console.error('🚨 Authentication error detected:', error);
      console.log('Status:', error?.response?.status || error?.status);
      console.log('URL:', error?.config?.url);
      
      // Try to refresh the token first before logging out
      if (keycloak && keycloak.authenticated) {
        try {
          console.log('🔄 Attempting token refresh before logout...');
          const refreshed = await keycloak.updateToken(5); // Force refresh if less than 5 seconds validity
          
          if (refreshed) {
            console.log('✅ Token refreshed successfully, retrying request...');
            // Update localStorage with new token
            localStorage.setItem('authToken', keycloak.token);
            localStorage.setItem('accessToken', keycloak.token);
            if (keycloak.refreshToken) {
              localStorage.setItem('refreshToken', keycloak.refreshToken);
            }
            
            // Retry the original request with new token
            const config = error.config;
            config.headers.Authorization = `Bearer ${keycloak.token}`;
            
            // Use a fresh axios instance to avoid interceptor loop
            const axios = (await import('axios')).default;
            return axios.request(config);
          } else {
            console.log('ℹ️ Token is still valid, but request failed with 401');
            // Token is valid but still got 401 - this might be a permissions issue
            // Don't logout, just reject the error
            return Promise.reject(error);
          }
        } catch (refreshError) {
          console.error('❌ Token refresh failed:', refreshError);
          // Token refresh failed - session is truly expired
          handleSessionTimeout(keycloak);
        }
      } else {
        // No keycloak instance or not authenticated
        console.log('⚠️ No valid Keycloak session detected');
        handleSessionTimeout(keycloak);
      }
    }
    return Promise.reject(error);
  };
};
