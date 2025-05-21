import React, { Suspense, useState, useEffect } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import Topbar from './Topbar';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import DashboardIcon from '@mui/icons-material/SpaceDashboard';
import PeopleIcon from '@mui/icons-material/Groups';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PersonIcon from '@mui/icons-material/PersonOutline';
// import AssignmentIcon from '@mui/icons-material/Assignment';
// import InventoryIcon from '@mui/icons-material/Category';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import LogoutIcon from '@mui/icons-material/Logout';
import CategoryIcon from '@mui/icons-material/Category';
import BottomBar from './BottomBar';
import Drawer from '@mui/material/Drawer'; // Import Drawer component
import { ClipLoader } from 'react-spinners'; // Import the spinner

// other apps
const RemoteDriverPage = React.lazy(() =>
  import("mfe_driver/DriverPage").catch(() => {
    return { default: () => <div>Driver Page not found, please try again.</div> };
  })
);

const RemoteCustomerPage = React.lazy(() =>
  import("mfe_customer/CustomerPage").catch(() => {
    return { default: () => <div>Customer Page not found, please try again.</div> };
  })
);

const RemoteEntityPage = React.lazy(() =>
  import("mfe_customer/Entities").catch(() => {
    return { default: () => <div>Entities Page not found, please try again.</div> };
  })
);

const RemoteVehiclePage = React.lazy(() =>
  import("mfe_vehicle/VehiclePage").catch(() => {
    return { default: () => <div>Vehicle Page not found, please try again.</div> };
  })
);

const RemoteItemPage = React.lazy(() =>
  import("mfe_transport_order/ProductPage").catch(() => {
    return { default: () => <div>Item Page not found, please try again.</div> };
  })
);

const RemoteCategoryPage = React.lazy(() =>
  import("mfe_transport_order/CategoryPage").catch(() => {
    return { default: () => <div>Category Page not found, please try again.</div> };
  })
);

const RemoteWarehousePage = React.lazy(() =>
  import("mfe_transport_order/WarehousePage").catch(() => {
    return { default: () => <div>Warehouse Page not found, please try again.</div> };
  })
);

const RemoteTransportOrderPage = React.lazy(() =>
  import("mfe_transport_order/TransportOrderPage").catch(() => {
    return { default: () => <div>Transport Order Page not found, please try again.</div> };
  })
);


const MainFrame = ({ token, keycloak, userInfo }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const initialMenuItem = queryParams.get('tab') || 'Dashboard';
  const [activeMenuItem, setActiveMenuItem] = useState(initialMenuItem);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const isMobile = useMediaQuery('(max-width: 850px)');

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  useEffect(() => {
    navigate(`?tab=${activeMenuItem}`, { replace: true });
  }, [activeMenuItem, navigate]);

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, onClick: () => setActiveMenuItem('Dashboard') },
    { text: 'Entities', icon: <PeopleIcon />, onClick: ()=> setActiveMenuItem('Entities')},
    { text: 'Customers', icon: <PeopleIcon />, onClick: () => setActiveMenuItem('Customers') },
    { text: 'Vehicles', icon: <DirectionsCarIcon />, onClick: () => setActiveMenuItem('Vehicles') },
    { text: 'Drivers', icon: <PersonIcon />, onClick: () => setActiveMenuItem('Drivers') },
    {
      text: 'Transport Orders', icon: <svg width="16" height="14" viewBox="0 0 16 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g clip-path="url(#clip0_348_1969)">
          <path d="M2.61438 0.625H5.75891V4.125H0.0714111L1.4386 1.36328C1.65735 0.925781 2.12219 0.625 2.61438 0.625ZM6.63391 0.625H9.7511C10.2433 0.625 10.7081 0.925781 10.9269 1.36328L12.3214 4.125H11.4464H6.63391V0.625ZM0.0714111 11.125V5H11.4464V5.02734C8.98547 5.24609 7.07141 7.32422 7.07141 9.8125C7.07141 10.9883 7.48157 12.0547 8.16516 12.875H1.82141C0.837036 12.875 0.0714111 12.1094 0.0714111 11.125ZM7.94641 9.8125C7.94641 8.41797 8.68469 7.13281 9.91516 6.42188C11.1183 5.71094 12.6222 5.71094 13.8527 6.42188C15.0558 7.13281 15.8214 8.41797 15.8214 9.8125C15.8214 11.2344 15.0558 12.5195 13.8527 13.2305C12.6222 13.9414 11.1183 13.9414 9.91516 13.2305C8.68469 12.5195 7.94641 11.2344 7.94641 9.8125ZM13.7159 8.63672C13.5519 8.47266 13.2511 8.47266 13.087 8.63672L11.4464 10.3047L10.6534 9.51172C10.4894 9.34766 10.1886 9.34766 10.0245 9.51172C9.86047 9.67578 9.86047 9.97656 10.0245 10.1406L11.1183 11.2344C11.2823 11.3984 11.5831 11.3984 11.7472 11.2344L13.7159 9.26562C13.88 9.10156 13.88 8.80078 13.7159 8.63672Z" fill="#053E7F" />
        </g>
        <defs>
          <clipPath id="clip0_348_1969">
            <rect width="16" height="14" fill="white" />
          </clipPath>
        </defs>
      </svg>,
      onClick: () => setActiveMenuItem('Transport Orders')
    },
    {
      text: 'Categories',
      icon: <CategoryIcon />, // Keep the existing icon for Categories
      onClick: () => setActiveMenuItem('Categories')
    },
    {
      text: 'Items',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-5h-2v5H7v-6h6v6h-2zm6-2h-2v2h-2v-6h4v4z" fill="#053E7F" />
        </svg>
      ), // Use a unique SVG icon for Items
      onClick: () => setActiveMenuItem('Items')
    },
    { text: 'Warehouses', icon: <WarehouseIcon />, onClick: () => setActiveMenuItem('Warehouses') },
  ];

  const logoutItem = {
    text: 'Logout',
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

  const renderContent = () => {
    const loadingFallback = (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh', // Full viewport height
        backgroundColor: '#f5f5f5', // Optional: background color
      }}>
        <ClipLoader color="#053E7F" size={100} /> {/* Customize color and size */}
      </div>
    );

    switch (activeMenuItem) {
      case 'Dashboard':
        return <Dashboard />;
      case 'Customers':
        return <Suspense fallback={loadingFallback}><RemoteCustomerPage token={token} keycloak={keycloak} /></Suspense>;
      case 'Entities':
        return <Suspense fallback={loadingFallback}><RemoteEntityPage token={token} keycloak={keycloak} /></Suspense>;
      case 'Vehicles':
        return <Suspense fallback={loadingFallback}><RemoteVehiclePage token={token} keycloak={keycloak} /></Suspense>;
      case 'Drivers':
        return <Suspense fallback={loadingFallback}><RemoteDriverPage token={token} keycloak={keycloak} /></Suspense>;
      case 'Transport Orders':
        return <Suspense fallback={loadingFallback}><RemoteTransportOrderPage token={token} keycloak={keycloak} /></Suspense>;
      case 'Categories':
        return <Suspense fallback={loadingFallback}><RemoteCategoryPage token={token} keycloak={keycloak} /></Suspense>;
      case 'Items':
        return <Suspense fallback={loadingFallback}><RemoteItemPage token={token} keycloak={keycloak} /></Suspense>;
      case 'Warehouses':
        return <Suspense fallback={loadingFallback}><RemoteWarehousePage token={token} keycloak={keycloak} /></Suspense>;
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
        backgroundColor: '#f5f5f5',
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
            setSidebarOpen={setSidebarOpen} // Pass setSidebarOpen to Sidebar
            sidebarOpen={sidebarOpen}
          />
        </Drawer>
      )}

      {/* Main Content Wrapper */}
      <Box
        sx={{
          display: 'flex',
          flexGrow: 1, // Allow Main Content to grow and fill available space
          // overflowY: 'auto', // Enable vertical scrolling
          // height: '50vh', // Ensure Main Content takes full height
        }}
      >
        {/* Sidebar for Desktop */}
        {!isMobile && <Sidebar
          menuItems={menuItems}
          activeMenuItem={activeMenuItem}
          sx={{
            width: '168px',
            flexShrink: 0, // Prevent Sidebar from shrinking
          }}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          setSidebarOpen={setSidebarOpen} // Pass setSidebarOpen to Sidebar
          sidebarOpen={sidebarOpen}
        />}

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
      {isMobile && <BottomBar
        activeMenuItem={activeMenuItem}
        setActiveMenuItem={setActiveMenuItem}
        toggleSidebar={toggleSidebar}
        menuItems={menuItems} // Pass Sidebar menu items
      />}
    </Box>
  );
};

export default MainFrame;