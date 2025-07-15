export const hasRouteAccess = (
  route: string,
  userRoles: string[] = []
): boolean => {
  // If user is superadmin, only allow access to dashboard and users
  if (userRoles.includes('superadmin')) {
    return ['dashboard', 'users', 'tenant', 'business-types'].includes(
      route.toLowerCase()
    );
  }

  // If user is admin, allow access to all routes except 'users' and 'tenant'
  if (userRoles.includes('admin')) {
    return !['users', 'tenant', 'business-types'].includes(route.toLowerCase());
  }

  // Default deny access
  return false;
};
