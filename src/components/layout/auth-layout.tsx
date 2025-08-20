import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, Container, Paper } from '@mui/material';
import { useAuth } from '../../store/auth-context';

// Lazy load auth pages
const Login = React.lazy(() => import('../../pages/auth/login'));
const Register = React.lazy(() => import('../../pages/auth/register'));

const AuthLayout: React.FC = () => {
  const { isAuthenticated } = useAuth();

  // Redirect to dashboard if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'background.default',
        py: 4
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={8}
          sx={{
            p: 4,
            borderRadius: 3,
            backgroundColor: 'background.paper'
          }}
        >
          <Routes>
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="*" element={<Navigate to="login" replace />} />
          </Routes>
        </Paper>
      </Container>
    </Box>
  );
};

export default AuthLayout;
