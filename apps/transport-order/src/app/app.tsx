import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
// import LandingPage from 'mfe_host/LandingPage';
import TransportOrderAllTabs from '../components/BusinessType_1/TransportOrderAllTabsV2';
import LanguageSwitcher from '../components/BusinessType_1/LanguageSwitcher';
import { LogoutButton, useAuth, LandingPage } from '@tms/shared';
import { Box, Tabs, Tab } from '@mui/material';
import { useState, useMemo } from 'react';
import ProductPageV1 from '../components/BusinessType_1/Product/ProductPageV2';
import CategoryPageV1 from '../components/BusinessType_1/Category/CategoryPageV2';
import ProductPageV2 from '../components/BusinessType_2/Product/ProductPageV2';
import CategoryPageV2 from '../components/BusinessType_2/Category/CategoryPageV2';
import TransportJobPage from '../components/BusinessType_2/TransportJob/TransportJobPage';
import TransportOrderAllTabsV2 from '../components/BusinessType_2/TransportOrder/TransportOrderAllTabsV2';
import PackageType from '../components/BusinessType_2/PackageType/PackageType';
import TransportJobStatusPage from '../components/BusinessType_2/TransportJobStatus/TransportJobStatusPage';
import LoadScreen from '../components/BusinessType_2/TransportJobStatus/LoadScreen';
import RoutePage from '../components/BusinessType_2/Route/RoutePage';

// import LanguageSwitcher from 'mfe_host/LanguageSwitcher';

//kc configs
const kcUrl = import.meta.env.VITE_KC_URL;
const kcRealm = import.meta.env.VITE_KC_REALM;
const kcClientId = import.meta.env.VITE_KC_CLIENTID;

const App = () => {
  const { isLoggedin, keycloak, userInfo } = useAuth({
    kcUrl,
    kcRealm,
    kcClientId,
  });
  const [activeTab, setActiveTab] = useState(0);

  // Determine user type based on email
  const userType = useMemo(() => {
    if (!userInfo?.email) return 'type0';

    // Define email sets for different user types
    const type1Emails = [
      'tmsadmin@gmail.com',
      // Add more type1 email addresses here
    ];

    const type2Emails = [
      'caravanadmin@gmail.com',
      // Add more type2 email addresses here
    ];

    const email = userInfo.email.toLowerCase();

    if (type1Emails.includes(email)) {
      return 'type1';
    } else if (type2Emails.includes(email)) {
      return 'type2';
    } else {
      return 'type0'; // Default for unknown emails
    }
  }, [userInfo?.email]);

  // Define tab configurations for different user types
  const tabConfigs = {
    type0: {
      tabs: [
        { label: 'Home', index: 0 },
        { label: 'Profile', index: 1 },
      ],
      content: {
        0: <div>Welcome! Please contact admin for access.</div>,
        1: <div>Profile Information</div>,
      },
    },
    type1: {
      tabs: [
        { label: 'Categories', index: 0 },
        { label: 'Products', index: 1 },
        { label: 'Orders', index: 2 },
      ],
      content: {
        0: <CategoryPageV1 />,
        1: <ProductPageV1 />,
        2: <TransportOrderAllTabs />,
      },
    },
    type2: {
      tabs: [
        { label: 'Transport Jobs', index: 0 },
        { label: 'Transport Job Status', index: 1 },
        { label: 'Transport Orders', index: 2 },
        { label: 'Categories', index: 3 },
        { label: 'Products', index: 4 },
        { label: 'Package Types', index: 5 },
        { label: 'Routes', index: 6 },
      ],
      content: {
        0: <TransportJobPage onNavigateToJobStatus={() => {
          console.log('🚀 Navigation function called in App.tsx');
          console.log('Current activeTab before change:', activeTab);
          
          // Force navigation to Transport Job Status tab (index 1)
          setActiveTab(prevTab => {
            console.log('Previous tab:', prevTab, 'Setting to tab: 1');
            return 1;
          });
          
          console.log('setActiveTab(1) called - navigating to Transport Job Status');
        }} />,
        1: <TransportJobStatusPage loadView={null} />,
        2: <TransportOrderAllTabsV2 />,
        3: <CategoryPageV2 />,
        4: <ProductPageV2 />,
        5: <PackageType />,
        6: <RoutePage />,
      },
    },
  };

  const currentConfig = tabConfigs[userType];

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
                      {currentConfig.tabs.map((tab) => (
                        <Tab key={tab.index} label={tab.label} />
                      ))}
                    </Tabs>
                  </Box>

                  {/* Right Side - User Actions */}
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <LogoutButton keycloak={keycloak} />
                  </Box>
                </Box>

                {/* Content Section */}
                <Box>
                  {currentConfig.content[activeTab as keyof typeof currentConfig.content] || (
                    <div>Page not found</div>
                  )}
                </Box>
              </Box>
            ) : (
              <LandingPage keycloak={keycloak} />
            )
          }
        />

        <Route path="/load/:jobId" element={<LoadScreen />} />
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
    </Router>
  );
};

export default App;
