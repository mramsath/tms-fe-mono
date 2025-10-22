import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
// import LandingPage from 'mfe_host/LandingPage';
import TransportOrderAllTabs from '../components/FonterraType/TransportOrderAllTabsV2';
import LanguageSwitcher from '../components/FonterraType/LanguageSwitcher';
import { LogoutButton, useAuth, LandingPage, PageLoader } from '@tms/shared';
import { Box, Tabs, Tab } from '@mui/material';
import { useState, useMemo } from 'react';
import { getTenantColors } from '@tms/shared';
import ProductPageV1 from '../components/FonterraType/Product/ProductPageV2';
import CategoryPageV1 from '../components/FonterraType/Category/CategoryPageV2';
import ProductPageV2 from '../components/CaravanFreshType/Product/ProductPageV2';
import CategoryPageV2 from '../components/CaravanFreshType/Category/CategoryPageV2';
import TransportJobPage from '../components/CaravanFreshType/TransportJob/TransportJobPage';
import TransportOrderAllTabsV2 from '../components/CaravanFreshType/TransportOrder/TransportOrderAllTabsV2';
import PackageType from '../components/CaravanFreshType/PackageType/PackageType';
import TransportJobStatusPage from '../components/CaravanFreshType/TransportJobStatus/TransportJobStatusPage';
import LoadScreen from '../components/CaravanFreshType/TransportJobStatus/LoadScreen';
import RoutePage from '../components/CaravanFreshType/Route/RoutePage';
import DeliveryStatusPage from '../components/CaravanFreshType/TransportJobStatus/DeliveryUpdateScreen';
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
  const [activeTab, setActiveTab] = useState(7);
  const themeColors = useMemo(() => getTenantColors(userInfo?.email), [userInfo?.email]);

  // Simple and reliable navigation function
  const handleNavigateToJobStatus = () => {
    console.log('🚀 NAVIGATION: Switching to Job Status tab');
    setActiveTab(1);
  };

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
        0: <CategoryPageV1 userEmail={userInfo?.email} />,
        1: <ProductPageV1 userEmail={userInfo?.email} />,
        2: <TransportOrderAllTabs userEmail={userInfo?.email} />,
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
        { label: 'Delivery Status', index: 7 },
      ],
      content: {
        0: null, // Will be overridden dynamically
        1: <TransportJobStatusPage loadView={null} userEmail={userInfo?.email} />,
        2: <TransportOrderAllTabsV2 userEmail={userInfo?.email} />,
        3: <CategoryPageV2 userEmail={userInfo?.email} />,
        4: <ProductPageV2 userEmail={userInfo?.email} />,
        5: <PackageType userEmail={userInfo?.email} />,
        6: <RoutePage userEmail={userInfo?.email} />,
        7: <DeliveryStatusPage userEmail={userInfo?.email} />,
      },
    },
  };

  // Create content dynamically to ensure fresh function references
  const currentConfig = {
    ...tabConfigs[userType],
    content: {
      ...tabConfigs[userType].content,
      0: <TransportJobPage onNavigateToJobStatus={handleNavigateToJobStatus} userEmail={userInfo?.email} />,
    }
  };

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
                height: '100dvh', // Use dynamic viewport height for better mobile support
                width: '100vw',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                // Ensure proper height on all devices
                minHeight: '100vh',
                minHeight: '100dvh',
                maxHeight: '100vh',
                maxHeight: '100dvh'
              }}>
                {/* Header Section */}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: { xs: '8px 12px', sm: '12px 16px', md: '16px 24px' },
                    backgroundColor: themeColors.headerBackground,
                    borderBottom: `1px solid ${themeColors.borderColor}`,
                    boxShadow: `0 2px 4px ${themeColors.shadow}`,
                    flexShrink: 0, // Prevent header from shrinking
                    minHeight: { xs: '48px', sm: '56px', md: '64px' },
                    // Responsive header height
                    height: { xs: '48px', sm: '56px', md: '64px' },
                  }}
                >
                  {/* Left Side - Logo/Brand Space */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <LanguageSwitcher />
                  </Box>

                  {/* Center - Navigation Tabs */}
                  <Box
                    sx={{ 
                      flex: 1, 
                      display: 'flex', 
                      justifyContent: 'center',
                      maxWidth: { xs: '100%', sm: '500px', md: '600px' },
                      overflow: 'hidden'
                    }}
                  >
                    <Tabs
                      value={activeTab}
                      onChange={handleTabChange}
                      variant="scrollable"
                      scrollButtons="auto"
                      sx={{
                        '& .MuiTabs-indicator': {
                          backgroundColor: themeColors.primary,
                          height: 3,
                        },
                        '& .MuiTab-root': {
                          textTransform: 'none',
                          fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' },
                          fontWeight: 500,
                          minWidth: { xs: 80, sm: 100, md: 120 },
                          px: { xs: 1, sm: 1.5, md: 2 },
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
                <Box sx={{ 
                  flex: 1,
                  backgroundColor: themeColors.backgroundTertiary, 
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: 0, // Important for flex shrinking
                  // Ensure content takes remaining height after header
                  height: 'calc(100vh - 64px)', // Default for md and up
                  height: { xs: 'calc(100vh - 48px)', sm: 'calc(100vh - 56px)', md: 'calc(100vh - 64px)' },
                  // Use dynamic viewport height for better mobile support
                  height: { xs: 'calc(100dvh - 48px)', sm: 'calc(100dvh - 56px)', md: 'calc(100dvh - 64px)' }
                }}>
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
