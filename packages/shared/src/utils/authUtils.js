import axios from 'axios';

/**
 * Clears all authentication data from localStorage
 */
export const clearAuthData = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('refreshToken');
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
            // Update localStorage with new tokens
            localStorage.setItem('authToken', keycloak.token);
            localStorage.setItem('refreshToken', keycloak.refreshToken);
            
            // Retry the original request with new token
            const config = error.config;
            config.headers.Authorization = `Bearer ${keycloak.token}`;
            
            return axios.request(config);
          } else {
            console.log('ℹ️ Token is still valid, but request failed with 401');
            // Token is valid but still got 401 - this might be a permissions issue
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
