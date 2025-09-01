import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
// import CustomerPage from './components/Customer/CustomerPage';
// // import LandingPage from 'mfe_host/LandingPage';

// import LanguageSwitcher from '../components/Customer/LanguageSwitcher';
import { LogoutButton, useAuth } from '@tms/shared';
import LanguageSwitcher from '../components/LanguageSwitcher';
import Entities from '../components/Entity/Entities';
import { Box, Tabs, Tab } from '@mui/material';
import { useState } from 'react';
import UserPage from '../components/User/UserPage';
import BusinessTypePage from '../components/BusinessType/BusinessTypePage';
import UITypePage from '../components/UIType/UITypePage';
import UIComponentPage from '../components/UIComponent/UIComponentPage';
import TenantPage from '../components/Tenant/TenantPage';
import BranchV2Page from '../components/Branch/BusinessType_2/BranchV2Page';

//kc configs
const kcUrl = import.meta.env.VITE_KC_URL;
const kcRealm = import.meta.env.VITE_KC_REALM;
const kcClientId = import.meta.env.VITE_KC_CLIENTID;

const App = () => {
  const { isLoggedin, keycloak } = useAuth({ kcUrl, kcRealm, kcClientId });
  const [activeTab, setActiveTab] = useState(0);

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
                      <Tab label="Customers" />
                      <Tab label="Tenants" />
                      <Tab label="Users" />
                      <Tab label="Business Types" />
                      <Tab label="UI Types" />
                      <Tab label="UI Components" />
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
                <Box sx={{ pt: 1 }}>
                  {activeTab === 0 && <BranchV2Page />}
                  {activeTab === 1 && <TenantPage />}
                  {activeTab === 2 && <UserPage />}
                  {activeTab === 3 && <BusinessTypePage />}
                  {activeTab === 4 && <UITypePage />}
                  {activeTab === 5 && <UIComponentPage />}
                </Box>
              </Box>
            ) : (
              // <LandingPage keycloak={keycloak} />
              <div>Redirecting to login...</div>
            )
          }
        />
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
    </Router>
  );
};

export default App;
