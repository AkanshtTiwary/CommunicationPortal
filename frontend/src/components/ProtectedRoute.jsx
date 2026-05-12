import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuthStore from '../stores/authStore';

/**
 * Protected Route wrapper that checks authentication and role.
 *
 * @param {string[]} allowedRoles - Roles allowed to access this route
 * @param {React.ReactNode} children - Protected content
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // Redirect to appropriate dashboard
    const dashboardMap = { admin: '/admin', teacher: '/teacher', parent: '/parent' };
    return <Navigate to={dashboardMap[user?.role] || '/login'} replace />;
  }

  return children;
}
