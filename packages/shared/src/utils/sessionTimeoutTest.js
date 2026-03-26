/**
 * Simple session timeout testing utility
 * Use this in browser console to test session timeout behavior
 */

/**
 * Simulates session timeout by clearing auth data and triggering logout
 */
export const testSessionTimeout = () => {
  console.log('🧪 Testing session timeout...');
  
  // Clear all authentication data
  localStorage.removeItem('authToken');
  localStorage.removeItem('tenantId');
  localStorage.removeItem('userId');
  localStorage.removeItem('userRoles');
  
  // Get keycloak instance
  const keycloak = window.keycloakInstance;
  
  if (keycloak) {
    console.log('🔄 Triggering Keycloak logout...');
    keycloak.logout({
      redirectUri: window.location.origin
    });
  } else {
    console.log('🔄 No Keycloak instance found, reloading page...');
    window.location.reload();
  }
};

/**
 * Checks current session status
 */
export const checkSessionStatus = () => {
  const token = localStorage.getItem('authToken');
  const tenantId = localStorage.getItem('tenantId');
  const userId = localStorage.getItem('userId');
  const userRoles = localStorage.getItem('userRoles');
  
  console.log('📊 Current Session Status:');
  console.log('- Token exists:', !!token);
  console.log('- Tenant ID:', tenantId);
  console.log('- User ID:', userId);
  console.log('- User Roles:', userRoles ? JSON.parse(userRoles) : 'None');
  console.log('- Keycloak instance:', !!window.keycloakInstance);
  
  if (token) {
    try {
      const decoded = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      const expirationTime = decoded.exp;
      const timeRemaining = expirationTime - currentTime;
      
      console.log(`⏰ Token expires in: ${timeRemaining} seconds (${Math.floor(timeRemaining / 60)} minutes)`);
    } catch (error) {
      console.error('Error parsing token:', error);
    }
  }
};

/**
 * Triggers the session expiry popup for testing
 */
export const triggerExpiryPopup = () => {
  console.log('🧪 Triggering session expiry popup...');
  const event = new CustomEvent('tms-session-expired', { 
    detail: { keycloak: window.keycloakInstance } 
  });
  window.dispatchEvent(event);
};

// Make functions available globally for testing
if (typeof window !== 'undefined') {
  window.testSessionTimeout = testSessionTimeout;
  window.checkSessionStatus = checkSessionStatus;
  window.triggerExpiryPopup = triggerExpiryPopup;
  
  console.log('🧪 Session timeout testing utilities loaded!');
  console.log('Available commands:');
  console.log('- testSessionTimeout() - Simulate session timeout');
  console.log('- checkSessionStatus() - Check current session status');
  console.log('- triggerExpiryPopup() - Trigger the new expiry popup UI');
}
