import React, { useState, useEffect } from 'react';
import { Box, useMediaQuery } from '@mui/material';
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
  const initialMenuItem = queryParams.get('tab') || 'Dashboard';
  const [activeMenuItem, setActiveMenuItem] = useState(initialMenuItem);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const isMobile = useMediaQuery('(max-width: 850px)');

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  useEffect(() => {
    navigate(`?tab=${activeMenuItem}`, { replace: true });
  }, [activeMenuItem, navigate]);

  const menuItems = getMenuItems(t, setActiveMenuItem, userInfo);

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
  };

  // Expose setActiveMenuItem globally
  useEffect(() => {
    window.setActiveTab = setActiveMenuItem;

    return () => {
      delete window.setActiveTab;
    };
  }, []);

  const isJobStatusView = initialMenuItem.toLowerCase().startsWith('transport job status');

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '97.7vh',
        backgroundColor: '',
      }}
    >
      {/* Topbar */}
      {!isJobStatusView && (
        <Topbar
          user={user}
          activeTab={activeMenuItem}
          logoutItem={logoutItem}
          sx={{
            width: '100%',
          }}
          isMobile={isMobile}
        />
      )}

      {/* Sidebar as Drawer for Mobile */}
      {isMobile && !isJobStatusView && (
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
        {/* Sidebar for Desktop */}
        {!isMobile && !isJobStatusView && (
          <Sidebar
            menuItems={menuItems}
            activeMenuItem={activeMenuItem}
            setSidebarOpen={setSidebarOpen}
            sidebarOpen={sidebarOpen}
            collapsed={sidebarCollapsed}
            setCollapsed={setSidebarCollapsed}
          />
        )}

        {/* Main Content */}
        <Box
          sx={{
            flexGrow: 1,
            padding: '0px',
            overflowY: 'auto',
            marginLeft: isJobStatusView ? 0 : (isMobile ? 0 : sidebarCollapsed ? '75px' : '179px'),
            marginTop: isJobStatusView ? 0 : '70px',
            height: isJobStatusView ? '100vh' : 'fit-content',
            marginBottom: '0px',
          }}
        >
          <ContentRenderer
            activeMenuItem={activeMenuItem}
            token={token}
            keycloak={keycloak}
            userInfo={userInfo}
          />
        </Box>
      </Box>

      {/* BottomBar for Mobile/Tablet */}
      {isMobile && (
        <BottomBar
          activeMenuItem={activeMenuItem}
          setActiveMenuItem={setActiveMenuItem}
          toggleSidebar={toggleSidebar}
          menuItems={menuItems}
        />
      )}
    </Box>
  );
};

export default MainFrame;
