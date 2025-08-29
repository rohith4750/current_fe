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
  paymentStatus: PaymentStatus; // Add payment status field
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
  paymentStatus: PaymentStatus; // Add payment status field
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
  paymentMode: 'cash' | 'debit' | 'card' | 'upi' | 'credit';
  paymentStatus: PaymentStatus; // Add payment status field
  discountAmount?: number;
  dueDate?: string; // Add due date for credit bills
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
  type: 'received' | 'refund' | 'credit';
  amount: number;
  creditAmount?: number; // New field for credit payments
  creditDueDate?: string; // New field for credit due date
  paymentMethod: 'cash' | 'card' | 'bank_transfer' | 'upi';
  reference: string;
  status: 'pending' | 'completed' | 'failed' | 'credit' | 'partial_paid' | 'fully_paid';
  receivedById: string;
  receivedBy: User;
  paymentDate: string;
  notes?: string;
  createdAt: string;
}

export interface CreatePaymentData {
  billId: string;
  amount: number;
  creditAmount?: number; // New field for credit payments
  creditDueDate?: string; // New field for credit due date
  paymentMethod: 'cash' | 'card' | 'bank_transfer' | 'upi';
  reference: string;
  notes?: string;
}

// New Credit Payment Interface
export interface CreateCreditPaymentData {
  customerId: string;
  billId?: string;
  amount: number;
  creditAmount: number;
  creditDueDate: string;
  notes?: string;
}

// Enhanced Payment Status Types
export type PaymentStatus = 
  | 'pending' 
  | 'completed' 
  | 'failed' 
  | 'cancelled' 
  | 'credit' 
  | 'partial_paid' 
  | 'fully_paid';

export type BillStatus = 
  | 'pending' 
  | 'paid' 
  | 'partial' 
  | 'cancelled' 
  | 'credit' 
  | 'credit_partial' 
  | 'overdue';

// Payment Status Dashboard Interface
export interface PaymentStatusDashboard {
  payments: {
    total: number;
    totalAmount: number;
    totalCreditAmount: number;
    byStatus: {
      completed: { count: number; amount: number };
      credit: { count: number; amount: number };
      partial_paid: { count: number; amount: number };
      fully_paid: { count: number; amount: number };
      pending: { count: number; amount: number };
      failed: { count: number; amount: number };
      cancelled: { count: number; amount: number };
    };
  };
  bills: {
    total: number;
    totalAmount: number;
    totalPaidAmount: number;
    totalBalanceAmount: number;
    byStatus: {
      paid: { count: number; amount: number };
      partial: { count: number; amount: number };
      credit: { count: number; amount: number };
      credit_partial: { count: number; amount: number };
      overdue: { count: number; amount: number };
      pending: { count: number; amount: number };
      cancelled: { count: number; amount: number };
    };
  };
  customers: {
    total: number;
    totalCreditBalance: number;
    customersWithCredit: number;
  };
}

// Credit Payment Interface
export interface CreditPayment {
  id: string;
  paymentNumber: string;
  customerId: string;
  billId?: string;
  amount: number;
  creditAmount: number;
  status: PaymentStatus;
  type: string;
  paymentDate: string;
  creditDueDate?: string;
  notes?: string;
  customer?: Customer;
  bill?: Bill;
}

// Customer Credit Summary Interface
export interface CustomerCreditSummary {
  customer: {
    id: string;
    name: string;
    currentBalance: number;
    lastPaymentDate?: string;
  };
  creditPayments: {
    overdue: CreditPayment[];
    upcoming: CreditPayment[];
    completed: CreditPayment[];
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Overdue Payments Interface
export interface OverduePaymentsResponse {
  overduePayments: CreditPayment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Upcoming Payments Interface
export interface UpcomingPaymentsResponse {
  upcomingPayments: CreditPayment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Payment Summary Interface
export interface PaymentSummary {
  totalPayments: number;
  totalAmount: number;
  totalCreditAmount: number;
  totalPaidAmount: number;
  totalBalanceAmount: number;
  paymentsByStatus: Record<PaymentStatus, { count: number; amount: number }>;
  paymentsByMethod: Record<string, { count: number; amount: number }>;
}

// Payment Query Parameters
export interface PaymentQueryParams {
  page?: number;
  limit?: number;
  type?: string;
  status?: string;
  paymentMethod?: string;
  startDate?: string;
  endDate?: string;
  customerId?: string;
  overdue?: boolean;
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
  type: string;
  value: string;
  msg: string;
  path: string;
  location: string;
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

// GST Configuration Types
export interface GstConfig {
  id: string;
  name: string;
  description: string;
  category: 'goods' | 'services' | 'both';
  gstType: 'cgst_sgst' | 'igst' | 'exempt' | 'nil';
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cessRate: number;
  hsnCode?: string;
  sacCode?: string;
  effectiveFrom: string;
  effectiveTo?: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGstConfigData {
  name: string;
  description: string;
  category: 'goods' | 'services' | 'both';
  gstType: 'cgst_sgst' | 'igst' | 'exempt' | 'nil';
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cessRate: number;
  hsnCode?: string;
  sacCode?: string;
  effectiveFrom: string;
  effectiveTo?: string;
  isDefault?: boolean;
}

export interface UpdateGstConfigData extends Partial<CreateGstConfigData> {}

// GST Calculation Types
export interface GstCalculationInput {
  amount: number;
  gstConfigId: string;
  discountPercentage?: number;
  isInterState?: boolean;
  customerState?: string;
  businessState?: string;
}

export interface GstCalculationResult {
  taxableValue: number;
  discountAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  cessAmount: number;
  totalGstAmount: number;
  totalAmount: number;
  gstConfig: GstConfig;
}

export interface GstCalculationSummary {
  totalTaxableValue: number;
  totalDiscountAmount: number;
  totalCgstAmount: number;
  totalSgstAmount: number;
  totalIgstAmount: number;
  totalCessAmount: number;
  totalGstAmount: number;
  grandTotal: number;
  isInterState: boolean;
  supplyType: 'intra_state' | 'inter_state';
}

// Enhanced Quick Bill Types with GST and Payment Status
export interface QuickBillGSTData extends CreateQuickBillData {
  isGstInvoice: boolean;
  gstInvoiceNumber?: string;
  placeOfSupply: string;
  reverseCharge: boolean;
  ecommerceOperator: boolean;
  customerGstNumber?: string;
  customerPanNumber?: string;
  businessGstNumber?: string;
  businessPanNumber?: string;
  itemGstConfigs: Record<string, string>; // itemId -> gstConfigId
  itemDiscounts: Record<string, number>; // itemId -> discountPercentage
  gstSummary?: GstCalculationSummary;
}

export interface QuickBillPaymentData extends QuickBillGSTData {
  paymentStatus: PaymentStatus;
  paymentMode: 'cash' | 'debit' | 'card' | 'upi' | 'credit';
  paidAmount: number;
  creditAmount?: number;
  creditDueDate?: string;
  creditNotes?: string;
  creditTerms?: string;
  paymentReference?: string;
  paymentNotes?: string;
}

// Enhanced Bill Item Types with GST
export interface BillItemGSTData extends CreateBillItemData {
  gstConfigId: string;
  discountPercentage: number;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  cessAmount: number;
  totalAmount: number;
}

// Enhanced Customer Types with GST and Payment Status
export interface CustomerGSTData {
  gstNumber?: string;
  panNumber?: string;
  stateCode: string;
  stateName: string;
  isInterStateSupplier: boolean;
  taxCategory: 'registered' | 'unregistered' | 'composite';
  compositionScheme: boolean;
}

export interface CustomerPaymentStatus {
  currentBalance: number;
  creditLimit: number;
  availableCredit: number;
  overdueAmount: number;
  lastPaymentDate?: string;
  lastPaymentAmount?: number;
  paymentHistory: Array<{
    date: string;
    amount: number;
    type: 'payment' | 'credit' | 'refund';
    reference: string;
  }>;
}

// Enhanced Customer Interface
export interface CustomerEnhanced extends Customer {
  gstData?: CustomerGSTData;
  paymentStatus?: CustomerPaymentStatus;
}
