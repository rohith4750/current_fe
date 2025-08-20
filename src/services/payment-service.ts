import api from './api';
import { 
  Payment, 
  CreatePaymentData, 
  PaymentQueryParams,
  PaginationResponse 
} from '../types';

export const paymentService = {
  // Get all payments with pagination and filters
  getPayments: async (params: PaymentQueryParams = {}): Promise<PaginationResponse<Payment>> => {
    const response = await api.get('/payments', { params });
    return response.data;
  },

  // Get payment by ID
  getPaymentById: async (id: string): Promise<Payment> => {
    const response = await api.get(`/payments/${id}`);
    return response.data;
  },

  // Create new payment
  createPayment: async (paymentData: CreatePaymentData): Promise<Payment> => {
    const response = await api.post('/payments', paymentData);
    return response.data;
  },

  // Update payment
  updatePayment: async (id: string, paymentData: Partial<CreatePaymentData>): Promise<Payment> => {
    const response = await api.put(`/payments/${id}`, paymentData);
    return response.data;
  },

  // Delete payment
  deletePayment: async (id: string): Promise<void> => {
    await api.delete(`/payments/${id}`);
  },

  // Search payments
  searchPayments: async (query: string): Promise<Payment[]> => {
    const response = await api.get('/payments/search', { 
      params: { q: query } 
    });
    return response.data;
  },

  // Get payments by customer
  getPaymentsByCustomer: async (customerId: string): Promise<Payment[]> => {
    const response = await api.get('/payments', { 
      params: { customerId } 
    });
    return response.data;
  },

  // Get payments by date range
  getPaymentsByDateRange: async (startDate: string, endDate: string): Promise<Payment[]> => {
    const response = await api.get('/payments', { 
      params: { startDate, endDate } 
    });
    return response.data;
  },

  // Get payments by status
  getPaymentsByStatus: async (status: 'pending' | 'completed' | 'failed'): Promise<Payment[]> => {
    const response = await api.get('/payments', { 
      params: { status } 
    });
    return response.data;
  },

  // Get payments by type
  getPaymentsByType: async (type: 'received' | 'refund'): Promise<Payment[]> => {
    const response = await api.get('/payments', { 
      params: { type } 
    });
    return response.data;
  },

  // Update payment status
  updatePaymentStatus: async (id: string, status: 'pending' | 'completed' | 'failed'): Promise<Payment> => {
    const response = await api.patch(`/payments/${id}/status`, { status });
    return response.data;
  },

  // Process payment
  processPayment: async (id: string): Promise<Payment> => {
    const response = await api.post(`/payments/${id}/process`);
    return response.data;
  },

  // Refund payment
  refundPayment: async (id: string, amount: number, reason: string): Promise<Payment> => {
    const response = await api.post(`/payments/${id}/refund`, { amount, reason });
    return response.data;
  },

  // Get payment statistics
  getPaymentStatistics: async (): Promise<{
    totalPayments: number;
    completedPayments: number;
    pendingPayments: number;
    failedPayments: number;
    totalAmount: number;
    receivedAmount: number;
    refundedAmount: number;
    averagePayment: number;
    paymentsThisMonth: number;
    amountThisMonth: number;
  }> => {
    const response = await api.get('/payments/statistics');
    return response.data;
  },

  // Generate payment receipt
  generatePaymentReceipt: async (id: string): Promise<Blob> => {
    const response = await api.get(`/payments/${id}/receipt`, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Send payment receipt via email
  sendPaymentReceipt: async (id: string, email: string): Promise<void> => {
    await api.post(`/payments/${id}/send-receipt`, { email });
  },

  // Export payment report
  exportPaymentReport: async (format: 'csv' | 'excel' = 'csv'): Promise<Blob> => {
    const response = await api.get('/payments/export', {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  }
};

export default paymentService;

