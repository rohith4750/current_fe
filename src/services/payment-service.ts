import api from './api';
import { 
  Payment, 
  CreatePaymentData, 
  PaymentQueryParams,
  PaginationResponse,
  PaymentStatusDashboard,
  CreateCreditPaymentData,
  CreditPayment,
  CustomerCreditSummary,
  OverduePaymentsResponse,
  UpcomingPaymentsResponse,
  PaymentSummary,
  PaymentStatus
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
  getPaymentsByStatus: async (status: PaymentStatus): Promise<Payment[]> => {
    const response = await api.get('/payments', { 
      params: { status } 
    });
    return response.data;
  },

  // Get payments by type
  getPaymentsByType: async (type: 'received' | 'refund' | 'credit'): Promise<Payment[]> => {
    const response = await api.get('/payments', { 
      params: { type } 
    });
    return response.data;
  },

  // Update payment status
  updatePaymentStatus: async (id: string, status: PaymentStatus): Promise<Payment> => {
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
  },

  // ===== NEW ENHANCED PAYMENT STATUS ENDPOINTS =====

  // Get Payment Status Dashboard
  getPaymentStatusDashboard: async (startDate?: string, endDate?: string): Promise<PaymentStatusDashboard> => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await api.get(`/payment-status/dashboard?${params.toString()}`);
    return response.data;
  },

  // Create Credit Payment
  createCreditPayment: async (creditPaymentData: CreateCreditPaymentData): Promise<CreditPayment> => {
    const response = await api.post('/payments/credit', creditPaymentData);
    return response.data;
  },

  // Get Credit Payments
  getCreditPayments: async (filters: {
    customerId?: string;
    overdue?: boolean;
    page?: number;
    limit?: number;
  } = {}): Promise<{ creditPayments: CreditPayment[]; pagination: any }> => {
    const params = new URLSearchParams();
    if (filters.customerId) params.append('customerId', filters.customerId);
    if (filters.overdue !== undefined) params.append('overdue', filters.overdue.toString());
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    
    const response = await api.get(`/payments/credit?${params.toString()}`);
    return response.data;
  },

  // Update Payment Status with Enhanced Status
  updatePaymentStatusEnhanced: async (
    paymentId: string, 
    statusData: { status: PaymentStatus; notes?: string }
  ): Promise<Payment> => {
    const response = await api.patch(`/payments/${paymentId}/status`, statusData);
    return response.data;
  },

  // Mark Payment as Fully Paid
  markPaymentAsPaid: async (paymentId: string, notes?: string): Promise<Payment> => {
    const response = await api.patch(`/payment-status/${paymentId}/mark-paid`, { notes });
    return response.data;
  },

  // Get Overdue Credit Payments
  getOverduePayments: async (page: number = 1, limit: number = 10): Promise<OverduePaymentsResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    });
    
    const response = await api.get(`/payment-status/overdue?${params.toString()}`);
    return response.data;
  },

  // Get Upcoming Credit Payments
  getUpcomingPayments: async (page: number = 1, limit: number = 10): Promise<UpcomingPaymentsResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    });
    
    const response = await api.get(`/payment-status/upcoming?${params.toString()}`);
    return response.data;
  },

  // Get Customer Credit Summary
  getCustomerCreditSummary: async (
    customerId: string, 
    page: number = 1, 
    limit: number = 10
  ): Promise<CustomerCreditSummary> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    });
    
    const response = await api.get(`/payment-status/customer/${customerId}/credit?${params.toString()}`);
    return response.data;
  },

  // Get Payment Summary
  getPaymentSummary: async (startDate?: string, endDate?: string): Promise<PaymentSummary> => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await api.get(`/payments/summary?${params.toString()}`);
    return response.data;
  },

  // Get All Payments with Enhanced Filtering
  getPaymentsEnhanced: async (filters: {
    customerId?: string;
    status?: PaymentStatus;
    type?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<PaginationResponse<Payment>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) params.append(key, value.toString());
    });
    
    const response = await api.get(`/payments?${params.toString()}`);
    return response.data;
  }
};

export default paymentService;

