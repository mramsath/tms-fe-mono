import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
// import CustomerPage from './components/Customer/CustomerPage';
// // import LandingPage from 'mfe_host/LandingPage';

// import LanguageSwitcher from '../components/Customer/LanguageSwitcher';
import { LogoutButton, useAuth, LandingPage, PageLoader } from '@tms/shared';
import LanguageSwitcher from '../components/LanguageSwitcher';
// import Entities from '../components/Entity/Entities';
import { Box, Tabs, Tab } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import UserPage from '../components/User/UserPage';
import UITypePage from '../components/UIType/UITypePage';
import UIComponentPage from '../components/UIComponent/UIComponentPage';
import TenantPage from '../components/Tenant/TenantPage';
import BranchV2Page from '../components/Branch/CaravanFreshType/BranchV2Page';
import { getTenantColors } from '@tms/shared';

//kc configs
const kcUrl = import.meta.env.VITE_KC_URL;
const kcRealm = import.meta.env.VITE_KC_REALM;
const kcClientId = import.meta.env.VITE_KC_CLIENTID;

const App = () => {
  const { isLoggedin, keycloak, userInfo } = useAuth({ kcUrl, kcRealm, kcClientId });
  const [activeTab, setActiveTab] = useState(0);

  const handleCustomerChange = () => {
    console.debug('BranchV2Page onCustomerChange noop');
  };

  const allTabs = useMemo(
    () => [
      { label: 'Customers', content: <BranchV2Page selectedCustomerId={undefined} onCustomerChange={handleCustomerChange} userEmail={userInfo?.email} /> },
      { label: 'Tenants', content: <TenantPage userEmail={userInfo?.email} /> },
      { label: 'Users', content: <UserPage userEmail={userInfo?.email} /> },
      { label: 'UI Types', content: <UITypePage userEmail={userInfo?.email} /> },
      { label: 'UI Components', content: <UIComponentPage userEmail={userInfo?.email} /> },
    ],
    [userInfo?.email]
  );

  const isSuperAdmin = useMemo(
    () => (userInfo?.roles || []).map((r: string) => r.toLowerCase()).includes('superadmin'),
    [userInfo?.roles]
  );

  const visibleTabs = useMemo(
    () =>
      isSuperAdmin
        ? allTabs.filter((t) => !['Customers'].includes(t.label))
        : allTabs.filter((t) => ['Customers'].includes(t.label)),
    [allTabs, isSuperAdmin]
  );

  // Simple theme configuration
  const themeColors = useMemo(() => getTenantColors(userInfo?.email), [userInfo?.email]);

  useEffect(() => {
    if (activeTab >= visibleTabs.length) {
      setActiveTab(0);
    }
  }, [visibleTabs.length, activeTab]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };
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
                  {/* Left Side - Logo/Brand Space */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <LanguageSwitcher />
                  </Box>
                  <Box
                    sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}
                  >
                    <Tabs
                      value={activeTab}
                      onChange={handleTabChange}
                      sx={{
                        '& .MuiTabs-indicator': {
                          backgroundColor: themeColors.primary,
                          height: 3,
                        },
                        '& .MuiTab-root': {
                          textTransform: 'none',
                          fontSize: '16px',
                          fontWeight: 500,
                          minWidth: 120,
                          color: themeColors.textPrimary,
                          '&:hover': {
                            backgroundColor: themeColors.hover,
                            color: themeColors.primary,
                          },
                          '&.Mui-selected': {
                            color: themeColors.primary,
                            fontWeight: 600,
                          },
                        },
                      }}
                    >
                      {visibleTabs.map((t) => (
                        <Tab key={t.label} label={t.label} />
                      ))}
                    </Tabs>
                  </Box>
                  {/* Center - Navigation Tabs */}
                  {/* <Box
                    sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}
                  >
                    {activeTab === 0 && 'Customers'}
                    {activeTab === 1 && 'Users'}
                  </Box> */}

                  {/* Right Side - User Actions */}
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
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
                  {visibleTabs[activeTab]?.content}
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
