/**
 * Token Refresh Service
 * Handles Keycloak token refresh with manual API calls and state updates
 */

/**
 * Refresh access token using refresh_token grant
 * @param {string} refreshToken - The refresh token from Keycloak
 * @param {string} kcUrl - Keycloak URL
 * @param {string} kcRealm - Keycloak realm
 * @param {string} clientId - Keycloak client ID
 * @returns {Promise<Object>} - New tokens {access_token, refresh_token, expires_in}
 * @throws {Error} - If token refresh fails
 */
export const refreshTokenViaAPI = async (refreshToken, kcUrl, kcRealm, clientId) => {
  if (!refreshToken) {
    throw new Error('Refresh token is missing or invalid');
  }

  const tokenEndpoint = `${kcUrl}/realms/${kcRealm}/protocol/openid-connect/token`;
  
  try {
    const formData = new URLSearchParams();
    formData.append('grant_type', 'refresh_token');
    formData.append('client_id', clientId);
    formData.append('refresh_token', refreshToken);

    console.log('🔄 Attempting token refresh via API:', {
      endpoint: tokenEndpoint,
      clientId,
    });

    const response = await fetch(tokenEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.error_description || errorData.error || response.statusText;
      
      console.error('❌ Token refresh failed:', {
        status: response.status,
        error: errorMessage,
      });

      // Specific error handling
      if (response.status === 400) {
        if (errorMessage.includes('invalid_grant') || errorMessage.includes('expired')) {
          throw new Error('REFRESH_TOKEN_EXPIRED');
        }
        throw new Error(`Invalid refresh token: ${errorMessage}`);
      }
      
      throw new Error(`Token refresh failed: ${errorMessage}`);
    }

    const tokenData = await response.json();

    console.log('✅ Token refreshed successfully:', {
      expiresIn: tokenData.expires_in,
      scope: tokenData.scope,
    });

    return {
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token || refreshToken, // Use new refresh token if provided
      expires_in: tokenData.expires_in,
      token_type: tokenData.token_type || 'Bearer',
    };
  } catch (error) {
    console.error('❌ Token refresh API error:', error.message);
    throw error;
  }
};

/**
 * Update tokens in localStorage and Keycloak instance
 * @param {Object} keycloak - Keycloak instance
 * @param {Object} tokens - New tokens {access_token, refresh_token}
 */
export const updateTokensInStorage = (keycloak, tokens) => {
  if (tokens.access_token) {
    localStorage.setItem('authToken', tokens.access_token);
    localStorage.setItem('accessToken', tokens.access_token);
  }
  
  if (tokens.refresh_token) {
    localStorage.setItem('refreshToken', tokens.refresh_token);
  }

  // Update Keycloak instance tokens if available
  if (keycloak) {
    keycloak.token = tokens.access_token;
    if (tokens.refresh_token) {
      keycloak.refreshToken = tokens.refresh_token;
    }
  }

  console.log('✅ Tokens updated in storage and Keycloak instance');
};

/**
 * Refresh session using Keycloak instance or manual API call
 * @param {Object} keycloak - Keycloak instance
 * @param {Object} config - Configuration {kcUrl, kcRealm, clientId}
 * @returns {Promise<boolean>} - True if refresh successful, false otherwise
 */
export const refreshSession = async (keycloak, config = {}) => {
  if (!keycloak) {
    console.error('❌ Keycloak instance not available');
    return false;
  }

  const { kcUrl, kcRealm, clientId } = config;

  try {
    // Method 1: Try Keycloak updateToken first (preferred)
    if (keycloak.updateToken) {
      console.log('🔄 Attempting refresh via Keycloak.updateToken(-1)...');
      const refreshed = await keycloak.updateToken(-1); // Force refresh
      
      if (refreshed) {
        console.log('✅ Session refreshed successfully via Keycloak adapter');
        // Update localStorage with new token
        localStorage.setItem('authToken', keycloak.token);
        localStorage.setItem('accessToken', keycloak.token);
        if (keycloak.refreshToken) {
          localStorage.setItem('refreshToken', keycloak.refreshToken);
        }
        return true;
      } else {
        console.log('ℹ️ Keycloak.updateToken resolved false (no refresh needed or possible)');
      }
    }
  } catch (error) {
    console.warn('⚠️ Keycloak updateToken failed:', error.message);
  }

  // Method 2: Fall back to manual API call
  if (kcUrl && kcRealm && clientId) {
    try {
      console.log('🔄 Falling back to manual token refresh API call...');
      const refreshToken = localStorage.getItem('refreshToken') || keycloak.refreshToken;
      
      if (!refreshToken) {
        throw new Error('No refresh token found in storage or Keycloak instance');
      }

      const tokens = await refreshTokenViaAPI(refreshToken, kcUrl, kcRealm, clientId);
      updateTokensInStorage(keycloak, tokens);
      
      console.log('✅ Session refreshed via manual API call');
      return true;
    } catch (error) {
      console.error('❌ Manual token refresh failed:', error.message);
      
      // Check if it's a refresh token expiry error
      if (error.message === 'REFRESH_TOKEN_EXPIRED') {
        console.error('🚨 Refresh token has expired - user must re-authenticate');
        return false;
      }
      
      // Other errors might be temporary, but we should still fail
      return false;
    }
  }

  console.error('❌ Unable to refresh session - missing Keycloak config');
  return false;
};

/**
 * Get stored refresh token
 * @returns {string|null} - Stored refresh token or null
 */
export const getStoredRefreshToken = () => {
  return localStorage.getItem('refreshToken') || localStorage.getItem('refresh_token');
};

/**
 * Store refresh token to localStorage
 * @param {string} token - Refresh token to store
 */
export const storeRefreshToken = (token) => {
  if (token) {
    localStorage.setItem('refreshToken', token);
    localStorage.setItem('refresh_token', token); // Also store with alternate key for compatibility
  }
};

/**
 * Check if refresh token is available
 * @returns {boolean} - True if refresh token exists
 */
export const hasRefreshToken = () => {
  return !!(localStorage.getItem('refreshToken') || localStorage.getItem('refresh_token'));
};
