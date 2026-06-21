// App.js
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import WialonTriggerCreator from '../components/WialonTriggerCreator/WialonTriggerCreator';
import SignupPage from '../components/pages/SignupPage';
import MainFrame from '../components/layout/MainFrame';
import { useAuth, LandingPage, PageLoader, clearAuthData, refreshSession } from '@tms/shared';
import { ThemeProviderWrapper } from '@tms/shared';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useState, useEffect, useCallback } from 'react';

//kc configs
const kcUrl = import.meta.env.VITE_KC_URL;
const kcRealm = import.meta.env.VITE_KC_REALM;
const kcClientId = import.meta.env.VITE_KC_CLIENTID;

function App() {
  // Use real Keycloak authentication
  const { isLoggedin, token, keycloak, userInfo, refresh, initError } = useAuth({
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
    if (!keycloak) {
      console.error('❌ Keycloak instance not available');
      handleLogout();
      return;
    }

    try {
      console.log('🔄 Attempting to extend session...');
      // Use the refresh function from useAuth hook to ensure local state is synchronized
      const success = await refresh();

      if (success) {
        console.log('✅ Session extended successfully');
        // UI state will be automatically updated via useAuth hook
        // No page reload needed - tokens are updated in localStorage
        // Show success message (optional)
        confirmDialog({
          message: 'Your session has been extended. You can continue working.',
          header: 'Session Extended',
          icon: 'pi pi-check',
          acceptLabel: 'Continue',
          acceptClassName: 'p-button-primary',
          modal: true,
          accept: () => {},
        });
      } else {
        console.warn('⚠️ Session extension failed - refresh token may be expired');
        // Refresh token is likely expired, user needs to re-authenticate
        clearAuthData();
        handleLogout();
      }
    } catch (error) {
      console.error('❌ Failed to extend session:', error);
      handleLogout();
    }
  }, [keycloak, handleLogout, refresh]);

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
        // Removed onHide: handleLogout because it triggers logout immediately 
        // after clicking "Extend Session". The auto-logout timer below handles 
        // the case where no action is taken.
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

  if (initError) {
    return (
      <ThemeProviderWrapper>
        <div style={{ padding: '2rem', maxWidth: '640px', margin: '0 auto' }}>
          <h2>Authentication configuration missing</h2>
          <p>{initError}</p>
          <p>Restart the dev server after creating or updating <code>.env</code>.</p>
        </div>
      </ThemeProviderWrapper>
    );
  }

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
          <Route path="/wialon-trigger-creator" element={<WialonTriggerCreator />} />
          <Route
            path="/wialon-simulator"
            element={<Navigate to="/wialon-trigger-creator" replace />}
          />
          <Route path="*" element={<div>404 Not Found</div>} />
        </Routes>
        <ConfirmDialog />
      </BrowserRouter>
    </ThemeProviderWrapper>
  );
}

export default App;
