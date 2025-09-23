import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
  Chip,
  Collapse,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
  StepContent
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Receipt as ReceiptIcon,
  Person as PersonIcon,
  ShoppingCart as ShoppingCartIcon,
  Payment as PaymentIcon,
  Settings as SettingsIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import { useBillManagement } from '../../hooks/useBillManagement';
import { useGSTCalculationEnhanced } from '../../hooks/useGSTCalculationEnhanced';
import {
  QuickBillFormProps,
  BillItemEnhanced,
  StockItem,
  CustomerEnhanced,
  PaymentMode,
  PaymentStatusEnhanced
} from '../../types';
// import QuickBillGSTPanel from './QuickBillGSTPanel';
// import GSTSummaryCard from './GSTSummaryCard';
// import BillItemGSTRow from './BillItemGSTRow';

interface QuickBillFormEnhancedProps extends QuickBillFormProps {
  stockItems?: StockItem[];
  customers?: CustomerEnhanced[];
  onStockItemSelect?: (item: StockItem) => void;
  onCustomerSelect?: (customer: CustomerEnhanced) => void;
}

const QuickBillFormEnhanced: React.FC<QuickBillFormEnhancedProps> = ({
  onSubmit,
  onCancel,
  initialData,
  businessSettings,
  stockItems = [],
  customers = [],
  onStockItemSelect,
  onCustomerSelect
}) => {
  const {
    quickBill,
    updateQuickBill,
    addQuickBillItem,
    updateBillItem,
    removeBillItem,
    calculateGST,
    submitQuickBill,
    validateForm,
    resetForm,
    toggleGSTPanel,
    toggleAdvancedSettings,
    quickBillTotal,
    gstConfigs,
    isCalculatingGST
  } = useBillManagement();

  const {
    validateGSTNumberEnhanced,
    checkInterStateSupplyEnhanced,
    getStateCodesEnhanced
  } = useGSTCalculationEnhanced();

  const [activeStep, setActiveStep] = useState(0);
  const [showItemDialog, setShowItemDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<BillItemEnhanced | null>(null);
  const [newItem, setNewItem] = useState<Partial<BillItemEnhanced>>({});
  const [stateCodes, setStateCodes] = useState<Array<{ code: string; name: string }>>([]);
  const [customerSuggestions, setCustomerSuggestions] = useState<CustomerEnhanced[]>([]);
  const [showCustomerSuggestions, setShowCustomerSuggestions] = useState(false);

  // Load state codes on mount
  useEffect(() => {
    const loadStateCodes = async () => {
      try {
        const codes = await getStateCodesEnhanced();
        setStateCodes(codes);
      } catch (error) {
        console.error('Failed to load state codes:', error);
      }
    };
    loadStateCodes();
  }, [getStateCodesEnhanced]);

  // Initialize form with business settings
  useEffect(() => {
    if (businessSettings) {
      updateQuickBill({
        gstData: {
          ...quickBill.formData.gstData,
          businessGstin: businessSettings.gstin,
          businessState: businessSettings.state
        }
      });
    }
  }, [businessSettings, updateQuickBill]);

  // Debug GST configurations
  useEffect(() => {
    console.log('GST Configurations loaded:', gstConfigs);
    console.log('Number of GST configs:', gstConfigs.configs?.length || 0);
    if (gstConfigs.configs?.length > 0) {
      console.log('Available GST configs:', gstConfigs.configs.map(config => ({
        id: config.id,
        name: config.name,
        gstType: config.gstType,
        cgstRate: config.cgstRate,
        sgstRate: config.sgstRate,
        igstRate: config.igstRate
      })));
    }
  }, [gstConfigs]);

  // Handle GST calculation
  const handleGSTCalculation = useCallback(async () => {
    if (quickBill.formData.items.length === 0) {
      console.log('No items to calculate GST for');
      return;
    }
    
    if (!quickBill.formData.gstData.isGstInvoice) {
      console.log('GST calculation disabled');
      // Reset GST summary when GST is disabled
      updateQuickBill({
        gstData: {
          ...quickBill.formData.gstData,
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
        }
      });
      return;
    }
    
    const isInterState = quickBill.formData.gstData.businessState !== quickBill.formData.gstData.customerState;
    console.log('Calculating GST for', quickBill.formData.items.length, 'items, isInterState:', isInterState);
    
    try {
      await calculateGST('quick', isInterState);
      console.log('GST calculation completed');
    } catch (error) {
      console.error('GST calculation failed:', error);
      // The error will be handled by the GST calculation hook
      // No need for fallback calculations as the backend should handle this
    }
  }, [calculateGST, quickBill.formData.gstData.isGstInvoice, quickBill.formData.gstData.businessState, quickBill.formData.gstData.customerState, quickBill.formData.items, updateQuickBill]);

  // Real-time bill summary calculation
  useEffect(() => {
    if (quickBill.formData.items.length > 0) {
      const totalSubtotal = quickBill.formData.items.reduce((sum, item) => sum + item.subtotal, 0);
      console.log('💰 Real-time bill summary update:', {
        itemCount: quickBill.formData.items.length,
        totalSubtotal: totalSubtotal,
        items: quickBill.formData.items.map(item => ({
          name: item.stockItem?.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal
        }))
      });

      // If GST is enabled, trigger calculation when items change
      if (quickBill.formData.gstData.isGstInvoice) {
        console.log('🔄 Items changed and GST is enabled, triggering calculation');
        setTimeout(() => handleGSTCalculation(), 100);
      }
    }
  }, [quickBill.formData.items, quickBill.formData.gstData.isGstInvoice, handleGSTCalculation]);

  // Initialize form with initial data
  useEffect(() => {
    if (initialData) {
      updateQuickBill(initialData);
    }
  }, [initialData, updateQuickBill]);

  // Handle customer search
  const handleCustomerSearch = useCallback((query: string) => {
    if (query.length > 2) {
      const filtered = customers.filter(customer =>
        customer.name.toLowerCase().includes(query.toLowerCase()) ||
        customer.phone.includes(query)
      );
      setCustomerSuggestions(filtered);
      setShowCustomerSuggestions(true);
    } else {
      setCustomerSuggestions([]);
      setShowCustomerSuggestions(false);
    }
  }, [customers]);

  // Handle customer selection
  const handleCustomerSelect = useCallback((customer: CustomerEnhanced) => {
    updateQuickBill({
      customerName: customer.name,
      customerPhone: customer.phone,
      customerEmail: customer.email,
      customerAddress: customer.address,
      gstData: {
        ...quickBill.formData.gstData,
        customerGstin: customer.gstNumber || '',
        customerState: customer.gstData?.stateCode || '27'
      }
    });
    setShowCustomerSuggestions(false);
    onCustomerSelect?.(customer);
  }, [updateQuickBill, quickBill.formData.gstData, onCustomerSelect]);

  // Handle item addition
  const handleAddItem = useCallback(() => {
    if (newItem.stockItemId && newItem.quantity && newItem.unitPrice && newItem.gstConfigId) {
      const subtotal = newItem.quantity * newItem.unitPrice;
      const discountAmount = (subtotal * (newItem.discountPercentage || 0)) / 100;
      const taxableValue = subtotal - discountAmount;
      
      const item: BillItemEnhanced = {
        id: Date.now().toString(),
        stockItemId: newItem.stockItemId,
        stockItem: stockItems.find(item => item.id === newItem.stockItemId)!,
        quantity: newItem.quantity,
        unitPrice: newItem.unitPrice,
        subtotal: subtotal,
        gstConfigId: newItem.gstConfigId,
        gstConfig: gstConfigs.configs.find((config: any) => config.id === newItem.gstConfigId)!,
        discountPercentage: newItem.discountPercentage || 0,
        discountAmount: discountAmount,
        taxableValue: taxableValue,
        cgstRate: 0,
        cgstAmount: 0,
        sgstRate: 0,
        sgstAmount: 0,
        igstRate: 0,
        igstAmount: 0,
        cessRate: 0,
        cessAmount: 0,
        hsnCode: newItem.hsnCode,
        sacCode: newItem.sacCode,
        totalAmount: taxableValue // Will be updated after GST calculation
      };
      
      addQuickBillItem(item);
      setNewItem({});
      setShowItemDialog(false);
      
      // Trigger GST calculation
      setTimeout(() => handleGSTCalculation(), 100);
    }
  }, [newItem, stockItems, gstConfigs, addQuickBillItem, handleGSTCalculation]);

  // Handle item update
  const handleItemUpdate = useCallback((itemId: string, updates: Partial<BillItemEnhanced>) => {
    console.log('🔄 Updating item:', itemId, 'with updates:', updates);
    
    // If quantity or unit price is being updated, recalculate subtotal
    if (updates.quantity !== undefined || updates.unitPrice !== undefined) {
      const currentItem = quickBill.formData.items.find(item => item.id === itemId);
      if (currentItem) {
        const newQuantity = updates.quantity !== undefined ? updates.quantity : currentItem.quantity;
        const newUnitPrice = updates.unitPrice !== undefined ? updates.unitPrice : currentItem.unitPrice;
        const newSubtotal = newQuantity * newUnitPrice;
        const newDiscountAmount = (newSubtotal * (updates.discountPercentage !== undefined ? updates.discountPercentage : currentItem.discountPercentage)) / 100;
        const newTaxableValue = newSubtotal - newDiscountAmount;
        
        console.log('📊 Recalculating subtotal:', {
          quantity: newQuantity,
          unitPrice: newUnitPrice,
          subtotal: newSubtotal,
          discountAmount: newDiscountAmount,
          taxableValue: newTaxableValue
        });
        
        updates = {
          ...updates,
          subtotal: newSubtotal,
          discountAmount: newDiscountAmount,
          taxableValue: newTaxableValue,
          totalAmount: newTaxableValue // Will be updated after GST calculation
        };
      }
    }
    
    // Update the item immediately
    updateBillItem('quick', itemId, updates);
    
    // Trigger GST calculation after a short delay to ensure state is updated
    setTimeout(() => {
      console.log('🔄 Triggering GST calculation after item update');
      handleGSTCalculation();
    }, 50);
  }, [updateBillItem, handleGSTCalculation, quickBill.formData.items]);

  // Handle item removal
  const handleItemRemove = useCallback((itemId: string) => {
    removeBillItem('quick', itemId);
    setTimeout(() => handleGSTCalculation(), 100);
  }, [removeBillItem, handleGSTCalculation]);

  // Handle form submission
  const handleSubmit = useCallback(async () => {
    try {
      const result = await submitQuickBill();
      if (result) {
        onSubmit?.(result.bill as any);
      }
    } catch (error) {
      console.error('Form submission failed:', error);
    }
  }, [submitQuickBill, onSubmit]);

  // Handle form reset
  const handleReset = useCallback(() => {
    resetForm('quick');
    setActiveStep(0);
  }, [resetForm]);

  // Get step content
  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              <PersonIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Customer Information
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Customer Name"
                  value={quickBill.formData.customerName}
                  onChange={(e) => updateQuickBill({ customerName: e.target.value })}
                  onFocus={() => handleCustomerSearch(quickBill.formData.customerName)}
                  error={!!quickBill.validationErrors.customer?.name}
                  helperText={quickBill.validationErrors.customer?.name}
                  required
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={quickBill.formData.customerPhone}
                  onChange={(e) => updateQuickBill({ customerPhone: e.target.value })}
                  error={!!quickBill.validationErrors.customer?.phone}
                  helperText={quickBill.validationErrors.customer?.phone}
                  required
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Email (Optional)"
                  type="email"
                  value={quickBill.formData.customerEmail}
                  onChange={(e) => updateQuickBill({ customerEmail: e.target.value })}
                  error={!!quickBill.validationErrors.customer?.email}
                  helperText={quickBill.validationErrors.customer?.email}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Address (Optional)"
                  value={quickBill.formData.customerAddress}
                  onChange={(e) => updateQuickBill({ customerAddress: e.target.value })}
                />
              </Grid>
            </Grid>

            {/* Customer Suggestions */}
            {showCustomerSuggestions && customerSuggestions.length > 0 && (
              <Paper sx={{ mt: 2, maxHeight: 200, overflow: 'auto' }}>
                {customerSuggestions.map((customer) => (
                  <Box
                    key={customer.id}
                    sx={{ p: 2, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                    onClick={() => handleCustomerSelect(customer)}
                  >
                    <Typography variant="body1" fontWeight="medium">
                      {customer.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {customer.phone} • {customer.email}
                    </Typography>
                  </Box>
                ))}
              </Paper>
            )}
          </Box>
        );

      case 1:
        return (
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                <ShoppingCartIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Items
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setShowItemDialog(true)}
              >
                Add Item
              </Button>
            </Box>

            {quickBill.formData.items.length === 0 ? (
              <Alert severity="info">
                No items added yet. Click "Add Item" to start adding items to the bill.
              </Alert>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Item</TableCell>
                      <TableCell align="right">Qty</TableCell>
                      <TableCell align="right">Price</TableCell>
                      <TableCell align="right">Subtotal</TableCell>
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {quickBill.formData.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="medium">
                            {item.stockItem?.name || item.stockItemId}
                          </Typography>
                          {item.hsnCode && (
                            <Typography variant="caption" color="text.secondary">
                              HSN: {item.hsnCode}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="right">{item.quantity}</TableCell>
                        <TableCell align="right">₹{item.unitPrice.toFixed(2)}</TableCell>
                        <TableCell align="right">₹{item.subtotal.toFixed(2)}</TableCell>
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setEditingItem(item);
                              setShowItemDialog(true);
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleItemRemove(item.id)}
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {quickBill.validationErrors.items && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {Object.values(quickBill.validationErrors.items).join(', ')}
              </Alert>
            )}

            {/* GST Toggle */}
            <Box sx={{ mt: 3, mb: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={quickBill.formData.gstData.isGstInvoice}
                    onChange={(e) => {
                      updateQuickBill({
                        gstData: {
                          ...quickBill.formData.gstData,
                          isGstInvoice: e.target.checked
                        }
                      });
                      if (e.target.checked && quickBill.formData.items.length > 0) {
                        console.log('🔄 GST enabled, triggering calculation for existing items');
                        setTimeout(() => handleGSTCalculation(), 100);
                      }
                    }}
                  />
                }
                label="Enable GST Calculation"
              />
            </Box>

            {/* Bill Summary */}
            {quickBill.formData.items.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Bill Summary
                </Typography>
                <Card variant="outlined">
                  <CardContent>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Subtotal:
                        </Typography>
                      </Grid>
                      <Grid item xs={6} sx={{ textAlign: 'right' }}>
                        <Typography variant="body2" fontWeight="medium">
                          ₹{(() => {
                            const subtotal = quickBill.formData.items.reduce((sum, item) => sum + item.subtotal, 0);
                            console.log('📊 Bill Summary Subtotal Calculation:', {
                              items: quickBill.formData.items.map(item => ({
                                id: item.id,
                                name: item.stockItem?.name,
                                quantity: item.quantity,
                                unitPrice: item.unitPrice,
                                subtotal: item.subtotal
                              })),
                              totalSubtotal: subtotal
                            });
                            return subtotal.toFixed(2);
                          })()}
                        </Typography>
                      </Grid>
                      
                      {quickBill.formData.gstData.gstSummary && quickBill.formData.gstData.gstSummary.totalGstAmount > 0 && (
                        <>
                          <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                              {quickBill.formData.gstData.isInterState ? 'IGST (18%):' : 'CGST (9%):'}
                            </Typography>
                          </Grid>
                          <Grid item xs={6} sx={{ textAlign: 'right' }}>
                            <Typography variant="body2" fontWeight="medium">
                              ₹{quickBill.formData.gstData.isInterState 
                                ? quickBill.formData.gstData.gstSummary.totalIgstAmount.toFixed(2)
                                : quickBill.formData.gstData.gstSummary.totalCgstAmount.toFixed(2)
                              }
                            </Typography>
                          </Grid>
                          
                          {!quickBill.formData.gstData.isInterState && (
                            <>
                              <Grid item xs={6}>
                                <Typography variant="body2" color="text.secondary">
                                  SGST (9%):
                                </Typography>
                              </Grid>
                              <Grid item xs={6} sx={{ textAlign: 'right' }}>
                                <Typography variant="body2" fontWeight="medium">
                                  ₹{quickBill.formData.gstData.gstSummary.totalSgstAmount.toFixed(2)}
                                </Typography>
                              </Grid>
                            </>
                          )}
                        </>
                      )}
                      
                      <Grid item xs={12}>
                        <Divider />
                      </Grid>
                      
                      <Grid item xs={6}>
                        <Typography variant="h6" color="primary">
                          Total:
                        </Typography>
                      </Grid>
                      <Grid item xs={6} sx={{ textAlign: 'right' }}>
                        <Typography variant="h6" color="primary" fontWeight="bold">
                          ₹{quickBill.formData.gstData.gstSummary 
                            ? quickBill.formData.gstData.gstSummary.grandTotal.toFixed(2)
                            : quickBill.formData.items.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2)
                          }
                        </Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Box>
            )}
          </Box>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              <ReceiptIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              GST Settings
            </Typography>
            
            {/* <QuickBillGSTPanel
              billData={quickBill.formData}
              onGSTUpdate={(gstData: any) => updateQuickBill({ gstData: { ...quickBill.formData.gstData, ...gstData } })}
              businessState={quickBill.formData.gstData.businessState}
              businessGstNumber={quickBill.formData.gstData.businessGstin}
              showAdvanced={false}
            /> */}

            {quickBill.formData.gstData.gstSummary && quickBill.formData.gstData.gstSummary.grandTotal > 0 && (
              <Box sx={{ mt: 3 }}>
                {/* <GSTSummaryCard
                  gstSummary={quickBill.formData.gstData.gstSummary}
                  isInterState={quickBill.formData.gstData.isInterState}
                  showBreakdown={true}
                /> */}
              </Box>
            )}
          </Box>
        );

      case 3:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              <PaymentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Payment Details
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Payment Mode</InputLabel>
                  <Select
                    value={quickBill.formData.paymentData.paymentMode}
                    label="Payment Mode"
                    onChange={(e) => updateQuickBill({
                      paymentData: {
                        ...quickBill.formData.paymentData,
                        paymentMode: e.target.value as PaymentMode
                      }
                    })}
                  >
                    <MenuItem value="cash">Cash</MenuItem>
                    <MenuItem value="card">Card</MenuItem>
                    <MenuItem value="upi">UPI</MenuItem>
                    <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                    <MenuItem value="credit">Credit</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Payment Status</InputLabel>
                  <Select
                    value={quickBill.formData.paymentData.paymentStatus}
                    label="Payment Status"
                    onChange={(e) => updateQuickBill({
                      paymentData: {
                        ...quickBill.formData.paymentData,
                        paymentStatus: e.target.value as PaymentStatusEnhanced
                      }
                    })}
                  >
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="partial_paid">Partial Paid</MenuItem>
                    <MenuItem value="credit">Credit</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              {quickBill.formData.paymentData.paymentStatus === 'partial_paid' && (
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Paid Amount"
                    type="number"
                    value={quickBill.formData.paymentData.paidAmount}
                    onChange={(e) => updateQuickBill({
                      paymentData: {
                        ...quickBill.formData.paymentData,
                        paidAmount: parseFloat(e.target.value) || 0
                      }
                    })}
                    error={!!quickBill.validationErrors.payment?.paidAmount}
                    helperText={quickBill.validationErrors.payment?.paidAmount}
                  />
                </Grid>
              )}
              
              {quickBill.formData.paymentData.paymentStatus === 'credit' && (
                <>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Credit Amount"
                      type="number"
                      value={quickBill.formData.paymentData.creditAmount || 0}
                      onChange={(e) => updateQuickBill({
                        paymentData: {
                          ...quickBill.formData.paymentData,
                          creditAmount: parseFloat(e.target.value) || 0
                        }
                      })}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Credit Due Date"
                      type="date"
                      value={quickBill.formData.paymentData.creditDueDate || ''}
                      onChange={(e) => updateQuickBill({
                        paymentData: {
                          ...quickBill.formData.paymentData,
                          creditDueDate: e.target.value
                        }
                      })}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                </>
              )}
            </Grid>

            <Box sx={{ mt: 3 }}>
              <TextField
                fullWidth
                label="Notes (Optional)"
                multiline
                rows={3}
                value={quickBill.formData.notes}
                onChange={(e) => updateQuickBill({ notes: e.target.value })}
              />
            </Box>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Create Quick Bill
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<CancelIcon />}
            onClick={onCancel}
            sx={{ mr: 1 }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSubmit}
            disabled={quickBill.isSubmitting || isCalculatingGST}
          >
            {quickBill.isSubmitting ? <CircularProgress size={20} /> : 'Create Bill'}
          </Button>
        </Box>
      </Box>

      {/* Stepper */}
      <Stepper activeStep={activeStep} orientation="horizontal" sx={{ mb: 3 }}>
        <Step>
          <StepLabel>Customer</StepLabel>
        </Step>
        <Step>
          <StepLabel>Items</StepLabel>
        </Step>
        <Step>
          <StepLabel>GST</StepLabel>
        </Step>
        <Step>
          <StepLabel>Payment</StepLabel>
        </Step>
      </Stepper>

      {/* Step Content */}
      <Card>
        <CardContent>
          {getStepContent(activeStep)}
        </CardContent>
      </Card>

      {/* Navigation */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
        <Button
          disabled={activeStep === 0}
          onClick={() => setActiveStep(activeStep - 1)}
        >
          Previous
        </Button>
        <Box>
          {activeStep < 3 ? (
            <Button
              variant="contained"
              onClick={() => setActiveStep(activeStep + 1)}
            >
              Next
            </Button>
          ) : (
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSubmit}
              disabled={quickBill.isSubmitting || isCalculatingGST}
            >
              {quickBill.isSubmitting ? <CircularProgress size={20} /> : 'Create Bill'}
            </Button>
          )}
        </Box>
      </Box>

      {/* Item Dialog */}
      <Dialog
        open={showItemDialog}
        onClose={() => {
          setShowItemDialog(false);
          setEditingItem(null);
          setNewItem({});
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editingItem ? 'Edit Item' : 'Add Item'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Stock Item</InputLabel>
                <Select
                  value={editingItem?.stockItemId || newItem.stockItemId || ''}
                  label="Stock Item"
                  onChange={(e) => {
                    const item = stockItems.find(item => item.id === e.target.value);
                    if (editingItem) {
                      handleItemUpdate(editingItem.id, { stockItemId: e.target.value });
                    } else {
                      setNewItem({ ...newItem, stockItemId: e.target.value });
                    }
                    onStockItemSelect?.(item!);
                  }}
                >
                  {stockItems.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.name} - ₹{item.sellingPrice}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Quantity"
                type="number"
                value={editingItem?.quantity || newItem.quantity || ''}
                onChange={(e) => {
                  const quantity = parseFloat(e.target.value) || 0;
                  if (editingItem) {
                    handleItemUpdate(editingItem.id, { quantity });
                  } else {
                    setNewItem({ ...newItem, quantity });
                  }
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Unit Price"
                type="number"
                value={editingItem?.unitPrice || newItem.unitPrice || ''}
                onChange={(e) => {
                  const unitPrice = parseFloat(e.target.value) || 0;
                  if (editingItem) {
                    handleItemUpdate(editingItem.id, { unitPrice });
                  } else {
                    setNewItem({ ...newItem, unitPrice });
                  }
                }}
              />
            </Grid>
            
            {/* Show calculated subtotal */}
            {(editingItem || (newItem.quantity && newItem.unitPrice)) && (
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Subtotal"
                  value={`₹${((editingItem?.quantity || newItem.quantity || 0) * (editingItem?.unitPrice || newItem.unitPrice || 0)).toFixed(2)}`}
                  InputProps={{ readOnly: true }}
                  variant="outlined"
                />
              </Grid>
            )}
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>GST Configuration</InputLabel>
                <Select
                  value={editingItem?.gstConfigId || newItem.gstConfigId || ''}
                  label="GST Configuration"
                  onChange={(e) => {
                    if (editingItem) {
                      handleItemUpdate(editingItem.id, { gstConfigId: e.target.value });
                    } else {
                      setNewItem({ ...newItem, gstConfigId: e.target.value });
                    }
                  }}
                >
                  {gstConfigs.configs.map((config: any) => (
                    <MenuItem key={config.id} value={config.id}>
                      {config.name} - {config.gstType === 'cgst_sgst' ? `${config.cgstRate + config.sgstRate}%` : `${config.igstRate}%`}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Discount %"
                type="number"
                value={editingItem?.discountPercentage || newItem.discountPercentage || 0}
                onChange={(e) => {
                  const discountPercentage = parseFloat(e.target.value) || 0;
                  if (editingItem) {
                    handleItemUpdate(editingItem.id, { discountPercentage });
                  } else {
                    setNewItem({ ...newItem, discountPercentage });
                  }
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="HSN Code"
                value={editingItem?.hsnCode || newItem.hsnCode || ''}
                onChange={(e) => {
                  if (editingItem) {
                    handleItemUpdate(editingItem.id, { hsnCode: e.target.value });
                  } else {
                    setNewItem({ ...newItem, hsnCode: e.target.value });
                  }
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setShowItemDialog(false);
            setEditingItem(null);
            setNewItem({});
          }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={editingItem ? () => {
              setShowItemDialog(false);
              setEditingItem(null);
            } : handleAddItem}
          >
            {editingItem ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Loading Overlay */}
      {isCalculatingGST && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999
          }}
        >
          <Card sx={{ p: 3, textAlign: 'center' }}>
            <CircularProgress sx={{ mb: 2 }} />
            <Typography>Calculating GST...</Typography>
          </Card>
        </Box>
      )}
    </Box>
  );
};

export default QuickBillFormEnhanced;
