import { useEffect, useRef, useState } from 'react';
import Keycloak from 'keycloak-js';
import { jwtDecode } from 'jwt-decode';
import { de } from 'date-fns/locale';
import { getTenantById } from '../services/TenentService';
import { handleSessionTimeout, clearAuthData } from '../utils/authUtils';
import { storeRefreshToken, refreshSession } from '../services/tokenRefreshService';
import axios from 'axios';

const useAuth = ({ kcUrl, kcRealm, kcClientId }) => {
  const isRun = useRef(false);
  const [token, setToken] = useState(null);
  const [isLoggedin, setIsLoggedin] = useState(false);
  const [keycloak, setKeycloak] = useState(null);
  const [initError, setInitError] = useState(null);
  const [userInfo, setUserInfo] = useState({
    email: '',
    username: '',
    roles: [],
  });

  //kc configs
  // const kcUrl = import.meta.env.VITE_KC_URL;
  // const kcRealm = import.meta.env.VITE_KC_REALM;
  // const kcClientId = import.meta.env.VITE_KC_CLIENTID;

  const processUserRoles = (decodedToken) => {
    const roles = decodedToken.realm_access?.roles || [];
    // Filter for relevant roles (admin, superadmin, standard) and store them
    const relevantRoles = roles.filter((role) =>
      ['admin', 'superadmin', 'standard', 'branch-manager'].includes(
        role.toLowerCase()
      )
    );
    localStorage.setItem('userRoles', JSON.stringify(relevantRoles));
    return relevantRoles;
  };

  /**
   * Fetch tenant details using a direct axios call without interceptors.
   * This is used during login flow to avoid triggering logout on 401 errors.
   * @param {number|string} tenantId - The tenant ID to fetch
   * @param {string} authToken - The authentication token to use
   */
  const fetchAndLogTenantDetails = async (tenantId, authToken) => {
    try {
      if (tenantId && authToken) {
        // Use direct axios call without the interceptor to avoid logout on error
        const response = await axios.get(
          `${import.meta.env.VITE_AUTH_API}/tenant/${tenantId}`,
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${authToken}`,
            },
          }
        );
        console.log('Tenant details fetched successfully:', response.data);
        return response.data;
      }
    } catch (error) {
      // Log the error but don't trigger logout - this is a non-critical call
      console.warn('Failed to fetch tenant details (non-critical):', error?.message || error);
    }
    return null;
  };

  useEffect(() => {
    if (isRun.current) return;
    isRun.current = true;

    if (!kcUrl || !kcRealm || !kcClientId) {
      const message =
        'Missing Keycloak configuration. Set VITE_KC_URL, VITE_KC_REALM, and VITE_KC_CLIENTID in apps/host/.env (run: cd apps/host && ./setup-env.sh).';
      console.error(message, { kcUrl, kcRealm, kcClientId });
      setInitError(message);
      return;
    }

    // Initialize Keycloak with your server, realm, and clientId.
    const kc = new Keycloak({
      url: kcUrl, // Change to your Keycloak URL
      realm: kcRealm, // Change to your realm
      clientId: kcClientId, // Change to your client ID
    });

    const initKeycloak = async () => {
      try {
        // Using check-sso to silently check for an existing session
        const authenticated = await kc.init({
          onLoad: 'check-sso', // Changed from 'login-required' to allow existing sessions
          checkLoginIframe: true, // Enable iframe check for token refresh
        });

        setKeycloak(kc);
        // Set keycloak instance on window for API clients to access
        window.keycloakInstance = kc;

        if (authenticated) {
          console.log('✅ User authenticated successfully');
          setIsLoggedin(true);
          setToken(kc.token);

          localStorage.setItem('authToken', kc.token);
          localStorage.setItem('accessToken', kc.token);
          localStorage.setItem('tenantId', kc.idTokenParsed.tenant_id);
          localStorage.setItem('userId', kc.idTokenParsed.sub);
          
          // Store refresh token for manual token refresh fallback
          if (kc.refreshToken) {
            storeRefreshToken(kc.refreshToken);
          }
          
          // Decode token to extract user info
          const decodedToken = jwtDecode(kc.token);
          console.log('Keycloak token decoded:', decodedToken);

          // Log tenant ID when user logs in
          const tenantId = decodedToken.tenant_id;
          console.log('User logged in successfully. Tenant ID:', tenantId);

          // Fetch and log tenant details (using direct axios to avoid interceptor during login)
          await fetchAndLogTenantDetails(tenantId, kc.token);

          const userRoles = processUserRoles(decodedToken);

          setUserInfo({
            // @ts-ignore
            email: decodedToken.email,
            // @ts-ignore
            username: decodedToken.preferred_username,
            roles: userRoles,
            tenantId: decodedToken.tenant_id,
            firstName: decodedToken.given_name || '',
            lastName: decodedToken.family_name || '',
            userId: decodedToken.sub,
            branchName: decodedToken.branch_name || '',
            branchId: decodedToken.branch_id || '',
          });

          // Schedule token refresh every minute.
          const refreshInterval = setInterval(() => {
            console.log('🔄 Attempting token refresh...');
            // Only refresh if token's remaining validity is less than 30 seconds
            kc.updateToken(30)
              .then(async (refreshed) => {
                if (refreshed) {
                  console.log('Token refreshed:', kc.token);
                  setToken(kc.token);
                  localStorage.setItem('authToken', kc.token);
                  localStorage.setItem('accessToken', kc.token);
                  localStorage.setItem('tenantId', kc.idTokenParsed.tenant_id);
                  localStorage.setItem('userId', kc.idTokenParsed.sub);
                  
                  // Store updated refresh token
                  if (kc.refreshToken) {
                    storeRefreshToken(kc.refreshToken);
                  }
                  
                  const decoded = jwtDecode(kc.token);

                  // Log tenant ID during token refresh
                  const tenantId = decoded.tenant_id;
                  console.log('Token refreshed. Tenant ID:', tenantId);

                  // Fetch and log tenant details during token refresh (using direct axios)
                  await fetchAndLogTenantDetails(tenantId, kc.token);

                  const updatedRoles = processUserRoles(decoded);

                  setUserInfo({
                    // @ts-ignore
                    email: decoded.email,
                    // @ts-ignore
                    username: decoded.preferred_username,
                    roles: updatedRoles,
                    firstName: decoded.given_name || '',
                    lastName: decoded.family_name || '',
                    userId: decoded.sub,
                    tenantId: decoded.tenant_id ?? decodedToken.tenant_id,
                    branchName: decoded.branch_name || '',
                    branchId: decoded.branch_id || '',
                  });
                } else {
                  // console.log("Token is still valid; no refresh needed.");
                }
              })
              .catch((error) => {
                console.error('Failed to refresh token:', error);
                // Handle session timeout when token refresh fails
                handleSessionTimeout(kc);
              });
          }, 60000); // Run every 60 seconds

          // Clear the interval when component unmounts
          return () => clearInterval(refreshInterval);
        } else {
          console.log('❌ User not authenticated - showing login page');
          setIsLoggedin(false);
          setToken(null);
          setUserInfo({
            email: '',
            username: '',
            roles: [],
          });
        }
      } catch (error) {
        console.error('Keycloak initialization error:', error);
        console.error('Error details:', {
          message: error.message,
          type: error.type,
          error: error.error,
          error_description: error.error_description,
          url: error.url
        });

        // Check if it's a 400 Bad Request error
        if (error.error === 'invalid_request' || error.status === 400) {
          console.error('400 Bad Request detected. Possible causes:');
          console.error('1. User account might be disabled or locked');
          console.error('2. User might be missing required attributes (tenant_id)');
          console.error('3. Client configuration issue for mfe-host');
          console.error('4. Session corruption - try clearing browser data');
        }
      }
    };

    initKeycloak();
  }, [kcUrl, kcRealm, kcClientId]);

  /**
   * Manually trigger session refresh and update local state
   */
  const refresh = async () => {
    if (!keycloak) {
      console.warn('⚠️ Cannot refresh: Keycloak instance not initialized');
      return false;
    }

    try {
      // Call the shared refreshSession service
      const success = await refreshSession(keycloak, {
        kcUrl,
        kcRealm,
        kcClientId,
      });

      if (success) {
        console.log('✅ Local state updated after session refresh');
        // Update local state with the new token from the updated keycloak instance
        setToken(keycloak.token);

        // Update user info from the new token
        const decoded = jwtDecode(keycloak.token);
        const updatedRoles = processUserRoles(decoded);

        setUserInfo((prev) => ({
          ...prev,
          email: decoded.email,
          username: decoded.preferred_username,
          roles: updatedRoles,
          firstName: decoded.given_name || '',
          lastName: decoded.family_name || '',
          userId: decoded.sub,
          branchName: decoded.branch_name || '',
          branchId: decoded.branch_id || '',
        }));
      }

      return success;
    } catch (error) {
      console.error('❌ Error during manual refresh state update:', error);
      return false;
    }
  };

  return { isLoggedin, token, keycloak, userInfo, refresh, initError };
};

export default useAuth;
