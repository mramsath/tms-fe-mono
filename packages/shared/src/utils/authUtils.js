/**
 * Authentication utility functions for handling session management
 */

/**
 * Clears all authentication data from localStorage
 */
export const clearAuthData = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('tenantId');
  localStorage.removeItem('userId');
  localStorage.removeItem('userRoles');
  console.log('Authentication data cleared from localStorage');
};

/**
 * Handles session timeout by clearing auth data and redirecting to login
 * @param {Object} keycloak - Keycloak instance
 */
export const handleSessionTimeout = (keycloak) => {
  console.log('🚨 Session timeout detected, redirecting to login...');
  
  // Clear local authentication data
  clearAuthData();
  
  // If keycloak instance is available, logout and redirect
  if (keycloak) {
    try {
      keycloak.logout({
        redirectUri: window.location.origin
      });
    } catch (error) {
      console.error('Error during keycloak logout:', error);
      // Fallback: reload page to trigger login flow
      window.location.reload();
    }
  } else {
    // Fallback: redirect to current page to trigger login flow
    console.log('No keycloak instance available, reloading page...');
    window.location.reload();
  }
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
          clearAuthData();
          
          try {
            keycloak.logout({
              redirectUri: window.location.origin
            });
          } catch (logoutError) {
            console.error('Error during keycloak logout:', logoutError);
            window.location.reload();
          }
        }
      } else {
        // No keycloak instance or not authenticated - clear auth and reload
        console.log('⚠️ No valid Keycloak session, clearing auth data...');
        clearAuthData();
        window.location.reload();
      }
    }
    return Promise.reject(error);
  };
};
