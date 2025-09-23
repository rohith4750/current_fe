import { useState, useCallback, useMemo, useEffect } from 'react';
import { gstService } from '../services/gst-service';
import { billServiceEnhanced } from '../services/bill-service-enhanced';
import {
  GSTConfigurationEnhanced,
  GSTCalculationInputEnhanced,
  GSTCalculationResultEnhanced,
  GstCalculationSummary,
  BillItemEnhanced,
  BillManagementError,
  BillManagementSuccess
} from '../types';

export const useGSTCalculationEnhanced = () => {
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationError, setCalculationError] = useState<BillManagementError | null>(null);
  const [calculationSuccess, setCalculationSuccess] = useState<BillManagementSuccess | null>(null);
  const [calculationHistory, setCalculationHistory] = useState<GSTCalculationResultEnhanced[]>([]);
  const [gstConfigs, setGstConfigs] = useState<GSTConfigurationEnhanced[]>([]);
  const [selectedConfig, setSelectedConfig] = useState<GSTConfigurationEnhanced | null>(null);
  const [calculationProgress, setCalculationProgress] = useState(0);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load GST configurations on mount
  useEffect(() => {
    const loadGSTConfigs = async () => {
      try {
        console.log('🔄 Loading GST configurations from backend...');
        const configs = await gstService.getGSTConfigsEnhanced();
        console.log('✅ GST configurations loaded successfully:', configs);
        setGstConfigs(configs);
        
        // Set default config if available
        const defaultConfig = configs.find(config => config.isDefault && config.isActive);
        if (defaultConfig) {
          console.log('🎯 Setting default GST config:', defaultConfig);
          setSelectedConfig(defaultConfig);
        } else {
          console.log('⚠️ No default GST config found');
        }
      } catch (error) {
        console.error('❌ Failed to load GST configurations:', error);
        setCalculationError({
          type: 'api',
          message: 'Failed to load GST configurations',
          details: error
        });
      }
    };

    loadGSTConfigs();
  }, []);

  // Enhanced GST calculation for single item
  const calculateGSTEnhanced = useCallback(async (
    input: GSTCalculationInputEnhanced
  ): Promise<GSTCalculationResultEnhanced | null> => {
    try {
      setIsCalculating(true);
      setCalculationError(null);
      setCalculationProgress(0);

      // Try enhanced API calculation first
      try {
        const result = await gstService.calculateGSTEnhanced(input);
        
        // Add to calculation history
        setCalculationHistory(prev => [result, ...prev.slice(0, 49)]); // Keep last 50 calculations
        
        setCalculationSuccess({
          type: 'gst_calculated',
          message: 'GST calculated successfully',
          data: result
        });

        return result;
      } catch (apiError) {
        console.warn('Enhanced API GST calculation failed, using local calculation:', apiError);
        
        // Fallback to local calculation
        const config = gstConfigs.find(c => c.id === input.gstConfigId) || selectedConfig;
        if (!config) {
          throw new Error('No GST configuration found');
        }

        const result = calculateGSTLocal(input, config);
        
        // Add to calculation history
        setCalculationHistory(prev => [result, ...prev.slice(0, 49)]);
        
        setCalculationSuccess({
          type: 'gst_calculated',
          message: 'GST calculated locally',
          data: result
        });

        return result;
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'GST calculation failed';
      setCalculationError({
        type: 'calculation',
        message: errorMessage,
        details: error
      });
      return null;
    } finally {
      setIsCalculating(false);
      setCalculationProgress(0);
    }
  }, [gstConfigs, selectedConfig]);

  // Enhanced bill GST calculation
  const calculateBillGSTEnhanced = useCallback(async (
    items: BillItemEnhanced[],
    isInterState: boolean = false,
    onProgress?: (progress: number) => void
  ): Promise<GstCalculationSummary | null> => {
    try {
      console.log('🔄 Starting bill GST calculation for', items.length, 'items, isInterState:', isInterState);
      setIsCalculating(true);
      setCalculationError(null);
      setCalculationProgress(0);

      // Try real-time calculation with progress tracking
      try {
        console.log('🔄 Attempting real-time GST calculation...');
        const result = await gstService.calculateGSTRealTime(
          items,
          isInterState,
          (progress) => {
            setCalculationProgress(progress);
            onProgress?.(progress);
          }
        );

        console.log('✅ Real-time GST calculation successful:', result);
        setCalculationSuccess({
          type: 'gst_calculated',
          message: 'Bill GST calculated successfully',
          data: result
        });

        return result;
      } catch (apiError) {
        console.warn('⚠️ Real-time GST calculation failed, using standard calculation:', apiError);
        
        // Fallback to standard enhanced calculation
        console.log('🔄 Attempting standard enhanced GST calculation...');
        const result = await gstService.calculateBillGSTEnhanced(items, isInterState);
        
        console.log('✅ Standard GST calculation successful:', result);
        setCalculationSuccess({
          type: 'gst_calculated',
          message: 'Bill GST calculated successfully',
          data: result
        });

        return result;
      }
    } catch (error) {
      console.error('❌ Bill GST calculation failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Bill GST calculation failed';
      setCalculationError({
        type: 'calculation',
        message: errorMessage,
        details: error
      });
      return null;
    } finally {
      setIsCalculating(false);
      setCalculationProgress(0);
    }
  }, []);

  // Local GST calculation (fallback)
  const calculateGSTLocal = useCallback((
    input: GSTCalculationInputEnhanced,
    config: GSTConfigurationEnhanced
  ): GSTCalculationResultEnhanced => {
    const { amount, discountPercentage = 0 } = input;
    const discountAmount = (amount * discountPercentage) / 100;
    const taxableValue = amount - discountAmount;

    let cgstAmount = 0;
    let sgstAmount = 0;
    let igstAmount = 0;
    let cessAmount = 0;
    let totalGstAmount = 0;

    switch (config.gstType) {
      case 'cgst_sgst':
        totalGstAmount = (taxableValue * (config.cgstRate + config.sgstRate)) / 100;
        cgstAmount = totalGstAmount / 2;
        sgstAmount = totalGstAmount / 2;
        break;
      case 'igst':
        totalGstAmount = (taxableValue * config.igstRate) / 100;
        igstAmount = totalGstAmount;
        break;
      case 'exempt':
      case 'nil':
        totalGstAmount = 0;
        break;
    }

    if (config.cessRate > 0) {
      cessAmount = (taxableValue * config.cessRate) / 100;
      totalGstAmount += cessAmount;
    }

    const totalAmount = taxableValue + totalGstAmount;

    return {
      itemId: input.itemId,
      stockItemId: input.stockItemId,
      hsnCode: input.hsnCode,
      sacCode: input.sacCode,
      taxableValue,
      discountAmount,
      cgstAmount,
      sgstAmount,
      igstAmount,
      cessAmount,
      totalGstAmount,
      totalAmount,
      gstConfig: config,
      calculationMethod: 'local',
      calculationTimestamp: new Date().toISOString()
    };
  }, []);

  // Enhanced GST validation
  const validateGSTNumberEnhanced = useCallback(async (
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
      const result = await gstService.validateGSTNumberEnhanced(gstNumber);
      return result;
    } catch (error) {
      console.error('GST validation failed:', error);
      // Fallback to basic format validation
      const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
      const isValid = gstinRegex.test(gstNumber);
      return {
        isValid,
        message: isValid ? 'GST number format is valid' : 'Invalid GST number format',
        stateCode: gstNumber.substring(0, 2),
        stateName: 'Unknown'
      };
    }
  }, []);

  const validatePANNumberEnhanced = useCallback(async (
    panNumber: string
  ): Promise<{
    isValid: boolean;
    message?: string;
    entityType?: string;
    name?: string;
    status?: string;
  }> => {
    try {
      const result = await gstService.validatePANNumberEnhanced(panNumber);
      return result;
    } catch (error) {
      console.error('PAN validation failed:', error);
      // Fallback to basic format validation
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
      const isValid = panRegex.test(panNumber);
      return {
        isValid,
        message: isValid ? 'PAN number format is valid' : 'Invalid PAN number format'
      };
    }
  }, []);

  // Enhanced interstate supply check
  const checkInterStateSupplyEnhanced = useCallback(async (
    sellerState: string,
    buyerState: string
  ): Promise<{
    isInterState: boolean;
    supplyType: 'intra_state' | 'inter_state';
    sellerStateName: string;
    buyerStateName: string;
    applicableTax: 'CGST_SGST' | 'IGST';
    taxRate: number;
  }> => {
    try {
      const result = await gstService.checkInterStateSupplyEnhanced(sellerState, buyerState);
      return result;
    } catch (error) {
      console.error('Interstate supply check failed:', error);
      // Fallback to simple comparison
      const isInterState = sellerState !== buyerState;
      return {
        isInterState,
        supplyType: isInterState ? 'inter_state' : 'intra_state',
        sellerStateName: 'Unknown',
        buyerStateName: 'Unknown',
        applicableTax: isInterState ? 'IGST' : 'CGST_SGST',
        taxRate: 0
      };
    }
  }, []);

  // Get enhanced state codes
  const getStateCodesEnhanced = useCallback(async (): Promise<Array<{
    code: string;
    name: string;
    isUnionTerritory: boolean;
    gstCode: string;
    region: string;
  }>> => {
    try {
      const result = await gstService.getStateCodesEnhanced();
      return result;
    } catch (error) {
      console.error('Failed to get enhanced state codes:', error);
      // Fallback to basic state codes
      const basicCodes = await gstService.getStateCodes();
      return basicCodes.map(code => ({
        ...code,
        isUnionTerritory: false,
        gstCode: code.code,
        region: 'Unknown'
      }));
    }
  }, []);

  // GST configuration management
  const createGSTConfig = useCallback(async (data: GSTConfigurationEnhanced): Promise<void> => {
    try {
      setIsCreating(true);
      const newConfig = await gstService.createGSTConfigEnhanced(data);
      setGstConfigs(prev => [...prev, newConfig]);
      
      setCalculationSuccess({
        type: 'config_saved',
        message: 'GST configuration created successfully',
        data: newConfig
      });
    } catch (error) {
      setCalculationError({
        type: 'api',
        message: 'Failed to create GST configuration',
        details: error
      });
    } finally {
      setIsCreating(false);
    }
  }, []);

  const updateGSTConfig = useCallback(async (
    id: string,
    data: Partial<GSTConfigurationEnhanced>
  ): Promise<void> => {
    try {
      setIsUpdating(true);
      const updatedConfig = await gstService.updateGSTConfigEnhanced(id, data);
      setGstConfigs(prev => prev.map(config => 
        config.id === id ? updatedConfig : config
      ));
      
      if (selectedConfig?.id === id) {
        setSelectedConfig(updatedConfig);
      }
      
      setCalculationSuccess({
        type: 'config_saved',
        message: 'GST configuration updated successfully',
        data: updatedConfig
      });
    } catch (error) {
      setCalculationError({
        type: 'api',
        message: 'Failed to update GST configuration',
        details: error
      });
    } finally {
      setIsUpdating(false);
    }
  }, [selectedConfig]);

  const deleteGSTConfig = useCallback(async (id: string): Promise<void> => {
    try {
      setIsDeleting(true);
      await gstService.deleteGSTConfig(id);
      setGstConfigs(prev => prev.filter(config => config.id !== id));
      
      if (selectedConfig?.id === id) {
        setSelectedConfig(null);
      }
      
      setCalculationSuccess({
        type: 'config_saved',
        message: 'GST configuration deleted successfully'
      });
    } catch (error) {
      setCalculationError({
        type: 'api',
        message: 'Failed to delete GST configuration',
        details: error
      });
    } finally {
      setIsDeleting(false);
    }
  }, [selectedConfig]);

  // Utility functions
  const selectGSTConfig = useCallback((config: GSTConfigurationEnhanced) => {
    setSelectedConfig(config);
  }, []);

  const clearError = useCallback(() => {
    setCalculationError(null);
  }, []);

  const clearSuccess = useCallback(() => {
    setCalculationSuccess(null);
  }, []);

  const clearCalculationHistory = useCallback(() => {
    setCalculationHistory([]);
  }, []);

  // Memoized values
  const activeConfigs = useMemo(() => 
    gstConfigs.filter(config => config.isActive),
    [gstConfigs]
  );

  const recommendedConfigs = useMemo(() => 
    gstConfigs.filter(config => config.isRecommended && config.isActive),
    [gstConfigs]
  );

  const mostUsedConfigs = useMemo(() => 
    gstConfigs
      .filter(config => config.isActive)
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, 5),
    [gstConfigs]
  );

  const categoryBreakdown = useMemo(() => 
    gstConfigs.reduce((acc, config) => {
      acc[config.category] = (acc[config.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    [gstConfigs]
  );

  return {
    // State
    isCalculating,
    calculationError,
    calculationSuccess,
    calculationHistory,
    gstConfigs,
    selectedConfig,
    calculationProgress,
    isCreating,
    isUpdating,
    isDeleting,
    activeConfigs,
    recommendedConfigs,
    mostUsedConfigs,
    categoryBreakdown,
    
    // Actions
    calculateGSTEnhanced,
    calculateBillGSTEnhanced,
    validateGSTNumberEnhanced,
    validatePANNumberEnhanced,
    checkInterStateSupplyEnhanced,
    getStateCodesEnhanced,
    createGSTConfig,
    updateGSTConfig,
    deleteGSTConfig,
    selectGSTConfig,
    clearError,
    clearSuccess,
    clearCalculationHistory,
    
    // Local calculation methods (for fallback)
    calculateGSTLocal
  };
};
