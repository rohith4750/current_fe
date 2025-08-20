import api from './api';
import PDFGenerator from '../utils/pdf-generator';

export const reportsService = {
  // Sales Reports
  getSalesReport: async (params: { startDate: string; endDate: string; groupBy?: 'day' | 'week' | 'month' }): Promise<{
    summary: {
      totalSales: number;
      totalBills: number;
      averageOrderValue: number;
      topSellingProducts: Array<{ name: string; quantity: number; revenue: number }>;
    };
    data: Array<{ date: string; sales: number; bills: number }>;
  }> => {
    const response = await api.get('/reports/sales', { params });
    return response.data;
  },

  // Customer Reports
  getCustomerReport: async (params: { startDate?: string; endDate?: string; type?: 'cash' | 'credit' } = {}): Promise<{
    summary: {
      totalCustomers: number;
      newCustomers: number;
      activeCustomers: number;
      averageCustomerValue: number;
    };
    topCustomers: Array<{ name: string; totalSpent: number; orderCount: number; lastOrder: string }>;
    customerGrowth: Array<{ month: string; newCustomers: number; totalCustomers: number }>;
  }> => {
    const response = await api.get('/reports/customers', { params });
    return response.data;
  },

  // Inventory Reports
  getInventoryReport: async (): Promise<{
    summary: {
      totalProducts: number;
      totalStockValue: number;
      lowStockProducts: number;
      outOfStockProducts: number;
    };
    stockLevels: Array<{ name: string; currentStock: number; minStock: number; value: number; status: string }>;
    stockMovements: Array<{ date: string; type: string; quantity: number; value: number }>;
  }> => {
    const response = await api.get('/reports/inventory');
    return response.data;
  },

  // Financial Reports
  getFinancialReport: async (params: { startDate: string; endDate: string }): Promise<{
    summary: {
      totalRevenue: number;
      totalExpenses: number;
      netProfit: number;
      profitMargin: number;
    };
    revenueBreakdown: Array<{ category: string; amount: number; percentage: number }>;
    monthlyTrends: Array<{ month: string; revenue: number; expenses: number; profit: number }>;
  }> => {
    const response = await api.get('/reports/financial', { params });
    return response.data;
  },

  // Employee Reports
  getEmployeeReport: async (params: { startDate?: string; endDate?: string; userId?: string } = {}): Promise<{
    summary: {
      totalEmployees: number;
      averageAttendance: number;
      totalSalary: number;
      productivityScore: number;
    };
    attendanceData: Array<{ name: string; presentDays: number; absentDays: number; percentage: number }>;
    performanceData: Array<{ name: string; salesGenerated: number; attendancePercentage: number; rating: number }>;
  }> => {
    const response = await api.get('/reports/employees', { params });
    return response.data;
  },

  // Payment Reports
  getPaymentReport: async (params: { startDate?: string; endDate?: string; status?: string } = {}): Promise<{
    summary: {
      totalPayments: number;
      completedPayments: number;
      pendingPayments: number;
      totalAmount: number;
    };
    paymentMethods: Array<{ method: string; count: number; amount: number; percentage: number }>;
    dailyPayments: Array<{ date: string; count: number; amount: number }>;
  }> => {
    const response = await api.get('/reports/payments', { params });
    return response.data;
  },

  // Tax Reports (GST)
  getTaxReport: async (params: { startDate: string; endDate: string }): Promise<{
    summary: {
      totalCGST: number;
      totalSGST: number;
      totalGST: number;
      taxableAmount: number;
    };
    monthlyTax: Array<{ month: string; cgst: number; sgst: number; total: number }>;
    taxByProduct: Array<{ name: string; rate: number; amount: number; tax: number }>;
  }> => {
    const response = await api.get('/reports/tax', { params });
    return response.data;
  },

  // Client-side PDF Generation
  generatePDF: async (reportType: string, data: any, dateRange?: { startDate: string; endDate: string }): Promise<Blob> => {
    const pdfGenerator = new PDFGenerator();
    
    try {
      switch (reportType) {
        case 'sales':
          return pdfGenerator.generateSalesReport(data, dateRange!);
        case 'customer':
          return pdfGenerator.generateCustomerReport(data, dateRange!);
        case 'inventory':
          return pdfGenerator.generateInventoryReport(data);
        case 'financial':
          return pdfGenerator.generateFinancialReport(data, dateRange!);
        default:
          throw new Error(`Unsupported report type: ${reportType}`);
      }
    } catch (error) {
      console.error('PDF generation error:', error);
      throw new Error('Failed to generate PDF report');
    }
  },

  // Export Reports (Backend API - fallback)
  exportReport: async (reportType: string, format: 'pdf' | 'excel' | 'csv', params: any = {}): Promise<Blob> => {
    const response = await api.get(`/reports/${reportType}/export`, {
      params: { format, ...params },
      responseType: 'blob'
    });
    return response.data;
  },

  // Generate Custom Report
  generateCustomReport: async (config: {
    reportType: string;
    filters: any;
    columns: string[];
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<any> => {
    const response = await api.post('/reports/custom', config);
    return response.data;
  },

  // Get Report Templates
  getReportTemplates: async (): Promise<Array<{
    id: string;
    name: string;
    description: string;
    category: string;
    parameters: Array<{ name: string; type: string; required: boolean; options?: string[] }>;
  }>> => {
    const response = await api.get('/reports/templates');
    return response.data;
  },

  // Schedule Report
  scheduleReport: async (config: {
    templateId: string;
    parameters: any;
    schedule: 'daily' | 'weekly' | 'monthly';
    email: string;
    format: 'pdf' | 'excel' | 'csv';
  }): Promise<{ id: string; message: string }> => {
    const response = await api.post('/reports/schedule', config);
    return response.data;
  }
};

export default reportsService;
