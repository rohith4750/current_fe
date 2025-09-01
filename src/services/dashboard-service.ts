import api from './api';
import { 
  DashboardData, 
  DashboardSummary, 
  RecentBill, 
  TopProduct, 
  MonthlySale,
  LowStockAlertsData,
  CustomerAnalytics,
  StockAnalytics
} from '../types';

export const dashboardService = {
  // Get complete dashboard data
  getDashboardData: async (): Promise<DashboardData> => {
    const response = await api.get('/dashboard');
    return response.data;
  },

  // Get dashboard overview - matches /overview endpoint
  getDashboardOverview: async (): Promise<DashboardData> => {
    try {
      // Try the new /overview endpoint first
      const response = await api.get('/overview');
      return response.data;
    } catch (error) {
      // Fallback to existing /dashboard endpoint if /overview doesn't exist
      console.warn('Overview endpoint not available, falling back to /dashboard');
      const response = await api.get('/dashboard');
      return response.data;
    }
  },

  // Get dashboard summary - matches /summary endpoint
  getDashboardSummary: async (): Promise<DashboardSummary> => {
    const response = await api.get('/summary');
    return response.data;
  },

  // Get sales analytics - matches /sales endpoint
  getSalesAnalytics: async (params: { startDate?: string; endDate?: string } = {}): Promise<{
    totalRevenue: number;
    totalExpenses: number;
    netProfit: number;
    profitMargin: number;
    revenueGrowth: number;
    expenseBreakdown: Array<{
      category: string;
      amount: number;
      percentage: number;
    }>;
  }> => {
    try {
      // Try the new /sales endpoint first
      const response = await api.get('/sales', { params });
      return response.data;
    } catch (error) {
      // Fallback to existing /dashboard/sales-analytics endpoint if /sales doesn't exist
      console.warn('Sales endpoint not available, falling back to /dashboard/sales-analytics');
      const response = await api.get('/dashboard/sales-analytics', { params });
      return response.data;
    }
  },

  // Get low stock alerts - matches /low-stock endpoint
  getLowStockAlerts: async (): Promise<LowStockAlertsData> => {
    try {
      // Try the new /low-stock endpoint first
      const response = await api.get('/low-stock');
      return response.data;
    } catch (error) {
      // Fallback to a mock response if the endpoint doesn't exist
      console.warn('Low-stock endpoint not available, returning mock data');
      return {
        lowStockItems: [],
        totalLowStockItems: 0,
        criticalStockItems: 0
      };
    }
  },

  // Get customer analytics - matches /customers endpoint
  getCustomerAnalytics: async (): Promise<CustomerAnalytics> => {
    try {
      // Try the new /customers endpoint first
      const response = await api.get('/customers');
      return response.data;
    } catch (error) {
      // Fallback to a mock response if the endpoint doesn't exist
      console.warn('Customers analytics endpoint not available, returning mock data');
      return {
        totalCustomers: 0,
        activeCustomers: 0,
        newCustomersThisMonth: 0,
        topCustomers: [],
        customerGrowth: 0
      };
    }
  },

  // Get stock analytics - matches /stock endpoint
  getStockAnalytics: async (): Promise<StockAnalytics> => {
    try {
      // Try the new /stock endpoint first
      const response = await api.get('/stock');
      return response.data;
    } catch (error) {
      // Fallback to a mock response if the endpoint doesn't exist
      console.warn('Stock analytics endpoint not available, returning mock data');
      return {
        totalStockItems: 0,
        totalStockValue: 0,
        lowStockItems: 0,
        outOfStockItems: 0,
        stockMovements: [],
        categoryBreakdown: []
      };
    }
  },

  // Get recent bills
  getRecentBills: async (limit: number = 10): Promise<RecentBill[]> => {
    const response = await api.get('/dashboard/recent-bills', { 
      params: { limit } 
    });
    
    // Handle different API response structures
    if (response.data && response.data.bills) {
      // API returned { bills: [...] }
      return response.data.bills;
    } else if (response.data && response.data.data) {
      // API returned { data: [...] }
      return response.data.data;
    } else if (Array.isArray(response.data)) {
      // API returned array directly
      return response.data;
    } else {
      console.warn('Unexpected API response structure for recent bills:', response.data);
      return [];
    }
  },

  // Get top products
  getTopProducts: async (limit: number = 10): Promise<TopProduct[]> => {
    const response = await api.get('/dashboard/top-products', { 
      params: { limit } 
    });
    
    // Handle different API response structures
    if (response.data && response.data.products) {
      // API returned { products: [...] }
      return response.data.products;
    } else if (response.data && response.data.data) {
      // API returned { data: [...] }
      return response.data.data;
    } else if (Array.isArray(response.data)) {
      // API returned array directly
      return response.data;
    } else {
      console.warn('Unexpected API response structure for top products:', response.data);
      return [];
    }
  },

  // Get monthly sales data
  getMonthlySales: async (year: number = new Date().getFullYear()): Promise<MonthlySale[]> => {
    const response = await api.get('/dashboard/monthly-sales', { 
      params: { year } 
    });
    return response.data;
  },

  // Get employee analytics
  getEmployeeAnalytics: async (): Promise<{
    totalEmployees: number;
    activeEmployees: number;
    averageAttendance: number;
    topPerformers: Array<{
      id: string;
      name: string;
      attendancePercentage: number;
      salesGenerated: number;
    }>;
  }> => {
    const response = await api.get('/dashboard/employee-analytics');
    return response.data;
  },

  // Get real-time updates
  getRealTimeUpdates: async (): Promise<{
    onlineUsers: number;
    recentActivities: Array<{
      type: 'bill_created' | 'payment_received' | 'stock_updated' | 'customer_added';
      message: string;
      timestamp: string;
    }>;
    systemStatus: 'healthy' | 'warning' | 'error';
  }> => {
    const response = await api.get('/dashboard/real-time');
    return response.data;
  },

  // Export dashboard report
  exportDashboardReport: async (format: 'pdf' | 'csv' | 'excel'): Promise<Blob> => {
    const response = await api.get('/dashboard/export', {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  }
};

export default dashboardService;

