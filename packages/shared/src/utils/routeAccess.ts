export const hasRouteAccess = (
  route: string,
  userRoles: string[] = []
): boolean => {
  // If user is superadmin, only allow access to dashboard and users
  if (userRoles.includes('superadmin')) {
    return ['dashboard', 'users'].includes(route.toLowerCase());
  }

  // If user is admin, allow access to all routes
  if (userRoles.includes('admin')) {
    return [
      'dashboard',
      'customers',
      'entities',
      'drivers',
      'transport-orders',
      'vehicles',
      'categories',
      'items',
      'warehouses',
    ].includes(route.toLowerCase());
  }

  // Default deny access
  return false;
};
