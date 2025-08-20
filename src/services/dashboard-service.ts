import api from './api';
import { 
  DashboardData, 
  DashboardSummary, 
  RecentBill, 
  TopProduct, 
  MonthlySale 
} from '../types';

export const dashboardService = {
  // Get complete dashboard data
  getDashboardData: async (): Promise<DashboardData> => {
    const response = await api.get('/dashboard');
    return response.data;
  },

  // Get dashboard summary
  getDashboardSummary: async (): Promise<DashboardSummary> => {
    const response = await api.get('/dashboard/summary');
    return response.data;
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

  // Get sales analytics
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
    const response = await api.get('/dashboard/sales-analytics', { params });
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

