import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from 'react-query';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Theme and providers
import theme from './theme/theme';
import { AuthProvider } from './store/auth-context';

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
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <AuthProvider>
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
          </AuthProvider>
        </LocalizationProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
