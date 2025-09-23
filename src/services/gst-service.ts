import api from "./api";
import {
  GstConfig,
  CreateGstConfigData,
  UpdateGstConfigData,
  GstCalculationInput,
  GstCalculationResult,
  GstCalculationSummary,
  GSTConfigurationEnhanced,
  GSTCalculationInputEnhanced,
  GSTCalculationResultEnhanced,
  BillItemEnhanced,
  GSTConfigAPIResponse,
  BillAPIResponse,
} from "../types";

export const gstService = {
  // Enhanced GST Configuration Management
  getGSTConfigs: async (): Promise<GstConfig[]> => {
    const response = await api.get("/gst/configs");
    return response.data;
  },

  getGSTConfigsEnhanced: async (): Promise<GSTConfigurationEnhanced[]> => {
    try {
      const response = await api.get("/gst/configs/enhanced");
      return response.data;
    } catch (error) {
      console.warn(
        "Enhanced GST configs not available, falling back to basic configs"
      );
      const basicConfigs = await gstService.getGSTConfigs();
      return basicConfigs.map((config) => ({
        ...config,
        usageCount: 0,
        isRecommended: false,
        applicableItems: [],
      }));
    }
  },

  getGSTConfig: async (id: string): Promise<GstConfig> => {
    const response = await api.get(`/gst/configs/${id}`);
    return response.data;
  },

  getGSTConfigEnhanced: async (
    id: string
  ): Promise<GSTConfigurationEnhanced> => {
    try {
      const response = await api.get(`/gst/configs/${id}/enhanced`);
      return response.data;
    } catch (error) {
      console.warn(
        "Enhanced GST config not available, falling back to basic config"
      );
      const basicConfig = await gstService.getGSTConfig(id);
      return {
        ...basicConfig,
        usageCount: 0,
        isRecommended: false,
        applicableItems: [],
      };
    }
  },

  createGSTConfig: async (data: CreateGstConfigData): Promise<GstConfig> => {
    const response = await api.post("/gst/configs", data);
    return response.data;
  },

  createGSTConfigEnhanced: async (
    data: GSTConfigurationEnhanced
  ): Promise<GSTConfigurationEnhanced> => {
    try {
      const response = await api.post("/gst/configs/enhanced", data);
      return response.data;
    } catch (error) {
      console.warn(
        "Enhanced GST config creation not available, falling back to basic creation"
      );
      const basicConfig = await gstService.createGSTConfig(data);
      return {
        ...basicConfig,
        usageCount: 0,
        isRecommended: false,
        applicableItems: [],
      };
    }
  },

  updateGSTConfig: async (
    id: string,
    data: UpdateGstConfigData
  ): Promise<GstConfig> => {
    const response = await api.put(`/gst/configs/${id}`, data);
    return response.data;
  },

  updateGSTConfigEnhanced: async (
    id: string,
    data: Partial<GSTConfigurationEnhanced>
  ): Promise<GSTConfigurationEnhanced> => {
    try {
      const response = await api.put(`/gst/configs/${id}/enhanced`, data);
      return response.data;
    } catch (error) {
      console.warn(
        "Enhanced GST config update not available, falling back to basic update"
      );
      const basicConfig = await gstService.updateGSTConfig(id, data);
      return {
        ...basicConfig,
        usageCount: 0,
        isRecommended: false,
        applicableItems: [],
      };
    }
  },

  deleteGSTConfig: async (id: string): Promise<void> => {
    await api.delete(`/gst/configs/${id}`);
  },

  // Get GST Configuration with Analytics
  getGSTConfigAnalytics: async (): Promise<{
    totalConfigs: number;
    activeConfigs: number;
    mostUsedConfigs: GSTConfigurationEnhanced[];
    recommendedConfigs: GSTConfigurationEnhanced[];
    categoryBreakdown: Record<string, number>;
  }> => {
    try {
      const response = await api.get("/gst/configs/analytics");
      return response.data;
    } catch (error) {
      console.warn("GST analytics not available, returning basic data");
      const configs = await gstService.getGSTConfigsEnhanced();
      return {
        totalConfigs: configs.length,
        activeConfigs: configs.filter((c) => c.isActive).length,
        mostUsedConfigs: configs
          .sort((a, b) => b.usageCount - a.usageCount)
          .slice(0, 5),
        recommendedConfigs: configs.filter((c) => c.isRecommended),
        categoryBreakdown: configs.reduce((acc, config) => {
          acc[config.category] = (acc[config.category] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
      };
    }
  },

  // Enhanced GST Calculation
  calculateGST: async (
    input: GstCalculationInput
  ): Promise<GstCalculationResult> => {
    const response = await api.post("/gst/calculate", input);
    return response.data;
  },

  calculateGSTEnhanced: async (
    input: GSTCalculationInputEnhanced
  ): Promise<GSTCalculationResultEnhanced> => {
    try {
      const response = await api.post("/gst/calculate/enhanced", input);
      return response.data;
    } catch (error) {
      console.warn(
        "Enhanced GST calculation not available, falling back to basic calculation"
      );
      const basicResult = await gstService.calculateGST(input);
      return {
        ...basicResult,
        itemId: input.itemId,
        stockItemId: input.stockItemId,
        hsnCode: input.hsnCode,
        sacCode: input.sacCode,
        calculationMethod: "local",
        calculationTimestamp: new Date().toISOString(),
      };
    }
  },

  calculateBillGST: async (
    items: Array<{
      amount: number;
      gstConfigId: string;
      discountPercentage?: number;
    }>,
    isInterState: boolean = false
  ): Promise<GstCalculationSummary> => {
    const response = await api.post("/gst/calculate-bill", {
      items,
      isInterState,
    });
    return response.data;
  },

  calculateBillGSTEnhanced: async (
    items: BillItemEnhanced[],
    isInterState: boolean = false
  ): Promise<GstCalculationSummary> => {
    try {
      const response = await api.post("/gst/calculate-bill/enhanced", {
        items: items.map((item) => ({
          itemId: item.id,
          stockItemId: item.stockItemId,
          amount: item.quantity * item.unitPrice,
          gstConfigId: item.gstConfigId,
          discountPercentage: item.discountPercentage,
          hsnCode: item.hsnCode,
          sacCode: item.sacCode,
        })),
        isInterState,
      });
      return response.data;
    } catch (error) {
      console.warn(
        "Enhanced bill GST calculation not available, falling back to basic calculation"
      );
      return gstService.calculateBillGST(
        items.map((item) => ({
          amount: item.quantity * item.unitPrice,
          gstConfigId: item.gstConfigId,
          discountPercentage: item.discountPercentage,
        })),
        isInterState
      );
    }
  },

  // Real-time GST Calculation
  calculateGSTRealTime: async (
    items: BillItemEnhanced[],
    isInterState: boolean,
    onProgress?: (progress: number) => void
  ): Promise<GstCalculationSummary> => {
    try {
      const response = await api.post(
        "/gst/calculate/realtime",
        {
          items: items.map((item) => ({
            itemId: item.id,
            stockItemId: item.stockItemId,
            amount: item.quantity * item.unitPrice,
            gstConfigId: item.gstConfigId,
            discountPercentage: item.discountPercentage,
            hsnCode: item.hsnCode,
            sacCode: item.sacCode,
          })),
          isInterState,
        },
        {
          onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
              const progress = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              onProgress(progress);
            }
          },
        }
      );
      return response.data;
    } catch (error) {
      console.warn(
        "Real-time GST calculation not available, falling back to standard calculation"
      );
      return gstService.calculateBillGSTEnhanced(items, isInterState);
    }
  },

  // Enhanced GST Validation
  validateGSTNumber: async (
    gstNumber: string
  ): Promise<{ isValid: boolean; message?: string }> => {
    const response = await api.post("/gst/validate", { gstNumber });
    return response.data;
  },

  validateGSTNumberEnhanced: async (
    gstNumber: string
  ): Promise<{
    isValid: boolean;
    message?: string;
    stateCode?: string;
    stateName?: string;
    businessType?: string;
    registrationDate?: string;
    status?: string;
  }> => {
    try {
      const response = await api.post("/gst/validate/enhanced", { gstNumber });
      return response.data;
    } catch (error) {
      console.warn(
        "Enhanced GST validation not available, falling back to basic validation"
      );
      const basicResult = await gstService.validateGSTNumber(gstNumber);
      return {
        ...basicResult,
        stateCode: gstNumber.substring(0, 2),
        stateName: "Unknown",
      };
    }
  },

  validatePANNumber: async (
    panNumber: string
  ): Promise<{ isValid: boolean; message?: string }> => {
    const response = await api.post("/gst/validate-pan", { panNumber });
    return response.data;
  },

  validatePANNumberEnhanced: async (
    panNumber: string
  ): Promise<{
    isValid: boolean;
    message?: string;
    entityType?: string;
    name?: string;
    status?: string;
  }> => {
    try {
      const response = await api.post("/gst/validate-pan/enhanced", {
        panNumber,
      });
      return response.data;
    } catch (error) {
      console.warn(
        "Enhanced PAN validation not available, falling back to basic validation"
      );
      return gstService.validatePANNumber(panNumber);
    }
  },

  // Batch Validation
  validateGSTNumbersBatch: async (
    gstNumbers: string[]
  ): Promise<
    Array<{
      gstNumber: string;
      isValid: boolean;
      message?: string;
      stateCode?: string;
      stateName?: string;
    }>
  > => {
    try {
      const response = await api.post("/gst/validate/batch", { gstNumbers });
      return response.data;
    } catch (error) {
      console.warn(
        "Batch GST validation not available, falling back to individual validation"
      );
      const results = await Promise.all(
        gstNumbers.map(async (gstNumber) => {
          const result = await gstService.validateGSTNumber(gstNumber);
          return {
            gstNumber,
            ...result,
            stateCode: gstNumber.substring(0, 2),
            stateName: "Unknown",
          };
        })
      );
      return results;
    }
  },

  // Enhanced GST Utilities
  getStateCodes: async (): Promise<Array<{ code: string; name: string }>> => {
    const response = await api.get("/gst/state-codes");
    return response.data;
  },

  getStateCodesEnhanced: async (): Promise<
    Array<{
      code: string;
      name: string;
      isUnionTerritory: boolean;
      gstCode: string;
      region: string;
    }>
  > => {
    try {
      const response = await api.get("/gst/state-codes/enhanced");
      return response.data;
    } catch (error) {
      console.warn(
        "Enhanced state codes not available, falling back to basic state codes"
      );
      const basicCodes = await gstService.getStateCodes();
      return basicCodes.map((code: { code: string; name: string }) => ({
        ...code,
        isUnionTerritory: false,
        gstCode: code.code,
        region: "Unknown",
      }));
    }
  },

  checkInterStateSupply: async (
    sellerState: string,
    buyerState: string
  ): Promise<{
    isInterState: boolean;
    supplyType: "intra_state" | "inter_state";
  }> => {
    const response = await api.post("/gst/check-interstate", {
      sellerState,
      buyerState,
    });
    return response.data;
  },

  checkInterStateSupplyEnhanced: async (
    sellerState: string,
    buyerState: string
  ): Promise<{
    isInterState: boolean;
    supplyType: "intra_state" | "inter_state";
    sellerStateName: string;
    buyerStateName: string;
    applicableTax: "CGST_SGST" | "IGST";
    taxRate: number;
  }> => {
    try {
      const response = await api.post("/gst/check-interstate/enhanced", {
        sellerState,
        buyerState,
      });
      return response.data;
    } catch (error) {
      console.warn(
        "Enhanced interstate check not available, falling back to basic check"
      );
      const basicResult = await gstService.checkInterStateSupply(
        sellerState,
        buyerState
      );
      return {
        ...basicResult,
        sellerStateName: "Unknown",
        buyerStateName: "Unknown",
        applicableTax: basicResult.isInterState ? "IGST" : "CGST_SGST",
        taxRate: 0,
      };
    }
  },

  // E-Invoice and Compliance
  generateEInvoice: async (
    billData: any
  ): Promise<{
    irn: string;
    qrCode: string;
    ackNumber: string;
    ackDate: string;
    status: "success" | "failed";
    errorMessage?: string;
  }> => {
    try {
      const response = await api.post("/gst/e-invoice/generate", billData);
      return response.data;
    } catch (error) {
      console.error("E-invoice generation failed:", error);
      throw error;
    }
  },

  validateEInvoice: async (
    irn: string
  ): Promise<{
    isValid: boolean;
    status: string;
    message?: string;
  }> => {
    try {
      const response = await api.get(`/gst/e-invoice/validate/${irn}`);
      return response.data;
    } catch (error) {
      console.error("E-invoice validation failed:", error);
      throw error;
    }
  },

  // GST Reports and Analytics
  getGSTReports: async (params: {
    startDate: string;
    endDate: string;
    reportType: "sales" | "purchase" | "gstr1" | "gstr3b";
  }): Promise<any> => {
    try {
      const response = await api.get("/gst/reports", { params });
      return response.data;
    } catch (error) {
      console.error("GST reports generation failed:", error);
      throw error;
    }
  },

  getGSTAnalytics: async (): Promise<{
    totalGSTCollected: number;
    totalGSTPaid: number;
    netGSTLiability: number;
    monthlyBreakdown: Array<{
      month: string;
      gstCollected: number;
      gstPaid: number;
      netLiability: number;
    }>;
    categoryBreakdown: Record<string, number>;
  }> => {
    try {
      const response = await api.get("/gst/analytics");
      return response.data;
    } catch (error) {
      console.warn("GST analytics not available, returning empty data");
      return {
        totalGSTCollected: 0,
        totalGSTPaid: 0,
        netGSTLiability: 0,
        monthlyBreakdown: [],
        categoryBreakdown: {},
      };
    }
  },

  // Local GST Calculation (fallback when API is not available)
  calculateGSTLocal: (
    amount: number,
    gstRate: number,
    discountPercentage: number = 0
  ): {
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
      totalAmount,
    };
  },

  // Calculate CGST and SGST for intra-state supply
  calculateCGSTSGST: (
    amount: number,
    gstRate: number,
    discountPercentage: number = 0
  ): {
    taxableValue: number;
    discountAmount: number;
    cgstAmount: number;
    sgstAmount: number;
    totalAmount: number;
  } => {
    const { taxableValue, discountAmount, gstAmount, totalAmount } =
      gstService.calculateGSTLocal(amount, gstRate, discountPercentage);
    const cgstAmount = gstAmount / 2;
    const sgstAmount = gstAmount / 2;

    return {
      taxableValue,
      discountAmount,
      cgstAmount,
      sgstAmount,
      totalAmount,
    };
  },

  // Calculate IGST for inter-state supply
  calculateIGST: (
    amount: number,
    gstRate: number,
    discountPercentage: number = 0
  ): {
    taxableValue: number;
    discountAmount: number;
    igstAmount: number;
    totalAmount: number;
  } => {
    const { taxableValue, discountAmount, gstAmount, totalAmount } =
      gstService.calculateGSTLocal(amount, gstRate, discountPercentage);

    return {
      taxableValue,
      discountAmount,
      igstAmount: gstAmount,
      totalAmount,
    };
  },

  // GST Statistics
  getGSTStats: async (): Promise<{
    totalSales: number;
    totalGst: number;
    pendingReturns: number;
  }> => {
    try {
      const response = await api.get("/gst/stats");
      return response.data;
    } catch (error) {
      console.warn("GST stats not available, using default values");
      return {
        totalSales: 0,
        totalGst: 0,
        pendingReturns: 0
      };
    }
  },

  // Additional methods for enhanced functionality
  getEnhancedGstConfigs: async (): Promise<{ configs: GSTConfigurationEnhanced[] }> => {
    try {
      const configs = await gstService.getGSTConfigsEnhanced();
      return { configs };
    } catch (error) {
      console.error('Failed to get enhanced GST configs:', error);
      return { configs: [] };
    }
  },

  getStateCodesWithWrapper: async (): Promise<{ stateCodes: Array<{ code: string; name: string }> }> => {
    try {
      const response = await api.get("/gst/state-codes");
      return response.data;
    } catch (error) {
      console.error('Failed to get state codes:', error);
      // Return mock data for development
      return {
        stateCodes: [
          { code: "27", name: "Maharashtra" },
          { code: "07", name: "Delhi" },
          { code: "33", name: "Tamil Nadu" },
          { code: "09", name: "Gujarat" },
          { code: "29", name: "Karnataka" }
        ]
      };
    }
  },

  getComplianceRecords: async (params: { limit?: number }): Promise<{ complianceRecords: any[] }> => {
    try {
      const response = await api.get("/gst/compliance", { params });
      return response.data;
    } catch (error) {
      console.error('Failed to get compliance records:', error);
      return { complianceRecords: [] };
    }
  },

  validateGstin: async (gstin: string): Promise<any> => {
    try {
      const response = await api.post("/gst/validate-gstin", { gstin });
      return response.data;
    } catch (error) {
      console.error('Failed to validate GSTIN:', error);
      return { isValid: false, gstin, error: 'Validation failed' };
    }
  },

  calculateGst: async (request: any): Promise<{ calculation: GstCalculationResult }> => {
    try {
      const response = await api.post("/gst/calculate", request);
      return response.data;
    } catch (error) {
      console.error('Failed to calculate GST:', error);
      throw error;
    }
  },

  generateEInvoiceWithWrapper: async (request: any): Promise<{ eInvoice: any }> => {
    try {
      const response = await api.post("/gst/e-invoice", request);
      return response.data;
    } catch (error) {
      console.error('Failed to generate E-Invoice:', error);
      throw error;
    }
  },

  getGstConfigurations: async (): Promise<{ configurations: any[] }> => {
    try {
      const response = await api.get("/gst/configurations");
      return response.data;
    } catch (error) {
      console.error('Failed to get GST configurations:', error);
      return { configurations: [] };
    }
  },

  deleteEnhancedGstConfig: async (id: string): Promise<void> => {
    try {
      await api.delete(`/gst/configs/enhanced/${id}`);
    } catch (error) {
      console.error('Failed to delete enhanced GST config:', error);
      throw error;
    }
  },

  updateEnhancedGstConfig: async (id: string, data: any): Promise<void> => {
    try {
      await api.put(`/gst/configs/enhanced/${id}`, data);
    } catch (error) {
      console.error('Failed to update enhanced GST config:', error);
      throw error;
    }
  },

  createEnhancedGstConfig: async (data: any): Promise<void> => {
    try {
      await api.post("/gst/configs/enhanced", data);
    } catch (error) {
      console.error('Failed to create enhanced GST config:', error);
      throw error;
    }
  },

  generateGstr1Report: async (startDate: string, endDate: string): Promise<any> => {
    try {
      const response = await api.post("/gst/reports/gstr1", { startDate, endDate });
      return response.data;
    } catch (error) {
      console.error('Failed to generate GSTR1 report:', error);
      throw error;
    }
  },

  generateGstr3bReport: async (startDate: string, endDate: string): Promise<any> => {
    try {
      const response = await api.post("/gst/reports/gstr3b", { startDate, endDate });
      return response.data;
    } catch (error) {
      console.error('Failed to generate GSTR3B report:', error);
      throw error;
    }
  },

  generateGstr9Report: async (year: string): Promise<any> => {
    try {
      const response = await api.post("/gst/reports/gstr9", { year });
      return response.data;
    } catch (error) {
      console.error('Failed to generate GSTR9 report:', error);
      throw error;
    }
  }
};
