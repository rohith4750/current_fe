import api from './api';
import {
  QuickBillGSTData,
  QuickBillPaymentData,
  GstCalculationSummary,
  BillItemGSTData
} from '../types';

export const quickBillGSTAPI = {
  // Save bill with GST data
  saveQuickBillWithGST: async (billData: QuickBillGSTData): Promise<{
    id: string;
    billNumber: string;
    gstSummary: GstCalculationSummary;
  }> => {
    const response = await api.post('/bills/quick-bill/gst', billData);
    return response.data;
  },

  // Update bill GST information
  updateBillGST: async (billId: string, gstData: Partial<QuickBillGSTData>): Promise<{
    id: string;
    gstSummary: GstCalculationSummary;
  }> => {
    const response = await api.put(`/bills/${billId}/gst`, gstData);
    return response.data;
  },

  // Get bill GST summary
  getBillGSTSummary: async (billId: string): Promise<GstCalculationSummary> => {
    const response = await api.get(`/bills/${billId}/gst-summary`);
    return response.data;
  },

  // Generate GST invoice
  generateGSTInvoice: async (billId: string): Promise<{
    invoiceUrl: string;
    invoiceNumber: string;
  }> => {
    const response = await api.post(`/bills/${billId}/generate-gst-invoice`);
    return response.data;
  },

  // Calculate GST for bill items
  calculateBillGST: async (items: BillItemGSTData[], isInterState: boolean = false): Promise<GstCalculationSummary> => {
    const response = await api.post('/bills/calculate-gst', { items, isInterState });
    return response.data;
  },

  // Validate GST invoice data
  validateGSTInvoice: async (gstData: Partial<QuickBillGSTData>): Promise<{
    isValid: boolean;
    errors: string[];
    warnings: string[];
  }> => {
    const response = await api.post('/bills/validate-gst', gstData);
    return response.data;
  }
};

export const quickBillPaymentAPI = {
  // Create bill with payment
  createBillWithPayment: async (billData: QuickBillPaymentData): Promise<{
    id: string;
    billNumber: string;
    paymentStatus: string;
    gstSummary: GstCalculationSummary;
  }> => {
    const response = await api.post('/bills/quick-bill/payment', billData);
    return response.data;
  },

  // Update bill payment status
  updateBillPaymentStatus: async (billId: string, paymentData: {
    paymentStatus: string;
    paidAmount?: number;
    creditAmount?: number;
    creditDueDate?: string;
    notes?: string;
  }): Promise<{
    id: string;
    paymentStatus: string;
    updatedAt: string;
  }> => {
    const response = await api.patch(`/bills/${billId}/payment-status`, paymentData);
    return response.data;
  },

  // Get bill payment history
  getBillPaymentHistory: async (billId: string): Promise<Array<{
    id: string;
    date: string;
    amount: number;
    type: 'payment' | 'credit' | 'refund';
    reference: string;
    notes?: string;
  }>> => {
    const response = await api.get(`/bills/${billId}/payment-history`);
    return response.data;
  },

  // Create credit payment for bill
  createCreditPaymentForBill: async (billId: string, creditData: {
    amount: number;
    dueDate: string;
    notes?: string;
    terms?: string;
  }): Promise<{
    id: string;
    creditPaymentNumber: string;
    dueDate: string;
    status: string;
  }> => {
    const response = await api.post(`/bills/${billId}/credit-payment`, creditData);
    return response.data;
  },

  // Get customer credit summary
  getCustomerCreditSummary: async (customerId: string): Promise<{
    currentBalance: number;
    creditLimit: number;
    availableCredit: number;
    overdueAmount: number;
    lastPaymentDate?: string;
    creditPayments: Array<{
      id: string;
      amount: number;
      dueDate: string;
      status: string;
      billNumber: string;
    }>;
  }> => {
    const response = await api.get(`/customers/${customerId}/credit-summary`);
    return response.data;
  },

  // Process payment for bill
  processPayment: async (billId: string, paymentData: {
    amount: number;
    paymentMethod: string;
    reference: string;
    notes?: string;
  }): Promise<{
    id: string;
    paymentNumber: string;
    status: string;
    processedAt: string;
  }> => {
    const response = await api.post(`/bills/${billId}/process-payment`, paymentData);
    return response.data;
  }
};
