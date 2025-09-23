// User Types
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: "admin" | "worker";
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
  role: "admin" | "worker";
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
  type: "cash" | "credit" | "regular";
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
  type: "cash" | "credit" | "regular";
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
  type?: "cash" | "credit" | "regular";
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
  type: "normal" | "quick";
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
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus; // Add payment status field
  subtotal: number;
  discountAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: "pending" | "paid" | "cancelled";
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
  paymentMode: PaymentMode;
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
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
  discountAmount?: number;
  dueDate?: string;
  notes?: string;
}

export interface BillQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
  customerId?: string;
  search?: string;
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
  stockStatus?: "all" | "normal" | "low" | "out";
}

export interface StockMovement {
  id: string;
  stockItemId: string;
  stockItem: StockItem;
  userId: string;
  user: User;
  type: "purchase" | "sale" | "adjustment" | "restock";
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
  type: "purchase" | "sale" | "adjustment" | "restock";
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
  type: "received" | "refund" | "credit";
  amount: number;
  creditAmount?: number; // New field for credit payments
  creditDueDate?: string; // New field for credit due date
  paymentMethod: "cash" | "card" | "bank_transfer" | "upi";
  reference: string;
  status:
    | "pending"
    | "completed"
    | "failed"
    | "credit"
    | "partial_paid"
    | "fully_paid";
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
  paymentMethod: "cash" | "card" | "bank_transfer" | "upi";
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
  | "pending"
  | "completed"
  | "failed"
  | "cancelled"
  | "credit"
  | "partial_paid"
  | "fully_paid"
  | "overdue"
  | "refunded";

export type BillStatus =
  | "pending"
  | "paid"
  | "partial"
  | "cancelled"
  | "credit"
  | "credit_partial"
  | "overdue";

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
  status: "present" | "absent" | "half_day" | "leave";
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
  status: "present" | "absent" | "half_day" | "leave";
  notes?: string;
}

export interface AttendanceQueryParams {
  page?: number;
  limit?: number;
  userId?: string;
  startDate?: string;
  endDate?: string;
  status?: "present" | "absent" | "half_day" | "leave";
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
  operator: "equals" | "contains" | "greater_than" | "less_than" | "in";
  value: any;
}

export interface Action {
  label: string;
  icon?: React.ReactNode;
  onClick: (selected: any[]) => void;
  color?: "primary" | "secondary" | "success" | "warning" | "error";
  variant?: "contained" | "outlined" | "text";
  disabled?: boolean;
}

// Permission Types
export type Permission =
  | "create_user"
  | "read_user"
  | "update_user"
  | "delete_user"
  | "create_customer"
  | "read_customer"
  | "update_customer"
  | "delete_customer"
  | "create_product"
  | "read_product"
  | "update_product"
  | "delete_product"
  | "create_bill"
  | "read_bill"
  | "update_bill"
  | "delete_bill"
  | "create_category"
  | "read_category"
  | "update_category"
  | "delete_category"
  | "create_stock_movement"
  | "read_stock_movement"
  | "create_payment"
  | "read_payment"
  | "create_attendance"
  | "read_attendance"
  | "read_dashboard"
  | "read_reports";

export interface UserPermissions {
  [key: string]: boolean;
}

// Route Configuration Types
export interface RouteConfig {
  path: string;
  label: string;
  icon: React.ComponentType<any>;
  permission: Permission;
  requiredRole?: "admin" | "worker";
  children?: RouteConfig[];
  component:
    | React.ComponentType<any>
    | React.LazyExoticComponent<React.ComponentType<any>>;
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
  category: "goods" | "services" | "both";
  gstType: "cgst_sgst" | "igst" | "exempt" | "nil";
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
  category: "goods" | "services" | "both";
  gstType: "cgst_sgst" | "igst" | "exempt" | "nil";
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
  supplyType: "intra_state" | "inter_state";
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
  paymentMode: PaymentMode | "credit";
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
  taxCategory: "registered" | "unregistered" | "composite";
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
    type: "payment" | "credit" | "refund";
    reference: string;
  }>;
}

// Enhanced Customer Interface
export interface CustomerEnhanced extends Customer {
  gstData?: CustomerGSTData;
  paymentStatus?: CustomerPaymentStatus;
}

// Enhanced Bill Types with Comprehensive GST Support
export interface BillEnhanced extends Bill {
  gstData?: BillGSTData;
  paymentData?: BillPaymentData;
  eInvoiceData?: EInvoiceData;
}

export interface BillGSTData {
  isGstInvoice: boolean;
  gstInvoiceNumber?: string;
  businessGstin: string;
  customerGstin?: string;
  businessState: string;
  customerState: string;
  isInterState: boolean;
  isReverseCharge: boolean;
  placeOfSupply: string;
  ecommerceOperator: boolean;
  ewayBillNumber?: string;
  ewayBillDate?: string;
  gstSummary: GstCalculationSummary;
}

export interface BillPaymentData {
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
  paidAmount: number;
  balanceAmount: number;
  creditAmount?: number;
  creditDueDate?: string;
  paymentReference?: string;
  paymentNotes?: string;
  paymentHistory: PaymentHistoryEntry[];
}

export interface EInvoiceData {
  invoiceNumber: string;
  invoiceDate: string;
  irn?: string; // Invoice Registration Number
  qrCode?: string;
  ackNumber?: string;
  ackDate?: string;
  status: "draft" | "generated" | "uploaded" | "failed";
  errorMessage?: string;
}

export interface PaymentHistoryEntry {
  id: string;
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  reference: string;
  notes?: string;
  status: PaymentStatus;
}

// Enhanced Bill Item Types with Comprehensive GST
export interface BillItemEnhanced extends BillItem {
  gstConfigId: string;
  gstConfig: GstConfig;
  discountPercentage: number;
  discountAmount: number;
  taxableValue: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  cessRate: number;
  cessAmount: number;
  hsnCode?: string;
  sacCode?: string;
  totalAmount: number;
}

// Enhanced Quick Bill Types
export interface QuickBillEnhanced extends CreateQuickBillData {
  id?: string;
  billNumber?: string;
  gstData: BillGSTData;
  paymentData: BillPaymentData;
  items: BillItemEnhanced[];
  eInvoiceData?: EInvoiceData;
}

// Enhanced Normal Bill Types
export interface NormalBillEnhanced extends CreateBillData {
  id?: string;
  billNumber?: string;
  billDate: string;
  dueDate?: string;
  gstData: BillGSTData;
  paymentData: BillPaymentData;
  items: BillItemEnhanced[];
  eInvoiceData?: EInvoiceData;
  notes?: string;
  terms?: string;
}

// GST Configuration Management Types
export interface GSTConfigurationEnhanced extends GstConfig {
  usageCount: number;
  lastUsed?: string;
  isRecommended: boolean;
  applicableItems: string[]; // Stock item IDs
}

// GST Calculation Input/Output Types
export interface GSTCalculationInputEnhanced extends GstCalculationInput {
  itemId: string;
  stockItemId: string;
  hsnCode?: string;
  sacCode?: string;
}

export interface GSTCalculationResultEnhanced extends GstCalculationResult {
  itemId: string;
  stockItemId: string;
  hsnCode?: string;
  sacCode?: string;
  calculationMethod: "api" | "local";
  calculationTimestamp: string;
}

// Bill Creation and Update Types
export interface CreateQuickBillEnhancedData {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
  customerGstin?: string;
  customerPan?: string;
  items: CreateBillItemEnhancedData[];
  gstSettings: QuickBillGSTSettings;
  paymentSettings: QuickBillPaymentSettings;
  notes?: string;
}

export interface CreateNormalBillEnhancedData {
  customerId: string;
  billDate: string;
  dueDate?: string;
  items: CreateBillItemEnhancedData[];
  gstSettings: NormalBillGSTSettings;
  paymentSettings: NormalBillPaymentSettings;
  notes?: string;
  terms?: string;
}

export interface CreateBillItemEnhancedData {
  stockItemId: string;
  quantity: number;
  unitPrice: number;
  gstConfigId: string;
  discountPercentage?: number;
  hsnCode?: string;
  sacCode?: string;
}

export interface QuickBillGSTSettings {
  isGstInvoice: boolean;
  businessState: string;
  customerState: string;
  placeOfSupply: string;
  reverseCharge: boolean;
  ecommerceOperator: boolean;
  businessGstin?: string;
  businessPan?: string;
}

export interface NormalBillGSTSettings extends QuickBillGSTSettings {
  gstInvoiceNumber?: string;
  ewayBillNumber?: string;
  ewayBillDate?: string;
}

export interface QuickBillPaymentSettings {
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
  paidAmount: number;
  creditAmount?: number;
  creditDueDate?: string;
  paymentReference?: string;
  paymentNotes?: string;
}

export interface NormalBillPaymentSettings extends QuickBillPaymentSettings {
  // Additional fields for normal bills
}

// Payment Mode Types
export type PaymentMode =
  | "cash"
  | "card"
  | "upi"
  | "bank_transfer"
  | "credit"
  | "cheque"
  | "wallet";

// Enhanced Payment Status Types
export type PaymentStatusEnhanced =
  | "pending"
  | "completed"
  | "failed"
  | "cancelled"
  | "credit"
  | "partial_paid"
  | "fully_paid"
  | "overdue"
  | "refunded";

// GST Category Types
export type GstCategory = "goods" | "services" | "both";

export type GstType = "cgst_sgst" | "igst" | "exempt" | "nil";

// State Management Types
export interface BillManagementState {
  // Quick Bill State
  quickBill: {
    formData: QuickBillEnhanced;
    isSubmitting: boolean;
    validationErrors: BillFormValidation;
    gstCalculation: GstCalculationSummary | null;
    isCalculatingGST: boolean;
  };

  // Normal Bill State
  normalBill: {
    formData: NormalBillEnhanced;
    isSubmitting: boolean;
    validationErrors: BillFormValidation;
    gstCalculation: GstCalculationSummary | null;
    isCalculatingGST: boolean;
    isEditing: boolean;
  };

  // GST Configuration State
  gstConfigs: {
    configs: GSTConfigurationEnhanced[];
    selectedConfig: GSTConfigurationEnhanced | null;
    isCreating: boolean;
    isUpdating: boolean;
    isDeleting: boolean;
  };

  // UI State
  ui: {
    showGSTPanel: boolean;
    showAdvancedSettings: boolean;
    activeTab: "quick" | "normal" | "gst-config";
    selectedCustomer: CustomerEnhanced | null;
    selectedStockItems: StockItem[];
  };
}

// API Response Types
export interface BillAPIResponse {
  bill: BillEnhanced;
  gstCalculation: GstCalculationSummary;
  paymentStatus: PaymentStatusEnhanced;
  eInvoiceStatus?: EInvoiceData;
}

export interface GSTConfigAPIResponse {
  configs: GSTConfigurationEnhanced[];
  defaultConfig: GSTConfigurationEnhanced | null;
  stateCodes: Array<{ code: string; name: string }>;
}

// Form Validation Types
export interface BillFormValidation {
  customer: {
    name?: string;
    phone?: string;
    email?: string;
    gstin?: string;
  };
  items: Record<string, any>;
  gst: {
    businessGstin?: string;
    customerGstin?: string;
    placeOfSupply?: string;
  };
  payment: {
    paymentMode?: string;
    paidAmount?: string;
  };
}

// Component Props Types
export interface QuickBillFormProps {
  onSubmit: (data: QuickBillEnhanced) => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<QuickBillEnhanced>;
  businessSettings?: {
    gstin: string;
    pan: string;
    state: string;
  };
}

export interface NormalBillFormProps {
  onSubmit: (data: NormalBillEnhanced) => Promise<void>;
  onCancel: () => void;
  billId?: string; // For editing
  initialData?: Partial<NormalBillEnhanced>;
  businessSettings?: {
    gstin: string;
    pan: string;
    state: string;
  };
}

export interface GSTConfigFormProps {
  config?: GSTConfigurationEnhanced;
  mode: "create" | "edit";
  onSubmit: (data: GSTConfigurationEnhanced) => Promise<void>;
  onCancel: () => void;
}

export interface BillItemGSTRowProps {
  item: BillItemEnhanced;
  gstConfigs: GSTConfigurationEnhanced[];
  onItemUpdate: (itemId: string, updates: Partial<BillItemEnhanced>) => void;
  onItemRemove: (itemId: string) => void;
  showAdvanced?: boolean;
  isReadOnly?: boolean;
}

export interface GSTSummaryCardProps {
  gstSummary: GstCalculationSummary;
  isInterState: boolean;
  showBreakdown?: boolean;
  showDetails?: boolean;
  onExportPDF?: () => void;
  onGenerateEInvoice?: () => void;
}

// Hook Return Types
export interface UseBillManagementReturn {
  // State
  quickBill: BillManagementState["quickBill"];
  normalBill: BillManagementState["normalBill"];
  gstConfigs: BillManagementState["gstConfigs"];
  ui: BillManagementState["ui"];

  // Actions
  updateQuickBill: (updates: Partial<QuickBillEnhanced>) => void;
  updateNormalBill: (updates: Partial<NormalBillEnhanced>) => void;
  submitQuickBill: () => Promise<void>;
  submitNormalBill: () => Promise<void>;
  calculateGST: (
    items: BillItemEnhanced[],
    isInterState: boolean
  ) => Promise<void>;
  validateForm: (type: "quick" | "normal") => BillFormValidation;
  resetForm: (type: "quick" | "normal") => void;

  // GST Actions
  createGSTConfig: (data: GSTConfigurationEnhanced) => Promise<void>;
  updateGSTConfig: (
    id: string,
    data: Partial<GSTConfigurationEnhanced>
  ) => Promise<void>;
  deleteGSTConfig: (id: string) => Promise<void>;
  selectGSTConfig: (config: GSTConfigurationEnhanced) => void;

  // UI Actions
  toggleGSTPanel: () => void;
  toggleAdvancedSettings: () => void;
  setActiveTab: (tab: "quick" | "normal" | "gst-config") => void;
  selectCustomer: (customer: CustomerEnhanced) => void;
  selectStockItems: (items: StockItem[]) => void;
}

// Error Types
export interface BillManagementError {
  type: "validation" | "calculation" | "api" | "network";
  message: string;
  field?: string;
  details?: any;
}

// Success Types
export interface BillManagementSuccess {
  type: "bill_created" | "bill_updated" | "gst_calculated" | "config_saved";
  message: string;
  data?: any;
}

// Missing Types for Components and Services

// Notification Types
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  status: NotificationStatus;
  priority: NotificationPriority;
  userId: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType = "info" | "warning" | "error" | "success";
export type NotificationStatus = "unread" | "read" | "archived";
export type NotificationPriority = "low" | "medium" | "high" | "urgent";

export interface CreateNotificationData {
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  userId: string;
}

export interface NotificationQueryParams {
  page?: number;
  limit?: number;
  type?: NotificationType;
  status?: NotificationStatus;
  priority?: NotificationPriority;
  userId?: string;
  isRead?: boolean;
}

export interface NotificationResponse {
  notifications: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface NotificationStats {
  total: number;
  unread: number;
  byType: Record<NotificationType, number>;
  byPriority: Record<NotificationPriority, number>;
}

// Alert Rule Types
export interface AlertRule {
  id: string;
  name: string;
  description: string;
  type: AlertRuleType;
  status: AlertRuleStatus;
  conditions: AlertRuleCondition[];
  actions: AlertRuleAction[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AlertRuleType = "stock_low" | "payment_overdue" | "bill_due" | "custom";
export type AlertRuleStatus = "active" | "inactive" | "paused";

export interface AlertRuleCondition {
  field: string;
  operator: "equals" | "greater_than" | "less_than" | "contains";
  value: any;
}

export interface AlertRuleAction {
  type: "notification" | "email" | "sms";
  target: string;
  template: string;
}

export interface CreateAlertRuleData {
  name: string;
  description: string;
  type: AlertRuleType;
  conditions: AlertRuleCondition[];
  actions: AlertRuleAction[];
}

export interface UpdateAlertRuleData extends Partial<CreateAlertRuleData> {
  status?: AlertRuleStatus;
}

export interface AlertRuleQueryParams {
  page?: number;
  limit?: number;
  type?: AlertRuleType;
  status?: AlertRuleStatus;
  isActive?: boolean;
}

export interface AlertRuleResponse {
  alertRules: AlertRule[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface AlertRuleTypesResponse {
  types: Array<{
    value: AlertRuleType;
    label: string;
    description: string;
  }>;
}

// Update Category Data Type
export interface UpdateCategoryData {
  name?: string;
  description?: string;
  isActive?: boolean;
}

// Dashboard Enhanced Types
export interface DashboardSummaryEnhanced extends DashboardSummary {
  today: {
    sales: number;
    bills: number;
    customers: number;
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
    count: number;
    amount: number;
  };
  totalProducts: number;
}

export interface LowStockAlertsData {
  items: Array<{
    id: string;
    name: string;
    currentStock: number;
    minimumStock: number;
    category: string;
  }>;
  totalAlerts: number;
}

export interface CustomerAnalytics {
  totalCustomers: number;
  newCustomers: number;
  activeCustomers: number;
  topCustomers: Array<{
    id: string;
    name: string;
    totalPurchases: number;
    lastPurchaseDate: string;
  }>;
}

export interface StockAnalytics {
  totalItems: number;
  lowStockItems: number;
  outOfStockItems: number;
  totalStockValue: number;
  topMovingItems: Array<{
    id: string;
    name: string;
    quantitySold: number;
    revenue: number;
  }>;
}

// GST Enhanced Types
export interface GstCalculationRequest {
  items: Array<{
    amount: number;
    gstConfigId: string;
    discountPercentage?: number;
  }>;
  isInterState: boolean;
  customerState?: string;
  businessState?: string;
}

export interface GstCalculationResponse {
  calculation: GstCalculationResult;
  summary: GstCalculationSummary;
}

export interface EnhancedGstConfig extends GstConfig {
  usageCount: number;
  lastUsed?: string;
  isRecommended: boolean;
}

export interface EInvoice {
  irn: string;
  qrCode: string;
  ackNumber: string;
  ackDate: string;
  status: "success" | "failed";
  errorMessage?: string;
}

export interface GstCompliance {
  id: string;
  period: string;
  gstr1Status: "filed" | "pending" | "overdue";
  gstr3bStatus: "filed" | "pending" | "overdue";
  gstr9Status: "filed" | "pending" | "overdue";
  dueDate: string;
  filedDate?: string;
}

export interface GstinValidationResponse {
  isValid: boolean;
  gstin: string;
  businessName?: string;
  stateCode?: string;
  registrationDate?: string;
  status?: string;
}

export interface StateCode {
  code: string;
  name: string;
}

// GST Report Types
export interface Gstr1Report {
  id: string;
  period: string;
  totalInvoices: number;
  totalTaxableValue: number;
  totalGstAmount: number;
  status: "draft" | "filed" | "accepted" | "rejected";
  filedDate?: string;
  data: any;
}

export interface Gstr3bReport {
  id: string;
  period: string;
  totalTaxLiability: number;
  totalTaxPaid: number;
  balance: number;
  status: "draft" | "filed" | "accepted" | "rejected";
  filedDate?: string;
  data: any;
}

export interface Gstr9Report {
  id: string;
  year: string;
  totalTurnover: number;
  totalTaxLiability: number;
  totalTaxPaid: number;
  status: "draft" | "filed" | "accepted" | "rejected";
  filedDate?: string;
  data: any;
}

// GST Configuration Types
export interface GstConfiguration {
  id: string;
  name: string;
  stateCode: string;
  stateName: string;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cessRate: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}