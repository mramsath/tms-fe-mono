import { useEffect, useRef, useState } from 'react';
import Keycloak from 'keycloak-js';
import { jwtDecode } from 'jwt-decode';
import { de } from 'date-fns/locale';
import { getTenantById } from '../services/TenentService';
import { handleSessionTimeout, clearAuthData } from '../utils/authUtils';

const useAuth = ({ kcUrl, kcRealm, kcClientId }) => {
  const isRun = useRef(false);
  const [token, setToken] = useState(null);
  const [isLoggedin, setIsLoggedin] = useState(false);
  const [keycloak, setKeycloak] = useState(null);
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
      ['admin', 'superadmin', 'standard'].includes(role.toLowerCase())
    );
    localStorage.setItem('userRoles', JSON.stringify(relevantRoles));
    return relevantRoles;
  };

  const fetchAndLogTenantDetails = async (tenantId) => {
    try {
      if (tenantId) {
        const tenantDetails = await getTenantById(tenantId);
        console.log('Tenant details fetched successfully:', tenantDetails);
        return tenantDetails;
      }
    } catch (error) {
      console.error('Failed to fetch tenant details:', error);
    }
    return null;
  };

  useEffect(() => {
    if (isRun.current) return;
    isRun.current = true;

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
          localStorage.setItem('tenantId', kc.idTokenParsed.tenant_id);
          localStorage.setItem('userId', kc.idTokenParsed.sub);
          // Decode token to extract user info
          const decodedToken = jwtDecode(kc.token);
          console.log('Keycloak token decoded:', decodedToken);
          
          // Log tenant ID when user logs in
          const tenantId = decodedToken.tenant_id;
          console.log('User logged in successfully. Tenant ID:', tenantId);
          
          // Fetch and log tenant details
          await fetchAndLogTenantDetails(tenantId);
          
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
                  localStorage.setItem('tenantId', kc.idTokenParsed.tenant_id);
                  localStorage.setItem('userId', kc.idTokenParsed.sub);
                  const decoded = jwtDecode(kc.token);
                  
                  // Log tenant ID during token refresh
                  const tenantId = decoded.tenant_id;
                  console.log('Token refreshed. Tenant ID:', tenantId);
                  
                  // Fetch and log tenant details during token refresh
                  await fetchAndLogTenantDetails(tenantId);
                  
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
                    tenantId: decodedToken.tenant_id,
                  });
                } else {
                  // console.log("Token is still valid; no refresh needed.");
                }
              })
              .catch((error) => {
                console.error('Failed to refresh token:', error);
                // Handle session timeout when token refresh fails
                console.log('🔄 Session expired - redirecting to login...');
                setIsLoggedin(false);
                setToken(null);
                setUserInfo({
                  email: '',
                  username: '',
                  roles: [],
                });
                clearAuthData();
                
                // Force redirect to login by calling keycloak logout
                if (kc) {
                  kc.logout({
                    redirectUri: window.location.origin
                  });
                } else {
                  // Fallback: reload page to trigger login flow
                  window.location.reload();
                }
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
  }, []);

  return { isLoggedin, token, keycloak, userInfo };
};

export default useAuth;
