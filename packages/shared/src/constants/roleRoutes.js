export const ROLE_ROUTES = {
  admin: [
    'dashboard',
    'users',
    'customers',
    'drivers',
    'vehicles',
    'transportOrders',
    'categories',
    'items',
    'warehouses',
    'delivery-update',
  ],
  user: ['dashboard', 'users'],
};

export const hasRouteAccess = (route, userRoles) => {
  if (!userRoles || userRoles.length === 0) return false;

  return userRoles.some((role) =>
    ROLE_ROUTES[role]?.includes(route.toLowerCase())
  );
};
