import DashboardIcon from '@mui/icons-material/SpaceDashboard';
import PeopleIcon from '@mui/icons-material/Groups';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PersonIcon from '@mui/icons-material/PersonOutline';
import Groups3Icon from '@mui/icons-material/Groups3';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import CategoryIcon from '@mui/icons-material/Category';
import InventoryIcon from '@mui/icons-material/Inventory';
import AltRouteIcon from '@mui/icons-material/AltRoute';
import { isRouteAllowed } from '@tms/shared';

export const getMenuItems = (t, setActiveMenuItem, userInfo = {}) => {
  // Build the full menu list first
  let allMenuItems = [
    {
      text: t('menu.dashboard'),
      icon: <DashboardIcon />,
      onClick: () => setActiveMenuItem(t('menu.dashboard')),
      route: 'dashboard',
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
    },

    {
      text: t('menu.vehicles'),
      icon: <DirectionsCarIcon />,
      onClick: () => setActiveMenuItem(t('menu.vehicles')),
      route: 'vehicles',
    },
    {
      text: t('menu.drivers'),
      icon: <PersonIcon />,
      onClick: () => setActiveMenuItem(t('menu.drivers')),
      route: 'drivers',
    },
    {
      text: t('menu.transportOrders'),
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 16 14"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g clipPath="url(#clip0_348_1969)">
            <path
              d="M2.61438 0.625H5.75891V4.125H0.0714111L1.4386 1.36328C1.65735 0.925781 2.12219 0.625 2.61438 0.625ZM6.63391 0.625H9.7511C10.2433 0.625 10.7081 0.925781 10.9269 1.36328L12.3214 4.125H11.4464H6.63391V0.625ZM0.0714111 11.125V5H11.4464V5.02734C8.98547 5.24609 7.07141 7.32422 7.07141 9.8125C7.07141 10.9883 7.48157 12.0547 8.16516 12.875H1.82141C0.837036 12.875 0.0714111 12.1094 0.0714111 11.125ZM7.94641 9.8125C7.94641 8.41797 8.68469 7.13281 9.91516 6.42188C11.1183 5.71094 12.6222 5.71094 13.8527 6.42188C15.0558 7.13281 15.8214 8.41797 15.8214 9.8125C15.8214 11.2344 15.0558 12.5195 13.8527 13.2305C12.6222 13.9414 11.1183 13.9414 9.91516 13.2305C8.68469 12.5195 7.94641 11.2344 7.94641 9.8125ZM13.7159 8.63672C13.5519 8.47266 13.2511 8.47266 13.087 8.63672L11.4464 10.3047L10.6534 9.51172C10.4894 9.34766 10.1886 9.34766 10.0245 9.51172C9.86047 9.67578 9.86047 9.97656 10.0245 10.1406L11.1183 11.2344C11.2823 11.3984 11.5831 11.3984 11.7472 11.2344L13.7159 9.26562C13.88 9.10156 13.88 8.80078 13.7159 8.63672Z"
              fill="currentColor"
            />
          </g>
          <defs>
            <clipPath id="clip0_348_1969">
              <rect width="16" height="14" fill="white" />
            </clipPath>
          </defs>
        </svg>
      ),
      onClick: () => setActiveMenuItem(t('menu.transportOrders')),
      route: 'transport-orders',
    },{
    text: t('menu.transportJobPlanning'),
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M19 3H5C3.89 3 3 3.89 3 5V19C3 20.11 3.89 21 5 21H19C20.11 21 21 20.11 21 19V5C21 3.89 20.11 3 19 3ZM19 19H5V8H19V19ZM7 10V12H9V10H7ZM11 10V12H13V10H11ZM15 10V12H17V10H15ZM7 14V16H9V14H7ZM11 14V16H13V14H11ZM15 14V16H17V14H15Z"/>
      </svg>
    ),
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
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
      ),
      onClick: () => setActiveMenuItem(t('menu.transportJobStatus')),
      route: 'transport-job-status',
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
      icon: <PeopleIcon />,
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
          icon: (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-5h-2v5H7v-6h6v6h-2zm6-2h-2v2h-2v-6h4v4z"
                fill="currentColor"
              />
            </svg>
          ),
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
      ],
    },
  ];

  // Get user's tenant ID and role
  // Only check for 'standard' role if explicitly present, no fallback
  const tenantId = userInfo?.tenantId;
  const foundRole = userInfo?.roles?.find((role) => 
    ['admin', 'superadmin', 'standard'].includes(role?.toLowerCase?.())
  );
  const userRole = foundRole?.toLowerCase();

  // Filter menu items based on tenant + role
  return allMenuItems.filter((item) => {
    if (!tenantId || !userRole) return false;
    
    const hasAccess = isRouteAllowed(tenantId, userRole, item.route);
    
    if (item.children) {
      item.children = item.children.filter((child) =>
        isRouteAllowed(tenantId, userRole, child.route)
      );
      return hasAccess || item.children.length > 0;
    }
    return hasAccess;
  });
};
