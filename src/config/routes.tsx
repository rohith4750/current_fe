import React from "react";
import {
  DashboardOutlined,
  UserOutlined,
  InboxOutlined,
  FileTextOutlined,
  CarOutlined,
  CreditCardOutlined,
  ScheduleOutlined,
  SettingOutlined,
  BarChartOutlined,
  ShopOutlined,
  BellOutlined,
  CalculatorOutlined,
  FolderOutlined,
} from "@ant-design/icons";
import { RouteConfig, RoleBasedRoutes } from "../types";

// Import page components
import Dashboard from "../pages/dashboard";
import Customers from "../pages/customers";
import Products from "../pages/products";
import Bills from "../pages/bills";
import Stock from "../pages/stock";
import Payments from "../pages/payments";
//`import Attendance from "../pages/attendance";
import Users from "../pages/users";
import Reports from "../pages/reports";
import Settings from "../pages/settings";
import NotificationCenter from "../pages/notifications";
import AlertRulesManager from "../pages/notifications/alert-rules";
import Categories from "../pages/categories";

// Route configuration with role-based access
export const routeConfig: RouteConfig[] = [
  {
    path: "/dashboard",
    label: "Dashboard",
    icon: DashboardOutlined,
    permission: "read_dashboard",
    component: Dashboard,
  },
  {
    path: "/bills",
    label: "Bills",
    icon: FileTextOutlined,
    permission: "read_bill",
    component: Bills,
  },
  {
    path: "/customers",
    label: "Customers",
    icon: UserOutlined,
    permission: "read_customer",
    component: Customers,
  },
  {
    path: "/categories",
    label: "Categories",
    icon: FolderOutlined,
    permission: "read_product",
    requiredRole: "admin",
    component: Categories,
  },
  {
    path: "/products",
    label: "Products",
    icon: InboxOutlined,
    permission: "read_product",
    component: Products,
  },

  {
    path: "/stock",
    label: "Stock",
    icon: CarOutlined,
    permission: "read_stock_movement",
    component: Stock,
  },
  {
    path: "/payments",
    label: "Payments",
    icon: CreditCardOutlined,
    permission: "read_payment",
    component: Payments,
  },
  // {
  //   path: "/attendance",
  //   label: "Attendance",
  //   icon: ScheduleOutlined,
  //   permission: "read_attendance",
  //   component: Attendance,
  // },
  {
    path: "/users",
    label: "Users",
    icon: SettingOutlined,
    permission: "read_user",
    requiredRole: "admin",
    component: Users,
  },

  {
    path: "/reports",
    label: "Reports",
    icon: BarChartOutlined,
    permission: "read_reports",
    requiredRole: "admin",
    component: Reports,
  },
  {
    path: "/settings",
    label: "Settings",
    icon: SettingOutlined,
    permission: "read_dashboard",
    component: Settings,
  },
  {
    path: "/notifications",
    label: "Notifications",
    icon: BellOutlined,
    permission: "read_dashboard",
    component: NotificationCenter,
  },
  {
    path: "/notifications/alert-rules",
    label: "Alert Rules",
    icon: SettingOutlined,
    permission: "read_dashboard",
    component: AlertRulesManager,
  },
  {
    path: "/gst",
    label: "GST Management",
    icon: CalculatorOutlined,
    permission: "read_dashboard",
    component: React.lazy(() => import("../pages/gst/index")),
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
