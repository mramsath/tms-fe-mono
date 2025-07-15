import DashboardIcon from '@mui/icons-material/SpaceDashboard';
import PeopleIcon from '@mui/icons-material/Groups';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PersonIcon from '@mui/icons-material/PersonOutline';
import Groups3Icon from '@mui/icons-material/Groups3';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import SupervisorAccountOutlinedIcon from '@mui/icons-material/SupervisorAccountOutlined';
import CategoryIcon from '@mui/icons-material/Category';
import BusinessIcon from '@mui/icons-material/Business';
import { hasRouteAccess } from '@tms/shared';

export const getMenuItems = (t, setActiveMenuItem, userRoles = []) => {
  const allMenuItems = [
    {
      text: t('menu.dashboard'),
      icon: <DashboardIcon />,
      onClick: () => setActiveMenuItem('Dashboard'),
      route: 'dashboard',
    },
    {
      text: t('menu.entities'),
      icon: <PeopleIcon />,
      onClick: () => setActiveMenuItem('Customers'),
      route: 'customers',
      children: [
        {
          text: t('menu.customers'),
          icon: <SupervisorAccountOutlinedIcon />,
          onClick: () => setActiveMenuItem('Customer Branches'),
          route: 'customers',
        },
      ],
    },
    {
      text: t('menu.vehicles'),
      icon: <DirectionsCarIcon />,
      onClick: () => setActiveMenuItem('Vehicles'),
      route: 'vehicles',
    },
    {
      text: t('menu.drivers'),
      icon: <PersonIcon />,
      onClick: () => setActiveMenuItem('Drivers'),
      route: 'drivers',
    },
    {
      text: t('menu.transportOrders'),
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 16 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g clipPath="url(#clip0_348_1969)">
            <path
              d="M2.61438 0.625H5.75891V4.125H0.0714111L1.4386 1.36328C1.65735 0.925781 2.12219 0.625 2.61438 0.625ZM6.63391 0.625H9.7511C10.2433 0.625 10.7081 0.925781 10.9269 1.36328L12.3214 4.125H11.4464H6.63391V0.625ZM0.0714111 11.125V5H11.4464V5.02734C8.98547 5.24609 7.07141 7.32422 7.07141 9.8125C7.07141 10.9883 7.48157 12.0547 8.16516 12.875H1.82141C0.837036 12.875 0.0714111 12.1094 0.0714111 11.125ZM7.94641 9.8125C7.94641 8.41797 8.68469 7.13281 9.91516 6.42188C11.1183 5.71094 12.6222 5.71094 13.8527 6.42188C15.0558 7.13281 15.8214 8.41797 15.8214 9.8125C15.8214 11.2344 15.0558 12.5195 13.8527 13.2305C12.6222 13.9414 11.1183 13.9414 9.91516 13.2305C8.68469 12.5195 7.94641 11.2344 7.94641 9.8125ZM13.7159 8.63672C13.5519 8.47266 13.2511 8.47266 13.087 8.63672L11.4464 10.3047L10.6534 9.51172C10.4894 9.34766 10.1886 9.34766 10.0245 9.51172C9.86047 9.67578 9.86047 9.97656 10.0245 10.1406L11.1183 11.2344C11.2823 11.3984 11.5831 11.3984 11.7472 11.2344L13.7159 9.26562C13.88 9.10156 13.88 8.80078 13.7159 8.63672Z"
              fill="#053E7F"
            />
          </g>
          <defs>
            <clipPath id="clip0_348_1969">
              <rect width="16" height="14" fill="white" />
            </clipPath>
          </defs>
        </svg>
      ),
      onClick: () => setActiveMenuItem('Transport Orders'),
      route: 'transport-orders',
    },
    {
      text: t('menu.transportJobs'),
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 16 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g clipPath="url(#clip0_348_1969)">
            <path
              d="M2.61438 0.625H5.75891V4.125H0.0714111L1.4386 1.36328C1.65735 0.925781 2.12219 0.625 2.61438 0.625ZM6.63391 0.625H9.7511C10.2433 0.625 10.7081 0.925781 10.9269 1.36328L12.3214 4.125H11.4464H6.63391V0.625ZM0.0714111 11.125V5H11.4464V5.02734C8.98547 5.24609 7.07141 7.32422 7.07141 9.8125C7.07141 10.9883 7.48157 12.0547 8.16516 12.875H1.82141C0.837036 12.875 0.0714111 12.1094 0.0714111 11.125ZM7.94641 9.8125C7.94641 8.41797 8.68469 7.13281 9.91516 6.42188C11.1183 5.71094 12.6222 5.71094 13.8527 6.42188C15.0558 7.13281 15.8214 8.41797 15.8214 9.8125C15.8214 11.2344 15.0558 12.5195 13.8527 13.2305C12.6222 13.9414 11.1183 13.9414 9.91516 13.2305C8.68469 12.5195 7.94641 11.2344 7.94641 9.8125ZM13.7159 8.63672C13.5519 8.47266 13.2511 8.47266 13.087 8.63672L11.4464 10.3047L10.6534 9.51172C10.4894 9.34766 10.1886 9.34766 10.0245 9.51172C9.86047 9.67578 9.86047 9.97656 10.0245 10.1406L11.1183 11.2344C11.2823 11.3984 11.5831 11.3984 11.7472 11.2344L13.7159 9.26562C13.88 9.10156 13.88 8.80078 13.7159 8.63672Z"
              fill="#053E7F"
            />
          </g>
          <defs>
            <clipPath id="clip0_348_1969">
              <rect width="16" height="14" fill="white" />
            </clipPath>
          </defs>
        </svg>
      ),
      onClick: () => setActiveMenuItem('Transport Jobs'),
      route: 'transport-jobs',
    },
    {
      text: t('menu.categories'),
      icon: <CategoryIcon />,
      onClick: () => setActiveMenuItem('Categories'),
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
            fill="#053E7F"
          />
        </svg>
      ),
      onClick: () => setActiveMenuItem('Items'),
      route: 'items',
    },
    {
      text: t('menu.warehouses'),
      icon: <WarehouseIcon />,
      onClick: () => setActiveMenuItem('Warehouses'),
      route: 'warehouses',
    },
    {
      text: t('menu.tenant'),
      icon: <Groups3Icon />,
      onClick: () => setActiveMenuItem('Tenant'),
      route: 'tenant',
    },
    {
      text: t('menu.users'),
      icon: <PersonIcon />,
      onClick: () => setActiveMenuItem('Users'),
      route: 'users',
    },
    {
      text: t('menu.businessTypes'),
      icon: <BusinessIcon />,
      onClick: () => setActiveMenuItem('Business Types'),
      route: 'businessTypes',
    },
  ];

  // Filter menu items based on user roles
  return allMenuItems.filter((item) => {
    const hasAccess = hasRouteAccess(item.route, userRoles);
    if (item.children) {
      item.children = item.children.filter((child) =>
        hasRouteAccess(child.route, userRoles)
      );
      return hasAccess || item.children.length > 0;
    }
    return hasAccess;
  });
};
