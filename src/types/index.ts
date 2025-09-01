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

// Enhanced GST Types
export interface GstConfig {
  id: string;
  name: string;
  description?: string;
  category: 'GOODS' | 'SERVICES' | 'BOTH';
  gstType: 'CGST_SGST' | 'IGST' | 'EXEMPT' | 'NIL';
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cessRate: number;
  totalGstRate: number;
  hsnCode?: string;
  sacCode?: string;
  isDefault: boolean;
  isActive: boolean;
  effectiveFrom: string;
  effectiveTo?: string;
  createdAt: string;
  updatedAt: string;
}

// Enhanced GST Configuration for State-based settings
export interface GstConfiguration {
  id: string;
  state: string;
  stateCode: string;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cessRate: number;
  businessState: string;
  businessGstin: string;
  isActive: boolean;
  description?: string;
  category?: 'goods' | 'services';
  createdAt: string;
  updatedAt: string;
}

// Enhanced GST Config with HSN/SAC support
export interface EnhancedGstConfig {
  id: string;
  name: string;
  category: 'goods' | 'services';
  gstType: 'cgst_sgst' | 'igst' | 'exempt' | 'nil';
  gstSlab: string;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cessRate: number;
  hsnCode?: string;
  sacCode?: string;
  isReverseCharge: boolean;
  requiresEwayBill: boolean;
  requiresEInvoice: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// GST Calculation Request/Response
export interface GstCalculationRequest {
  items: Array<{
    stockItemId: string;
    quantity: number;
    rate: number;
  }>;
  customerState: string;
  businessState: string;
  supplyType: 'b2b' | 'b2c' | 'export' | 'sez';
  isReverseCharge: boolean;
}

export interface GstCalculationResponse {
  calculation: {
    taxableAmount: number;
    cgstAmount: number;
    sgstAmount: number;
    igstAmount: number;
    cessAmount: number;
    totalAmount: number;
    totalGstRate: number;
    isInterState: boolean;
    placeOfSupply: string;
    supplyType: string;
    reverseCharge: boolean;
  };
  message: string;
}

// E-Invoice Types
export interface EInvoice {
  id: string;
  billId: string;
  irnNumber: string;
  qrCode: string;
  acknowledgmentNumber: string;
  status: 'generated' | 'cancelled' | 'failed';
  isCancelled: boolean;
  gstin: string;
  placeOfSupply: string;
  supplyType: 'b2b' | 'b2c' | 'export' | 'sez';
  isReverseCharge: boolean;
  transportMode: string;
  vehicleNumber?: string;
  transporterName?: string;
  freightAmount: number;
  insuranceAmount?: number;
  packingAmount?: number;
  otherCharges?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEInvoiceRequest {
  billId: string;
  gstin: string;
  placeOfSupply: string;
  supplyType: 'b2b' | 'b2c' | 'export' | 'sez';
  reverseCharge: boolean;
  ecommerceOperator?: string;
  transportDetails?: {
    mode: 'road' | 'rail' | 'air' | 'ship';
    vehicleNumber?: string;
    transporterName?: string;
    transporterGstin?: string;
    transporterDocNo?: string;
    transporterDocDate?: string;
    freightAmount: number;
    insuranceAmount?: number;
    packingAmount?: number;
    otherCharges?: number;
  };
}

// GST Compliance Types
export interface GstCompliance {
  id: string;
  complianceType: 'gstr_1' | 'gstr_3b' | 'gstr_9' | 'e_invoice' | 'e_way_bill';
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'critical';
  dueDate: string;
  isOverdue: boolean;
  isDueToday: boolean;
  isDueSoon: boolean;
  billId?: string;
  bill?: Bill;
  userId: string;
  user: User;
  notes?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateComplianceRequest {
  complianceType: 'gstr_1' | 'gstr_3b' | 'gstr_9' | 'e_invoice' | 'e_way_bill';
  title: string;
  description: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  billId?: string;
  isAutomated?: boolean;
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

export interface UpdateCategoryData {
  name?: string;
  description?: string;
  isActive?: boolean;
}

// GST Reports Types
export interface Gstr1Report {
  period: {
    startDate: string;
    endDate: string;
  };
  totalBills: number;
  totalTaxableAmount: number;
  totalCgstAmount: number;
  totalSgstAmount: number;
  totalIgstAmount: number;
  totalCessAmount: number;
  b2bTransactions: Array<{
    billNumber: string;
    billDate: string;
    customerGstin: string;
    taxableAmount: number;
    cgstAmount: number;
    sgstAmount: number;
    igstAmount: number;
    cessAmount: number;
    placeOfSupply: string;
    supplyType: string;
  }>;
  b2cTransactions: any[];
  exportTransactions: any[];
  sezTransactions: any[];
  reverseChargeTransactions: any[];
  hsnSummary: Array<{
    hsnCode: string;
    description: string;
    totalQuantity: number;
    totalTaxableAmount: number;
    totalGstAmount: number;
  }>;
  placeOfSupplySummary: Array<{
    placeOfSupply: string;
    totalBills: number;
    totalTaxableAmount: number;
    totalGstAmount: number;
  }>;
}

export interface Gstr3bReport {
  period: {
    startDate: string;
    endDate: string;
  };
  outwardSupplies: {
    totalTaxableValue: number;
    totalGst: number;
    totalCess: number;
    b2b: number;
    b2c: number;
    export: number;
    sez: number;
    reverseCharge: number;
  };
  inwardSupplies: {
    totalTaxableValue: number;
    totalGst: number;
    totalCess: number;
  };
  taxLiability: {
    totalGst: number;
    totalCess: number;
    netLiability: number;
  };
  compliance: {
    totalBills: number;
    eInvoicesGenerated: number;
    eWayBillsGenerated: number;
    reverseChargeBills: number;
  };
}

export interface Gstr9Report {
  year: number;
  period: {
    startDate: string;
    endDate: string;
  };
  summary: {
    totalOutwardSupplies: number;
    totalInwardSupplies: number;
    totalTaxLiability: number;
    totalTaxPaid: number;
    netTaxLiability: number;
  };
  details: {
    outwardSupplies: any;
    inwardSupplies: any;
    taxLiability: any;
    compliance: any;
  };
  reconciliation: {
    gstr1vs3b: {
      gstr1Total: number;
      gstr3bTotal: number;
      variance: number;
    };
  };
}

// GST Validation Types
export interface GstinValidationRequest {
  gstin: string;
}

export interface GstinValidationResponse {
  isValid: boolean;
  stateCode: string;
  panNumber: string;
  message: string;
}

export interface PanValidationRequest {
  pan: string;
}

export interface PanValidationResponse {
  isValid: boolean;
  message: string;
}

// GST Utilities Types
export interface StateCode {
  code: string;
  name: string;
}

export interface InterstateCheckRequest {
  sellerState: string;
  buyerState: string;
}

export interface InterstateCheckResponse {
  isInterState: boolean;
  supplyType: string;
  gstType: string;
  message: string;
}

// Enhanced Bill Types with GST Compliance
export interface Bill {
  id: string;
  billNumber: string;
  type: 'normal' | 'quick';
  customerId?: string;
  customer?: Customer;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  customerAddress?: string;
  createdById: string;
  createdBy: User;
  billDate: string;
  dueDate?: string;
  paymentMode: 'cash' | 'debit' | 'card' | 'upi';
  subtotal: number;
  discountAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  cessAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: 'pending' | 'paid' | 'cancelled';
  isGstInvoice: boolean;
  gstin?: string;
  placeOfSupply?: string;
  supplyType?: 'b2b' | 'b2c' | 'export' | 'sez';
  isReverseCharge?: boolean;
  ecommerceOperator?: string;
  notes?: string;
  terms?: string;
  items: BillItem[];
  eInvoice?: EInvoice;
  complianceRecords?: GstCompliance[];
  createdAt: string;
  updatedAt: string;
}

export interface BillItem {
  id: string;
  stockItemId: string;
  stockItem: StockItem;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  cessRate: number;
  cessAmount: number;
  totalAmount: number;
  hsnCode?: string;
  sacCode?: string;
  isReverseCharge?: boolean;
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

// Product Types (for backward compatibility)
export interface Product {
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

export interface CreateProductData {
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

export interface UpdateProductData {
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

export interface ProductQueryParams {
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
  today: {
    sales: number;
    count: number;
  };
  month: {
    sales: number;
    count: number;
  };
  year: {
    sales: number;
    count: number;
  };
  pendingPayments: {
    amount: number;
    count: number;
  };
  lowStockProducts: number;
  totalProducts: number;
  totalCustomers: number;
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

// New Dashboard Analytics Types
export interface LowStockAlert {
  id: string;
  name: string;
  currentStock: number;
  minimumStock: number;
  stockValue: number;
  category: string;
}

export interface LowStockAlertsData {
  lowStockItems: LowStockAlert[];
  totalLowStockItems: number;
  criticalStockItems: number;
}

export interface CustomerAnalytics {
  totalCustomers: number;
  activeCustomers: number;
  newCustomersThisMonth: number;
  topCustomers: Array<{
    id: string;
    name: string;
    totalPurchases: number;
    totalSpent: number;
    lastPurchaseDate: string;
  }>;
  customerGrowth: number;
}

export interface StockAnalytics {
  totalStockItems: number;
  totalStockValue: number;
  lowStockItems: number;
  outOfStockItems: number;
  stockMovements: Array<{
    id: string;
    itemName: string;
    type: 'purchase' | 'sale' | 'adjustment' | 'restock';
    quantity: number;
    date: string;
  }>;
  categoryBreakdown: Array<{
    category: string;
    itemCount: number;
    totalValue: number;
  }>;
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

// Notification Types
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  status: NotificationStatus;
  channel: NotificationChannel;
  priority: NotificationPriority;
  metadata?: Record<string, any>;
  relatedEntityId?: string;
  relatedEntityType?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNotificationData {
  title: string;
  message: string;
  type: NotificationType;
  priority?: NotificationPriority;
  channel?: NotificationChannel;
  relatedEntityId?: string;
  relatedEntityType?: string;
  scheduledAt?: string;
  metadata?: Record<string, any>;
}

export interface NotificationQueryParams {
  page?: number;
  limit?: number;
  status?: NotificationStatus;
  type?: NotificationType;
  unreadOnly?: boolean;
}

export interface NotificationResponse {
  notifications: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  unreadCount: number;
}

export interface NotificationStats {
  total: number;
  unread: number;
  read: number;
  pending: number;
  failed: number;
}

// Alert Rule Types
export interface AlertRule {
  id: string;
  name: string;
  description?: string;
  type: AlertRuleType;
  status: AlertRuleStatus;
  stockThreshold?: number;
  priceThreshold?: number;
  movementThreshold?: number;
  expiryDaysWarning?: number;
  categoryId?: string;
  category?: Category;
  sendEmail: boolean;
  sendSMS: boolean;
  sendPush: boolean;
  showDashboard: boolean;
  frequency: string;
  preferredTime?: string;
  createdBy: User;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAlertRuleData {
  name: string;
  description?: string;
  type: AlertRuleType;
  stockThreshold?: number;
  priceThreshold?: number;
  movementThreshold?: number;
  expiryDaysWarning?: number;
  categoryId?: string;
  sendEmail?: boolean;
  sendSMS?: boolean;
  sendPush?: boolean;
  showDashboard?: boolean;
  frequency?: string;
  preferredTime?: string;
}

export interface UpdateAlertRuleData extends Partial<CreateAlertRuleData> {}

export interface AlertRuleQueryParams {
  page?: number;
  limit?: number;
  type?: AlertRuleType;
  status?: AlertRuleStatus;
  categoryId?: string;
}

export interface AlertRuleResponse {
  rules: AlertRule[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface AlertRuleTypesResponse {
  types: AlertRuleType[];
  statuses: AlertRuleStatus[];
}

// Enums
export type NotificationType = 
  | 'STOCK_LOW'
  | 'STOCK_OUT'
  | 'PRICE_CHANGE'
  | 'STOCK_MOVEMENT'
  | 'EXPIRY_WARNING'
  | 'CATEGORY_ALERT'
  | 'SYSTEM_ALERT';

export type NotificationStatus = 
  | 'PENDING'
  | 'SENT'
  | 'READ'
  | 'FAILED';

export type NotificationChannel = 
  | 'EMAIL'
  | 'SMS'
  | 'PUSH'
  | 'DASHBOARD';

export type NotificationPriority = 
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'URGENT';

export type AlertRuleType = 
  | 'STOCK_LOW'
  | 'STOCK_OUT'
  | 'PRICE_INCREASE'
  | 'PRICE_DECREASE'
  | 'STOCK_MOVEMENT_LARGE'
  | 'EXPIRY_WARNING';

export type AlertRuleStatus = 
  | 'ACTIVE'
  | 'INACTIVE'
  | 'SUSPENDED';
