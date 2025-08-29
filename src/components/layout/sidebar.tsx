import React from "react";
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  useTheme,
} from "@mui/material";
import { AdminPanelSettings, ElectricBolt } from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../store/auth-context";
import PermissionGate from "../common/permission-gate";
import { getAccessibleRoutes } from "../../config/routes";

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
    <Box
      sx={{
        width: "100%",
        borderRadius: "0 !important",
        height: "100%",
        background: "#01042E", // Use primary color for sidebar background
        display: "flex",
        flexDirection: "column",
        overflow: "hidden", // Prevent weird scrollbar issues
        "& *": {
          borderRadius: "0 !important", // Force no curves on all child elements
        },
        border: "none", // Remove any borders
        outline: "none", // Remove any outlines
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          color: "white",
          borderRadius: "0 !important",
          flexShrink: 0, // Prevent header from shrinking
          border: "none", // Remove any borders
          borderBottom: "none", // Remove bottom border
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 1,
              borderRadius: "0 !important",
            }}
          >
            <Box
              sx={{
                width: 32,
                height: 32,
                bgcolor: "#f59e0b", // Keep yellow accent for logo
                borderRadius: "0 !important",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mr: 1,
                border: "none", // Remove any borders
              }}
            >
              <ElectricBolt sx={{ fontSize: 20, color: "white" }} />
            </Box>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, mb: 0.5, color: "white" }}
            >
              ElectroShop Pro
            </Typography>
          </Box>
          <Typography
            variant="body2"
            sx={{ opacity: 0.9, fontWeight: 500, color: "white" }}
          >
            Management System
          </Typography>
        </Box>
      </Box>

      {/* Navigation List - Scrollable */}
      <Box sx={{ flex: 1, overflow: "auto" }}>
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
                <ListItem disablePadding sx={{ borderRadius: "0 !important", border: "none" }}>
                  <ListItemButton
                    onClick={() => handleNavigation(item.path)}
                    selected={isActive(item.path)}
                    sx={{
                      mx: 1,
                      borderRadius: "0 !important", // Force no curves from navigation items
                      mb: 0.5,
                      transition: "all 0.2s ease-in-out",
                      border: "none", // Remove any borders
                      "&.Mui-selected": {
                        backgroundColor: "rgba(255, 255, 255, 0.12)", // Light white overlay for selected
                        color: "white",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
                        borderRadius: "0 !important", // Force no curves from selected state
                        border: "none", // Remove any borders
                        "&:hover": {
                          backgroundColor: "rgba(255, 255, 255, 0.16)",
                          transform: "translateX(2px)",
                          borderRadius: "0 !important", // Force no curves from hover state
                          border: "none", // Remove any borders
                        },
                        "& .MuiListItemIcon-root": {
                          color: "white",
                        },
                      },
                      "&:hover": {
                        backgroundColor: "rgba(255, 255, 255, 0.08)", // Very light white overlay on hover
                        transform: "translateX(2px)",
                        borderRadius: "0 !important", // Force no curves from hover state
                        border: "none", // Remove any borders
                        "& .MuiListItemIcon-root": {
                          color: "#f59e0b", // Use yellow accent on hover
                        },
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 40,
                        color: isActive(item.path) ? "white" : "#cbd5e1", // Light gray for inactive, white for active
                        transition: "color 0.2s ease-in-out",
                      }}
                    >
                      <IconComponent />
                    </ListItemIcon>
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        fontSize: "0.875rem",
                        fontWeight: isActive(item.path) ? 600 : 400,
                        color: isActive(item.path) ? "white" : "#e2e8f0", // Light gray for inactive, white for active
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              </PermissionGate>
            );
          })}
        </List>
      </Box>

      {/* User Info - Fixed at bottom */}
      <Box
        sx={{
          p: 2,
          backgroundColor: "rgba(255, 255, 255, 0.04)", // Very light white overlay
          flexShrink: 0, // Prevent user info from shrinking
          borderRadius: "0 !important", // Force no curves from user info section
          border: "none", // Remove any borders
          borderTop: "none", // Remove top border
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <AdminPanelSettings
            sx={{
              fontSize: 24,
              backgroundColor: "#1a1f5c", // Use primary light color
              borderRadius: "0 !important", // Force no curves from admin icon
              p: 0.5,
              color: "white",
              border: "none", // Remove any borders
            }}
          />
          <Box sx={{ flexGrow: 1 }}>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, color: "white" }}
            >
              {user?.fullName || "User"}
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: "#cbd5e1", fontWeight: 500 }}
            >
              {user?.role === "admin" ? "⚡ Administrator" : "👷 Worker"}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Sidebar;
