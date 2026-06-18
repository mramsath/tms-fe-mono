/**
 * Tenant-specific configuration
 * Simple mapping: tenantId + role → excluded routes and component types
 */

// Tenant ID mappings (for reference)
export const TENANT_IDS = {
  TMS_ADMIN: 1,
  CARAVAN: 24,
  SUPER_ADMIN: 1000,
};

/** Tenants with Wialon GPS / sensor monitoring dashboard */
export const WIALON_MONITORING_TENANT_IDS = [TENANT_IDS.CARAVAN, TENANT_IDS.TMS_ADMIN];

export const isWialonMonitoringTenant = (tenantId) =>
  WIALON_MONITORING_TENANT_IDS.includes(Number(tenantId));

// All available routes (master list)
const ALL_ROUTES = [
  'dashboard',
  'vehicle-tracking',
  'vehicle tracking',
  'vehicle-monitoring',
  'vehicle monitoring',
  'websocket test',
  'wialon-trigger-creator',
  'users',
  'create-user',
  'customers',
  'branches',
  'drivers',
  'vehicles',
  'unassigned-branches',
  'unassigned branches',
  'branch-geofences',
  'branch geofences',
  'wialon-geofences',
  'wialon geofences',
  'unassigned-vehicles',
  'unassigned vehicles',
  'unassigned-drivers',
  'unassigned drivers',
  'transport-orders',
  'transport-jobs-planning',
  'transport-job-status',
  'transport job',
  'transport jobs',
  'jobs planning',
  'transport orders',
  'delivery update',
  'factory exit update',
  'clear vehicle allocation',
  'job tracking/load',
  'job tracking/new-load',
  'job tracking',
  'categories',
  'items',
  'packages',
  'routes',
  'parameters',
  'warehouses',
  'delivery-update',
  'branch manager update',
  'branch-manager-update',
  'branchmanagerupdate',
  'tenant',
  'business-types',
  'ui-types',
  'ui-components',
  'settings',
  'profile',
  'notifications',
  'branch-managers',
  'branch managers',
];

// Tenant-specific configurations
export const TENANT_CONFIG = {
  [TENANT_IDS.CARAVAN]: {
    // Caravan tenant (ID: 24)
    admin: {
      excludeRoutes: [
        'customers',
        'tenant',
        'business-types',
        'ui-types',
        'ui-components',
        'warehouses',
      ],
      componentTypes: {
        customers: 'v2',
        vehicles: 'v2',
        'transport-orders': 'v2',
        categories: 'v2',
        items: 'v2',
        'transport-job': 'v2',
        'job-tracking': 'v2',
        'job-tracking-load': 'v2',
      },
    },
    standard: {
      excludeRoutes: [
        'customers',
        'users',
        'create-user',
        'tenant',
        'business-types',
        'ui-types',
        'ui-components',
        'warehouses',
        'wialon-trigger-creator',
      ],
      componentTypes: {
        customers: 'v2',
        vehicles: 'v2',
        'transport-orders': 'v2',
        categories: 'v2',
        items: 'v2',
      },
    },
  },
  [TENANT_IDS.TMS_ADMIN]: {
    // TMS Admin tenant (ID: 1)
    admin: {
      excludeRoutes: [
        'tenant',
        'business-types',
        'ui-types',
        'ui-components',
        'warehouses',
      ],
      componentTypes: {},
    },
    standard: {
      excludeRoutes: [
        'users',
        'create-user',
        'tenant',
        'business-types',
        'ui-types',
        'ui-components',
        'warehouses',
      ],
      componentTypes: {},
    },
  },
  [TENANT_IDS.SUPER_ADMIN]: {
    // Super Admin tenant (ID: 1000)
    superadmin: {
      excludeRoutes: [
        'create-user',
        'delivery-update',
        'warehouses',
        'branches',
        'drivers',
        'vehicles',
        'transport-orders',
        'transport-jobs-planning',
        'transport-job-status',
        'categories',
        'items',
        'packages',
        'routes',
        'customers',
        'business-types',
      ],
      componentTypes: {},
    },
  },
};

/**
 * Get allowed routes for a tenant + role combination
 */
export const getAllowedRoutes = (tenantId, role) => {
  const config = TENANT_CONFIG[tenantId];
  // Only check for 'standard' role if explicitly present, no fallback
  const normalizedRole = role?.toLowerCase();
  const roleKey = normalizedRole;

  if (!config || !roleKey || !config[roleKey]) {
    // Default for unknown tenants or missing role
    const defaultExcludes =
      roleKey === 'admin'
        ? ['tenant', 'business-types', 'ui-types', 'ui-components']
        : [
            'users',
            'create-user',
            'tenant',
            'business-types',
            'ui-types',
            'ui-components',
            'wialon-trigger-creator',
          ];

    return ALL_ROUTES.filter((route) => !defaultExcludes.includes(route));
  }

  const roleConfig = config[roleKey];
  const excludeRoutes = roleConfig?.excludeRoutes || [];

  return ALL_ROUTES.filter((route) => !excludeRoutes.includes(route));
};

/**
 * Get component type for a route in a tenant
 */
export const getTenantComponentType = (tenantId, route) => {
  const config = TENANT_CONFIG[tenantId];
  if (!config) return 'default';

  // Check all roles in the tenant config for component types
  // (usually same across roles for a tenant)
  for (const roleKey in config) {
    const roleConfig = config[roleKey];
    if (roleConfig?.componentTypes?.[route]) {
      return roleConfig.componentTypes[route];
    }
  }

  return 'default';
};

/** Child unassigned views inherit access from their parent entity route. */
const UNASSIGNED_ROUTE_PARENTS = {
  'unassigned-branches': 'branches',
  'unassigned-vehicles': 'vehicles',
  'unassigned-drivers': 'drivers',
  'branch-geofences': 'branches',
  'branch-managers': 'branches',
};

/** Maps menu display labels to route keys used in ALL_ROUTES / excludeRoutes. */
const MENU_ROUTE_ALIASES = {
  'wialon trigger creator': 'wialon-trigger-creator',
  branches: 'branches',
  'all branches': 'branches',
  'unassigned branches': 'unassigned-branches',
  'unassigned to routes': 'unassigned-branches',
  'branch geofences': 'branch-geofences',
  'branch managers': 'branch-managers',
  'wialon geofences': 'branch-geofences',
  'branches without geofence': 'branch-geofences',
  'all vehicles': 'vehicles',
  'unassigned vehicles': 'unassigned-vehicles',
  'unassigned vehicles (today)': 'unassigned-vehicles',
  'unassigned vehicles today': 'unassigned-vehicles',
  'all drivers': 'drivers',
  'unassigned drivers': 'unassigned-drivers',
  'unassigned drivers (today)': 'unassigned-drivers',
  'unassigned drivers today': 'unassigned-drivers',
  'driver allocation': 'unassigned-drivers',
  'driver allocations': 'unassigned-drivers',
  'vehicle allocations': 'unassigned-vehicles',
  'vehicle allocation': 'unassigned-vehicles',
  /** Legacy label shared by vehicles/drivers before distinct i18n keys */
  'unassigned today': 'unassigned-vehicles',
  'jobs planning': 'transport-jobs-planning',
  'job planning': 'transport-jobs-planning',
};

/**
 * Resolve a sidebar/menu label or route slug to the canonical route key.
 */
export const resolveMenuRouteKey = (menuItem) => {
  if (!menuItem) return '';
  const normalized = menuItem.toLowerCase().trim();
  return MENU_ROUTE_ALIASES[normalized] || normalized;
};

/** Human-readable topbar label for route-key tabs (e.g. unassigned-vehicles). */
export const getMenuTabDisplayLabel = (activeItem) => {
  const route = resolveMenuRouteKey(activeItem);
  const labels = {
    'unassigned-branches': 'Unassigned to Routes',
    'branch-geofences': 'Wialon Geofences',
    'unassigned-vehicles': 'Vehicle Allocations',
    'unassigned-drivers': 'Driver Allocation',
    'branch-managers': 'Branch Managers',
  };
  return labels[route] || activeItem;
};

/**
 * Check if a route is allowed for tenant + role
 */
export const isRouteAllowed = (tenantId, role, route) => {
  const allowedRoutes = getAllowedRoutes(tenantId, role);

  if (!route) return false;

  // normalize route
  const normalizedRoute = resolveMenuRouteKey(route);
  // remove trailing dynamic numeric id (/850)
  const baseRoute = normalizedRoute.replace(/\/\d+$/, '');
  let isAllowed = allowedRoutes.includes(baseRoute);

  if (!isAllowed && UNASSIGNED_ROUTE_PARENTS[baseRoute]) {
    isAllowed = allowedRoutes.includes(UNASSIGNED_ROUTE_PARENTS[baseRoute]);
  }

  // Legacy shared label "Unassigned Today" — allow if any unassigned view is permitted
  if (!isAllowed && baseRoute === 'unassigned today') {
    isAllowed = Object.entries(UNASSIGNED_ROUTE_PARENTS).some(
      ([unassignedRoute, parentRoute]) =>
        allowedRoutes.includes(unassignedRoute) ||
        allowedRoutes.includes(parentRoute)
    );
  }

  if (baseRoute.includes('manager')) {
    console.log(
      `[AUTH DEBUG] Checking route: ${baseRoute}, Tenant: ${tenantId}, Role: ${role}, Allowed: ${isAllowed}`
    );
    console.log('[AUTH DEBUG] Allowed Routes for this user:', allowedRoutes);
  }

  return isAllowed;
};
