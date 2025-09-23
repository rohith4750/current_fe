import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Button,
  IconButton,
  Chip,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Alert,
  CircularProgress,
  Fade,
  Slide,
  Avatar,
  Badge,
  Tooltip,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Modal
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  ShoppingCart as ShoppingCartIcon,
  Payment as PaymentIcon,
  Receipt as ReceiptIcon,
  Calculate as CalculateIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
  Refresh as RefreshIcon,
  Print as PrintIcon,
  Download as DownloadIcon,
  Send as SendIcon,
  AttachMoney as MoneyIcon,
  Percent as PercentIcon,
  Inventory as InventoryIcon,
  Business as BusinessIcon,
  LocalShipping as ShippingIcon,
  CreditCard as CreditCardIcon,
  AccountBalance as BankIcon,
  QrCode as QrCodeIcon,
  Timeline as TimelineIcon,
  Assessment as AssessmentIcon,
  Speed as SpeedIcon,
  FlashOn as FlashOnIcon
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

interface QuickBillFormModernProps extends QuickBillFormProps {
  stockItems?: StockItem[];
  customers?: CustomerEnhanced[];
  onStockItemSelect?: (item: StockItem) => void;
  onCustomerSelect?: (customer: CustomerEnhanced) => void;
}

const QuickBillFormModern: React.FC<QuickBillFormModernProps> = ({
  onSubmit,
  onCancel,
  initialData,
  businessSettings,
  stockItems = [],
  customers = [],
  onStockItemSelect,
  onCustomerSelect
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [showItemDialog, setShowItemDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<BillItemEnhanced | null>(null);
  const [newItem, setNewItem] = useState<Partial<BillItemEnhanced>>({});
  const [customerSuggestions, setCustomerSuggestions] = useState<CustomerEnhanced[]>([]);
  const [showCustomerSuggestions, setShowCustomerSuggestions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [forceUpdate, setForceUpdate] = useState(0);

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
    quickBillTotal,
    gstConfigs,
    isCalculatingGST
  } = useBillManagement();

  // Debug: Monitor quickBill state changes
  useEffect(() => {
    console.log('🔍 QuickBill state changed:', {
      itemsCount: quickBill.formData.items.length,
      items: quickBill.formData.items,
      customerName: quickBill.formData.customerName
    });
  }, [quickBill]);

  const {
    validateGSTNumberEnhanced,
    checkInterStateSupplyEnhanced,
    getStateCodesEnhanced
  } = useGSTCalculationEnhanced();

  // Handle GST calculation
  const handleGSTCalculation = useCallback(async () => {
    if (quickBill.formData.items.length === 0) {
      console.log('No items to calculate GST for');
      return;
    }
    
    if (!quickBill.formData.gstData.isGstInvoice) {
      console.log('GST calculation disabled');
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
    }
  }, [calculateGST, quickBill.formData.gstData.isGstInvoice, quickBill.formData.gstData.businessState, quickBill.formData.gstData.customerState, quickBill.formData.items, updateQuickBill]);

  // Real-time bill summary calculation - IMMEDIATE UPDATE
  useEffect(() => {
    console.log('🔄 Items changed, triggering immediate update:', quickBill.formData.items.length, 'items');
    
    if (quickBill.formData.items.length > 0) {
      // Calculate subtotal directly from quantity * unitPrice for immediate accuracy
      const totalSubtotal = quickBill.formData.items.reduce((sum, item) => {
        const itemSubtotal = (item.quantity || 0) * (item.unitPrice || 0);
        console.log('💰 Item calculation:', {
          name: item.stockItem?.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          calculated: itemSubtotal
        });
        return sum + itemSubtotal;
      }, 0);
      
      console.log('💰 IMMEDIATE bill summary update:', {
        itemCount: quickBill.formData.items.length,
        totalSubtotal: totalSubtotal,
        items: quickBill.formData.items.map(item => ({
          name: item.stockItem?.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          calculated: (item.quantity || 0) * (item.unitPrice || 0)
        }))
      });

      // Force immediate UI update
      setForceUpdate(prev => prev + 1);

      if (quickBill.formData.gstData.isGstInvoice) {
        console.log('🔄 Items changed and GST is enabled, triggering calculation');
        setTimeout(() => handleGSTCalculation(), 100);
      }
    } else {
      console.log('📝 No items in bill, resetting calculations');
      setForceUpdate(prev => prev + 1);
    }
  }, [quickBill.formData.items, quickBill.formData.gstData.isGstInvoice, handleGSTCalculation]);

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
      
      console.log('➕ Adding new item:', {
        stockItemId: newItem.stockItemId,
        quantity: newItem.quantity,
        unitPrice: newItem.unitPrice,
        calculatedSubtotal: subtotal,
        discountAmount: discountAmount,
        taxableValue: taxableValue
      });
      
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
        totalAmount: taxableValue
      };
      
      console.log('📦 Created item object:', item);
      console.log('📦 Adding item to quickBill state...');
      addQuickBillItem(item);
      console.log('📦 Item added to state');
      
      setNewItem({});
      setShowItemDialog(false);
      
      // Force immediate re-render - MULTIPLE TIMES to ensure update
      setForceUpdate(prev => prev + 1);
      setTimeout(() => setForceUpdate(prev => prev + 1), 50);
      setTimeout(() => setForceUpdate(prev => prev + 1), 100);
      
      console.log('🔄 Item added, forcing immediate UI update');
      
      setTimeout(() => handleGSTCalculation(), 100);
    } else {
      console.log('❌ Cannot add item - missing required fields:', {
        stockItemId: newItem.stockItemId,
        quantity: newItem.quantity,
        unitPrice: newItem.unitPrice,
        gstConfigId: newItem.gstConfigId
      });
    }
  }, [newItem, stockItems, gstConfigs, addQuickBillItem, handleGSTCalculation]);

  // Handle item update
  const handleItemUpdate = useCallback((itemId: string, updates: Partial<BillItemEnhanced>) => {
    console.log('🔄 Updating item:', itemId, 'with updates:', updates);
    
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
          totalAmount: newTaxableValue
        };
      }
    }
    
    // Update the item immediately
    updateBillItem('quick', itemId, updates);
    
    // Force immediate re-render
    setForceUpdate(prev => prev + 1);
    console.log('🔄 Item updated, triggering immediate re-render');
    
    // Trigger GST calculation after a short delay to ensure state is updated
    setTimeout(() => {
      console.log('🔄 Triggering GST calculation after item update');
      handleGSTCalculation();
    }, 100);
  }, [updateBillItem, handleGSTCalculation, quickBill.formData.items]);

  // Handle item removal
  const handleItemRemove = useCallback((itemId: string) => {
    removeBillItem('quick', itemId);
    
    // Force immediate re-render
    setForceUpdate(prev => prev + 1);
    
    setTimeout(() => handleGSTCalculation(), 100);
  }, [removeBillItem, handleGSTCalculation]);

  // Handle form submission
  const handleSubmit = useCallback(async () => {
    try {
      console.log('🚀 Starting quick bill submission...');
      console.log('📋 Form data being submitted:', {
        customerName: quickBill.formData.customerName,
        customerPhone: quickBill.formData.customerPhone,
        customerEmail: quickBill.formData.customerEmail,
        customerAddress: quickBill.formData.customerAddress,
        items: quickBill.formData.items,
        totalItems: quickBill.formData.items.length,
        subtotal: quickBill.formData.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0),
        paymentMode: quickBill.formData.paymentData.paymentMode,
        paymentStatus: quickBill.formData.paymentData.paymentStatus,
        gstData: quickBill.formData.gstData
      });
      
      const result = await submitQuickBill();
      console.log('📦 API Response:', result);
      
      if (result) {
        console.log('✅ Quick bill submitted successfully:', result);
        console.log('📋 Bill data being passed to parent:', result.bill);
        onSubmit?.(result.bill as any);
      } else {
        console.error('❌ No result returned from API');
      }
    } catch (error) {
      console.error('❌ Form submission failed:', error);
    }
  }, [submitQuickBill, onSubmit, quickBill.formData]);

  // Calculate totals - use direct calculation for real-time updates
  const subtotal = React.useMemo(() => {
    console.log('🔄 Recalculating subtotal, items count:', quickBill.formData.items.length);
    console.log('🔄 Items data:', quickBill.formData.items);
    
    const calculated = quickBill.formData.items.reduce((sum, item) => {
      const itemSubtotal = (item.quantity || 0) * (item.unitPrice || 0);
      console.log('💰 Calculating item subtotal:', {
        id: item.id,
        name: item.stockItem?.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        calculated: itemSubtotal,
        stored: item.subtotal
      });
      return sum + itemSubtotal;
    }, 0);
    console.log('💰 FINAL subtotal calculated:', calculated);
    return calculated;
  }, [quickBill.formData.items, forceUpdate]);
  
  const gstAmount = quickBill.formData.gstData.gstSummary?.totalGstAmount || 0;
  const total = subtotal + gstAmount;
  
  console.log('💰 Real-time totals:', { subtotal, gstAmount, total });

  const steps = [
    'Customer Details',
    'Add Items',
    'Payment & GST',
    'Review & Generate'
  ];

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleReset = () => {
    setActiveStep(0);
  };

  return (
    <Box sx={{ minHeight: '600px' }}>
      {/* Stepper */}
      <Box sx={{ p: 3, pb: 0 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      {/* Step Content */}
      <Box sx={{ p: 3 }}>
        {/* Step 1: Customer Details */}
        <Fade in={activeStep === 0}>
          <Box>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
              <PersonIcon color="primary" />
              Customer Information
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Customer Name"
                  value={quickBill.formData.customerName}
                  onChange={(e) => updateQuickBill({ customerName: e.target.value })}
                  onFocus={() => handleCustomerSearch(quickBill.formData.customerName)}
                  InputProps={{
                    startAdornment: <PersonIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  }}
                  error={!!quickBill.validationErrors.customer?.name}
                  helperText={quickBill.validationErrors.customer?.name}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={quickBill.formData.customerPhone}
                  onChange={(e) => updateQuickBill({ customerPhone: e.target.value })}
                  InputProps={{
                    startAdornment: <PhoneIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  }}
                  error={!!quickBill.validationErrors.customer?.phone}
                  helperText={quickBill.validationErrors.customer?.phone}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Email (Optional)"
                  value={quickBill.formData.customerEmail}
                  onChange={(e) => updateQuickBill({ customerEmail: e.target.value })}
                  InputProps={{
                    startAdornment: <EmailIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Address (Optional)"
                  value={quickBill.formData.customerAddress}
                  onChange={(e) => updateQuickBill({ customerAddress: e.target.value })}
                  InputProps={{
                    startAdornment: <LocationIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  }}
                />
              </Grid>
            </Grid>

            {/* Customer Suggestions */}
            {showCustomerSuggestions && customerSuggestions.length > 0 && (
              <Card sx={{ mt: 2, maxHeight: 200, overflow: 'auto' }}>
                <List dense>
                  {customerSuggestions.map((customer) => (
                    <ListItem
                      key={customer.id}
                      button
                      onClick={() => handleCustomerSelect(customer)}
                      sx={{ '&:hover': { backgroundColor: 'action.hover' } }}
                    >
                      <ListItemIcon>
                        <Avatar sx={{ width: 32, height: 32 }}>
                          {customer.name.charAt(0)}
                        </Avatar>
                      </ListItemIcon>
                      <ListItemText
                        primary={customer.name}
                        secondary={`${customer.phone} • ${customer.email}`}
                      />
                    </ListItem>
                  ))}
                </List>
              </Card>
            )}
          </Box>
        </Fade>

        {/* Step 2: Add Items */}
        <Fade in={activeStep === 1}>
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ShoppingCartIcon color="primary" />
                Items ({quickBill.formData.items.length})
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setShowItemDialog(true)}
                sx={{ borderRadius: 2 }}
              >
                Add Item
              </Button>
            </Box>

            {quickBill.formData.items.length === 0 ? (
              <Card sx={{ p: 4, textAlign: 'center', border: '2px dashed', borderColor: 'divider' }}>
                <ShoppingCartIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No items added yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Click 'Add Item' to start adding items to the bill
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => setShowItemDialog(true)}
                >
                  Add First Item
                </Button>
              </Card>
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: 2 }} key={`items-table-${forceUpdate}`}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: 'grey.50' }}>
                      <TableCell>Item</TableCell>
                      <TableCell align="right">Qty</TableCell>
                      <TableCell align="right">Price</TableCell>
                      <TableCell align="right">Subtotal</TableCell>
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {quickBill.formData.items.map((item) => (
                      <TableRow key={`${item.id}-${forceUpdate}`} hover>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight="medium">
                              {item.stockItem?.name || 'Unknown Item'}
                            </Typography>
                            {item.hsnCode && (
                              <Typography variant="caption" color="text.secondary">
                                HSN: {item.hsnCode}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <TextField
                            type="number"
                            value={item.quantity}
                            onChange={(e) => handleItemUpdate(item.id, { quantity: parseFloat(e.target.value) || 0 })}
                            size="small"
                            sx={{ width: 80 }}
                            inputProps={{ min: 0.01, step: 0.01 }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <TextField
                            type="number"
                            value={item.unitPrice}
                            onChange={(e) => handleItemUpdate(item.id, { unitPrice: parseFloat(e.target.value) || 0 })}
                            size="small"
                            sx={{ width: 100 }}
                            inputProps={{ min: 0, step: 0.01 }}
                            InputProps={{
                              startAdornment: <Typography variant="body2">₹</Typography>
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight="medium">
                            ₹{item.subtotal.toFixed(2)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setEditingItem(item);
                              setNewItem(item);
                              setShowItemDialog(true);
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleItemRemove(item.id)}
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

            {/* Quick Summary */}
            {quickBill.formData.items.length > 0 && (
              <Card sx={{ mt: 2, p: 2, backgroundColor: 'primary.50' }} key={`summary-${forceUpdate}`}>
                {/* Debug Info */}
                <Box sx={{ mb: 2, p: 1, backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Debug: Items = {JSON.stringify(quickBill.formData.items.map(item => ({
                      name: item.stockItem?.name,
                      qty: item.quantity,
                      price: item.unitPrice,
                      calc: (item.quantity || 0) * (item.unitPrice || 0)
                    })))}
                  </Typography>
                  <br />
                  <Typography variant="caption" color="text.secondary">
                    Calculated Subtotal: ₹{subtotal.toFixed(2)} | Force Update: {forceUpdate}
                  </Typography>
                  <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                    <Button 
                      size="small" 
                      variant="outlined"
                      onClick={() => {
                        console.log('🔍 Manual debug - Current items:', quickBill.formData.items);
                        console.log('🔍 Manual debug - Calculated subtotal:', quickBill.formData.items.reduce((sum, item) => sum + ((item.quantity || 0) * (item.unitPrice || 0)), 0));
                        setForceUpdate(prev => prev + 1);
                      }}
                    >
                      Debug Subtotal
                    </Button>
                    <Button 
                      size="small" 
                      variant="contained"
                      color="secondary"
                      onClick={() => {
                        console.log('🧪 Adding test item...');
                        const testItem: BillItemEnhanced = {
                          id: `test-${Date.now()}`,
                          stockItemId: 'test',
                          stockItem: { id: 'test', name: 'Test Item', sellingPrice: 100, currentStock: 10 } as any,
                          quantity: 2,
                          unitPrice: 100,
                          subtotal: 200,
                          gstConfigId: 'test-config',
                          gstConfig: { id: 'test-config', name: 'Test Config' } as any,
                          discountPercentage: 0,
                          discountAmount: 0,
                          taxableValue: 200,
                          cgstRate: 0,
                          cgstAmount: 0,
                          sgstRate: 0,
                          sgstAmount: 0,
                          igstRate: 0,
                          igstAmount: 0,
                          cessRate: 0,
                          cessAmount: 0,
                          hsnCode: 'TEST',
                          sacCode: 'TEST',
                          totalAmount: 200
                        };
                        addQuickBillItem(testItem);
                        setForceUpdate(prev => prev + 1);
                      }}
                    >
                      Add Test Item
                    </Button>
                  </Box>
                </Box>
                
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={3}>
                    <Box textAlign="center">
                      <Typography variant="caption" color="text.secondary">
                        Total Items
                      </Typography>
                      <Typography variant="h6" color="primary">
                        {quickBill.formData.items.length}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Box textAlign="center">
                      <Typography variant="caption" color="text.secondary">
                        Subtotal
                      </Typography>
                      <Typography variant="h6" color="success.main">
                        ₹{subtotal.toFixed(2)}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Box textAlign="center">
                      <Typography variant="caption" color="text.secondary">
                        GST
                      </Typography>
                      <Typography variant="h6" color="warning.main">
                        ₹{gstAmount.toFixed(2)}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Box textAlign="center">
                      <Typography variant="caption" color="text.secondary">
                        Total
                      </Typography>
                      <Typography variant="h6" color="primary" fontWeight="bold">
                        ₹{total.toFixed(2)}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Card>
            )}
          </Box>
        </Fade>

        {/* Step 3: Payment & GST */}
        <Fade in={activeStep === 2}>
          <Box>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
              <PaymentIcon color="primary" />
              Payment & GST Settings
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card sx={{ p: 2 }}>
                  <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PaymentIcon />
                    Payment Details
                  </Typography>
                  
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <FormControl fullWidth>
                        <InputLabel>Payment Mode</InputLabel>
                        <Select
                          value={quickBill.formData.paymentData.paymentMode}
                          onChange={(e) => updateQuickBill({
                            paymentData: {
                              ...quickBill.formData.paymentData,
                              paymentMode: e.target.value as PaymentMode
                            }
                          })}
                          label="Payment Mode"
                        >
                          <MenuItem value="cash">Cash</MenuItem>
                          <MenuItem value="card">Card</MenuItem>
                          <MenuItem value="upi">UPI</MenuItem>
                          <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                          <MenuItem value="credit">Credit</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <FormControl fullWidth>
                        <InputLabel>Payment Status</InputLabel>
                        <Select
                          value={quickBill.formData.paymentData.paymentStatus}
                          onChange={(e) => updateQuickBill({
                            paymentData: {
                              ...quickBill.formData.paymentData,
                              paymentStatus: e.target.value as PaymentStatusEnhanced
                            }
                          })}
                          label="Payment Status"
                        >
                          <MenuItem value="pending">Pending</MenuItem>
                          <MenuItem value="completed">Completed</MenuItem>
                          <MenuItem value="partial_paid">Partial Paid</MenuItem>
                          <MenuItem value="credit">Credit</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Discount Amount"
                        type="number"
                        value={quickBill.formData.discountAmount || 0}
                        onChange={(e) => updateQuickBill({ discountAmount: parseFloat(e.target.value) || 0 })}
                        InputProps={{
                          startAdornment: <Typography variant="body2">₹</Typography>
                        }}
                      />
                    </Grid>
                  </Grid>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card sx={{ p: 2 }}>
                  <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalculateIcon />
                    GST Settings
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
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
                              setTimeout(() => handleGSTCalculation(), 100);
                            }
                          }}
                        />
                      }
                      label="Enable GST Calculation"
                    />
                  </Box>
                  
                  {quickBill.formData.gstData.isGstInvoice && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                      <Typography variant="body2">
                        Business GSTIN: {quickBill.formData.gstData.businessGstin || 'Not set'}
                      </Typography>
                    </Alert>
                  )}
                </Card>
              </Grid>
            </Grid>
          </Box>
        </Fade>

        {/* Step 4: Review & Generate */}
        <Fade in={activeStep === 3}>
          <Box>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
              <ReceiptIcon color="primary" />
              Review & Generate Bill
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <Card sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>Bill Summary</Typography>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Customer Details
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {quickBill.formData.customerName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {quickBill.formData.customerPhone}
                    </Typography>
                    {quickBill.formData.customerEmail && (
                      <Typography variant="body2" color="text.secondary">
                        {quickBill.formData.customerEmail}
                      </Typography>
                    )}
                  </Box>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Items ({quickBill.formData.items.length})
                    </Typography>
                    {quickBill.formData.items.map((item) => (
                      <Box key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
                        <Typography variant="body2">
                          {item.stockItem?.name} × {item.quantity}
                        </Typography>
                        <Typography variant="body2" fontWeight="medium">
                          ₹{item.subtotal.toFixed(2)}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Subtotal:</Typography>
                    <Typography variant="body2">₹{subtotal.toFixed(2)}</Typography>
                  </Box>
                  
                  {quickBill.formData.gstData.isGstInvoice && gstAmount > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">GST:</Typography>
                      <Typography variant="body2">₹{gstAmount.toFixed(2)}</Typography>
                    </Box>
                  )}
                  
                  <Divider sx={{ my: 1 }} />
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="h6">Total:</Typography>
                    <Typography variant="h6" color="primary" fontWeight="bold">
                      ₹{total.toFixed(2)}
                    </Typography>
                  </Box>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Card sx={{ p: 3, backgroundColor: 'grey.50' }}>
                  <Typography variant="h6" gutterBottom>Payment Info</Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Payment Mode
                    </Typography>
                    <Chip 
                      label={quickBill.formData.paymentData.paymentMode} 
                      color="primary" 
                      size="small"
                    />
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Payment Status
                    </Typography>
                    <Chip 
                      label={quickBill.formData.paymentData.paymentStatus} 
                      color={quickBill.formData.paymentData.paymentStatus === 'completed' ? 'success' : 'warning'}
                      size="small"
                    />
                  </Box>
                  
                  {(quickBill.formData.discountAmount || 0) > 0 && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Discount
                      </Typography>
                      <Typography variant="body2" color="success.main">
                        ₹{(quickBill.formData.discountAmount || 0).toFixed(2)}
                      </Typography>
                    </Box>
                  )}
                  
                  {quickBill.formData.gstData.isGstInvoice && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        GST Invoice
                      </Typography>
                      <Chip 
                        label="Enabled" 
                        color="success" 
                        size="small"
                        icon={<CheckCircleIcon />}
                      />
                    </Box>
                  )}
                </Card>
              </Grid>
            </Grid>
          </Box>
        </Fade>
      </Box>

      {/* Navigation Buttons */}
      <Box sx={{ p: 3, pt: 0, display: 'flex', justifyContent: 'space-between' }}>
        <Button
          disabled={activeStep === 0}
          onClick={handleBack}
          startIcon={<CancelIcon />}
        >
          Back
        </Button>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            onClick={onCancel}
            variant="outlined"
            startIcon={<CancelIcon />}
          >
            Cancel
          </Button>
          
          {activeStep === steps.length - 1 ? (
            <Button
              onClick={handleSubmit}
              variant="contained"
              startIcon={<SaveIcon />}
              disabled={quickBill.formData.items.length === 0 || quickBill.isSubmitting}
              sx={{ 
                background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #1976D2 30%, #1CB5E0 90%)',
                }
              }}
            >
              {quickBill.isSubmitting ? 'Generating...' : 'Generate Bill'}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              variant="contained"
              endIcon={<TrendingUpIcon />}
              disabled={activeStep === 0 && (!quickBill.formData.customerName || !quickBill.formData.customerPhone)}
            >
              Next
            </Button>
          )}
        </Box>
      </Box>

      {/* Item Dialog */}
      <Modal
        open={showItemDialog}
        onClose={() => {
          setShowItemDialog(false);
          setEditingItem(null);
          setNewItem({});
        }}
        aria-labelledby="item-dialog-title"
      >
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 600,
          bgcolor: 'background.paper',
          borderRadius: 2,
          boxShadow: 24,
          p: 4
        }}>
          <Typography id="item-dialog-title" variant="h6" gutterBottom>
            {editingItem ? 'Edit Item' : 'Add Item'}
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Product</InputLabel>
                <Select
                  value={editingItem?.stockItemId || newItem.stockItemId || ''}
                  onChange={(e) => {
                    const item = stockItems.find(item => item.id === e.target.value);
                    if (editingItem) {
                      handleItemUpdate(editingItem.id, { stockItemId: e.target.value });
                    } else {
                      setNewItem({ ...newItem, stockItemId: e.target.value });
                    }
                    onStockItemSelect?.(item!);
                  }}
                  label="Product"
                >
                  {stockItems.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.name} - ₹{item.sellingPrice} (Stock: {item.currentStock})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Quantity"
                type="number"
                value={editingItem?.quantity || newItem.quantity || ''}
                onChange={(e) => {
                  if (editingItem) {
                    handleItemUpdate(editingItem.id, { quantity: parseFloat(e.target.value) || 0 });
                  } else {
                    setNewItem({ ...newItem, quantity: parseFloat(e.target.value) || 0 });
                  }
                }}
                inputProps={{ min: 0.01, step: 0.01 }}
              />
            </Grid>
            
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Unit Price"
                type="number"
                value={editingItem?.unitPrice || newItem.unitPrice || ''}
                onChange={(e) => {
                  if (editingItem) {
                    handleItemUpdate(editingItem.id, { unitPrice: parseFloat(e.target.value) || 0 });
                  } else {
                    setNewItem({ ...newItem, unitPrice: parseFloat(e.target.value) || 0 });
                  }
                }}
                inputProps={{ min: 0, step: 0.01 }}
                InputProps={{
                  startAdornment: <Typography variant="body2">₹</Typography>
                }}
              />
            </Grid>
            
            {(editingItem || (newItem.quantity && newItem.unitPrice)) && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Subtotal"
                  value={`₹${((editingItem?.quantity || newItem.quantity || 0) * (editingItem?.unitPrice || newItem.unitPrice || 0)).toFixed(2)}`}
                  InputProps={{ readOnly: true }}
                  sx={{ '& .MuiInputBase-input': { color: 'success.main', fontWeight: 'bold' } }}
                />
              </Grid>
            )}
            
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>GST Configuration</InputLabel>
                <Select
                  value={editingItem?.gstConfigId || newItem.gstConfigId || ''}
                  onChange={(e) => {
                    if (editingItem) {
                      handleItemUpdate(editingItem.id, { gstConfigId: e.target.value });
                    } else {
                      setNewItem({ ...newItem, gstConfigId: e.target.value });
                    }
                  }}
                  label="GST Configuration"
                >
                  {gstConfigs.configs.map((config: any) => (
                    <MenuItem key={config.id} value={config.id}>
                      {config.name} - {config.gstType === 'cgst_sgst' ? `${config.cgstRate + config.sgstRate}%` : `${config.igstRate}%`}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Discount %"
                type="number"
                value={editingItem?.discountPercentage || newItem.discountPercentage || 0}
                onChange={(e) => {
                  if (editingItem) {
                    handleItemUpdate(editingItem.id, { discountPercentage: parseFloat(e.target.value) || 0 });
                  } else {
                    setNewItem({ ...newItem, discountPercentage: parseFloat(e.target.value) || 0 });
                  }
                }}
                inputProps={{ min: 0, max: 100, step: 0.01 }}
                InputProps={{
                  endAdornment: <Typography variant="body2">%</Typography>
                }}
              />
            </Grid>
            
            <Grid item xs={6}>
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
          
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button
              onClick={() => {
                setShowItemDialog(false);
                setEditingItem(null);
                setNewItem({});
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddItem}
              variant="contained"
              disabled={!newItem.stockItemId || !newItem.quantity || !newItem.unitPrice || !newItem.gstConfigId}
            >
              {editingItem ? 'Update' : 'Add'} Item
            </Button>
          </Box>
        </Box>
      </Modal>

      {/* Loading Overlay */}
      {isCalculatingGST && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999
          }}
        >
          <Card sx={{ p: 3, textAlign: 'center' }}>
            <CircularProgress size={40} />
            <Typography sx={{ mt: 2 }}>Calculating GST...</Typography>
          </Card>
        </Box>
      )}
    </Box>
  );
};

export default QuickBillFormModern;
