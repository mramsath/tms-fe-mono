import React, { Suspense, useState, useEffect } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { hasRouteAccess } from '@tms/shared';
import Topbar from './Topbar';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import LogoutIcon from '@mui/icons-material/Logout';
import BottomBar from './BottomBar';
import Drawer from '@mui/material/Drawer'; // Import Drawer component
import { ClipLoader } from 'react-spinners'; // Import the spinner
import { getMenuItems } from './MenuConfig';
import SettingsPage from './SettingsPage';
import ProfilePage from './ProfilePage';

const RemoteDriverPage = React.lazy(() =>
  import('mfe_driver/DriverPage').catch(() => {
    return {
      default: () => <div>Driver Page not found, please try again.</div>,
    };
  })
);

const RemoteCustomerPage = React.lazy(() =>
  import('mfe_customer/Branches').catch(() => {
    return {
      default: () => <div>Customer Page not found, please try again.</div>,
    };
  })
);

const RemoteEntityPage = React.lazy(() =>
  import('mfe_customer/Entities').catch(() => {
    return {
      default: () => <div>Entities Page not found, please try again.</div>,
    };
  })
);

const RemoteUserPage = React.lazy(() =>
  import('mfe_customer/UserPage').catch(() => {
    return {
      default: () => <div>User Page not found, please try again.</div>,
    };
  })
);

const RemoteVehiclePage = React.lazy(() =>
  import('mfe_vehicle/VehiclePage').catch(() => {
    return {
      default: () => <div>Vehicle Page not found, please try again.</div>,
    };
  })
);

const RemoteItemPage = React.lazy(() =>
  import('mfe_transport_order/ProductPage').catch(() => {
    return { default: () => <div>Item Page not found, please try again.</div> };
  })
);

const RemoteCategoryPage = React.lazy(() =>
  import('mfe_transport_order/CategoryPage').catch(() => {
    return {
      default: () => <div>Category Page not found, please try again.</div>,
    };
  })
);

const RemoteWarehousePage = React.lazy(() =>
  import('mfe_transport_order/WarehousePage').catch(() => {
    return {
      default: () => <div>Warehouse Page not found, please try again.</div>,
    };
  })
);

const RemoteTransportOrderPage = React.lazy(() =>
  import('mfe_transport_order/TransportOrderPage').catch(() => {
    return {
      default: () => (
        <div>Transport Order Page not found, please try again.</div>
      ),
    };
  })
);

const RemoteTransportJobPageBt1 = React.lazy(() =>
  import('mfe_transport_order/TransportJobPage_bt1').catch(() => {
    return {
      default: () => <div>Transport Job Page not found, please try again.</div>,
    };
  })
);
const RemoteTransportJobPageBt2 = React.lazy(() =>
  import('mfe_transport_order/TransportJobPage_bt2').catch(() => {
    return {
      default: () => <div>Transport Job Page not found, please try again.</div>,
    };
  })
);

const RemoteTenantPage = React.lazy(() =>
  import('mfe_customer/TenantPage').catch(() => {
    return {
      default: () => <div>Tenant Page not found, please try again.</div>,
    };
  })
);

const RemoteBusinessTypePage = React.lazy(() =>
  import('mfe_customer/BusinessTypePage').catch(() => {
    return {
      default: () => <div>Business Type Page not found, please try again.</div>,
    };
  })
);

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
    avatar: 'https://via.placeholder.com/150',
  };

  // Expose setActiveMenuItem globally
  useEffect(() => {
    window.setActiveTab = setActiveMenuItem;

    return () => {
      delete window.setActiveTab;
    };
  }, []);

  const renderContent = () => {
    const route = activeMenuItem.toLowerCase();
    if (!hasRouteAccess(route, userInfo)) {
      return <div>Unauthorized Access</div>;
    }

    const loadingFallback = (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh', // Full viewport height
          backgroundColor: '#f5f5f5', // Optional: background color
        }}
      >
        <ClipLoader color="#053E7F" size={100} />{' '}
        {/* Customize color and size */}
      </div>
    );

    switch (activeMenuItem) {
      case 'Dashboard':
        return <Dashboard />;
      case 'Customer Branches':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteCustomerPage token={token} keycloak={keycloak} />
          </Suspense>
        );
      case 'Customers':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteEntityPage token={token} keycloak={keycloak} />
          </Suspense>
        );
      case 'Users':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteUserPage token={token} keycloak={keycloak} />
          </Suspense>
        );
      case 'Vehicles':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteVehiclePage token={token} keycloak={keycloak} />
          </Suspense>
        );
      case 'Drivers':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteDriverPage token={token} keycloak={keycloak} />
          </Suspense>
        );
      case 'Transport Orders':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteTransportOrderPage token={token} keycloak={keycloak} />
          </Suspense>
        );

      case 'Transport Jobs':
        return (
          <Suspense fallback={loadingFallback}>
            {userInfo.email === 'caravanadmin@gmail.com' ? (
              <RemoteTransportJobPageBt2 token={token} keycloak={keycloak} />
            ) : (
              <RemoteTransportJobPageBt1 token={token} keycloak={keycloak} />
            )}
          </Suspense>
        );

      case 'Categories':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteCategoryPage token={token} keycloak={keycloak} />
          </Suspense>
        );
      case 'Items':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteItemPage token={token} keycloak={keycloak} />
          </Suspense>
        );
      case 'Warehouses':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteWarehousePage token={token} keycloak={keycloak} />
          </Suspense>
        );
      case 'Tenant':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteTenantPage token={token} keycloak={keycloak} />
          </Suspense>
        );
      case 'business-types':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteBusinessTypePage token={token} keycloak={keycloak} />
          </Suspense>
        );
      case 'Settings':
        return (
          <Suspense fallback={loadingFallback}>
            <SettingsPage userInfo={userInfo} />
          </Suspense>
        );
      case 'Profile':
        return (
          <Suspense fallback={loadingFallback}>
            <ProfilePage userInfo={userInfo} />
          </Suspense>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column', // Stack Topbar and Main Content vertically
        height: '97.7vh',
        backgroundColor: '',
      }}
    >
      {/* Topbar */}
      <Topbar
        user={user}
        activeTab={activeMenuItem}
        logoutItem={logoutItem}
        sx={{
          width: '100%',
        }}
        isMobile={isMobile}
      />

      {/* Sidebar as Drawer for Mobile */}
      {isMobile && (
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
        {!isMobile && (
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
            overflowY: 'auto', // Ensure Main Content is scrollable
            marginLeft: isMobile ? 0 : sidebarCollapsed ? '75px' : '179px', // Adjust margin to account for Sidebar width
            marginTop: '70px', // Adjust margin to account for Topbar height
            height: 'fit-content', // Allow Main Content to fit its content
            marginBottom: '0px',
          }}
        >
          {renderContent()}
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
