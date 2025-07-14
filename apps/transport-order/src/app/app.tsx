import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
// import LandingPage from 'mfe_host/LandingPage';
import TransportOrderAllTabs from '../components/BusinessType_1/TransportOrderAllTabsV2';
import LanguageSwitcher from '../components/BusinessType_1/LanguageSwitcher';
import { LogoutButton, useAuth } from '@tms/shared';
import { Box, Tabs, Tab } from '@mui/material';
import { useState } from 'react';
import ProductPageV2 from '../components/BusinessType_1/Product/ProductPageV2';
import CategoryPageV2 from '../components/BusinessType_1/Category/CategoryPageV2';
// import LanguageSwitcher from 'mfe_host/LanguageSwitcher';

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
                    padding: '16px 24px',
                    backgroundColor: '#f8f9fa',
                    borderBottom: '1px solid #e0e0e0',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  }}
                >
                  {/* Left Side - Logo/Brand Space */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <LanguageSwitcher />
                  </Box>

                  {/* Center - Navigation Tabs */}
                  <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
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
                      <Tab label="Categories" />
                      <Tab label="Products" />
                      <Tab label="Orders" />
                    </Tabs>
                  </Box>

                  {/* Right Side - User Actions */}
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <LogoutButton keycloak={keycloak} />
                  </Box>
                </Box>

                {/* Content Section */}
                <Box >
                  {activeTab === 0 && <CategoryPageV2 />}
                  {activeTab === 1 && <ProductPageV2 />}
                  {activeTab === 2 && <TransportOrderAllTabs />}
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