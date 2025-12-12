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
  // Handle both direct array and userInfo object
  const rolesArray = Array.isArray(userRoles)
    ? userRoles
    : Array.isArray(userRoles?.roles)
    ? userRoles.roles
    : [];

  if (!rolesArray.length) {
    if (route === 'users') {
      console.log('hasRouteAccess - No roles found:', { route, userRoles, rolesArray });
    }
    return false;
  }

  const routeLower = route.toLowerCase();
  
  // Check if any of the user's roles have access to this route
  const hasAccess = rolesArray.some((role) => {
    const roleKey = role?.toLowerCase?.() || role?.toString()?.toLowerCase() || '';
    const allowedRoutes = ROLE_ROUTES[roleKey];
    const includes = allowedRoutes?.includes(routeLower) === true;
    
    if (route === 'users') {
      console.log('hasRouteAccess - Role check:', {
        role,
        roleKey,
        allowedRoutes,
        routeLower,
        includes
      });
    }
    
    return includes;
  });

  if (route === 'users') {
    console.log('hasRouteAccess - Final result:', { route, rolesArray, hasAccess });
  }

  return hasAccess;
};
