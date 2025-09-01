import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { QueryClient, QueryClientProvider } from 'react-query';

// Theme and providers
import { AuthProvider } from './store/auth-context';
import { NotificationProvider } from './store/notification-context';

// Components
import Loading from './components/common/loading';
import DynamicRoutes from './components/common/dynamic-routes';

// Lazy load layouts
const Layout = React.lazy(() => import('./components/layout/layout'));
const AuthLayout = React.lazy(() => import('./components/layout/auth-layout'));
const AccessDenied = React.lazy(() => import('./pages/access-denied'));

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
    mutations: {
      retry: 1,
    },
  },
});

// Loading fallback component
const PageLoading = (): JSX.Element => (
  <Loading 
    fullScreen 
    text="Loading page..." 
    size="large"
  />
);

function App(): JSX.Element {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#3b82f6',
            colorSuccess: '#10b981',
            colorWarning: '#f59e0b',
            colorError: '#ef4444',
            colorInfo: '#3b82f6',
            borderRadius: 8,
            wireframe: false,
          },
        }}
      >
        <AuthProvider>
          <NotificationProvider>
            <Router>
              <Suspense fallback={<PageLoading />}>
                <Routes>
                  {/* Public routes */}
                  <Route path="/auth/*" element={<AuthLayout />} />
                  
                  {/* Protected routes with dynamic role-based access */}
                  <Route path="/*" element={<Layout />}>
                    <Route path="*" element={<DynamicRoutes />} />
                  </Route>
                  
                  {/* Error routes */}
                  <Route path="/access-denied" element={<AccessDenied />} />
                </Routes>
              </Suspense>
            </Router>
          </NotificationProvider>
        </AuthProvider>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

export default App;
