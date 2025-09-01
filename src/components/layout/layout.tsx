import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import {
  Layout as AntLayout,
  Menu,
  Button,
  Avatar,
  Dropdown,
  Space,
  Badge,
  theme,
  Drawer,
  Typography
} from 'antd';
import {
  MenuOutlined,
  UserOutlined,
  BellOutlined,
  LogoutOutlined,
  SettingOutlined
} from '@ant-design/icons';
import type { MenuProps } from 'antd';

// Components
import Sidebar from './sidebar';
import { useAuth } from '../../store/auth-context';
import NotificationBell from '../common/notification-bell';

const { Header, Sider, Content } = AntLayout;

// Drawer width
const DRAWER_WIDTH = 280;

const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { token } = theme.useToken();

  // Handle logout
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  // User dropdown menu
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings',
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: handleLogout,
    },
  ];

  // Handle drawer toggle
  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={DRAWER_WIDTH}
        style={{
          background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
          borderRight: `1px solid ${token.colorBorder}`,
          boxShadow: '4px 0 20px rgba(0, 0, 0, 0.1)',
          position: 'fixed',
          height: '100vh',
          left: 0,
          top: 0,
          zIndex: 1000,
        }}
        className="sidebar-sider"
      >
        <Sidebar 
          collapsed={collapsed} 
          onClose={() => setMobileOpen(false)} 
        />
      </Sider>

      {/* Mobile Drawer */}
      <Drawer
        title="Navigation"
        placement="left"
        onClose={handleDrawerToggle}
        open={mobileOpen}
        width={DRAWER_WIDTH}
        bodyStyle={{ padding: 0 }}
        headerStyle={{
          background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
          color: 'white',
          border: 'none',
        }}
      >
        <Sidebar 
          collapsed={false} 
          onClose={() => setMobileOpen(false)} 
        />
      </Drawer>

      {/* Main Layout */}
      <AntLayout style={{ marginLeft: collapsed ? 80 : DRAWER_WIDTH }}>
        {/* Header */}
        <Header
          style={{
            padding: '0 24px',
            background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
            boxShadow: '0 4px 20px rgba(30, 58, 138, 0.15)',
            position: 'sticky',
            top: 0,
            zIndex: 999,
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Space>
                          <Button
                type="text"
                icon={<MenuOutlined />}
                onClick={handleDrawerToggle}
                style={{ 
                  color: 'white',
                  fontSize: '16px',
                }}
                className="md:hidden"
              />
            
            <Typography.Title
              level={4}
              style={{
                color: 'white',
                margin: 0,
                fontWeight: 600,
              }}
              className="hidden xs:block"
            >
              Electrical Shop Management System
            </Typography.Title>
          </Space>

          <Space size="middle">
            {/* Notifications */}
            <NotificationBell />

            {/* User Menu */}
            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomRight"
              trigger={['click']}
            >
              <Space style={{ cursor: 'pointer' }}>
                <Avatar
                  size="large"
                  icon={<UserOutlined />}
                  style={{
                    backgroundColor: '#f59e0b',
                    border: '2px solid rgba(255, 255, 255, 0.3)',
                  }}
                />
                <Typography.Text
                  style={{
                    color: 'white',
                    fontWeight: 500,
                  }}
                  className="hidden xs:block"
                >
                  {user?.fullName || 'User'}
                </Typography.Text>
              </Space>
            </Dropdown>
          </Space>
        </Header>

        {/* Main Content */}
        <Content
          style={{
            margin: '24px',
            padding: '24px',
            background: '#f5f5f5',
            borderRadius: '8px',
            minHeight: 'calc(100vh - 112px)',
          }}
        >
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;
