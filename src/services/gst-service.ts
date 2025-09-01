import api from './api';
import { 
  GstConfig, 
  GstConfiguration, 
  EnhancedGstConfig,
  GstCalculationRequest,
  GstCalculationResponse,
  EInvoice,
  CreateEInvoiceRequest,
  GstCompliance,
  CreateComplianceRequest,
  Gstr1Report,
  Gstr3bReport,
  Gstr9Report,
  GstinValidationRequest,
  GstinValidationResponse,
  PanValidationRequest,
  PanValidationResponse,
  StateCode,
  InterstateCheckRequest,
  InterstateCheckResponse
} from '../types';

export interface GstQueryParams {
  page?: number;
  limit?: number;
  category?: 'GOODS' | 'SERVICES' | 'BOTH';
  gstType?: 'CGST_SGST' | 'IGST' | 'EXEMPT' | 'NIL';
  isActive?: string;
}

export interface GstValidationRequest {
  gstNumber: string;
  panNumber: string;
}

export interface GstValidationResponse {
  isValidGst: boolean;
  isValidPan: boolean;
  gstStateCode: string;
}

export const gstService = {
  // ===== GST Configuration Management =====
  
  // Get all GST configurations with pagination and filters
  getGstConfigs: async (params: GstQueryParams = {}): Promise<{
    configs: GstConfig[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  }> => {
    try {
      const response = await api.get('/api/gst', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch GST configurations:', error);
      throw error;
    }
  },

  // Get GST configuration by ID
  getGstConfigById: async (id: string): Promise<{ config: GstConfig }> => {
    try {
      const response = await api.get(`/api/gst/${id}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch GST configuration:', error);
      throw error;
    }
  },

  // Create new GST configuration
  createGstConfig: async (configData: Partial<GstConfig>): Promise<{
    message: string;
    config: GstConfig;
  }> => {
    try {
      const response = await api.post('/api/gst', configData);
      return response.data;
    } catch (error) {
      console.error('Failed to create GST configuration:', error);
      throw error;
    }
  },

  // Update GST configuration
  updateGstConfig: async (id: string, configData: Partial<GstConfig>): Promise<{
    message: string;
    config: GstConfig;
  }> => {
    try {
      const response = await api.put(`/api/gst/${id}`, configData);
      return response.data;
    } catch (error) {
      console.error('Failed to update GST configuration:', error);
      throw error;
    }
  },

  // Delete GST configuration
  deleteGstConfig: async (id: string): Promise<{ message: string }> => {
    try {
      const response = await api.delete(`/api/gst/${id}`);
      return response.data;
    } catch (error) {
      console.error('Failed to delete GST configuration:', error);
      throw error;
    }
  },

  // ===== Enhanced GST Configuration Management =====

  // Get all enhanced GST configurations
  getEnhancedGstConfigs: async (): Promise<{ configs: EnhancedGstConfig[] }> => {
    try {
      const response = await api.get('/api/gst/configs');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch enhanced GST configs:', error);
      throw error;
    }
  },

  // Create enhanced GST configuration
  createEnhancedGstConfig: async (configData: Partial<EnhancedGstConfig>): Promise<{
    message: string;
    config: EnhancedGstConfig;
  }> => {
    try {
      const response = await api.post('/api/gst/configs', configData);
      return response.data;
    } catch (error) {
      console.error('Failed to create enhanced GST config:', error);
      throw error;
    }
  },

  // Update enhanced GST configuration
  updateEnhancedGstConfig: async (id: string, configData: Partial<EnhancedGstConfig>): Promise<{
    message: string;
    config: EnhancedGstConfig;
  }> => {
    try {
      const response = await api.put(`/api/gst/configs/${id}`, configData);
      return response.data;
    } catch (error) {
      console.error('Failed to update enhanced GST config:', error);
      throw error;
    }
  },

  // Delete enhanced GST configuration
  deleteEnhancedGstConfig: async (id: string): Promise<{ message: string }> => {
    try {
      const response = await api.delete(`/api/gst/configs/${id}`);
      return response.data;
    } catch (error) {
      console.error('Failed to delete enhanced GST config:', error);
      throw error;
    }
  },

  // ===== State-based GST Configuration Management =====

  // Get all state-based GST configurations
  getGstConfigurations: async (): Promise<{ configurations: GstConfiguration[] }> => {
    try {
      const response = await api.get('/api/gst/configurations');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch GST configurations:', error);
      throw error;
    }
  },

  // Get GST configuration by ID
  getGstConfigurationById: async (id: string): Promise<{ configuration: GstConfiguration }> => {
    try {
      const response = await api.get(`/api/gst/configurations/${id}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch GST configuration:', error);
      throw error;
    }
  },

  // Create state-based GST configuration
  createGstConfiguration: async (configData: Partial<GstConfiguration>): Promise<{
    message: string;
    configuration: GstConfiguration;
  }> => {
    try {
      const response = await api.post('/api/gst/configurations', configData);
      return response.data;
    } catch (error) {
      console.error('Failed to create GST configuration:', error);
      throw error;
    }
  },

  // Update state-based GST configuration
  updateGstConfiguration: async (id: string, configData: Partial<GstConfiguration>): Promise<{
    message: string;
    configuration: GstConfiguration;
  }> => {
    try {
      const response = await api.put(`/api/gst/configurations/${id}`, configData);
      return response.data;
    } catch (error) {
      console.error('Failed to update GST configuration:', error);
      throw error;
    }
  },

  // Delete state-based GST configuration
  deleteGstConfiguration: async (id: string): Promise<{ message: string }> => {
    try {
      const response = await api.delete(`/api/gst/configurations/${id}`);
      return response.data;
    } catch (error) {
      console.error('Failed to delete GST configuration:', error);
      throw error;
    }
  },

  // ===== GST Calculation =====

  // Calculate GST for items
  calculateGst: async (calculationData: GstCalculationRequest): Promise<GstCalculationResponse> => {
    try {
      const response = await api.post('/api/gst/calculate', calculationData);
      return response.data;
    } catch (error) {
      console.error('Failed to calculate GST:', error);
      throw error;
    }
  },

  // ===== E-Invoicing =====

  // Generate E-Invoice
  generateEInvoice: async (eInvoiceData: CreateEInvoiceRequest): Promise<{
    message: string;
    eInvoice: EInvoice;
  }> => {
    try {
      const response = await api.post('/api/gst/e-invoice/generate', eInvoiceData);
      return response.data;
    } catch (error) {
      console.error('Failed to generate E-Invoice:', error);
      throw error;
    }
  },

  // Get E-Invoice by ID
  getEInvoiceById: async (id: string): Promise<{ eInvoice: EInvoice }> => {
    try {
      const response = await api.get(`/api/gst/e-invoice/${id}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch E-Invoice:', error);
      throw error;
    }
  },

  // Cancel E-Invoice
  cancelEInvoice: async (id: string, reason: string): Promise<{ message: string }> => {
    try {
      const response = await api.post(`/api/gst/e-invoice/${id}/cancel`, { reason });
      return response.data;
    } catch (error) {
      console.error('Failed to cancel E-Invoice:', error);
      throw error;
    }
  },

  // ===== GST Reports =====

  // Generate GSTR-1 Report
  generateGstr1Report: async (startDate: string, endDate: string): Promise<Gstr1Report> => {
    try {
      const response = await api.get('/api/gst/reports/gstr1', {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error) {
      console.error('Failed to generate GSTR-1 report:', error);
      throw error;
    }
  },

  // Generate GSTR-3B Report
  generateGstr3bReport: async (startDate: string, endDate: string): Promise<Gstr3bReport> => {
    try {
      const response = await api.get('/api/gst/reports/gstr3b', {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error) {
      console.error('Failed to generate GSTR-3B report:', error);
      throw error;
    }
  },

  // Generate GSTR-9 Report
  generateGstr9Report: async (year: number): Promise<Gstr9Report> => {
    try {
      const response = await api.get(`/api/gst/reports/gstr9/${year}`);
      return response.data;
    } catch (error) {
      console.error('Failed to generate GSTR-9 report:', error);
      throw error;
    }
  },

  // ===== GST Compliance Management =====

  // Get compliance dashboard
  getComplianceDashboard: async (): Promise<{
    pending: number;
    overdue: number;
    dueToday: number;
    critical: number;
  }> => {
    try {
      const response = await api.get('/api/gst/compliance/dashboard');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch compliance dashboard:', error);
      throw error;
    }
  },

  // Get compliance records
  getComplianceRecords: async (params: {
    status?: string;
    type?: string;
    priority?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{
    complianceRecords: GstCompliance[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> => {
    try {
      const response = await api.get('/api/gst/compliance', { params });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch compliance records:', error);
      throw error;
    }
  },

  // Create compliance record
  createComplianceRecord: async (complianceData: CreateComplianceRequest): Promise<{
    message: string;
    compliance: GstCompliance;
  }> => {
    try {
      const response = await api.post('/api/gst/compliance', complianceData);
      return response.data;
    } catch (error) {
      console.error('Failed to create compliance record:', error);
      throw error;
    }
  },

  // Update compliance status
  updateComplianceStatus: async (id: string, status: string, notes?: string): Promise<{
    message: string;
    compliance: GstCompliance;
  }> => {
    try {
      const response = await api.patch(`/api/gst/compliance/${id}/status`, {
        status,
        notes
      });
      return response.data;
    } catch (error) {
      console.error('Failed to update compliance status:', error);
      throw error;
    }
  },

  // ===== GST Validation =====

  // Validate GSTIN
  validateGstin: async (gstin: string): Promise<GstinValidationResponse> => {
    try {
      const response = await api.post('/api/gst/validate/gstin', { gstin });
      return response.data;
    } catch (error) {
      console.error('Failed to validate GSTIN:', error);
      throw error;
    }
  },

  // Validate PAN
  validatePan: async (pan: string): Promise<PanValidationResponse> => {
    try {
      const response = await api.post('/api/gst/validate/pan', { pan });
      return response.data;
    } catch (error) {
      console.error('Failed to validate PAN:', error);
      throw error;
    }
  },

  // ===== GST Utilities =====

  // Get state codes
  getStateCodes: async (): Promise<{ stateCodes: StateCode[] }> => {
    try {
      const response = await api.get('/api/gst/state-codes');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch state codes:', error);
      throw error;
    }
  },

  // Check inter-state supply
  checkInterstateSupply: async (sellerState: string, buyerState: string): Promise<InterstateCheckResponse> => {
    try {
      const response = await api.post('/api/gst/check-interstate', {
        sellerState,
        buyerState
      });
      return response.data;
    } catch (error) {
      console.error('Failed to check inter-state supply:', error);
      throw error;
    }
  },

  // ===== Legacy Methods (for backward compatibility) =====

  // Set default GST configuration
  setDefaultGstConfig: async (id: string): Promise<{ message: string }> => {
    try {
      const response = await api.patch(`/api/gst/${id}/set-default`);
      return response.data;
    } catch (error) {
      console.error('Failed to set default GST configuration:', error);
      throw error;
    }
  },

  // Get GST configurations by category
  getGstConfigsByCategory: async (category: string): Promise<{ configs: GstConfig[] }> => {
    try {
      const response = await api.get(`/api/gst/category/${category}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch GST configurations by category:', error);
      throw error;
    }
  },

  // Get default GST configurations
  getDefaultGstConfigs: async (): Promise<{ configs: GstConfig[] }> => {
    try {
      const response = await api.get('/api/gst/defaults/list');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch default GST configurations:', error);
      throw error;
    }
  },

  // Validate GST number and PAN (legacy)
  validateGst: async (validationData: GstValidationRequest): Promise<GstValidationResponse> => {
    try {
      const response = await api.post('/api/gst/validate', validationData);
      return response.data;
    } catch (error) {
      console.error('Failed to validate GST:', error);
      throw error;
    }
  },

  // Export GST report
  exportGstReport: async (params: {
    format: 'pdf' | 'excel' | 'csv';
    startDate?: string;
    endDate?: string;
  }): Promise<Blob> => {
    try {
      const response = await api.get('/api/reports/tax/export', {
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Failed to export GST report:', error);
      throw error;
    }
  }
};

export default gstService;
