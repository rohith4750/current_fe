import React from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  useTheme
} from '@mui/material';
import {
  AdminPanelSettings,
  ElectricBolt
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/auth-context';
import PermissionGate from '../common/permission-gate';
import { getAccessibleRoutes } from '../../config/routes';

// Sidebar props interface
interface SidebarProps {
  onClose?: () => void;
}

const Sidebar = ({ onClose }: SidebarProps): JSX.Element => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // Get navigation items based on user role
  const navItems = user ? getAccessibleRoutes(user.role) : [];

  // Handle navigation
  const handleNavigation = (path: string) => {
    navigate(path);
    if (onClose) {
      onClose();
    }
  };

  // Check if item is active
  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <Box sx={{ 
      width: '100%', 
      height: '100%',
      background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
      borderRight: '1px solid #e2e8f0'
    }}>
      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: `1px solid #e2e8f0`,
          background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
          color: 'white'
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            mb: 1 
          }}>
            <Box sx={{ 
              width: 32, 
              height: 32, 
              bgcolor: '#f59e0b', 
              borderRadius: 2, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              mr: 1
            }}>
              <ElectricBolt sx={{ fontSize: 20, color: 'white' }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
              ElectroShop Pro
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ opacity: 0.9, fontWeight: 500 }}>
            Management System
          </Typography>
        </Box>
      </Box>

      {/* Navigation List */}
      <List sx={{ pt: 1 }}>
        {navItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <PermissionGate
              key={item.path}
              permission={item.permission}
              requiredRole={item.requiredRole}
              fallback={null}
            >
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleNavigation(item.path)}
                  selected={isActive(item.path)}
                  sx={{
                    mx: 1,
                    borderRadius: 2,
                    mb: 0.5,
                    transition: 'all 0.2s ease-in-out',
                    '&.Mui-selected': {
                      background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
                      color: 'white',
                      boxShadow: '0 4px 12px rgba(30, 64, 175, 0.3)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
                        transform: 'translateX(4px)',
                      },
                      '& .MuiListItemIcon-root': {
                        color: 'white',
                      },
                    },
                    '&:hover': {
                      backgroundColor: '#f1f5f9',
                      transform: 'translateX(2px)',
                      '& .MuiListItemIcon-root': {
                        color: '#1e40af',
                      },
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 40,
                      color: isActive(item.path) 
                        ? 'white'
                        : '#64748b',
                      transition: 'color 0.2s ease-in-out'
                    }}
                  >
                    <IconComponent />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                      fontWeight: isActive(item.path) ? 600 : 400
                    }}
                  />
                </ListItemButton>
              </ListItem>
            </PermissionGate>
          );
        })}
      </List>

      {/* User Info */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          p: 2,
          borderTop: `1px solid #e2e8f0`,
          background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <AdminPanelSettings 
            sx={{ 
              fontSize: 24, 
              background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
              borderRadius: '50%',
              p: 0.5,
              color: 'white'
            }} 
          />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b' }}>
              {user?.fullName || 'User'}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 500 }}>
              {user?.role === 'admin' ? '⚡ Administrator' : '👷 Worker'}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Sidebar;
