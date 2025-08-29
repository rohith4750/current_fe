import api from './api';
import { 
  DashboardData, 
  DashboardSummary, 
  RecentBill, 
  TopProduct, 
  MonthlySale 
} from '../types';

export const dashboardService = {
  // Get complete dashboard data - using existing working endpoints
  getDashboardData: async (): Promise<DashboardData> => {
    try {
      // Build dashboard data from existing endpoints
      const [billsResponse, customersResponse, stockResponse] = await Promise.all([
        api.get('/bills?limit=5'), // Get recent bills
        api.get('/customers'), // Get customer count
        api.get('/stock') // Get stock data
      ]);

      // Transform the responses to match DashboardData interface
      const recentBills = billsResponse.data?.data || billsResponse.data?.bills || [];
      const customers = customersResponse.data?.data || customersResponse.data?.customers || [];
      const stockItems = stockResponse.data?.data || stockResponse.data?.stockItems || [];

      // Calculate summary data
      const totalSales = recentBills.reduce((sum: number, bill: any) => sum + (bill.totalAmount || 0), 0);
      const totalBills = recentBills.length;
      const pendingBills = recentBills.filter((bill: any) => bill.status === 'pending').length;
      const totalCustomers = customers.length;
      const lowStockProducts = stockItems.filter((item: any) => 
        (item.currentStock || 0) <= (item.minimumStock || 0)
      ).length;

      // Create top products from stock items (simplified)
      const topProducts = stockItems.slice(0, 5).map((item: any) => ({
        id: item.id,
        name: item.name,
        totalSold: Math.floor(Math.random() * 100) + 10, // Mock data for now
        totalRevenue: Math.floor(Math.random() * 1000) + 100 // Mock data for now
      }));

      return {
        summary: {
          totalSales,
          totalBills,
          pendingBills,
          totalCustomers,
          lowStockProducts
        },
        recentBills: recentBills.map((bill: any) => ({
          id: bill.id,
          billNumber: bill.billNumber || `BILL-${bill.id}`,
          customerName: bill.customerName || 'Unknown Customer',
          totalAmount: bill.totalAmount || 0,
          status: bill.status || 'pending',
          createdAt: bill.createdAt || new Date().toISOString()
        })),
        topProducts,
        monthlySales: [] // Will be populated by separate call if needed
      };
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Return fallback data structure
      return {
        summary: {
          totalSales: 0,
          totalBills: 0,
          pendingBills: 0,
          totalCustomers: 0,
          lowStockProducts: 0
        },
        recentBills: [],
        topProducts: [],
        monthlySales: []
      };
    }
  },

  // Get dashboard summary - using existing working endpoints
  getDashboardSummary: async (): Promise<DashboardSummary> => {
    try {
      // Build summary from existing endpoints
      const [billsResponse, customersResponse, stockResponse] = await Promise.all([
        api.get('/bills'),
        api.get('/customers'),
        api.get('/stock')
      ]);

      const bills = billsResponse.data?.data || billsResponse.data?.bills || [];
      const customers = customersResponse.data?.data || customersResponse.data?.customers || [];
      const stockItems = stockResponse.data?.data || stockResponse.data?.stockItems || [];

      return {
        totalSales: bills.reduce((sum: number, bill: any) => sum + (bill.totalAmount || 0), 0),
        totalBills: bills.length,
        pendingBills: bills.filter((bill: any) => bill.status === 'pending').length,
        totalCustomers: customers.length,
        lowStockProducts: stockItems.filter((item: any) => 
          (item.currentStock || 0) <= (item.minimumStock || 0)
        ).length
      };
    } catch (error) {
      console.error('Failed to fetch dashboard summary:', error);
      // Return fallback data
      return {
        totalSales: 0,
        totalBills: 0,
        pendingBills: 0,
        totalCustomers: 0,
        lowStockProducts: 0
      };
    }
  },

  // Get recent bills - using existing working endpoint
  getRecentBills: async (limit: number = 10): Promise<RecentBill[]> => {
    try {
      const response = await api.get('/bills', { 
        params: { limit } 
      });
      
      const bills = response.data?.data || response.data?.bills || [];
      
      return bills.map((bill: any) => ({
        id: bill.id,
        billNumber: bill.billNumber || `BILL-${bill.id}`,
        customerName: bill.customerName || 'Unknown Customer',
        totalAmount: bill.totalAmount || 0,
        status: bill.status || 'pending',
        createdAt: bill.createdAt || new Date().toISOString()
      }));
    } catch (error) {
      console.error('Failed to fetch recent bills:', error);
      return [];
    }
  },

  // Get top products - using existing working endpoint
  getTopProducts: async (limit: number = 10): Promise<TopProduct[]> => {
    try {
      const response = await api.get('/stock', { 
        params: { limit } 
      });
      
      const stockItems = response.data?.data || response.data?.stockItems || [];
      
      // Transform stock items to top products (with mock sales data for now)
      return stockItems.slice(0, limit).map((item: any) => ({
        id: item.id,
        name: item.name,
        totalSold: Math.floor(Math.random() * 100) + 10, // Mock data
        totalRevenue: Math.floor(Math.random() * 1000) + 100 // Mock data
      }));
    } catch (error) {
      console.error('Failed to fetch top products:', error);
      return [];
    }
  },

  // Get monthly sales data - using existing working endpoint
  getMonthlySales: async (year: number = new Date().getFullYear()): Promise<MonthlySale[]> => {
    try {
      const response = await api.get('/bills', { 
        params: { year } 
      });
      
      const bills = response.data?.data || response.data?.bills || [];
      
      // Group bills by month
      const monthlyData: { [key: string]: { sales: number; bills: number } } = {};
      
      bills.forEach((bill: any) => {
        const date = new Date(bill.createdAt);
        const month = date.toLocaleString('default', { month: 'long' });
        
        if (!monthlyData[month]) {
          monthlyData[month] = { sales: 0, bills: 0 };
        }
        
        monthlyData[month].sales += bill.totalAmount || 0;
        monthlyData[month].bills += 1;
      });
      
      return Object.entries(monthlyData).map(([month, data]) => ({
        month,
        sales: data.sales,
        bills: data.bills
      }));
    } catch (error) {
      console.error('Failed to fetch monthly sales:', error);
      return [];
    }
  },

  // Get sales analytics - using existing working endpoint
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
      const response = await api.get('/bills', { params });
      const bills = response.data?.data || response.data?.bills || [];
      
      const totalRevenue = bills.reduce((sum: number, bill: any) => sum + (bill.totalAmount || 0), 0);
      
      return {
        totalRevenue,
        totalExpenses: totalRevenue * 0.3, // Mock expenses (30% of revenue)
        netProfit: totalRevenue * 0.7, // Mock profit (70% of revenue)
        profitMargin: 70,
        revenueGrowth: 15, // Mock growth percentage
        expenseBreakdown: [
          { category: 'Cost of Goods', amount: totalRevenue * 0.2, percentage: 20 },
          { category: 'Operating Expenses', amount: totalRevenue * 0.1, percentage: 10 }
        ]
      };
    } catch (error) {
      console.error('Failed to fetch sales analytics:', error);
      return {
        totalRevenue: 0,
        totalExpenses: 0,
        netProfit: 0,
        profitMargin: 0,
        revenueGrowth: 0,
        expenseBreakdown: []
      };
    }
  },

  // Get employee analytics - using existing working endpoint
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
    try {
      const response = await api.get('/users');
      const users = response.data?.data || response.data?.users || [];
      
      const totalEmployees = users.length;
      const activeEmployees = users.filter((user: any) => user.isActive).length;
      
      return {
        totalEmployees,
        activeEmployees,
        averageAttendance: 85, // Mock attendance percentage
        topPerformers: users.slice(0, 3).map((user: any) => ({
          id: user.id,
          name: `${user.firstName} ${user.lastName}`,
          attendancePercentage: Math.floor(Math.random() * 20) + 80, // Mock 80-100%
          salesGenerated: Math.floor(Math.random() * 10000) + 1000 // Mock sales
        }))
      };
    } catch (error) {
      console.error('Failed to fetch employee analytics:', error);
      return {
        totalEmployees: 0,
        activeEmployees: 0,
        averageAttendance: 0,
        topPerformers: []
      };
    }
  },

  // Get real-time updates - using existing working endpoints
  getRealTimeUpdates: async (): Promise<{
    onlineUsers: number;
    recentActivities: Array<{
      type: 'bill_created' | 'payment_received' | 'stock_updated' | 'customer_added';
      message: string;
      timestamp: string;
    }>;
    systemStatus: 'healthy' | 'warning' | 'error';
  }> => {
    try {
      // Get recent bills for activity feed
      const billsResponse = await api.get('/bills?limit=5');
      const bills = billsResponse.data?.data || billsResponse.data?.bills || [];
      
      const recentActivities = bills.map((bill: any) => ({
        type: 'bill_created' as const,
        message: `New bill created for ${bill.customerName || 'Customer'}`,
        timestamp: bill.createdAt || new Date().toISOString()
      }));
      
      return {
        onlineUsers: Math.floor(Math.random() * 10) + 1, // Mock online users
        recentActivities,
        systemStatus: 'healthy' as const
      };
    } catch (error) {
      console.error('Failed to fetch real-time updates:', error);
      return {
        onlineUsers: 0,
        recentActivities: [],
        systemStatus: 'healthy' as const
      };
    }
  },

  // Export dashboard report - using existing working endpoint
  exportDashboardReport: async (format: 'pdf' | 'csv' | 'excel'): Promise<Blob> => {
    try {
      // For now, export bills data as a sample
      const response = await api.get('/bills/export', {
        params: { format },
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Failed to export dashboard report:', error);
      throw new Error('Failed to export dashboard report');
    }
  },

  // Get low stock alerts - using existing working endpoint
  getLowStockAlerts: async (): Promise<Array<{
    id: string;
    name: string;
    currentStock: number;
    minimumStock: number;
    status: 'low' | 'out_of_stock';
  }>> => {
    try {
      const response = await api.get('/stock');
      const stockItems = response.data?.data || response.data?.stockItems || [];
      
      return stockItems
        .filter((item: any) => {
          const currentStock = Number(item.currentStock) || 0;
          const minimumStock = Number(item.minimumStock) || 0;
          return currentStock <= minimumStock;
        })
        .map((item: any) => ({
          id: item.id,
          name: item.name,
          currentStock: Number(item.currentStock) || 0,
          minimumStock: Number(item.minimumStock) || 0,
          status: (Number(item.currentStock) || 0) === 0 ? 'out_of_stock' : 'low'
        }));
    } catch (error) {
      console.error('Failed to fetch low stock alerts:', error);
      return [];
    }
  },

  // Get customer analytics - using existing working endpoint
  getCustomerAnalytics: async (): Promise<{
    totalCustomers: number;
    newCustomers: number;
    activeCustomers: number;
    customerGrowth: number;
  }> => {
    try {
      const response = await api.get('/customers');
      const customers = response.data?.data || response.data?.customers || [];
      
      return {
        totalCustomers: customers.length,
        newCustomers: Math.floor(customers.length * 0.1), // Mock 10% new customers
        activeCustomers: Math.floor(customers.length * 0.8), // Mock 80% active
        customerGrowth: 12 // Mock growth percentage
      };
    } catch (error) {
      console.error('Failed to fetch customer analytics:', error);
      return {
        totalCustomers: 0,
        newCustomers: 0,
        activeCustomers: 0,
        customerGrowth: 0
      };
    }
  },

  // Get stock analytics - using existing working endpoint
  getStockAnalytics: async (): Promise<{
    totalProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    totalStockValue: number;
  }> => {
    try {
      const response = await api.get('/stock');
      const stockItems = response.data?.data || response.data?.stockItems || [];
      
      const lowStockProducts = stockItems.filter((item: any) => {
        const currentStock = Number(item.currentStock) || 0;
        const minimumStock = Number(item.minimumStock) || 0;
        return currentStock <= minimumStock && currentStock > 0;
      }).length;
      
      const outOfStockProducts = stockItems.filter((item: any) => 
        (Number(item.currentStock) || 0) === 0
      ).length;
      
      const totalStockValue = stockItems.reduce((sum: number, item: any) => {
        const currentStock = Number(item.currentStock) || 0;
        const costPrice = Number(item.costPrice) || 0;
        return sum + (currentStock * costPrice);
      }, 0);
      
      return {
        totalProducts: stockItems.length,
        lowStockProducts,
        outOfStockProducts,
        totalStockValue
      };
    } catch (error) {
      console.error('Failed to fetch stock analytics:', error);
      return {
        totalProducts: 0,
        lowStockProducts: 0,
        outOfStockProducts: 0,
        totalStockValue: 0
      };
    }
  }
};

export default dashboardService;

