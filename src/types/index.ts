// User Types
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: 'admin' | 'worker';
  isActive: boolean;
  baseSalary: number;
  currentSalary: number;
  joiningDate: string;
  address: string;
  emergencyContact: string;
  fullName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role: 'admin' | 'worker';
  baseSalary: number;
  joiningDate: string;
  address: string;
  emergencyContact: string;
}

export interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
  emergencyContact?: string;
}

export interface UserQueryParams {
  page?: number;
  limit?: number;
  role?: string;
  search?: string;
}

// Customer Types
export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  type: 'cash' | 'credit' | 'regular';
  currentBalance: number;
  creditLimit?: number;
  lastPaymentDate?: string | null;
  notes?: string | null;
  gstNumber?: string | null;
  panNumber?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerData {
  name: string;
  phone: string;
  email: string;
  address: string;
  type: 'cash' | 'credit' | 'regular';
}

export interface UpdateCustomerData {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
}

export interface CustomerQueryParams {
  page?: number;
  limit?: number;
  type?: 'cash' | 'credit' | 'regular';
  search?: string;
}

// Product Types - Deprecated, use StockItem instead
// Keeping for backward compatibility during migration
export interface Product {
  id: string;
  name: string;
  description: string;
  sku: string;
  categoryId: string;
  category: Category;
  unitPrice: number;
  costPrice: number;
  currentStock: number;
  minStockLevel: number;
  isGstApplicable: boolean;
  gstRate: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductData {
  name: string;
  description: string;
  sku: string;
  categoryId: string;
  unitPrice: number;
  costPrice: number;
  currentStock: number;
  minStockLevel: number;
  isGstApplicable: boolean;
  gstRate: number;
}

export interface UpdateProductData {
  name?: string;
  description?: string;
  unitPrice?: number;
  costPrice?: number;
  minStockLevel?: number;
  isGstApplicable?: boolean;
  gstRate?: number;
}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  categoryId?: string;
  search?: string;
}

// Category Types
export interface Category {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryData {
  name: string;
  description: string;
}

// Bill Types - Updated for Unified System
export interface Bill {
  id: string;
  billNumber: string;
  type: 'normal' | 'quick';
  customerId?: string; // Optional for quick bills
  customer?: Customer; // Optional for quick bills
  customerName?: string; // For quick bills
  customerPhone?: string; // For quick bills
  customerEmail?: string; // For quick bills
  customerAddress?: string; // For quick bills
  createdById: string;
  createdBy: User;
  billDate: string;
  dueDate?: string;
  paymentMode: 'cash' | 'debit' | 'card' | 'upi';
  subtotal: number;
  discountAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: 'pending' | 'paid' | 'cancelled';
  isGstInvoice: boolean;
  notes?: string;
  terms?: string;
  items: BillItem[];
  createdAt: string;
  updatedAt: string;
}

export interface BillItem {
  id: string;
  stockItemId: string; // Changed from productId
  stockItem: StockItem; // Changed from product
  quantity: number;
  unitPrice: number;
  subtotal: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  totalAmount: number;
}

export interface CreateBillData {
  customerId: string;
  items: CreateBillItemData[];
  paymentMode: 'cash' | 'debit' | 'card' | 'upi';
  discountAmount?: number;
  dueDate?: string;
  notes?: string;
  terms?: string;
}

export interface CreateBillItemData {
  stockItemId: string; // Changed from productId
  quantity: number;
  unitPrice: number;
}

export interface CreateQuickBillData {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
  items: CreateBillItemData[];
  paymentMode: 'cash' | 'debit' | 'card' | 'upi';
  discountAmount?: number;
  notes?: string;
}

export interface BillQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
  customerId?: string;
}

// Stock Types - Updated for Unified System
export interface StockItem {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  category: Category;
  costPrice: number;
  sellingPrice: number;
  currentStock: number;
  minimumStock: number;
  description: string;
  unit: string;
  isGstApplicable: boolean;
  gstRate: number;
  isLowStock: boolean;
  stockValue: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStockItemData {
  name: string;
  sku: string;
  categoryId: string;
  costPrice: number;
  sellingPrice: number;
  currentStock: number;
  minimumStock: number;
  description: string;
  unit: string;
  isGstApplicable: boolean;
  gstRate: number;
}

export interface UpdateStockItemData {
  name?: string;
  sku?: string;
  categoryId?: string;
  costPrice?: number;
  sellingPrice?: number;
  minimumStock?: number;
  description?: string;
  unit?: string;
  isGstApplicable?: boolean;
  gstRate?: number;
}

export interface StockItemQueryParams {
  page?: number;
  limit?: number;
  categoryId?: string;
  search?: string;
  stockStatus?: 'all' | 'normal' | 'low' | 'out';
}

export interface StockMovement {
  id: string;
  stockItemId: string;
  stockItem: StockItem;
  userId: string;
  user: User;
  type: 'purchase' | 'sale' | 'adjustment' | 'restock';
  quantity: number;
  unitPrice: number;
  totalValue: number;
  previousStock: number;
  newStock: number;
  reference: string;
  movementDate: string;
  notes?: string;
  createdAt: string;
}

export interface CreateStockMovementData {
  stockItemId: string;
  type: 'purchase' | 'sale' | 'adjustment' | 'restock';
  quantity: number;
  unitPrice: number;
  reference: string;
  notes?: string;
}

export interface StockMovementQueryParams {
  page?: number;
  limit?: number;
  type?: string;
  stockItemId?: string;
  startDate?: string;
  endDate?: string;
}

// Payment Types
export interface Payment {
  id: string;
  billId: string;
  bill: Bill;
  customerId: string;
  customer: Customer;
  type: 'received' | 'refund';
  amount: number;
  paymentMethod: 'cash' | 'card' | 'bank_transfer' | 'upi';
  reference: string;
  status: 'pending' | 'completed' | 'failed';
  receivedById: string;
  receivedBy: User;
  paymentDate: string;
  notes?: string;
  createdAt: string;
}

export interface CreatePaymentData {
  billId: string;
  amount: number;
  paymentMethod: 'cash' | 'card' | 'bank_transfer' | 'upi';
  reference: string;
  notes?: string;
}

export interface PaymentQueryParams {
  page?: number;
  limit?: number;
  type?: string;
  status?: string;
  paymentMethod?: string;
  startDate?: string;
  endDate?: string;
}

// Attendance Types
export interface Attendance {
  id: string;
  userId: string;
  user: User;
  date: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  status: 'present' | 'absent' | 'half_day' | 'leave';
  notes: string;
  workingHours: string;
  overtimeHours: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAttendanceData {
  userId: string;
  date: string;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  status: 'present' | 'absent' | 'half_day' | 'leave';
  notes?: string;
}

export interface AttendanceQueryParams {
  page?: number;
  limit?: number;
  userId?: string;
  startDate?: string;
  endDate?: string;
  status?: 'present' | 'absent' | 'half_day' | 'leave';
  search?: string;
}

// Dashboard Types
export interface DashboardData {
  summary: DashboardSummary;
  recentBills: RecentBill[];
  topProducts: TopProduct[];
  monthlySales: MonthlySale[];
}

export interface DashboardSummary {
  totalSales: number;
  totalBills: number;
  pendingBills: number;
  totalCustomers: number;
  lowStockProducts: number;
}

export interface RecentBill {
  id: string;
  billNumber: string;
  customerName: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export interface TopProduct {
  id: string;
  name: string;
  totalSold: number;
  totalRevenue: number;
}

export interface MonthlySale {
  month: string;
  sales: number;
  bills: number;
}

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends CreateUserData {}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

// Common Types
export interface PaginationResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiResponse<T> {
  message: string;
  data?: T;
  error?: string;
  statusCode?: number;
  timestamp?: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
  timestamp: string;
  errors?: ValidationError[];
}

// Component Props Types
export interface Column {
  field: string;
  headerName: string;
  width?: number;
  flex?: number;
  sortable?: boolean;
  filterable?: boolean;
  renderCell?: (params: any) => React.ReactNode;
}

export interface Filter {
  field: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'in';
  value: any;
}

export interface Action {
  label: string;
  icon?: React.ReactNode;
  onClick: (selected: any[]) => void;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  variant?: 'contained' | 'outlined' | 'text';
  disabled?: boolean;
}

// Permission Types
export type Permission = 
  | 'create_user' | 'read_user' | 'update_user' | 'delete_user'
  | 'create_customer' | 'read_customer' | 'update_customer' | 'delete_customer'
  | 'create_product' | 'read_product' | 'update_product' | 'delete_product'
  | 'create_bill' | 'read_bill' | 'update_bill' | 'delete_bill'
  | 'create_category' | 'read_category' | 'update_category' | 'delete_category'
  | 'create_stock_movement' | 'read_stock_movement'
  | 'create_payment' | 'read_payment'
  | 'create_attendance' | 'read_attendance'
  | 'read_dashboard' | 'read_reports';

export interface UserPermissions {
  [key: string]: boolean;
}

// Route Configuration Types
export interface RouteConfig {
  path: string;
  label: string;
  icon: React.ComponentType<any>;
  permission: Permission;
  requiredRole?: 'admin' | 'worker';
  children?: RouteConfig[];
  component: React.ComponentType<any> | React.LazyExoticComponent<React.ComponentType<any>>;
}

export interface RoleBasedRoutes {
  admin: RouteConfig[];
  worker: RouteConfig[];
  common: RouteConfig[];
}
