import * as React from 'react';
import { useAuth } from '../auth/AuthContext';
import { Outlet, Navigate, useLocation } from 'react-router-dom';

export interface AuthGuardProps {
  children?: React.ReactNode;
  allowedRoles?: string[];
}

export const AuthGuard = ({ allowedRoles }: AuthGuardProps) => {
  const { user, isLoading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user!.role)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
};

export default AuthGuard;
