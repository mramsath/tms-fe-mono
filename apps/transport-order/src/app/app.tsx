import { BrowserRouter as Router, Route, Routes, useSearchParams } from 'react-router-dom';
// import LandingPage from 'mfe_host/LandingPage';
// import TransportOrderAllTabs from '../components/FonterraType_old/TransportOrderAllTabsV2';
import TransportOrderAllTabs from '../components/FonterraType/TransportOrder/TransportOrderAllTabsV2';
import LanguageSwitcher from '../components/FonterraType_old/LanguageSwitcher';
import { LogoutButton, useAuth, LandingPage, PageLoader } from '@tms/shared';
import { Box, Tabs, Tab } from '@mui/material';
import { useState, useMemo, useEffect } from 'react';
import { getTenantColors } from '@tms/shared';
// import ProductPageV1 from '../components/FonterraType_old/Product/ProductPageV2';
import ProductPageV1 from '../components/FonterraType/Product/ProductPageV2';
// import CategoryPageV1 from '../components/FonterraType_old/Category/CategoryPageV2';
import CategoryPageV1 from '../components/FonterraType/Category/CategoryPageV2';
import ProductPageV2 from '../components/CaravanFreshType/Product/ProductPageV2';
import CategoryPageV2 from '../components/CaravanFreshType/Category/CategoryPageV2';
import TransportJobPage from '../components/CaravanFreshType/TransportJob/TransportJobPage';
import TransportOrderAllTabsV2 from '../components/CaravanFreshType/TransportOrder/TransportOrderAllTabsV2';
import PackageType from '../components/CaravanFreshType/PackageType/PackageType';
import TransportJobStatusPage from '../components/CaravanFreshType/TransportJobStatus/TransportJobStatusPage';
import LoadScreen from '../components/CaravanFreshType/TransportJobStatus/LoadScreen';
import NewLoadScreen from '../components/CaravanFreshType/TransportJobStatus/NewLoadScreen';
import RoutePage from '../components/CaravanFreshType/Route/RoutePage';
import DeliveryStatusPage from '../components/CaravanFreshType/TransportJobStatus/DeliveryUpdateScreen';
import FactoryExitUpdateScreen from '../components/CaravanFreshType/TransportJobStatus/FactoryExitUpdateScreen';
import BranchManagerUpdateScreen from '../components/CaravanFreshType/TransportJobStatus/BranchManagerUpdateScreen';
// import LanguageSwitcher from 'mfe_host/LanguageSwitcher';

//kc configs
const kcUrl = import.meta.env.VITE_KC_URL;
const kcRealm = import.meta.env.VITE_KC_REALM;
const kcClientId = import.meta.env.VITE_KC_CLIENTID;

const AppContent = () => {
  const { isLoggedin, keycloak, userInfo } = useAuth({
    kcUrl,
    kcRealm,
    kcClientId,
  });
  const [searchParams, setSearchParams] = useSearchParams();
  const themeColors = useMemo(() => getTenantColors(userInfo?.tenantId), [userInfo?.tenantId]);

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

    const type3Emails = [
      'caravan_nugegoda@gmail.com',
    ];

    const email = userInfo.email.toLowerCase();

    if (type1Emails.includes(email)) {
      return 'type1';
    } else if (type2Emails.includes(email)) {
      return 'type2';
    } else if (type3Emails.includes(email)) {
      return 'type3';
    } else {
      return 'type0'; // Default for unknown emails
    }
  }, [userInfo?.email]);

  // Define tab configurations for different user types
  const tabConfigs = {
    type0: {
      tabs: [
        { label: 'Branch Manager Update', index: 0 },
        { label: 'Home', index: 1 },
        { label: 'Profile', index: 2 },
      ],
      content: {
        0: <BranchManagerUpdateScreen userEmail={userInfo?.email} branchName={userInfo?.branchName} onBack={() => { }} />,
        1: <div>Welcome! Please contact admin for access.</div>,
        2: <div>Profile Information</div>,
      },
    },
    type1: {
      tabs: [
        { label: 'Transport Jobs', index: 0 },
        { label: 'Categories', index: 1 },
        { label: 'Products', index: 2 },
        { label: 'Orders', index: 3 },
        { label: 'Branch Manager Update', index: 4 },
      ],
      content: {
        0: <TransportJobPage
            onNavigateToJobStatus={() => {
              try {
                window.sessionStorage.setItem('tms_job_tracking_origin', 'planning');
              } catch {
                // ignore storage failures in restricted environments
              }
              setActiveTab(1);
            }}
            userEmail={userInfo?.email}
          />,
        1: <CategoryPageV1 />,
        2: <ProductPageV1 />,
        3: <TransportOrderAllTabs userEmail={userInfo?.email} />,
        4: <BranchManagerUpdateScreen userEmail={userInfo?.email} branchName={userInfo?.branchName} onBack={() => { }} />,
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
        { label: 'Factory Exit Update', index: 8 },
        { label: 'Branch Manager Update', index: 9 },
      ],
      content: {
        0: <TransportJobPage
            onNavigateToJobStatus={() => {
              try {
                window.sessionStorage.setItem('tms_job_tracking_origin', 'planning');
              } catch {
                // ignore storage failures in restricted environments
              }
              setActiveTab(1);
            }}
            userEmail={userInfo?.email}
          />,
        1: <TransportJobStatusPage loadView={null} userEmail={userInfo?.email} />,
        2: <TransportOrderAllTabsV2 userEmail={userInfo?.email} />,
        3: <CategoryPageV2 userEmail={userInfo?.email} />,
        4: <ProductPageV2 userEmail={userInfo?.email} />,
        5: <PackageType userEmail={userInfo?.email} />,
        6: <RoutePage userEmail={userInfo?.email} />,
        7: <DeliveryStatusPage userEmail={userInfo?.email} onBack={() => { }} preSelectedJob={null} />,
        8: <FactoryExitUpdateScreen userEmail={userInfo?.email} onBack={() => { }} preSelectedJob={null} />,
        9: <BranchManagerUpdateScreen userEmail={userInfo?.email} branchName={userInfo?.branchName} onBack={() => { }} />,
      },
    },
    type3: {
      tabs: [
        { label: 'Branch Manager Update', index: 0 },
      ],
      content: {
        0: <BranchManagerUpdateScreen userEmail={userInfo?.email} branchName={userInfo?.branchName} onBack={() => { }} />,
      },
    },
  };

  // Map tab labels to indices for URL parameter support
  // Handles both exact labels and URL-friendly formats (e.g., "Factory Exit Update" or "FactoryExitUpdateScreen")
  const getTabIndexFromLabel = (label: string, config: typeof tabConfigs.type0 | typeof tabConfigs.type1 | typeof tabConfigs.type2 | typeof tabConfigs.type3) => {
    if (!label || !config) return null;

    // Remove spaces, hyphens and underscores for loose matching
    const normalizedLabel = label.toLowerCase().replace(/[\s\-_]+/g, '');

    const tab = config.tabs.find(t => {
      const normalizedTabLabel = t.label.toLowerCase().replace(/[\s\-_]+/g, '');

      // Exact match after normalization
      if (normalizedTabLabel === normalizedLabel) return true;

      // Handle screen name aliases
      if (normalizedLabel === 'branchmanagerupdatescreen' || normalizedLabel === 'branchmanager' || normalizedLabel === 'branchmanagerupdate') {
        if (normalizedTabLabel === 'branchmanagerupdate') return true;
      }
      if (normalizedLabel === 'factoryexitupdatescreen' || normalizedLabel === 'factoryexit' || normalizedLabel === 'factoryexitupdate' || normalizedLabel === 'factoryexcit') {
        if (normalizedTabLabel === 'factoryexitupdate') return true;
      }
      if (normalizedLabel === 'deliveryupdatescreen' || normalizedLabel === 'delivery' || normalizedLabel === 'deliveryupdate' || normalizedLabel === 'deliverystatus') {
        if (normalizedTabLabel === 'deliveryupdate') return true;
      }

      // Partial match
      if (normalizedTabLabel.includes(normalizedLabel) || normalizedLabel.includes(normalizedTabLabel)) return true;
      return false;
    });
    return tab ? tab.index : null;
  };

  // Determine default tab based on user type
  const defaultTab = useMemo(() => {
    const config = tabConfigs[userType];
    if (!config) return 0;

    // Find the index for "Branch Manager Update"
    const bmTab = config.tabs.find(t => t.label === 'Branch Manager Update');

    // User requirement: "any valid login please show the branch manager page (including caravanadmin)"
    if (bmTab) return bmTab.index;

    // Fallback (should not happen with current configs)
    if (userType === 'type2') return 7;
    return 0;
  }, [userType]);

  // Initialize activeTab from URL parameter or default
  const [activeTab, setActiveTab] = useState(defaultTab);

  // Update activeTab when URL parameter or userType changes
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && tabConfigs[userType]) {
      const tabIndex = getTabIndexFromLabel(tabParam, tabConfigs[userType]);
      if (tabIndex !== null) {
        setActiveTab(tabIndex);
        return;
      }
    }
    // Fallback to default if no valid tab param or param is invalid
    setActiveTab(defaultTab);
  }, [searchParams, userType, defaultTab]);

  // Simple and reliable navigation function
  const currentConfig = tabConfigs[userType];

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    // Update URL parameter when tab changes
    if (tabConfigs[userType]) {
      const tab = tabConfigs[userType].tabs.find(t => t.index === newValue);
      if (tab) {
        setSearchParams({ tab: tab.label });
      }
    }
  };

  if (!keycloak) {
    return <PageLoader message="Initializing authentication..." />;
  }

  return (
    isLoggedin ? (
      <Box sx={{
        backgroundColor: themeColors.backgroundTertiary,
        height: '100dvh', // Use dynamic viewport height for better mobile support
        width: '100vw',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        // Ensure proper height on all devices
        minHeight: '100dvh',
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
  );
};

// Wrapper component for standalone routes that need auth
const StandaloneRouteWrapper = ({ Component, ...props }: { Component: React.ComponentType<any>;[key: string]: any }) => {
  const { isLoggedin, keycloak, userInfo } = useAuth({
    kcUrl,
    kcRealm,
    kcClientId,
  });

  if (!keycloak) {
    return <PageLoader message="Initializing authentication..." />;
  }

  if (!isLoggedin) {
    return <LandingPage keycloak={keycloak} />;
  }

  return <Component
    userEmail={userInfo?.email || ''}
    branchName={userInfo?.branchName || ''}
    onBack={() => window.history.back()}
    preSelectedJob={null}
    {...props}
  />;
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={<AppContent />}
        />
        <Route path="/load/:jobId" element={<LoadScreen />} />
        <Route path="/new-load" element={<NewLoadScreen />} />
        <Route
          path="/delivery-update"
          element={<StandaloneRouteWrapper Component={DeliveryStatusPage} />}
        />
        <Route
          path="/factory-exit-update"
          element={<StandaloneRouteWrapper Component={FactoryExitUpdateScreen} />}
        />
        <Route
          path="/branch-manager-update"
          element={<StandaloneRouteWrapper Component={BranchManagerUpdateScreen} />}
        />
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
    </Router>
  );
};

export default App;
