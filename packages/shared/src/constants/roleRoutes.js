export const ROLE_ROUTES = {
  admin: [
    'dashboard',
    'users',
    'create-user',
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
  const rolesArray = Array.isArray(userRoles)
    ? userRoles
    : Array.isArray(userRoles?.roles)
    ? userRoles.roles
    : [];

  if (!rolesArray.length) return false;

  return rolesArray.some((role) =>
    ROLE_ROUTES[role]?.includes(route.toLowerCase())
  );
};
