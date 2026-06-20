import MiscellaneousServicesOutlinedIcon from '@mui/icons-material/MiscellaneousServicesOutlined';
import PeopleIcon from '@mui/icons-material/Groups';
import SpaceDashboardOutlinedIcon from '@mui/icons-material/SpaceDashboardOutlined';
import Groups3Icon from '@mui/icons-material/Groups3';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import CategoryIcon from '@mui/icons-material/Category';
import InventoryIcon from '@mui/icons-material/Inventory';
import AltRouteIcon from '@mui/icons-material/AltRoute';
import InsertInvitationOutlinedIcon from '@mui/icons-material/InsertInvitationOutlined';
import EditCalendarOutlined from '@mui/icons-material/EditCalendarOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import AirlineSeatReclineExtraOutlinedIcon from '@mui/icons-material/AirlineSeatReclineExtraOutlined';
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { isRouteAllowed, isWialonMonitoringTenant } from '@tms/shared';
import SensorsIcon from '@mui/icons-material/Sensors';
import GpsFixedOutlinedIcon from '@mui/icons-material/GpsFixedOutlined';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';

export const getMenuItems = (t, setActiveMenuItem, userInfo = {}) => {
  const tenantId = userInfo?.tenantId;
  const showWialonMonitoring = isWialonMonitoringTenant(tenantId);

  const dashboardChildren = [
    {
      text: t('menu.dashboardOverview'),
      icon: <SpaceDashboardOutlinedIcon />,
      onClick: () => setActiveMenuItem(t('menu.dashboard')),
      route: 'dashboard',
    },
    {
      text: t('menu.vehicleTracking'),
      icon: <MyLocationIcon />,
      onClick: () => setActiveMenuItem(t('menu.vehicleTracking')),
      route: 'vehicle-tracking',
    },
  ];

  const vehicleChildren = [
    {
      text: t('menu.allVehicles'),
      icon: <LocalShippingOutlinedIcon />,
      onClick: () => setActiveMenuItem(t('menu.vehicles')),
      route: 'vehicles',
    },
    {
      text: t('menu.unassignedVehicles'),
      icon: <WarningAmberRoundedIcon />,
      onClick: () => setActiveMenuItem('unassigned-vehicles'),
      route: 'unassigned-vehicles',
    },
  ];
  if (showWialonMonitoring) {
    vehicleChildren.push({
      text: t('menu.vehicleMonitoring'),
      icon: <SensorsIcon />,
      onClick: () => setActiveMenuItem(t('menu.vehicleMonitoring')),
      route: 'vehicle-monitoring',
    });
  }

  const branchChildren = [
    {
      text: t('menu.allBranches'),
      icon: <AccountTreeOutlinedIcon />,
      onClick: () => setActiveMenuItem(t('menu.customers')),
      route: 'branches',
    },
    {
      text: t('menu.unassignedBranches'),
      icon: <WarningAmberRoundedIcon />,
      onClick: () => setActiveMenuItem('unassigned-branches'),
      route: 'unassigned-branches',
    },
    {
      text: t('menu.branchGeofences'),
      icon: <GpsFixedOutlinedIcon />,
      onClick: () => setActiveMenuItem('branch-geofences'),
      route: 'branch-geofences',
    },
    {
      text: t('menu.branchManagers', 'Branch Managers'),
      icon: <PeopleIcon />,
      onClick: () => setActiveMenuItem('branch-managers'),
      route: 'branch-managers',
    },
  ];

  const driverChildren = [
    {
      text: t('menu.allDrivers'),
      icon: <AirlineSeatReclineExtraOutlinedIcon />,
      onClick: () => setActiveMenuItem(t('menu.drivers')),
      route: 'drivers',
    },
    {
      text: t('menu.unassignedDrivers'),
      icon: <WarningAmberRoundedIcon />,
      onClick: () => setActiveMenuItem('unassigned-drivers'),
      route: 'unassigned-drivers',
    },
  ];

  // Build the full menu list first
  const allMenuItems = [
    {
      text: t('menu.dashboard'),
      icon: <SpaceDashboardOutlinedIcon />,
      onClick: () => setActiveMenuItem(t('menu.dashboard')),
      route: 'dashboard',
      children: dashboardChildren,
    },
    // {
    //   text: t('menu.users'),
    //   icon: <Groups3Icon />,
    //   onClick: () => setActiveMenuItem('Users'),
    //   route: 'users',
    // },
    {
      text: t('menu.entities'),
      icon: <PeopleIcon />,
      onClick: () => setActiveMenuItem('Customers'),
      route: 'customers',
      children: [
        {
          text: t('menu.customers'),
          icon: <AccountTreeOutlinedIcon />,
          onClick: () => setActiveMenuItem('Customer Branches'),
          route: 'customers',
        },
      ],
    },
    {
      text: t('menu.customers'),
      icon: <AccountTreeOutlinedIcon />,
      onClick: () => setActiveMenuItem(t('menu.customers')),
      route: 'branches',
      children: branchChildren,
    },

    {
      text: t('menu.vehicles'),
      icon: <LocalShippingOutlinedIcon />,
      onClick: () => setActiveMenuItem(t('menu.vehicles')),
      route: 'vehicles',
      children: vehicleChildren,
    },
    {
      text: t('menu.drivers'),
      icon: <AirlineSeatReclineExtraOutlinedIcon />,
      onClick: () => setActiveMenuItem(t('menu.drivers')),
      route: 'drivers',
      children: driverChildren,
    },
    {
      text: t('menu.transportOrders'),
      icon: <InsertInvitationOutlinedIcon />,
      onClick: () => setActiveMenuItem(t('menu.transportOrders')),
      route: 'transport-orders',
    },
    {
      text: t('menu.transportJobPlanning'),
      icon: <EditCalendarOutlined />,
      onClick: () => setActiveMenuItem(t('menu.transportJobPlanning')),
      route: 'transport-jobs-planning',
    },
    // {
    //   text: t('menu.transportJobs'),
    //   icon: (
    //     <svg
    //       width="24"
    //       height="24"
    //       viewBox="0 0 24 24"
    //       fill="#053E7F"
    //       xmlns="http://www.w3.org/2000/svg"
    //     >
    //       <path d="M3 4C1.89543 4 1 4.89543 1 6V13H3C3.55228 13 4 13.4477 4 14V16C4 17.6569 5.34315 19 7 19C8.65685 19 10 17.6569 10 16V14C10 13.4477 10.4477 13 11 13H13C13.5523 13 14 13.4477 14 14V16C14 17.6569 15.3431 19 17 19C18.6569 19 20 17.6569 20 16V13H22C22.5523 13 23 12.5523 23 12V11C23 10.7348 22.8946 10.4804 22.7071 10.2929L20.2071 7.79289C20.0196 7.60536 19.7652 7.5 19.5 7.5H17V6C17 4.89543 16.1046 4 15 4H3ZM7 17C6.44772 17 6 16.5523 6 16C6 15.4477 6.44772 15 7 15C7.55228 15 8 15.4477 8 16C8 16.5523 7.55228 17 7 17ZM17 17C16.4477 17 16 16.5523 16 16C16 15.4477 16.4477 15 17 15C17.5523 15 18 15.4477 18 16C18 16.5523 17.5523 17 17 17Z" />
    //     </svg>
    //   ),
    //   onClick: () => setActiveMenuItem('Transport Jobs'),
    //   route: 'transport-jobs',
    // },
    {
      text: t('menu.transportJobStatus'),
      icon: <EventAvailableOutlinedIcon />,
      onClick: () => setActiveMenuItem(t('menu.transportJobStatus')),
      route: 'transport-job-status',
    },
    {
      text: t('menu.branchManagerUpdate'),
      icon: <EventAvailableOutlinedIcon />, // Using same icon as status for now, or can use another one
      onClick: () => setActiveMenuItem('Branch Manager Update'),
      route: 'branch manager update',
    },
    // {
    //   text: 'Delivery Update',
    //   icon: (
    //     <svg
    //       width="24"
    //       height="24"
    //       viewBox="0 0 24 24"
    //       fill="currentColor"
    //       xmlns="http://www.w3.org/2000/svg"
    //     >
    //       <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM10.5 13.5L7.5 10.5L8.91 9.09L10.5 10.67L15.09 6.09L16.5 7.5L10.5 13.5Z"/>
    //     </svg>
    //   ),
    //   onClick: () => setActiveMenuItem('Delivery Update'),
    //   route: 'delivery-update',
    // },
    // {
    //   text: t('menu.categories'),
    //   icon: <CategoryIcon />,
    //   onClick: () => setActiveMenuItem('Categories'),
    //   route: 'categories',
    // },
    // {
    //   text: t('menu.items'),
    //   icon: (
    //     <svg
    //       width="24"
    //       height="24"
    //       viewBox="0 0 24 24"
    //       fill="none"
    //       xmlns="http://www.w3.org/2000/svg"
    //     >
    //       <path
    //         d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-5h-2v5H7v-6h6v6h-2zm6-2h-2v2h-2v-6h4v4z"
    //         fill="#053E7F"
    //       />
    //     </svg>
    //   ),
    //   onClick: () => setActiveMenuItem('Items'),
    //   route: 'items',
    // },
    {
      text: t('menu.warehouses'),
      icon: <WarehouseIcon />,
      onClick: () => setActiveMenuItem(t('menu.warehouses')),
      route: 'warehouses',
    },
    {
      text: t('menu.tenant'),
      icon: <Groups3Icon />,
      onClick: () => setActiveMenuItem(t('menu.tenant')),
      route: 'tenant',
    },
    {
      text: t('menu.businessTypes'),
      icon: <CategoryIcon />,
      onClick: () => setActiveMenuItem('business-types'),
      route: 'business-types',
    },
    {
      text: t('menu.uiTypes'),
      icon: <CategoryIcon />,
      onClick: () => setActiveMenuItem('ui-types'),
      route: 'ui-types',
    },
    {
      text: t('menu.uiComponents'),
      icon: <CategoryIcon />,
      onClick: () => setActiveMenuItem('ui-components'),
      route: 'ui-components',
    },
    // {
    //   text: 'Setup',
    //   icon: <CategoryIcon />,
    //   onClick: () => setActiveMenuItem('setup'),
    //   route: 'setup',
    // },
    {
      text: t('menu.setup'),
      icon: <MiscellaneousServicesOutlinedIcon />,
      onClick: () => setActiveMenuItem(t('menu.setup')),
      route: 'categories',
      children: [
        {
          text: t('menu.users'),
          icon: <Groups3Icon />,
          onClick: () => setActiveMenuItem('Users'),
          route: 'users',
        },
        {
          text: t('menu.categories'),
          icon: <CategoryIcon />,
          onClick: () => setActiveMenuItem(t('menu.categories')),
          route: 'categories',
        },
        {
          text: t('menu.items'),
          icon: <DashboardCustomizeIcon />,
          onClick: () => setActiveMenuItem(t('menu.items')),
          route: 'items',
        },
        {
          text: t('menu.packages'),
          icon: <InventoryIcon />,
          onClick: () => setActiveMenuItem(t('menu.packages')),
          route: 'packages',
        },
        {
          text: t('menu.routes'),
          icon: <AltRouteIcon />,
          onClick: () => setActiveMenuItem(t('menu.routes')),
          route: 'routes',
        },
        {
          text: t('menu.parameters', 'Setup Parameters'),
          icon: <SettingsOutlinedIcon />,
          onClick: () => setActiveMenuItem('Parameters'),
          route: 'parameters',
        },
        {
          text: 'Wialon Trigger Creator',
          icon: <GpsFixedOutlinedIcon />,
          onClick: () => setActiveMenuItem('Wialon Trigger Creator'),
          route: 'wialon-trigger-creator',
        },
      ],
    },
  ];

  // Get user's tenant ID and role
  // Only check for 'standard' role if explicitly present, no fallback
  const foundRole = userInfo?.roles?.find((role) =>
    ['admin', 'superadmin', 'standard'].includes(role?.toLowerCase?.())
  );
  // Fallback to 'standard' if authenticated but no role found
  const userRole = foundRole?.toLowerCase() || 'standard';

  // Filter menu items based on tenant + role
  return allMenuItems.filter((item) => {
    if (!tenantId || !userRole) return false;

    const hasAccess = isRouteAllowed(tenantId, userRole, item.route);
    const isBranchManagerUpdate = item.route === 'branch manager update';
    const email = userInfo?.email?.toLowerCase() || '';
    // const isCaravanAdmin = email === 'caravanadmin@gmail.com';
    const isCaravanUser =
      userInfo?.tenantId === 24 || email.includes('caravan');
    const isCaravanAdmin = isCaravanUser && userRole === 'admin';

    let isVisible = true;
    if (isCaravanUser) {
      if (isBranchManagerUpdate) {
        isVisible = !isCaravanAdmin;
      } else {
        // For Caravan tenant, if not admin, hide everything except branch manager update
        if (!isCaravanAdmin && userInfo?.email) {
          isVisible = false;
        }
      }
    } else if (isBranchManagerUpdate) {
      // Hide branch manager update for other tenants/users by default
      isVisible = false;
    }

    if (item.route === 'branch manager update') {
      console.log(
        `[SIDEBAR DEBUG] Item: ${item.text}, hasAccess: ${hasAccess}, isVisible: ${isVisible}, isCaravanAdmin: ${isCaravanAdmin}`
      );
    }

    if (item.children) {
      const filteredChildren = item.children.filter((child) =>
        isRouteAllowed(tenantId, userRole, child.route)
      );
      // Return true if parent is allowed OR has allowed children, AND is visible
      return (hasAccess || filteredChildren.length > 0) && isVisible;
    }
    return hasAccess && isVisible;
  });
};
