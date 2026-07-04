import React, { useState, useEffect, useCallback } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import { getTenantColors, resolveMenuRouteKey, ensureTenantSetupParametersLoaded, getActiveTenantId } from '@tms/shared';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Topbar from './Topbar';
import Sidebar from './Sidebar';
import LogoutIcon from '@mui/icons-material/Logout';
import BottomBar from './BottomBar';
import Drawer from '@mui/material/Drawer';
import { getMenuItems } from './MenuConfig';
import ContentRenderer from './ContentRenderer';
import {
  SIDEBAR_WIDTH_STORAGE_KEY,
  readStoredSidebarWidth,
  clampSidebarWidth,
  getSidebarContentOffset,
} from './sidebarLayoutConstants';

const MainFrame = ({ token, keycloak, userInfo, userRoles }) => {
  const { t } = useTranslation('common');
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);

  const normalizeMenuItem = useCallback((menuItem) => {
    const value = (menuItem || '').trim();
    const lowerValue = value.toLowerCase();

    if (lowerValue === 'branch manager update') return 'Branch Manager Update';
    if (lowerValue === 'transport order' || lowerValue === 'transport orders')
      return 'Transport Orders';
    if (lowerValue === 'vehicle' || lowerValue === 'vehicles')
      return 'Vehicles';
    if (lowerValue === 'driver' || lowerValue === 'drivers') return 'Drivers';
    if (lowerValue === 'wialon-trigger-creator' || lowerValue === 'wialon trigger creator') {
      return 'Wialon Trigger Creator';
    }
    if (
      lowerValue === 'transport job planning' ||
      lowerValue === 'transport jobs planning' ||
      lowerValue === 'jobs planning' ||
      lowerValue === 'job planning' ||
      lowerValue === 'transport jobs' ||
      lowerValue === 'transport job'
    )
      return 'Jobs Planning';

    // Migrate legacy display labels and URL tabs to stable route keys
    const resolvedRoute = resolveMenuRouteKey(value);
    if (resolvedRoute === 'unassigned-branches') return 'unassigned-branches';
    if (resolvedRoute === 'unassigned-vehicles') return 'unassigned-vehicles';
    if (resolvedRoute === 'unassigned-drivers') return 'unassigned-drivers';
    if (resolvedRoute === 'branch-geofences') return 'branch-geofences';
    if (resolvedRoute === 'branch-managers') return 'branch-managers';

    return value;
  }, []);

  // Determine default menu item based on user profile
  // Determine default menu item based on user profile
  const getInitialMenuItem = () => {
    // Determine user type based on explicit roles
    const isAdmin = userInfo?.roles?.some((role) =>
      ['admin', 'superadmin'].includes(role?.toLowerCase())
    );
    // Dev Admins, Super Admins, and standard Admins will have isAdmin = true

    // Check if the user is a Caravan tenant user or specifically has a caravan email
    const email = userInfo?.email?.toLowerCase() || '';
    const isCaravanUser =
      userInfo?.tenantId === 24 || email.includes('caravan');

    // 1. Branch Manager logic: If they are a Caravan User but NOT an Admin,
    // they MUST always go to the Branch Manager Update page, ignoring URL params.
    if (isCaravanUser && !isAdmin) {
      return 'Branch Manager Update';
    }

    const tabParam = queryParams.get('tab');
    const lowerTab = tabParam ? tabParam.toLowerCase() : '';

    // 2. Admin returning from a Branch Manager session:
    // If an Admin logs in and the URL has the branch manager update tab
    // (leftover from the previous user's session), explicitly force them to Dashboard.
    if (isAdmin && lowerTab === 'branch manager update') {
      return 'Dashboard';
    }

    // 3. For all other valid URL tab parameters, we respect them
    if (tabParam) {
      return normalizeMenuItem(tabParam);
    }

    // 4. Default fallback for Admins and any other users without a tab param
    return 'Dashboard';
  };

  const [activeMenuItem, setActiveMenuItem] = useState(getInitialMenuItem());

  // Update active menu item when userInfo is loaded or changes
  // This ensures role-based landing pages (Dashboard for Admin, Branch Manager Update for BM)
  // are correctly applied even if the profile loads after initial render.
  useEffect(() => {
    if (userInfo?.tenantId) {
      const targetItem = getInitialMenuItem();
      setActiveMenuItem(targetItem);
    }
  }, [userInfo?.tenantId]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(readStoredSidebarWidth);

  const handleSidebarWidthChange = useCallback((width) => {
    const nextWidth = clampSidebarWidth(width);
    setSidebarWidth(nextWidth);
    try {
      localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(nextWidth));
    } catch {
      // ignore storage access issues
    }
  }, []);

  const isMobile = useMediaQuery('(max-width: 850px)');
  const isTabletLandscape = useMediaQuery(
    '(min-width: 851px) and (max-width: 1199px) and (orientation: landscape)'
  );
  const tenantColors = getTenantColors(userInfo?.tenantId);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  // Auto-collapse when entering tablet landscape, but still allow manual toggling afterward
  useEffect(() => {
    if (isTabletLandscape) {
      setSidebarCollapsed(true);
    } else {
      setSidebarCollapsed(false);
    }
  }, [isTabletLandscape]);

  // Enhanced setActiveMenuItem that triggers refresh if same item is clicked
  const handleSetActiveMenuItem = useCallback(
    (menuItem) => {
      const normalizedMenuItem = normalizeMenuItem(menuItem);

      if (activeMenuItem === normalizedMenuItem) {
        // Same menu item clicked - trigger refresh
        setRefreshKey((prev) => prev + 1);
      }
      setActiveMenuItem(normalizedMenuItem);
    },
    [activeMenuItem, normalizeMenuItem]
  );

  useEffect(() => {
    navigate(`?tab=${activeMenuItem}`, { replace: true });
  }, [activeMenuItem, navigate]);

  const menuItems = getMenuItems(t, handleSetActiveMenuItem, userInfo);

  const logoutItem = {
    text: t('menu.logout'),
    icon: <LogoutIcon />,
    onClick: () => {
      localStorage.removeItem('authToken');
      // Force redirect to the base URL explicitly to clear any ?tab= parameters
      keycloak.logout({ redirectUri: window.location.origin });
    },
  };

  const user = {
    name: userInfo.username || 'Loading...',
    email: userInfo.email || 'loading@gmail.com',
    avatar: userInfo.avatar || undefined,
    tenantId: userInfo.tenantId,
  };

  // Expose setActiveMenuItem globally
  useEffect(() => {
    window.setActiveTab = handleSetActiveMenuItem;

    return () => {
      delete window.setActiveTab;
    };
  }, [handleSetActiveMenuItem]);

  // Load tenant setup parameters from backend on login / tenant change
  useEffect(() => {
    const tenantId = userInfo?.tenantId || getActiveTenantId();
    if (!tenantId || tenantId === 'default') return;

    ensureTenantSetupParametersLoaded(tenantId).catch((error) => {
      console.error('Failed to bootstrap tenant setup parameters:', error);
    });
  }, [userInfo?.tenantId]);

  const isTransportJobStandaloneView =
    activeMenuItem?.toLowerCase()?.startsWith('job tracking/load') ||
    activeMenuItem?.toLowerCase()?.startsWith('job tracking/new-load');

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh', // Use full viewport height
        width: '100vw', // Use full viewport width
        backgroundColor: tenantColors.background,
        transition: 'background-color 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        overflow: 'hidden', // Prevent root container from scrolling
        position: 'relative',
      }}
    >
      {/* Topbar */}
      {!isTransportJobStandaloneView && (
        <Topbar
          activeTab={activeMenuItem}
          logoutItem={logoutItem}
          sx={{
            width: '100%',
          }}
          isMobile={isMobile}
          user={user}
          userInfo={userInfo}
        />
      )}

      {/* Sidebar as Drawer for Mobile */}
      {isMobile && !isTransportJobStandaloneView && (
        <Drawer
          anchor="left"
          open={sidebarOpen}
          onClose={toggleSidebar}
          sx={{
            '& .MuiDrawer-paper': {
              width: '168px',
            },
          }}
        >
          <Sidebar
            menuItems={menuItems}
            activeMenuItem={activeMenuItem}
            setSidebarOpen={setSidebarOpen}
            sidebarOpen={sidebarOpen}
            userEmail={userInfo?.email}
          />
        </Drawer>
      )}

      {/* Main Content Wrapper */}
      <Box
        sx={{
          display: 'flex',
          flexGrow: 1,
        }}
      >
        {/* Sidebar for Desktop and Tablet */}
        {!isMobile && !isTransportJobStandaloneView && (
          <Sidebar
            menuItems={menuItems}
            activeMenuItem={activeMenuItem}
            setSidebarOpen={setSidebarOpen}
            sidebarOpen={sidebarOpen}
            collapsed={sidebarCollapsed}
            setCollapsed={setSidebarCollapsed}
            userEmail={userInfo?.email}
            expandedWidth={sidebarWidth}
            onWidthChange={handleSidebarWidthChange}
          />
        )}

        {/* Main Content */}
        <Box
          sx={{
            flexGrow: 1,
            padding: '0px',
            overflow: 'hidden', // Prevent this container from scrolling
            marginLeft: isTransportJobStandaloneView
              ? 0
              : isMobile
              ? 0
              : `${getSidebarContentOffset(sidebarCollapsed, sidebarWidth) + 8}px`,
            marginTop: isTransportJobStandaloneView ? 0 : '70px',
            height: isTransportJobStandaloneView
              ? '100vh'
              : 'calc(100vh - 70px)', // Use calculated height
            marginBottom: '0px',
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0, // Important for flex shrinking
          }}
        >
          {userInfo?.tenantId ? (
            <ContentRenderer
              key={`${activeMenuItem}-${refreshKey}`}
              activeMenuItem={activeMenuItem}
              token={token}
              keycloak={keycloak}
              userInfo={userInfo}
            />
          ) : (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100%',
                color: tenantColors.primary,
              }}
            >
              Loading Profile...
            </Box>
          )}
        </Box>
      </Box>

      {/* BottomBar for Mobile/Tablet */}
      {isMobile && (
        <BottomBar
          activeMenuItem={activeMenuItem}
          setActiveMenuItem={handleSetActiveMenuItem}
          toggleSidebar={toggleSidebar}
          menuItems={menuItems}
        />
      )}
    </Box>
  );
};

export default MainFrame;
