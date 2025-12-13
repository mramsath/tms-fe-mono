import React from 'react';
import { Navigate } from 'react-router-dom';
import { isRouteAllowed } from '../constants/tenantConfig';

const ProtectedRoute = ({ children, route, userRoles, userInfo }) => {
  const tenantId = userInfo?.tenantId;
  const userRole = userInfo?.roles?.find((role) => 
    ['admin', 'superadmin', 'standard'].includes(role?.toLowerCase?.())
  )?.toLowerCase();

  if (!tenantId || !userRole || !isRouteAllowed(tenantId, userRole, route)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
