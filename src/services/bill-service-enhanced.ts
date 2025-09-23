import api from './api';
import {
  Bill,
  CreateBillData,
  CreateQuickBillData,
  BillQueryParams,
  PaginationResponse,
  StockItem,
  BillEnhanced,
  QuickBillEnhanced,
  NormalBillEnhanced,
  CreateQuickBillEnhancedData,
  CreateNormalBillEnhancedData,
  BillAPIResponse,
  EInvoiceData,
  PaymentStatusEnhanced
} from '../types';

export const billServiceEnhanced = {
  // Enhanced Bill Management
  getBills: async (params: BillQueryParams = {}): Promise<PaginationResponse<Bill>> => {
    const response = await api.get('/bills', { params });
    
    // Handle different API response structures
    if (response.data && response.data.bills && response.data.pagination) {
      return {
        data: response.data.bills,
        pagination: response.data.pagination
      };
    } else if (response.data && response.data.data && response.data.pagination) {
      return response.data;
    } else if (Array.isArray(response.data)) {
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

  getBillsEnhanced: async (params: BillQueryParams = {}): Promise<PaginationResponse<BillEnhanced>> => {
    try {
      const response = await api.get('/bills/enhanced', { params });
      return response.data;
    } catch (error) {
      console.warn('Enhanced bills not available, falling back to basic bills');
      const basicBills = await billServiceEnhanced.getBills(params);
      return {
        ...basicBills,
        data: basicBills.data.map(bill => ({
          ...bill,
          gstData: undefined,
          paymentData: undefined,
          eInvoiceData: undefined
        }))
      };
    }
  },

  getBillById: async (id: string): Promise<Bill> => {
    const response = await api.get(`/bills/${id}`);
    return response.data;
  },

  getBillByIdEnhanced: async (id: string): Promise<BillEnhanced> => {
    try {
      const response = await api.get(`/bills/${id}/enhanced`);
      return response.data;
    } catch (error) {
      console.warn('Enhanced bill not available, falling back to basic bill');
      const basicBill = await billServiceEnhanced.getBillById(id);
      return {
        ...basicBill,
        gstData: undefined,
        paymentData: undefined,
        eInvoiceData: undefined
      };
    }
  },

  // Enhanced Quick Bill Management
  createQuickBill: async (billData: CreateQuickBillData): Promise<Bill> => {
    const response = await api.post('/bills/quick', billData);
    return response.data;
  },

  createQuickBillEnhanced: async (billData: CreateQuickBillEnhancedData): Promise<BillAPIResponse> => {
    try {
      const response = await api.post('/bills/quick/enhanced', billData);
      return response.data;
    } catch (error) {
      console.warn('Enhanced quick bill creation not available, falling back to basic creation');
      console.log('⚠️ Enhanced API not available, using basic creation with data:', billData);
      console.log('❌ Enhanced API error:', error);
      
      try {
        const basicBill = await billServiceEnhanced.createQuickBill({
        customerName: billData.customerName,
        customerPhone: billData.customerPhone,
        customerEmail: billData.customerEmail,
        customerAddress: billData.customerAddress,
        items: billData.items.map(item => ({
          stockItemId: item.stockItemId,
          quantity: item.quantity,
          unitPrice: item.unitPrice
        })),
        paymentMode: billData.paymentSettings.paymentMode,
        paymentStatus: billData.paymentSettings.paymentStatus,
        discountAmount: 0,
        notes: billData.notes
      });
      
      console.log('📦 Basic bill created:', basicBill);
      
      // Calculate totals for the response
      const totalAmount = billData.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
      
      return {
        bill: {
          ...basicBill,
          customerName: billData.customerName,
          customerPhone: billData.customerPhone,
          customerEmail: billData.customerEmail,
          customerAddress: billData.customerAddress,
          totalAmount: totalAmount,
          gstData: {
            isGstInvoice: billData.gstSettings.isGstInvoice,
            businessGstin: billData.gstSettings.businessGstin || '',
            customerGstin: '',
            businessState: billData.gstSettings.businessState,
            customerState: billData.gstSettings.customerState,
            isInterState: billData.gstSettings.businessState !== billData.gstSettings.customerState,
            isReverseCharge: billData.gstSettings.reverseCharge,
            placeOfSupply: billData.gstSettings.placeOfSupply,
            ecommerceOperator: billData.gstSettings.ecommerceOperator,
            gstSummary: {
              totalTaxableValue: totalAmount,
              totalDiscountAmount: 0,
              totalCgstAmount: 0,
              totalSgstAmount: 0,
              totalIgstAmount: 0,
              totalCessAmount: 0,
              totalGstAmount: 0,
              grandTotal: totalAmount,
              isInterState: billData.gstSettings.businessState !== billData.gstSettings.customerState,
              supplyType: billData.gstSettings.businessState !== billData.gstSettings.customerState ? 'inter_state' : 'intra_state'
            }
          },
          paymentData: {
            paymentMode: billData.paymentSettings.paymentMode,
            paymentStatus: billData.paymentSettings.paymentStatus,
            paidAmount: billData.paymentSettings.paymentStatus === 'completed' ? totalAmount : 0,
            balanceAmount: billData.paymentSettings.paymentStatus === 'completed' ? 0 : totalAmount,
            creditAmount: billData.paymentSettings.paymentStatus === 'credit' ? totalAmount : 0,
            creditDueDate: billData.paymentSettings.creditDueDate,
            paymentReference: '',
            paymentNotes: '',
            paymentHistory: []
          },
          eInvoiceData: undefined
        },
        gstCalculation: {
          totalTaxableValue: totalAmount,
          totalDiscountAmount: 0,
          totalCgstAmount: 0,
          totalSgstAmount: 0,
          totalIgstAmount: 0,
          totalCessAmount: 0,
          totalGstAmount: 0,
          grandTotal: totalAmount,
          isInterState: billData.gstSettings.businessState !== billData.gstSettings.customerState,
          supplyType: billData.gstSettings.businessState !== billData.gstSettings.customerState ? 'inter_state' : 'intra_state'
        },
        paymentStatus: billData.paymentSettings.paymentStatus
      };
      } catch (basicError) {
        console.error('❌ Basic bill creation also failed:', basicError);
        throw new Error('Both enhanced and basic bill creation failed');
      }
    }
  },

  // Enhanced Normal Bill Management
  createBill: async (billData: CreateBillData): Promise<Bill> => {
    const response = await api.post('/bills', billData);
    return response.data;
  },

  createBillEnhanced: async (billData: CreateNormalBillEnhancedData): Promise<BillAPIResponse> => {
    try {
      const response = await api.post('/bills/enhanced', billData);
      return response.data;
    } catch (error) {
      console.warn('Enhanced bill creation not available, falling back to basic creation');
      const basicBill = await billServiceEnhanced.createBill({
        customerId: billData.customerId,
        items: billData.items.map(item => ({
          stockItemId: item.stockItemId,
          quantity: item.quantity,
          unitPrice: item.unitPrice
        })),
        paymentMode: billData.paymentSettings.paymentMode,
        paymentStatus: billData.paymentSettings.paymentStatus,
        discountAmount: 0,
        dueDate: billData.dueDate,
        notes: billData.notes,
        terms: billData.terms
      });
      return {
        bill: {
          ...basicBill,
          gstData: undefined,
          paymentData: undefined,
          eInvoiceData: undefined
        },
        gstCalculation: {
          totalTaxableValue: 0,
          totalDiscountAmount: 0,
          totalCgstAmount: 0,
          totalSgstAmount: 0,
          totalIgstAmount: 0,
          totalCessAmount: 0,
          totalGstAmount: 0,
          grandTotal: 0,
          isInterState: false,
          supplyType: 'intra_state'
        },
        paymentStatus: billData.paymentSettings.paymentStatus
      };
    }
  },

  // Update Bill
  updateBill: async (id: string, billData: Partial<CreateBillData>): Promise<Bill> => {
    const response = await api.put(`/bills/${id}`, billData);
    return response.data;
  },

  updateBillEnhanced: async (id: string, billData: Partial<CreateNormalBillEnhancedData>): Promise<BillAPIResponse> => {
    try {
      const response = await api.put(`/bills/${id}/enhanced`, billData);
      return response.data;
    } catch (error) {
      console.warn('Enhanced bill update not available, falling back to basic update');
      const basicBill = await billServiceEnhanced.updateBill(id, {
        customerId: billData.customerId,
        items: billData.items?.map(item => ({
          stockItemId: item.stockItemId,
          quantity: item.quantity,
          unitPrice: item.unitPrice
        })),
        paymentMode: billData.paymentSettings?.paymentMode,
        paymentStatus: billData.paymentSettings?.paymentStatus,
        discountAmount: 0,
        dueDate: billData.dueDate,
        notes: billData.notes,
        terms: billData.terms
      });
      return {
        bill: {
          ...basicBill,
          gstData: undefined,
          paymentData: undefined,
          eInvoiceData: undefined
        },
        gstCalculation: {
          totalTaxableValue: 0,
          totalDiscountAmount: 0,
          totalCgstAmount: 0,
          totalSgstAmount: 0,
          totalIgstAmount: 0,
          totalCessAmount: 0,
          totalGstAmount: 0,
          grandTotal: 0,
          isInterState: false,
          supplyType: 'intra_state'
        },
        paymentStatus: billData.paymentSettings?.paymentStatus || 'pending'
      };
    }
  },

  // Delete Bill
  deleteBill: async (id: string): Promise<void> => {
    await api.delete(`/bills/${id}`);
  },

  // Bill Status Management
  updateBillStatus: async (id: string, status: 'pending' | 'paid' | 'cancelled'): Promise<Bill> => {
    const response = await api.patch(`/bills/${id}/status`, { status });
    return response.data;
  },

  updateBillPaymentStatus: async (id: string, paymentStatus: PaymentStatusEnhanced): Promise<Bill> => {
    const response = await api.patch(`/bills/${id}/payment-status`, { paymentStatus });
    return response.data;
  },

  // E-Invoice Management
  generateEInvoice: async (billId: string): Promise<EInvoiceData> => {
    try {
      const response = await api.post(`/bills/${billId}/e-invoice/generate`);
      return response.data;
    } catch (error) {
      console.error('E-invoice generation failed:', error);
      throw error;
    }
  },

  validateEInvoice: async (billId: string, irn: string): Promise<{
    isValid: boolean;
    status: string;
    message?: string;
  }> => {
    try {
      const response = await api.get(`/bills/${billId}/e-invoice/validate/${irn}`);
      return response.data;
    } catch (error) {
      console.error('E-invoice validation failed:', error);
      throw error;
    }
  },

  // PDF Generation
  generateBillPDF: async (id: string): Promise<Blob> => {
    const response = await api.get(`/bills/${id}/pdf`, {
      responseType: 'blob'
    });
    return response.data;
  },

  generateGSTInvoicePDF: async (id: string): Promise<Blob> => {
    try {
      const response = await api.get(`/bills/${id}/gst-invoice/pdf`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.warn('GST invoice PDF not available, falling back to regular bill PDF');
      return billServiceEnhanced.generateBillPDF(id);
    }
  },

  // Email Integration
  sendBillEmail: async (id: string, email: string): Promise<void> => {
    await api.post(`/bills/${id}/send-email`, { email });
  },

  sendGSTInvoiceEmail: async (id: string, email: string): Promise<void> => {
    try {
      await api.post(`/bills/${id}/gst-invoice/send-email`, { email });
    } catch (error) {
      console.warn('GST invoice email not available, falling back to regular bill email');
      await billServiceEnhanced.sendBillEmail(id, email);
    }
  },

  // Bill Analytics and Reports
  getBillAnalytics: async (params: {
    startDate?: string;
    endDate?: string;
    customerId?: string;
    status?: string;
  } = {}): Promise<{
    totalBills: number;
    totalAmount: number;
    paidAmount: number;
    pendingAmount: number;
    gstCollected: number;
    monthlyBreakdown: Array<{
      month: string;
      bills: number;
      amount: number;
      gst: number;
    }>;
    statusBreakdown: Record<string, { count: number; amount: number }>;
    customerBreakdown: Array<{
      customerId: string;
      customerName: string;
      bills: number;
      amount: number;
    }>;
  }> => {
    try {
      const response = await api.get('/bills/analytics', { params });
      return response.data;
    } catch (error) {
      console.warn('Bill analytics not available, returning empty data');
      return {
        totalBills: 0,
        totalAmount: 0,
        paidAmount: 0,
        pendingAmount: 0,
        gstCollected: 0,
        monthlyBreakdown: [],
        statusBreakdown: {},
        customerBreakdown: []
      };
    }
  },

  // Search and Filter
  searchBills: async (query: string): Promise<Bill[]> => {
    const response = await api.get('/bills/search', { 
      params: { q: query } 
    });
    
    if (response.data && response.data.bills) {
      return response.data.bills;
    } else if (response.data && response.data.data) {
      return response.data.data;
    } else if (Array.isArray(response.data)) {
      return response.data;
    } else {
      console.warn('Unexpected API response structure for search bills:', response.data);
      return [];
    }
  },

  searchBillsEnhanced: async (query: string): Promise<BillEnhanced[]> => {
    try {
      const response = await api.get('/bills/search/enhanced', { 
        params: { q: query } 
      });
      return response.data;
    } catch (error) {
      console.warn('Enhanced bill search not available, falling back to basic search');
      const basicBills = await billServiceEnhanced.searchBills(query);
      return basicBills.map(bill => ({
        ...bill,
        gstData: undefined,
        paymentData: undefined,
        eInvoiceData: undefined
      }));
    }
  },

  // Bulk Operations
  bulkUpdateBillStatus: async (billIds: string[], status: string): Promise<{
    success: string[];
    failed: string[];
  }> => {
    try {
      const response = await api.post('/bills/bulk/update-status', {
        billIds,
        status
      });
      return response.data;
    } catch (error) {
      console.error('Bulk bill status update failed:', error);
      throw error;
    }
  },

  bulkGeneratePDFs: async (billIds: string[]): Promise<Blob> => {
    try {
      const response = await api.post('/bills/bulk/generate-pdfs', {
        billIds
      }, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Bulk PDF generation failed:', error);
      throw error;
    }
  },

  // Bill Templates
  getBillTemplates: async (): Promise<Array<{
    id: string;
    name: string;
    description: string;
    isDefault: boolean;
    template: any;
  }>> => {
    try {
      const response = await api.get('/bills/templates');
      return response.data;
    } catch (error) {
      console.warn('Bill templates not available, returning empty array');
      return [];
    }
  },

  saveBillTemplate: async (template: {
    name: string;
    description: string;
    template: any;
  }): Promise<{
    id: string;
    name: string;
    description: string;
    isDefault: boolean;
    template: any;
  }> => {
    try {
      const response = await api.post('/bills/templates', template);
      return response.data;
    } catch (error) {
      console.error('Bill template save failed:', error);
      throw error;
    }
  }
};

export default billServiceEnhanced;
