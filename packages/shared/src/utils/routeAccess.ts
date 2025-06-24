export const hasRouteAccess = (
  route: string,
  userRoles: string[] = []
): boolean => {
  // If user is superadmin, only allow access to dashboard and users
  if (userRoles.includes('superadmin')) {
    return ['dashboard', 'users'].includes(route.toLowerCase());
  }

  // If user is admin, allow access to all routes except 'users'
  if (userRoles.includes('admin')) {
    return route.toLowerCase() !== 'users';
  }

  // Default deny access
  return false;
};
