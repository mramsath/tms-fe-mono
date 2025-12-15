import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
// import VehiclePage from './components/Vehicle/VehiclePage';
// import LandingPage from 'mfe_host/LandingPage';
import { Box, Typography } from '@mui/material';
import LanguageSwitcher from '../components/LanguageSwitcher';
import VehiclePageV2 from '../components/CaravanFreshType/Vehicle/VehiclePageV2';
import { LogoutButton, useAuth, LandingPage, PageLoader } from '@tms/shared';
import { getTenantColors } from '@tms/shared';
import { useMemo } from 'react';

//kc configs
const kcUrl = import.meta.env.VITE_KC_URL;
const kcRealm = import.meta.env.VITE_KC_REALM;
const kcClientId = import.meta.env.VITE_KC_CLIENTID;

const App = () => {
  const { isLoggedin, keycloak, userInfo } = useAuth({ kcUrl, kcRealm, kcClientId });
  const themeColors = useMemo(() => getTenantColors(userInfo?.tenantId), [userInfo?.tenantId]);

  if (!keycloak) {
    return <PageLoader message="Initializing authentication..." />;
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            isLoggedin ? (
              <Box sx={{ 
                backgroundColor: themeColors.backgroundTertiary, 
                height: '100vh',
                width: '100vw',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
              }}>
                {/* Header Section */}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0px 24px',
                    backgroundColor: themeColors.headerBackground,
                    borderBottom: `1px solid ${themeColors.borderColor}`,
                    boxShadow: `0 2px 4px ${themeColors.shadow}`,
                    color: themeColors.textPrimary,
                    flexShrink: 0, // Prevent header from shrinking
                    height: '64px',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <LanguageSwitcher />
                  </Box>
                  <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: themeColors.textPrimary, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Vehicle Management
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <LogoutButton keycloak={keycloak} />
                  </Box>
                </Box>

                {/* Content Section */}
                <Box sx={{ 
                  flex: 1,
                  backgroundColor: themeColors.backgroundTertiary, 
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: 0 // Important for flex shrinking
                }}>
                  <VehiclePageV2 userEmail={userInfo?.email} />
                </Box>
              </Box>
            ) : (
              <LandingPage keycloak={keycloak} />
            )
          }
        />
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
    </Router>
  );
};

export default App;
