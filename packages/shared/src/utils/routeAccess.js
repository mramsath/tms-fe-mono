export const hasRouteAccess = (route, userInfo = {}) => {
  const userRoles = userInfo?.roles || [];

  // If user email is caravanadmin@gmail.com, exclude specific routes
  if (userInfo?.email === 'caravanadmin@gmail.com') {
    const excludedRoutes = [
      'categories',
      'items',
      'users',
      'tenant',
      'customers',
      'warehouses',
      'business-types',
      'ui-types',
      'ui-components',
    ];
    return !excludedRoutes.includes(route.toLowerCase());
  }

  // If user is superadmin, only allow access to dashboard and users
  if (userRoles.includes('superadmin')) {
    return [
      'dashboard',
      'users',
      'tenant',
      'business-types',
      'settings',
      'profile',
      'ui-types',
      'ui-components',
    ].includes(route.toLowerCase());
  }

  // If user is admin, allow access to all routes except 'users' and 'tenant'
  if (userRoles.includes('admin')) {
    return ![
      'users',
      'tenant',
      'business-types',
      'ui-types',
      'ui-components',
    ].includes(route.toLowerCase());
  }

  // Default deny access
  return false;
};
