import React, { useState, useEffect, useCallback } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import { getTenantColors } from '@tms/shared';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Topbar from './Topbar';
import Sidebar from './Sidebar';
import LogoutIcon from '@mui/icons-material/Logout';
import BottomBar from './BottomBar';
import Drawer from '@mui/material/Drawer';
import { getMenuItems } from './MenuConfig';
import ContentRenderer from './ContentRenderer';

const MainFrame = ({ token, keycloak, userInfo, userRoles }) => {
  const { t } = useTranslation('common');
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);

  // Determine default menu item based on user profile if no tab is specified
  const getInitialMenuItem = () => {
    const tabParam = queryParams.get('tab');
    if (tabParam) {
      // Normalize casing for Branch Manager Update
      if (tabParam.toLowerCase() === 'branch manager update') {
        return 'Branch Manager Update';
      }
      return tabParam;
    }

    // Default logic: caravanadmin@gmail.com -> Dashboard, others -> Branch Manager Update
    const email = userInfo?.email?.toLowerCase();
    if (email === 'caravanadmin@gmail.com') {
      return 'Dashboard';
    }
    return 'Branch Manager Update';
  };

  const initialMenuItem = getInitialMenuItem();
  const [activeMenuItem, setActiveMenuItem] = useState(initialMenuItem);
  const [refreshKey, setRefreshKey] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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
  const handleSetActiveMenuItem = useCallback((menuItem) => {
    if (activeMenuItem === menuItem) {
      // Same menu item clicked - trigger refresh
      setRefreshKey((prev) => prev + 1);
    }
    setActiveMenuItem(menuItem);
  }, [activeMenuItem]);

  useEffect(() => {
    navigate(`?tab=${activeMenuItem}`, { replace: true });
  }, [activeMenuItem, navigate]);

  const menuItems = getMenuItems(t, handleSetActiveMenuItem, userInfo);

  const logoutItem = {
    text: t('menu.logout'),
    icon: <LogoutIcon />,
    onClick: () => {
      keycloak.logout();
      localStorage.removeItem('authToken');
    },
  };

  const user = {
    name: userInfo.username || 'John Doe',
    email: userInfo.email || 'john.doe@example.com',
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

  const lowerInitialMenuItem = initialMenuItem.toLowerCase();
  const isTransportJobStandaloneView =
    lowerInitialMenuItem.startsWith('job tracking/load') ||
    lowerInitialMenuItem.startsWith('job tracking/new-load');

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
                : sidebarCollapsed
                  ? '75px'
                  : '179px',
            marginTop: isTransportJobStandaloneView ? 0 : '70px',
            height: isTransportJobStandaloneView ? '100vh' : 'calc(100vh - 70px)', // Use calculated height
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
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: tenantColors.primary }}>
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
