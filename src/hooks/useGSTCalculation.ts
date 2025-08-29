import { useState, useCallback, useMemo } from 'react';
import { gstService } from '../services/gst-service';
import {
  GstConfig,
  GstCalculationInput,
  GstCalculationResult,
  GstCalculationSummary,
  BillItemGSTData
} from '../types';

export const useGSTCalculation = () => {
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationError, setCalculationError] = useState<string | null>(null);

  // Calculate GST for a single item
  const calculateGST = useCallback(async (input: GstCalculationInput): Promise<GstCalculationResult | null> => {
    try {
      setIsCalculating(true);
      setCalculationError(null);

      // Try API calculation first
      try {
        const result = await gstService.calculateGST(input);
        return result;
      } catch (apiError) {
        console.warn('API GST calculation failed, using local calculation:', apiError);
        
        // Fallback to local calculation
        const config = await gstService.getGSTConfig(input.gstConfigId);
        return calculateGSTLocal(input, config);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'GST calculation failed';
      setCalculationError(errorMessage);
      return null;
    } finally {
      setIsCalculating(false);
    }
  }, []);

  // Calculate GST for entire bill
  const calculateBillGST = useCallback(async (
    items: BillItemGSTData[],
    isInterState: boolean = false
  ): Promise<GstCalculationSummary | null> => {
    try {
      setIsCalculating(true);
      setCalculationError(null);

      // Try API calculation first
      try {
        const result = await gstService.calculateBillGST(
          items.map(item => ({
            amount: item.quantity * item.unitPrice,
            gstConfigId: item.gstConfigId,
            discountPercentage: item.discountPercentage
          })),
          isInterState
        );
        return result;
      } catch (apiError) {
        console.warn('API bill GST calculation failed, using local calculation:', apiError);
        
        // Fallback to local calculation
        return calculateBillGSTLocal(items, isInterState);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Bill GST calculation failed';
      setCalculationError(errorMessage);
      return null;
    } finally {
      setIsCalculating(false);
    }
  }, []);

  // Local GST calculation (fallback)
  const calculateGSTLocal = useCallback((input: GstCalculationInput, config: GstConfig): GstCalculationResult => {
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
      taxableValue,
      discountAmount,
      cgstAmount,
      sgstAmount,
      igstAmount,
      cessAmount,
      totalGstAmount,
      totalAmount,
      gstConfig: config
    };
  }, []);

  // Local bill GST calculation (fallback)
  const calculateBillGSTLocal = useCallback(async (
    items: BillItemGSTData[],
    isInterState: boolean
  ): Promise<GstCalculationSummary> => {
    let totalTaxableValue = 0;
    let totalDiscountAmount = 0;
    let totalCgstAmount = 0;
    let totalSgstAmount = 0;
    let totalIgstAmount = 0;
    let totalCessAmount = 0;
    let totalGstAmount = 0;

    // Calculate GST for each item
    for (const item of items) {
      try {
        const config = await gstService.getGSTConfig(item.gstConfigId);
        const itemAmount = item.quantity * item.unitPrice;
        const discountAmount = (itemAmount * item.discountPercentage) / 100;
        const taxableValue = itemAmount - discountAmount;

        totalTaxableValue += taxableValue;
        totalDiscountAmount += discountAmount;

        let itemGstAmount = 0;
        let itemCessAmount = 0;

        switch (config.gstType) {
          case 'cgst_sgst':
            if (!isInterState) {
              itemGstAmount = (taxableValue * (config.cgstRate + config.sgstRate)) / 100;
              totalCgstAmount += itemGstAmount / 2;
              totalSgstAmount += itemGstAmount / 2;
            } else {
              // For inter-state, use IGST equivalent
              const totalRate = config.cgstRate + config.sgstRate;
              itemGstAmount = (taxableValue * totalRate) / 100;
              totalIgstAmount += itemGstAmount;
            }
            break;
          case 'igst':
            itemGstAmount = (taxableValue * config.igstRate) / 100;
            totalIgstAmount += itemGstAmount;
            break;
          case 'exempt':
          case 'nil':
            itemGstAmount = 0;
            break;
        }

        if (config.cessRate > 0) {
          itemCessAmount = (taxableValue * config.cessRate) / 100;
          totalCessAmount += itemCessAmount;
        }

        totalGstAmount += itemGstAmount + itemCessAmount;
      } catch (error) {
        console.error('Error calculating GST for item:', item, error);
      }
    }

    const grandTotal = totalTaxableValue + totalGstAmount;

    return {
      totalTaxableValue,
      totalDiscountAmount,
      totalCgstAmount,
      totalSgstAmount,
      totalIgstAmount,
      totalCessAmount,
      totalGstAmount,
      grandTotal,
      isInterState,
      supplyType: isInterState ? 'inter_state' : 'intra_state'
    };
  }, []);

  // Validate GST number
  const validateGSTNumber = useCallback(async (gstNumber: string): Promise<{ isValid: boolean; message?: string }> => {
    try {
      const result = await gstService.validateGSTNumber(gstNumber);
      return result;
    } catch (error) {
      // Fallback to basic format validation
      const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
      const isValid = gstinRegex.test(gstNumber);
      return {
        isValid,
        message: isValid ? 'GST number format is valid' : 'Invalid GST number format'
      };
    }
  }, []);

  // Validate PAN number
  const validatePANNumber = useCallback(async (panNumber: string): Promise<{ isValid: boolean; message?: string }> => {
    try {
      const result = await gstService.validatePANNumber(panNumber);
      return result;
    } catch (error) {
      // Fallback to basic format validation
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
      const isValid = panRegex.test(panNumber);
      return {
        isValid,
        message: isValid ? 'PAN number format is valid' : 'Invalid PAN number format'
      };
    }
  }, []);

  // Check if supply is inter-state
  const checkInterStateSupply = useCallback(async (
    sellerState: string,
    buyerState: string
  ): Promise<{ isInterState: boolean; supplyType: 'intra_state' | 'inter_state' }> => {
    try {
      const result = await gstService.checkInterStateSupply(sellerState, buyerState);
      return result;
    } catch (error) {
      // Fallback to simple comparison
      const isInterState = sellerState !== buyerState;
      return {
        isInterState,
        supplyType: isInterState ? 'inter_state' : 'intra_state'
      };
    }
  }, []);

  // Get state codes
  const getStateCodes = useCallback(async (): Promise<Array<{ code: string; name: string }>> => {
    try {
      const result = await gstService.getStateCodes();
      return result;
    } catch (error) {
      // Fallback to common Indian states
      return [
        { code: '01', name: 'Jammu & Kashmir' },
        { code: '02', name: 'Himachal Pradesh' },
        { code: '03', name: 'Punjab' },
        { code: '04', name: 'Chandigarh' },
        { code: '05', name: 'Uttarakhand' },
        { code: '06', name: 'Haryana' },
        { code: '07', name: 'Delhi' },
        { code: '08', name: 'Rajasthan' },
        { code: '09', name: 'Uttar Pradesh' },
        { code: '10', name: 'Bihar' },
        { code: '11', name: 'Sikkim' },
        { code: '12', name: 'Arunachal Pradesh' },
        { code: '13', name: 'Nagaland' },
        { code: '14', name: 'Manipur' },
        { code: '15', name: 'Mizoram' },
        { code: '16', name: 'Tripura' },
        { code: '17', name: 'Meghalaya' },
        { code: '18', name: 'Assam' },
        { code: '19', name: 'West Bengal' },
        { code: '20', name: 'Jharkhand' },
        { code: '21', name: 'Odisha' },
        { code: '22', name: 'Chhattisgarh' },
        { code: '23', name: 'Madhya Pradesh' },
        { code: '24', name: 'Gujarat' },
        { code: '25', name: 'Daman & Diu' },
        { code: '26', name: 'Dadra & Nagar Haveli' },
        { code: '27', name: 'Maharashtra' },
        { code: '28', name: 'Andhra Pradesh' },
        { code: '29', name: 'Karnataka' },
        { code: '30', name: 'Goa' },
        { code: '31', name: 'Lakshadweep' },
        { code: '32', name: 'Kerala' },
        { code: '33', name: 'Tamil Nadu' },
        { code: '34', name: 'Puducherry' },
        { code: '35', name: 'Andaman & Nicobar Islands' },
        { code: '36', name: 'Telangana' },
        { code: '37', name: 'Andhra Pradesh (New)' }
      ];
    }
  }, []);

  // Clear calculation error
  const clearError = useCallback(() => {
    setCalculationError(null);
  }, []);

  return {
    // State
    isCalculating,
    calculationError,
    
    // Actions
    calculateGST,
    calculateBillGST,
    validateGSTNumber,
    validatePANNumber,
    checkInterStateSupply,
    getStateCodes,
    clearError,
    
    // Local calculation methods (for fallback)
    calculateGSTLocal,
    calculateBillGSTLocal
  };
};
