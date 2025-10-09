import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
// import CustomerPage from './components/Customer/CustomerPage';
// // import LandingPage from 'mfe_host/LandingPage';

// import LanguageSwitcher from '../components/Customer/LanguageSwitcher';
import { LogoutButton, useAuth, LandingPage } from '@tms/shared';
import LanguageSwitcher from '../components/LanguageSwitcher';
// import Entities from '../components/Entity/Entities';
import { Box, Tabs, Tab } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import UserPage from '../components/User/UserPage';
import UITypePage from '../components/UIType/UITypePage';
import UIComponentPage from '../components/UIComponent/UIComponentPage';
import TenantPage from '../components/Tenant/TenantPage';
import BranchV2Page from '../components/Branch/CaravanFreshType/BranchV2Page';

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
      { label: 'Customers', content: <BranchV2Page selectedCustomerId={undefined} onCustomerChange={handleCustomerChange} /> },
      { label: 'Tenants', content: <TenantPage /> },
      { label: 'Users', content: <UserPage /> },
      { label: 'UI Types', content: <UITypePage /> },
      { label: 'UI Components', content: <UIComponentPage /> },
    ],
    []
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

  useEffect(() => {
    if (activeTab >= visibleTabs.length) {
      setActiveTab(0);
    }
  }, [visibleTabs.length, activeTab]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };
  if (!keycloak) {
    return <div>Loading...</div>; // Add a loading spinner or skeleton screen
  }

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            isLoggedin ? (
              <Box>
                {/* Header Section */}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0px 24px',
                    backgroundColor: '#f8f9fa',
                    borderBottom: '1px solid #e0e0e0',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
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
                          backgroundColor: '#1976d2',
                          height: 3,
                        },
                        '& .MuiTab-root': {
                          textTransform: 'none',
                          fontSize: '16px',
                          fontWeight: 500,
                          minWidth: 120,
                          '&:hover': {
                            backgroundColor: 'rgba(25, 118, 210, 0.04)',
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
                <Box sx={{ pt: 1 }}>{visibleTabs[activeTab]?.content}</Box>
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
