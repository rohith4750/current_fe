import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout, Card, theme } from 'antd';
import { useAuth } from '../../store/auth-context';

const { Content } = Layout;

// Lazy load auth pages
const Login = React.lazy(() => import('../../pages/auth/login'));
const Register = React.lazy(() => import('../../pages/auth/register'));

const AuthLayout: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { token } = theme.useToken();

  // Redirect to dashboard if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Content
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
          padding: '32px 16px',
        }}
      >
        <div style={{ width: '100%', maxWidth: 480 }}>
          <Card
            style={{
              borderRadius: 16,
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
              border: `1px solid ${token.colorBorder}`,
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
            }}
            bodyStyle={{ padding: '40px' }}
          >
            <Routes>
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route path="*" element={<Navigate to="login" replace />} />
            </Routes>
          </Card>
        </div>
      </Content>
    </Layout>
  );
};

export default AuthLayout;
