// Core API service
export { default as api } from './api';

// Authentication service
export { default as authService } from './auth-service';

// User management service
export { default as userService } from './user-service';

// Customer management service
export { default as customerService } from './customer-service';

// Product management service
export { default as productService } from './product-service';

// Bill management service
export { default as billService } from './bill-service';

// Stock management service
export { default as stockService } from './stock-service';

// Payment management service
export { default as paymentService } from './payment-service';

// Attendance management service
export { default as attendanceService } from './attendance-service';

// Dashboard service
export { default as dashboardService } from './dashboard-service';

// Reports service
export { reportsService } from './reports-service';

// Settings service
export { settingsService } from './settings-service';
export type { UserSettings } from './settings-service';

// GST service
export { gstService } from './gst-service';

// Quick Bill GST and Payment services
export { quickBillGSTAPI, quickBillPaymentAPI } from './quick-bill-gst-api';

