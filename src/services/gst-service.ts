import api from './api';
import {
  GstConfig,
  CreateGstConfigData,
  UpdateGstConfigData,
  GstCalculationInput,
  GstCalculationResult,
  GstCalculationSummary
} from '../types';

export const gstService = {
  // GST Configuration Management
  getGSTConfigs: async (): Promise<GstConfig[]> => {
    const response = await api.get('/gst/configs');
    return response.data;
  },

  getGSTConfig: async (id: string): Promise<GstConfig> => {
    const response = await api.get(`/gst/configs/${id}`);
    return response.data;
  },

  createGSTConfig: async (data: CreateGstConfigData): Promise<GstConfig> => {
    const response = await api.post('/gst/configs', data);
    return response.data;
  },

  updateGSTConfig: async (id: string, data: UpdateGstConfigData): Promise<GstConfig> => {
    const response = await api.put(`/gst/configs/${id}`, data);
    return response.data;
  },

  deleteGSTConfig: async (id: string): Promise<void> => {
    await api.delete(`/gst/configs/${id}`);
  },

  // GST Calculation
  calculateGST: async (input: GstCalculationInput): Promise<GstCalculationResult> => {
    const response = await api.post('/gst/calculate', input);
    return response.data;
  },

  calculateBillGST: async (items: Array<{
    amount: number;
    gstConfigId: string;
    discountPercentage?: number;
  }>, isInterState: boolean = false): Promise<GstCalculationSummary> => {
    const response = await api.post('/gst/calculate-bill', { items, isInterState });
    return response.data;
  },

  // GST Validation
  validateGSTNumber: async (gstNumber: string): Promise<{ isValid: boolean; message?: string }> => {
    const response = await api.post('/gst/validate', { gstNumber });
    return response.data;
  },

  validatePANNumber: async (panNumber: string): Promise<{ isValid: boolean; message?: string }> => {
    const response = await api.post('/gst/validate-pan', { panNumber });
    return response.data;
  },

  // GST Utilities
  getStateCodes: async (): Promise<Array<{ code: string; name: string }>> => {
    const response = await api.get('/gst/state-codes');
    return response.data;
  },

  checkInterStateSupply: async (sellerState: string, buyerState: string): Promise<{
    isInterState: boolean;
    supplyType: 'intra_state' | 'inter_state';
  }> => {
    const response = await api.post('/gst/check-interstate', { sellerState, buyerState });
    return response.data;
  },

  // Local GST Calculation (fallback when API is not available)
  calculateGSTLocal: (amount: number, gstRate: number, discountPercentage: number = 0): {
    taxableValue: number;
    discountAmount: number;
    gstAmount: number;
    totalAmount: number;
  } => {
    const discountAmount = (amount * discountPercentage) / 100;
    const taxableValue = amount - discountAmount;
    const gstAmount = (taxableValue * gstRate) / 100;
    const totalAmount = taxableValue + gstAmount;

    return {
      taxableValue,
      discountAmount,
      gstAmount,
      totalAmount
    };
  },

  // Calculate CGST and SGST for intra-state supply
  calculateCGSTSGST: (amount: number, gstRate: number, discountPercentage: number = 0): {
    taxableValue: number;
    discountAmount: number;
    cgstAmount: number;
    sgstAmount: number;
    totalAmount: number;
  } => {
    const { taxableValue, discountAmount, gstAmount, totalAmount } = gstService.calculateGSTLocal(amount, gstRate, discountPercentage);
    const cgstAmount = gstAmount / 2;
    const sgstAmount = gstAmount / 2;

    return {
      taxableValue,
      discountAmount,
      cgstAmount,
      sgstAmount,
      totalAmount
    };
  },

  // Calculate IGST for inter-state supply
  calculateIGST: (amount: number, gstRate: number, discountPercentage: number = 0): {
    taxableValue: number;
    discountAmount: number;
    igstAmount: number;
    totalAmount: number;
  } => {
    const { taxableValue, discountAmount, gstAmount, totalAmount } = gstService.calculateGSTLocal(amount, gstRate, discountPercentage);

    return {
      taxableValue,
      discountAmount,
      igstAmount: gstAmount,
      totalAmount
    };
  }
};
