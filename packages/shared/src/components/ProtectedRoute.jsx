import React from 'react';
import { Navigate } from 'react-router-dom';
import { hasRouteAccess } from '../constants/roleRoutes';

const ProtectedRoute = ({ children, route, userRoles }) => {
  if (!hasRouteAccess(route, userRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
