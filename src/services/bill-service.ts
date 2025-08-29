import api from './api';
import { 
  Bill, 
  CreateBillData, 
  CreateQuickBillData, 
  BillQueryParams,
  PaginationResponse,
  StockItem
} from '../types';

export const billService = {
  // Get all bills with pagination and filters
  getBills: async (params: BillQueryParams = {}): Promise<PaginationResponse<Bill>> => {
    const response = await api.get('/bills', { params });
    
    // Handle different API response structures
    if (response.data && response.data.bills && response.data.pagination) {
      // API returned { bills: [...], pagination: {...} }
      return {
        data: response.data.bills,
        pagination: response.data.pagination
      };
    } else if (response.data && response.data.data && response.data.pagination) {
      // API returned { data: [...], pagination: {...} }
      return response.data;
    } else if (Array.isArray(response.data)) {
      // API returned array directly, wrap it in pagination structure
      return {
        data: response.data,
        pagination: {
          page: 1,
          limit: response.data.length,
          total: response.data.length,
          pages: 1
        }
      };
    } else {
      console.warn('Unexpected API response structure for bills:', response.data);
      throw new Error('Invalid API response structure for bills');
    }
  },

  // Get bill by ID
  getBillById: async (id: string): Promise<Bill> => {
    const response = await api.get(`/bills/${id}`);
    return response.data;
  },

  // Create new bill
  createBill: async (billData: CreateBillData): Promise<Bill> => {
    const response = await api.post('/bills', billData);
    return response.data;
  },

  // Create quick bill
  createQuickBill: async (billData: CreateQuickBillData): Promise<Bill> => {
    const response = await api.post('/bills/quick', billData);
    return response.data;
  },

  // Update bill
  updateBill: async (id: string, billData: Partial<CreateBillData>): Promise<Bill> => {
    const response = await api.put(`/bills/${id}`, billData);
    return response.data;
  },

  // Delete bill
  deleteBill: async (id: string): Promise<void> => {
    await api.delete(`/bills/${id}`);
  },

  // Search bills
  searchBills: async (query: string): Promise<Bill[]> => {
    const response = await api.get('/bills/search', { 
      params: { q: query } 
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
      console.warn('Unexpected API response structure for search bills:', response.data);
      return [];
    }
  },

  // Get bills by status
  getBillsByStatus: async (status: 'pending' | 'paid' | 'cancelled'): Promise<Bill[]> => {
    const response = await api.get('/bills', { 
      params: { status } 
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
      console.warn('Unexpected API response structure for bills by status:', response.data);
      return [];
    }
  },

  // Get bills by customer
  getBillsByCustomer: async (customerId: string): Promise<Bill[]> => {
    const response = await api.get('/bills', { 
      params: { customerId } 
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
      console.warn('Unexpected API response structure for bills by customer:', response.data);
      return [];
    }
  },

  // Get bills by date range
  getBillsByDateRange: async (startDate: string, endDate: string): Promise<Bill[]> => {
    const response = await api.get('/bills', { 
      params: { startDate, endDate } 
    });
    return response.data;
  },

  // Update bill status
  updateBillStatus: async (id: string, status: 'pending' | 'paid' | 'cancelled'): Promise<Bill> => {
    const response = await api.patch(`/bills/${id}/status`, { status });
    return response.data;
  },

  // Update bill payment status
  updateBillPaymentStatus: async (id: string, paymentStatus: string): Promise<Bill> => {
    const response = await api.patch(`/bills/${id}/payment-status`, { paymentStatus });
    return response.data;
  },

  // Get bill statistics
  getBillStatistics: async (): Promise<{
    totalBills: number;
    pendingBills: number;
    paidBills: number;
    totalAmount: number;
    pendingAmount: number;
  }> => {
    const response = await api.get('/bills/statistics');
    return response.data;
  },

  // Generate bill PDF
  generateBillPDF: async (id: string): Promise<Blob> => {
    const response = await api.get(`/bills/${id}/pdf`, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Send bill via email
  sendBillEmail: async (id: string, email: string): Promise<void> => {
    await api.post(`/bills/${id}/send-email`, { email });
  }
};

export default billService;
