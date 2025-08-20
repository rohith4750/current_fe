import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/store/auth-context';
import { Permission } from '@/types';
import Loading from './loading';

// Protected route props interface
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermissions?: Permission[];
  requiredRole?: 'admin' | 'worker';
  redirectTo?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredPermissions = [],
  requiredRole,
  redirectTo = '/auth/login'
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  // Show loading while checking authentication
  if (isLoading) {
    return <Loading fullScreen text="Checking authentication..." />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  // Check role requirement
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/access-denied" replace />;
  }

  // Check permission requirements
  if (requiredPermissions.length > 0 && user) {
    const hasAllPermissions = requiredPermissions.every(permission => {
      return checkPermission(user, permission);
    });

    if (!hasAllPermissions) {
      return <Navigate to="/access-denied" replace />;
    }
  }

  return <>{children}</>;
};

// Helper function to check permissions (same as in PermissionGate)
const checkPermission = (user: any, permission: Permission): boolean => {
  // Admin has all permissions
  if (user.role === 'admin') {
    return true;
  }

  // Worker permissions mapping
  const workerPermissions: Permission[] = [
    'read_user', // Own profile only
    'update_user', // Own profile only
    'create_customer',
    'read_customer',
    'update_customer',
    'read_product',
    'create_bill',
    'read_bill',
    'update_bill',
    'read_category',
    'create_stock_movement',
    'read_stock_movement',
    'create_payment',
    'read_payment',
    'create_attendance',
    'read_attendance',
    'read_dashboard'
  ];

  return workerPermissions.includes(permission);
};

export default ProtectedRoute;
