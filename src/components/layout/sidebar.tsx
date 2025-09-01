import React from 'react';
import {
  Layout,
  Menu,
  Avatar,
  Typography,
  Divider,
  Space,
  theme
} from 'antd';
import {
  SettingOutlined,
  ThunderboltOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/auth-context';
import PermissionGate from '../common/permission-gate';
import { getAccessibleRoutes } from '../../config/routes';

const { Sider } = Layout;
const { Title, Text } = Typography;

// Sidebar props interface
interface SidebarProps {
  onClose?: () => void;
  collapsed?: boolean;
}

const Sidebar = ({ onClose, collapsed = false }: SidebarProps): JSX.Element => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { token } = theme.useToken();

  // Get navigation items based on user role
  const navItems = user ? getAccessibleRoutes(user.role) : [];

  // Handle navigation
  const handleNavigation = (path: string) => {
    navigate(path);
    if (onClose) {
      onClose();
    }
  };

  // Convert nav items to Ant Design menu items
  const menuItems = navItems.map((item) => {
    const IconComponent = item.icon;
    return {
      key: item.path,
      icon: <IconComponent />,
      label: item.label,
      onClick: () => handleNavigation(item.path),
      className: location.pathname === item.path ? 'ant-menu-item-selected' : '',
    };
  });

  return (
    <div style={{ 
      width: '100%', 
      height: '100%',
      background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
      borderRight: `1px solid ${token.colorBorder}`,
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <div
        style={{
          padding: collapsed ? '16px 8px' : '24px 16px',
          borderBottom: `1px solid ${token.colorBorder}`,
          background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
          color: 'white',
          textAlign: 'center',
        }}
      >
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: collapsed ? 'center' : 'center', 
          marginBottom: collapsed ? 0 : 8,
          flexDirection: collapsed ? 'column' : 'row',
        }}>
          <div style={{ 
            width: collapsed ? 24 : 32, 
            height: collapsed ? 24 : 32, 
            backgroundColor: '#f59e0b', 
            borderRadius: 8, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            marginRight: collapsed ? 0 : 8,
            marginBottom: collapsed ? 8 : 0,
          }}>
            <ThunderboltOutlined style={{ fontSize: collapsed ? 16 : 20, color: 'white' }} />
          </div>
          {!collapsed && (
            <Title level={5} style={{ color: 'white', margin: 0, fontWeight: 700 }}>
              ElectroShop Pro
            </Title>
          )}
        </div>
        {!collapsed && (
          <Text style={{ color: 'rgba(255,255,255,0.9)', fontWeight: 500, fontSize: '12px' }}>
            Management System
          </Text>
        )}
      </div>

      {/* Navigation Menu */}
      <div style={{ flex: 1, padding: collapsed ? '8px 4px' : '8px 16px' }}>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          style={{
            background: 'transparent',
            border: 'none',
          }}
          className="sidebar-menu"
        />
      </div>

      {/* User Info */}
      <div
        style={{
          padding: collapsed ? '16px 8px' : '16px',
          borderTop: `1px solid ${token.colorBorder}`,
          background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
        }}
      >
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: collapsed ? 0 : 12,
          flexDirection: collapsed ? 'column' : 'row',
        }}>
          <SettingOutlined 
            style={{ 
              fontSize: collapsed ? 20 : 24, 
              background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
              borderRadius: '50%',
              padding: collapsed ? 4 : 8,
              color: 'white',
              marginBottom: collapsed ? 8 : 0,
            }} 
          />
          {!collapsed && (
            <div style={{ flexGrow: 1 }}>
              <Text style={{ 
                fontWeight: 600, 
                color: '#1e293b', 
                fontSize: '14px',
                display: 'block',
                marginBottom: 2,
              }}>
                {user?.fullName || 'User'}
              </Text>
              <Text style={{ 
                color: '#64748b', 
                fontWeight: 500, 
                fontSize: '12px',
                display: 'block',
              }}>
                {user?.role === 'admin' ? '⚡ Administrator' : '👷 Worker'}
              </Text>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
