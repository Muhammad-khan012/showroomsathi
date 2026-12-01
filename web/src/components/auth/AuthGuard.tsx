import * as React from 'react';
import { useAuth } from '../auth/AuthContext';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

export interface AuthGuardProps {
  children?: React.ReactNode;
  allowedRoles?: string[];
}

export const AuthGuard = ({ allowedRoles }: AuthGuardProps) => {
  const { user, isLoading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (isLoading) return null;

  if (!isAuthenticated) {
    navigate('/login', { state: { from: location }, replace: true });
    return null;
  }

  if (allowedRoles && !allowedRoles.includes(user!.role)) {
    navigate('/403');
    return null;
  }

  return <Outlet />;
};

export default AuthGuard;
