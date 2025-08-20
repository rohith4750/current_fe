import React from 'react';
import { useAuth } from '../../store/auth-context';
import { Permission } from '../../types';

// Permission gate props interface
interface PermissionGateProps {
  children: React.ReactNode;
  permission?: Permission;
  requiredRole?: 'admin' | 'worker';
  fallback?: React.ReactNode;
}

const PermissionGate: React.FC<PermissionGateProps> = ({
  children,
  permission,
  requiredRole,
  fallback = null
}) => {
  const { user } = useAuth();

  // Check if user exists
  if (!user) {
    return fallback as React.ReactElement;
  }

  // Check role requirement
  if (requiredRole && user.role !== requiredRole) {
    return fallback as React.ReactElement;
  }

  // Check permission requirement
  if (permission) {
    // For now, we'll implement a simple permission system
    // In a real app, you might have a more complex permission structure
    const hasPermission = checkPermission(user, permission);
    if (!hasPermission) {
      return fallback as React.ReactElement;
    }
  }

  return children as React.ReactElement;
};

// Helper function to check permissions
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

export default PermissionGate;
