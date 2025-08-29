import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../../store/auth-context';
import { getAccessibleRoutes } from '../../config/routes';
import Loading from './loading';
import PermissionGate from './permission-gate';
import Profile from '../../pages/profile';

interface DynamicRoutesProps {
  fallback?: React.ReactNode;
}

const DynamicRoutes: React.FC<DynamicRoutesProps> = ({ 
  fallback = <Loading text="Loading..." size="medium" />
}) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  const accessibleRoutes = getAccessibleRoutes(user.role);

  return (
    <Suspense fallback={fallback}>
      <Routes>
        {/* Default route - redirect to dashboard */}
        <Route 
          path="/" 
          element={<Navigate to="/dashboard" replace />} 
        />
        
        {/* Dynamic routes based on user role and permissions */}
        {accessibleRoutes.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={
              <PermissionGate
                permission={route.permission}
                requiredRole={route.requiredRole}
                fallback={<Navigate to="/access-denied" replace />}
              >
                <route.component />
              </PermissionGate>
            }
          />
        ))}
        
        {/* Profile route - accessible via top toolbar */}
        <Route
          path="/profile"
          element={
            <PermissionGate
              permission="read_dashboard"
              fallback={<Navigate to="/access-denied" replace />}
            >
              <Profile />
            </PermissionGate>
          }
        />
        
        {/* Catch all - redirect to dashboard if route not found */}
        <Route 
          path="*" 
          element={<Navigate to="/dashboard" replace />} 
        />
      </Routes>
    </Suspense>
  );
};

export default DynamicRoutes;
