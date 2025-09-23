import { useState, useCallback, useMemo, useEffect } from 'react';
import { billServiceEnhanced } from '../services/bill-service-enhanced';
import { gstService } from '../services/gst-service';
import { useGSTCalculationEnhanced } from './useGSTCalculationEnhanced';
import {
  BillManagementState,
  QuickBillEnhanced,
  NormalBillEnhanced,
  BillItemEnhanced,
  GSTConfigurationEnhanced,
  CustomerEnhanced,
  StockItem,
  BillFormValidation,
  BillManagementError,
  BillManagementSuccess,
  CreateQuickBillEnhancedData,
  CreateNormalBillEnhancedData,
  GstCalculationSummary,
  PaymentStatusEnhanced,
  PaymentMode
} from '../types';

export const useBillManagement = () => {
  // GST calculation hook
  const {
    calculateBillGSTEnhanced,
    validateGSTNumberEnhanced,
    checkInterStateSupplyEnhanced,
    gstConfigs: backendGstConfigs,
    selectedConfig,
    isCalculating: isCalculatingGST,
    calculationError: gstError,
    clearError: clearGSTError
  } = useGSTCalculationEnhanced();

  // State management
  const [state, setState] = useState<BillManagementState>({
    quickBill: {
      formData: {
        customerName: '',
        customerPhone: '',
        customerEmail: '',
        customerAddress: '',
        items: [],
        paymentMode: 'cash',
        paymentStatus: 'pending',
        discountAmount: 0,
        notes: '',
        gstData: {
          isGstInvoice: false,
          businessGstin: '',
          customerGstin: '',
          businessState: '27', // Default to Maharashtra
          customerState: '27',
          isInterState: false,
          isReverseCharge: false,
          placeOfSupply: '27',
          ecommerceOperator: false,
          gstSummary: {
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
          }
        },
        paymentData: {
          paymentMode: 'cash',
          paymentStatus: 'pending',
          paidAmount: 0,
          balanceAmount: 0,
          paymentHistory: []
        }
      },
      isSubmitting: false,
      validationErrors: {
        customer: {},
        items: {},
        gst: {},
        payment: {}
      },
      gstCalculation: null,
      isCalculatingGST: false
    },
    normalBill: {
      formData: {
        customerId: '',
        items: [],
        paymentMode: 'cash',
        paymentStatus: 'pending',
        discountAmount: 0,
        notes: '',
        terms: '',
        billDate: new Date().toISOString().split('T')[0],
        dueDate: '',
        gstData: {
          isGstInvoice: false,
          businessGstin: '',
          customerGstin: '',
          businessState: '27',
          customerState: '27',
          isInterState: false,
          isReverseCharge: false,
          placeOfSupply: '27',
          ecommerceOperator: false,
          gstSummary: {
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
          }
        },
        paymentData: {
          paymentMode: 'cash',
          paymentStatus: 'pending',
          paidAmount: 0,
          balanceAmount: 0,
          paymentHistory: []
        }
      },
      isSubmitting: false,
      validationErrors: {
        customer: {},
        items: {},
        gst: {},
        payment: {}
      },
      gstCalculation: null,
      isCalculatingGST: false,
      isEditing: false
    },
    gstConfigs: {
      configs: [],
      selectedConfig: null,
      isCreating: false,
      isUpdating: false,
      isDeleting: false
    },
    ui: {
      showGSTPanel: false,
      showAdvancedSettings: false,
      activeTab: 'quick',
      selectedCustomer: null,
      selectedStockItems: []
    }
  });

  // Update quick bill form data
  const updateQuickBill = useCallback((updates: Partial<QuickBillEnhanced>) => {
    setState(prev => ({
      ...prev,
      quickBill: {
        ...prev.quickBill,
        formData: {
          ...prev.quickBill.formData,
          ...updates
        }
      }
    }));
  }, []);

  // Update normal bill form data
  const updateNormalBill = useCallback((updates: Partial<NormalBillEnhanced>) => {
    setState(prev => ({
      ...prev,
      normalBill: {
        ...prev.normalBill,
        formData: {
          ...prev.normalBill.formData,
          ...updates
        }
      }
    }));
  }, []);

  // Add item to quick bill
  const addQuickBillItem = useCallback((item: BillItemEnhanced) => {
    setState(prev => ({
      ...prev,
      quickBill: {
        ...prev.quickBill,
        formData: {
          ...prev.quickBill.formData,
          items: [...prev.quickBill.formData.items, item]
        }
      }
    }));
  }, []);

  // Add item to normal bill
  const addNormalBillItem = useCallback((item: BillItemEnhanced) => {
    setState(prev => ({
      ...prev,
      normalBill: {
        ...prev.normalBill,
        formData: {
          ...prev.normalBill.formData,
          items: [...prev.normalBill.formData.items, item]
        }
      }
    }));
  }, []);

  // Update bill item
  const updateBillItem = useCallback((
    type: 'quick' | 'normal',
    itemId: string,
    updates: Partial<BillItemEnhanced>
  ) => {
    setState(prev => {
      const billKey = type === 'quick' ? 'quickBill' : 'normalBill';
      return {
        ...prev,
        [billKey]: {
          ...prev[billKey],
          formData: {
            ...prev[billKey].formData,
            items: prev[billKey].formData.items.map(item =>
              item.id === itemId ? { ...item, ...updates } : item
            )
          }
        }
      };
    });
  }, []);

  // Remove bill item
  const removeBillItem = useCallback((
    type: 'quick' | 'normal',
    itemId: string
  ) => {
    setState(prev => {
      const billKey = type === 'quick' ? 'quickBill' : 'normalBill';
      return {
        ...prev,
        [billKey]: {
          ...prev[billKey],
          formData: {
            ...prev[billKey].formData,
            items: prev[billKey].formData.items.filter(item => item.id !== itemId)
          }
        }
      };
    });
  }, []);

  // Calculate GST for current bill
  const calculateGST = useCallback(async (
    type: 'quick' | 'normal',
    isInterState: boolean
  ) => {
    const billKey = type === 'quick' ? 'quickBill' : 'normalBill';
    const items = state[billKey].formData.items;

    if (items.length === 0) {
      return;
    }

    setState(prev => ({
      ...prev,
      [billKey]: {
        ...prev[billKey],
        isCalculatingGST: true
      }
    }));

    try {
      const gstSummary = await calculateBillGSTEnhanced(items, isInterState);
      
      if (gstSummary) {
        setState(prev => ({
          ...prev,
          [billKey]: {
            ...prev[billKey],
            gstCalculation: gstSummary,
            formData: {
              ...prev[billKey].formData,
              gstData: {
                ...prev[billKey].formData.gstData,
                gstSummary,
                isInterState
              }
            }
          }
        }));
      }
    } catch (error) {
      console.error('GST calculation failed:', error);
    } finally {
      setState(prev => ({
        ...prev,
        [billKey]: {
          ...prev[billKey],
          isCalculatingGST: false
        }
      }));
    }
  }, [state.quickBill.formData.items, state.normalBill.formData.items, calculateBillGSTEnhanced]);

  // Submit quick bill
  const submitQuickBill = useCallback(async () => {
    setState(prev => ({
      ...prev,
      quickBill: {
        ...prev.quickBill,
        isSubmitting: true,
        validationErrors: {
          customer: {},
          items: {},
          gst: {},
          payment: {}
        }
      }
    }));

    try {
      // Validate form
      const validation = validateForm('quick');
      if (Object.keys(validation).length > 0) {
        setState(prev => ({
          ...prev,
          quickBill: {
            ...prev.quickBill,
            validationErrors: validation,
            isSubmitting: false
          }
        }));
        return;
      }

      // Prepare data for submission
      const billData: CreateQuickBillEnhancedData = {
        customerName: state.quickBill.formData.customerName,
        customerPhone: state.quickBill.formData.customerPhone,
        customerEmail: state.quickBill.formData.customerEmail,
        customerAddress: state.quickBill.formData.customerAddress,
        customerGstin: state.quickBill.formData.gstData.customerGstin,
        customerPan: '',
        items: state.quickBill.formData.items.map(item => ({
          stockItemId: item.stockItemId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          gstConfigId: item.gstConfigId,
          discountPercentage: item.discountPercentage,
          hsnCode: item.hsnCode,
          sacCode: item.sacCode
        })),
        gstSettings: {
          isGstInvoice: state.quickBill.formData.gstData.isGstInvoice,
          businessState: state.quickBill.formData.gstData.businessState,
          customerState: state.quickBill.formData.gstData.customerState,
          placeOfSupply: state.quickBill.formData.gstData.placeOfSupply,
          reverseCharge: state.quickBill.formData.gstData.isReverseCharge,
          ecommerceOperator: state.quickBill.formData.gstData.ecommerceOperator,
          businessGstin: state.quickBill.formData.gstData.businessGstin,
          businessPan: ''
        },
        paymentSettings: {
          paymentMode: state.quickBill.formData.paymentData.paymentMode,
          paymentStatus: state.quickBill.formData.paymentData.paymentStatus,
          paidAmount: state.quickBill.formData.paymentData.paidAmount,
          creditAmount: state.quickBill.formData.paymentData.creditAmount,
          creditDueDate: state.quickBill.formData.paymentData.creditDueDate,
          paymentReference: '',
          paymentNotes: ''
        },
        notes: state.quickBill.formData.notes
      };

      // Submit to API
      console.log('📤 Sending bill data to API:', billData);
      const result = await billServiceEnhanced.createQuickBillEnhanced(billData);
      console.log('📥 Received API response:', result);
      
      // Reset form on success
      resetForm('quick');
      
      return result;
    } catch (error) {
      console.error('Quick bill submission failed:', error);
      setState(prev => ({
        ...prev,
        quickBill: {
          ...prev.quickBill,
          validationErrors: {
            customer: {},
            items: { general: 'Failed to create quick bill. Please try again.' },
            gst: {},
            payment: {}
          },
          isSubmitting: false
        }
      }));
    }
  }, [state.quickBill.formData]);

  // Submit normal bill
  const submitNormalBill = useCallback(async () => {
    setState(prev => ({
      ...prev,
      normalBill: {
        ...prev.normalBill,
        isSubmitting: true,
        validationErrors: {
          customer: {},
          items: {},
          gst: {},
          payment: {}
        }
      }
    }));

    try {
      // Validate form
      const validation = validateForm('normal');
      if (Object.keys(validation).length > 0) {
        setState(prev => ({
          ...prev,
          normalBill: {
            ...prev.normalBill,
            validationErrors: validation,
            isSubmitting: false
          }
        }));
        return;
      }

      // Prepare data for submission
      const billData: CreateNormalBillEnhancedData = {
        customerId: state.normalBill.formData.customerId,
        billDate: state.normalBill.formData.billDate,
        dueDate: state.normalBill.formData.dueDate,
        items: state.normalBill.formData.items.map(item => ({
          stockItemId: item.stockItemId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          gstConfigId: item.gstConfigId,
          discountPercentage: item.discountPercentage,
          hsnCode: item.hsnCode,
          sacCode: item.sacCode
        })),
        gstSettings: {
          isGstInvoice: state.normalBill.formData.gstData.isGstInvoice,
          businessState: state.normalBill.formData.gstData.businessState,
          customerState: state.normalBill.formData.gstData.customerState,
          placeOfSupply: state.normalBill.formData.gstData.placeOfSupply,
          reverseCharge: state.normalBill.formData.gstData.isReverseCharge,
          ecommerceOperator: state.normalBill.formData.gstData.ecommerceOperator,
          businessGstin: state.normalBill.formData.gstData.businessGstin,
          businessPan: '',
          gstInvoiceNumber: '',
          ewayBillNumber: '',
          ewayBillDate: ''
        },
        paymentSettings: {
          paymentMode: state.normalBill.formData.paymentData.paymentMode,
          paymentStatus: state.normalBill.formData.paymentData.paymentStatus,
          paidAmount: state.normalBill.formData.paymentData.paidAmount,
          creditAmount: state.normalBill.formData.paymentData.creditAmount,
          creditDueDate: state.normalBill.formData.paymentData.creditDueDate,
          paymentReference: '',
          paymentNotes: ''
        },
        notes: state.normalBill.formData.notes,
        terms: state.normalBill.formData.terms
      };

      // Submit to API
      const result = await billServiceEnhanced.createBillEnhanced(billData);
      
      // Reset form on success
      resetForm('normal');
      
      return result;
    } catch (error) {
      console.error('Normal bill submission failed:', error);
      setState(prev => ({
        ...prev,
        normalBill: {
          ...prev.normalBill,
          validationErrors: {
            customer: {},
            items: { general: 'Failed to create normal bill. Please try again.' },
            gst: {},
            payment: {}
          },
          isSubmitting: false
        }
      }));
    }
  }, [state.normalBill.formData]);

  // Form validation
  const validateForm = useCallback((type: 'quick' | 'normal'): BillFormValidation => {
    const billKey = type === 'quick' ? 'quickBill' : 'normalBill';
    const formData = state[billKey].formData;
    const errors: BillFormValidation = {
      customer: {},
      items: {},
      gst: {},
      payment: {}
    };

    // Customer validation
    if (type === 'quick') {
      const quickBillData = formData as QuickBillEnhanced;
      if (!quickBillData.customerName?.trim()) {
        errors.customer.name = 'Customer name is required';
      }
      if (!quickBillData.customerPhone?.trim()) {
        errors.customer.phone = 'Customer phone is required';
      }
    } else {
      const normalBillData = formData as NormalBillEnhanced;
      if (!normalBillData.customerId) {
        errors.customer.name = 'Customer selection is required';
      }
    }

    // Items validation
    if (formData.items.length === 0) {
      errors.items = { general: 'At least one item is required' };
    } else {
      formData.items.forEach((item, index) => {
        if (!item.quantity || item.quantity <= 0) {
          errors.items[`item_${index}_quantity`] = 'Quantity must be greater than 0';
        }
        if (!item.unitPrice || item.unitPrice <= 0) {
          errors.items[`item_${index}_unitPrice`] = 'Unit price must be greater than 0';
        }
        if (!item.gstConfigId) {
          errors.items[`item_${index}_gstConfig`] = 'GST configuration is required';
        }
      });
    }

    // GST validation
    if (formData.gstData.isGstInvoice) {
      if (!formData.gstData.businessGstin?.trim()) {
        errors.gst.businessGstin = 'Business GSTIN is required for GST invoice';
      }
      if (!formData.gstData.placeOfSupply) {
        errors.gst.placeOfSupply = 'Place of supply is required';
      }
    }

    // Payment validation
    if (formData.paymentData.paymentStatus === 'partial_paid' && formData.paymentData.paidAmount <= 0) {
      errors.payment.paidAmount = 'Paid amount must be greater than 0 for partial payment';
    }

    return errors;
  }, [state.quickBill.formData, state.normalBill.formData]);

  // Reset form
  const resetForm = useCallback((type: 'quick' | 'normal') => {
    const billKey = type === 'quick' ? 'quickBill' : 'normalBill';
    
    setState(prev => ({
      ...prev,
      [billKey]: {
        ...prev[billKey],
        formData: {
          ...prev[billKey].formData,
          ...(type === 'quick' ? {
            customerName: '',
            customerPhone: '',
            customerEmail: '',
            customerAddress: ''
          } : {
            customerId: ''
          }),
          items: [],
          notes: '',
          ...(type === 'normal' ? { terms: '' } : {}),
          gstData: {
            ...prev[billKey].formData.gstData,
            gstSummary: {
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
            }
          },
          paymentData: {
            ...prev[billKey].formData.paymentData,
            paidAmount: 0,
            balanceAmount: 0
          }
        },
        validationErrors: {
        customer: {},
        items: {},
        gst: {},
        payment: {}
      },
        gstCalculation: null
      }
    }));
  }, []);

  // UI actions
  const toggleGSTPanel = useCallback(() => {
    setState(prev => ({
      ...prev,
      ui: {
        ...prev.ui,
        showGSTPanel: !prev.ui.showGSTPanel
      }
    }));
  }, []);

  const toggleAdvancedSettings = useCallback(() => {
    setState(prev => ({
      ...prev,
      ui: {
        ...prev.ui,
        showAdvancedSettings: !prev.ui.showAdvancedSettings
      }
    }));
  }, []);

  const setActiveTab = useCallback((tab: 'quick' | 'normal' | 'gst-config') => {
    setState(prev => ({
      ...prev,
      ui: {
        ...prev.ui,
        activeTab: tab
      }
    }));
  }, []);

  const selectCustomer = useCallback((customer: CustomerEnhanced) => {
    setState(prev => ({
      ...prev,
      ui: {
        ...prev.ui,
        selectedCustomer: customer
      },
      normalBill: {
        ...prev.normalBill,
        formData: {
          ...prev.normalBill.formData,
          customerId: customer.id,
          gstData: {
            ...prev.normalBill.formData.gstData,
            customerGstin: customer.gstNumber || '',
            customerState: customer.gstData?.stateCode || '27'
          }
        }
      }
    }));
  }, []);

  const selectStockItems = useCallback((items: StockItem[]) => {
    setState(prev => ({
      ...prev,
      ui: {
        ...prev.ui,
        selectedStockItems: items
      }
    }));
  }, []);

  // Memoized values
  const quickBillTotal = useMemo(() => {
    const itemsTotal = state.quickBill.formData.items.reduce((sum, item) => 
      sum + (item.quantity * item.unitPrice), 0
    );
    const gstTotal = state.quickBill.formData.gstData.gstSummary.totalGstAmount;
    return itemsTotal + gstTotal;
  }, [state.quickBill.formData.items, state.quickBill.formData.gstData.gstSummary.totalGstAmount]);

  const normalBillTotal = useMemo(() => {
    const itemsTotal = state.normalBill.formData.items.reduce((sum, item) => 
      sum + (item.quantity * item.unitPrice), 0
    );
    const gstTotal = state.normalBill.formData.gstData.gstSummary.totalGstAmount;
    return itemsTotal + gstTotal;
  }, [state.normalBill.formData.items, state.normalBill.formData.gstData.gstSummary.totalGstAmount]);

  return {
    // State
    quickBill: state.quickBill,
    normalBill: state.normalBill,
    gstConfigs: {
      configs: backendGstConfigs,
      selectedConfig: selectedConfig,
      isCreating: false,
      isUpdating: false,
      isDeleting: false
    },
    ui: state.ui,
    
    // Actions
    updateQuickBill,
    updateNormalBill,
    addQuickBillItem,
    addNormalBillItem,
    updateBillItem,
    removeBillItem,
    calculateGST,
    submitQuickBill,
    submitNormalBill,
    validateForm,
    resetForm,
    
    // UI Actions
    toggleGSTPanel,
    toggleAdvancedSettings,
    setActiveTab,
    selectCustomer,
    selectStockItems,
    
    // GST Actions
    validateGSTNumberEnhanced,
    checkInterStateSupplyEnhanced,
    
    // Computed values
    quickBillTotal,
    normalBillTotal,
    
    // External state
    selectedGSTConfig: selectedConfig,
    isCalculatingGST,
    gstError,
    clearGSTError
  };
};
