// App.js
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import SignupPage from '../components/pages/SignupPage';
import MainFrame from '../components/layout/MainFrame';
import { useAuth, LandingPage, PageLoader, clearAuthData } from '@tms/shared';
import { ThemeProviderWrapper } from '@tms/shared';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useState, useEffect, useCallback } from 'react';

//kc configs
const kcUrl = import.meta.env.VITE_KC_URL;
const kcRealm = import.meta.env.VITE_KC_REALM;
const kcClientId = import.meta.env.VITE_KC_CLIENTID;

function App() {
  // Use real Keycloak authentication
  const { isLoggedin, token, keycloak, userInfo } = useAuth({
    kcUrl,
    kcRealm,
    kcClientId,
  });

  console.log('User info:', userInfo);
  console.log('Keycloak config:', { kcUrl, kcRealm, kcClientId });

  const handleLogout = useCallback(() => {
    clearAuthData();
    if (keycloak) {
      keycloak.logout({
        redirectUri: window.location.origin
      });
    } else {
      window.location.reload();
    }
  }, [keycloak]);

  const handleExtend = useCallback(async () => {
    if (keycloak) {
      try {
        // Try to refresh the token. updateToken(-1) forces a refresh attempt.
        const refreshed = await keycloak.updateToken(-1);
        if (refreshed) {
          console.log('✅ Session extended successfully');
          localStorage.setItem('authToken', keycloak.token);
          localStorage.setItem('refreshToken', keycloak.refreshToken);
          // The useAuth hook interval will also eventually pick this up
        } else {
          console.warn('⚠️ Token could not be refreshed, logging out...');
          handleLogout();
        }
      } catch (error) {
        console.error('❌ Failed to extend session:', error);
        handleLogout();
      }
    }
  }, [keycloak, handleLogout]);

  useEffect(() => {
    let logoutTimer: any = null;

    const handleExpired = () => {
      confirmDialog({
        message: 'Your session has expired. Would you like to extend it or log out?',
        header: 'Session Expired',
        icon: 'pi pi-exclamation-triangle',
        acceptLabel: 'Extend Session',
        rejectLabel: 'Logout',
        acceptClassName: 'p-button-primary',
        rejectClassName: 'p-button-secondary',
        accept: () => {
          if (logoutTimer) clearTimeout(logoutTimer);
          handleExtend();
        },
        reject: handleLogout,
        onHide: handleLogout, // Default to logout if they just close it
      });

      // Auto-logout after 60 seconds if no action is taken
      if (logoutTimer) clearTimeout(logoutTimer);
      logoutTimer = setTimeout(() => {
        handleLogout();
      }, 60000);
    };

    window.addEventListener('tms-session-expired', handleExpired);
    return () => {
      window.removeEventListener('tms-session-expired', handleExpired);
      if (logoutTimer) clearTimeout(logoutTimer);
    };
  }, [handleExtend, handleLogout]);

  if (!keycloak) {
    return (
      <ThemeProviderWrapper>
        <PageLoader message="Initializing authentication system..." />
      </ThemeProviderWrapper>
    );
  }

  return (
    <ThemeProviderWrapper>
      <BrowserRouter>
        <Routes>
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/unauthorized"
            element={<div>Unauthorized Access</div>}
          />
          <Route
            path="/"
            element={
              isLoggedin ? (
                <MainFrame
                  token={token}
                  keycloak={keycloak}
                  userInfo={userInfo}
                  userRoles={userInfo?.roles || []}
                />
              ) : (
                <LandingPage keycloak={keycloak} />
              )
            }
          />
          <Route path="*" element={<div>404 Not Found</div>} />
        </Routes>
        <ConfirmDialog />
      </BrowserRouter>
    </ThemeProviderWrapper>
  );
}

export default App;
