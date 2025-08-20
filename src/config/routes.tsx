import React from "react";
import {
  Dashboard as DashboardIcon,
  People,
  Inventory,
  Receipt,
  LocalShipping,
  Payment,
  Schedule,
  AdminPanelSettings,
  Assessment,
  Settings as SettingsIcon,
  Store,
} from "@mui/icons-material";
import { RouteConfig, RoleBasedRoutes } from "../types";

// Import page components
import Dashboard from "../pages/dashboard";
import Customers from "../pages/customers";
import Products from "../pages/products";
import Bills from "../pages/bills";
import Stock from "../pages/stock";
import Payments from "../pages/payments";
import Attendance from "../pages/attendance";
import Users from "../pages/users";
import Reports from "../pages/reports";
import Settings from "../pages/settings";

// Route configuration with role-based access
export const routeConfig: RouteConfig[] = [
  {
    path: "/dashboard",
    label: "Dashboard",
    icon: DashboardIcon,
    permission: "read_dashboard",
    component: Dashboard,
  },
  {
    path: "/customers",
    label: "Customers",
    icon: People,
    permission: "read_customer",
    component: Customers,
  },
  {
    path: "/products",
    label: "Products",
    icon: Inventory,
    permission: "read_product",
    component: Products,
  },
  {
    path: "/bills",
    label: "Bills",
    icon: Receipt,
    permission: "read_bill",
    component: Bills,
  },
  {
    path: "/stock",
    label: "Stock",
    icon: LocalShipping,
    permission: "read_stock_movement",
    component: Stock,
  },
  {
    path: "/payments",
    label: "Payments",
    icon: Payment,
    permission: "read_payment",
    component: Payments,
  },
  {
    path: "/attendance",
    label: "Attendance",
    icon: Schedule,
    permission: "read_attendance",
    component: Attendance,
  },
  {
    path: "/users",
    label: "Users",
    icon: AdminPanelSettings,
    permission: "read_user",
    requiredRole: "admin",
    component: Users,
  },
  {
    path: "/reports",
    label: "Reports",
    icon: Assessment,
    permission: "read_reports",
    requiredRole: "admin",
    component: Reports,
  },
  {
    path: "/settings",
    label: "Settings",
    icon: SettingsIcon,
    permission: "read_dashboard",
    component: Settings,
  },
];

// Group routes by role
export const roleBasedRoutes: RoleBasedRoutes = {
  admin: routeConfig.filter(
    (route) => !route.requiredRole || route.requiredRole === "admin"
  ),
  worker: routeConfig.filter(
    (route) => !route.requiredRole || route.requiredRole === "worker"
  ),
  common: routeConfig.filter((route) => !route.requiredRole),
};

// Get routes for a specific role
export const getRoutesForRole = (role: "admin" | "worker"): RouteConfig[] => {
  if (role === "admin") {
    return roleBasedRoutes.admin;
  }
  return roleBasedRoutes.worker;
};

// Get all accessible routes for a user
export const getAccessibleRoutes = (
  role: "admin" | "worker"
): RouteConfig[] => {
  const roleRoutes = getRoutesForRole(role);
  return roleRoutes;
};
