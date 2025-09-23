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
  StepContent,
  Autocomplete
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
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
  Warning as WarningIcon,
  Business as BusinessIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';
import { useBillManagement } from '../../hooks/useBillManagement';
import { useGSTCalculationEnhanced } from '../../hooks/useGSTCalculationEnhanced';
import {
  NormalBillFormProps,
  BillItemEnhanced,
  StockItem,
  CustomerEnhanced,
  PaymentMode,
  PaymentStatusEnhanced
} from '../../types';
import QuickBillGSTPanel from './QuickBillGSTPanel';
import GSTSummaryCard from './GSTSummaryCard';
import BillItemGSTRow from './BillItemGSTRow';

interface NormalBillFormEnhancedProps extends NormalBillFormProps {
  stockItems?: StockItem[];
  customers?: CustomerEnhanced[];
  onStockItemSelect?: (item: StockItem) => void;
  onCustomerSelect?: (customer: CustomerEnhanced) => void;
}

const NormalBillFormEnhanced: React.FC<NormalBillFormEnhancedProps> = ({
  onSubmit,
  onCancel,
  billId,
  initialData,
  businessSettings,
  stockItems = [],
  customers = [],
  onStockItemSelect,
  onCustomerSelect
}) => {
  const {
    normalBill,
    updateNormalBill,
    addNormalBillItem,
    updateBillItem,
    removeBillItem,
    calculateGST,
    submitNormalBill,
    validateForm,
    resetForm,
    toggleGSTPanel,
    toggleAdvancedSettings,
    selectCustomer,
    normalBillTotal,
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
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerEnhanced | null>(null);
  const [customerSearchValue, setCustomerSearchValue] = useState('');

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
      updateNormalBill({
        gstData: {
          ...normalBill.formData.gstData,
          businessGstin: businessSettings.gstin,
          businessState: businessSettings.state
        }
      });
    }
  }, [businessSettings, updateNormalBill]);

  // Initialize form with initial data
  useEffect(() => {
    if (initialData) {
      updateNormalBill(initialData);
      
      // Set selected customer if customerId is provided
      if (initialData.customerId) {
        const customer = customers.find(c => c.id === initialData.customerId);
        if (customer) {
          setSelectedCustomer(customer);
          setCustomerSearchValue(customer.name);
        }
      }
    }
  }, [initialData, updateNormalBill, customers]);

  // Handle customer selection
  const handleCustomerSelect = useCallback((customer: CustomerEnhanced) => {
    setSelectedCustomer(customer);
    setCustomerSearchValue(customer.name);
    
    updateNormalBill({
      customerId: customer.id,
      gstData: {
        ...normalBill.formData.gstData,
        customerGstin: customer.gstNumber || '',
        customerState: customer.gstData?.stateCode || '27'
      }
    });
    
    selectCustomer(customer);
    onCustomerSelect?.(customer);
  }, [updateNormalBill, normalBill.formData.gstData, selectCustomer, onCustomerSelect]);

  // Handle GST calculation
  const handleGSTCalculation = useCallback(async () => {
    const isInterState = normalBill.formData.gstData.businessState !== normalBill.formData.gstData.customerState;
    await calculateGST('normal', isInterState);
  }, [calculateGST, normalBill.formData.gstData.businessState, normalBill.formData.gstData.customerState]);

  // Handle item addition
  const handleAddItem = useCallback(() => {
    if (newItem.stockItemId && newItem.quantity && newItem.unitPrice && newItem.gstConfigId) {
      const item: BillItemEnhanced = {
        id: Date.now().toString(),
        stockItemId: newItem.stockItemId,
        stockItem: stockItems.find(item => item.id === newItem.stockItemId)!,
        quantity: newItem.quantity,
        unitPrice: newItem.unitPrice,
        subtotal: newItem.quantity * newItem.unitPrice,
        gstConfigId: newItem.gstConfigId,
        gstConfig: gstConfigs.configs.find((config: any) => config.id === newItem.gstConfigId)!,
        discountPercentage: newItem.discountPercentage || 0,
        discountAmount: 0,
        taxableValue: 0,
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
        totalAmount: 0
      };
      
      addNormalBillItem(item);
      setNewItem({});
      setShowItemDialog(false);
      
      // Trigger GST calculation
      setTimeout(() => handleGSTCalculation(), 100);
    }
  }, [newItem, stockItems, gstConfigs, addNormalBillItem, handleGSTCalculation]);

  // Handle item update
  const handleItemUpdate = useCallback((itemId: string, updates: Partial<BillItemEnhanced>) => {
    updateBillItem('normal', itemId, updates);
    setTimeout(() => handleGSTCalculation(), 100);
  }, [updateBillItem, handleGSTCalculation]);

  // Handle item removal
  const handleItemRemove = useCallback((itemId: string) => {
    removeBillItem('normal', itemId);
    setTimeout(() => handleGSTCalculation(), 100);
  }, [removeBillItem, handleGSTCalculation]);

  // Handle form submission
  const handleSubmit = useCallback(async () => {
    try {
      const result = await submitNormalBill();
      if (result) {
        onSubmit?.(result.bill as any);
      }
    } catch (error) {
      console.error('Form submission failed:', error);
    }
  }, [submitNormalBill, onSubmit]);

  // Handle form reset
  const handleReset = useCallback(() => {
    resetForm('normal');
    setActiveStep(0);
    setSelectedCustomer(null);
    setCustomerSearchValue('');
  }, [resetForm]);

  // Get step content
  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              <BusinessIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Bill Details
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Autocomplete
                  options={customers}
                  getOptionLabel={(option) => `${option.name} - ${option.phone}`}
                  value={selectedCustomer}
                  onChange={(_, newValue) => {
                    if (newValue) {
                      handleCustomerSelect(newValue);
                    }
                  }}
                  inputValue={customerSearchValue}
                  onInputChange={(_, newInputValue) => {
                    setCustomerSearchValue(newInputValue);
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select Customer"
                      error={!!normalBill.validationErrors.customer?.name}
                      helperText={normalBill.validationErrors.customer?.name}
                      required
                    />
                  )}
                  renderOption={(props, option) => (
                    <Box component="li" {...props}>
                      <Box>
                        <Typography variant="body1" fontWeight="medium">
                          {option.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {option.phone} • {option.email}
                        </Typography>
                        {option.gstNumber && (
                          <Typography variant="caption" color="text.secondary">
                            GST: {option.gstNumber}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  )}
                />
              </Grid>
              
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Bill Date"
                  type="date"
                  value={normalBill.formData.billDate}
                  onChange={(e) => updateNormalBill({ billDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
              
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Due Date (Optional)"
                  type="date"
                  value={normalBill.formData.dueDate || ''}
                  onChange={(e) => updateNormalBill({ dueDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>

            {/* Customer Information Display */}
            {selectedCustomer && (
              <Card sx={{ mt: 2, bgcolor: 'background.paper' }}>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    <PersonIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Customer Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" color="text.secondary">
                        Name: <strong>{selectedCustomer.name}</strong>
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Phone: <strong>{selectedCustomer.phone}</strong>
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Email: <strong>{selectedCustomer.email}</strong>
                      </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" color="text.secondary">
                        Address: <strong>{selectedCustomer.address}</strong>
                      </Typography>
                      {selectedCustomer.gstNumber && (
                        <Typography variant="body2" color="text.secondary">
                          GST: <strong>{selectedCustomer.gstNumber}</strong>
                        </Typography>
                      )}
                      <Typography variant="body2" color="text.secondary">
                        Type: <strong>{selectedCustomer.type}</strong>
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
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

            {normalBill.formData.items.length === 0 ? (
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
                    {normalBill.formData.items.map((item) => (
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

            {normalBill.validationErrors.items && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {Object.values(normalBill.validationErrors.items).join(', ')}
              </Alert>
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
            
            <QuickBillGSTPanel
              billData={normalBill.formData as any}
              onGSTUpdate={(gstData: any) => updateNormalBill({ gstData: { ...normalBill.formData.gstData, ...gstData } })}
              businessState={normalBill.formData.gstData.businessState}
              businessGstNumber={normalBill.formData.gstData.businessGstin}
              showAdvanced={false}
            />

            {normalBill.formData.gstData.gstSummary && normalBill.formData.gstData.gstSummary.grandTotal > 0 && (
              <Box sx={{ mt: 3 }}>
                <GSTSummaryCard
                  gstSummary={normalBill.formData.gstData.gstSummary}
                  isInterState={normalBill.formData.gstData.isInterState}
                  showBreakdown={true}
                />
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
                    value={normalBill.formData.paymentData.paymentMode}
                    label="Payment Mode"
                    onChange={(e) => updateNormalBill({
                      paymentData: {
                        ...normalBill.formData.paymentData,
                        paymentMode: e.target.value as PaymentMode
                      }
                    })}
                  >
                    <MenuItem value="cash">Cash</MenuItem>
                    <MenuItem value="card">Card</MenuItem>
                    <MenuItem value="upi">UPI</MenuItem>
                    <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                    <MenuItem value="credit">Credit</MenuItem>
                    <MenuItem value="cheque">Cheque</MenuItem>
                    <MenuItem value="wallet">Wallet</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Payment Status</InputLabel>
                  <Select
                    value={normalBill.formData.paymentData.paymentStatus}
                    label="Payment Status"
                    onChange={(e) => updateNormalBill({
                      paymentData: {
                        ...normalBill.formData.paymentData,
                        paymentStatus: e.target.value as PaymentStatusEnhanced
                      }
                    })}
                  >
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="partial_paid">Partial Paid</MenuItem>
                    <MenuItem value="credit">Credit</MenuItem>
                    <MenuItem value="overdue">Overdue</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              {normalBill.formData.paymentData.paymentStatus === 'partial_paid' && (
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Paid Amount"
                    type="number"
                    value={normalBill.formData.paymentData.paidAmount}
                    onChange={(e) => updateNormalBill({
                      paymentData: {
                        ...normalBill.formData.paymentData,
                        paidAmount: parseFloat(e.target.value) || 0
                      }
                    })}
                    error={!!normalBill.validationErrors.payment?.paidAmount}
                    helperText={normalBill.validationErrors.payment?.paidAmount}
                  />
                </Grid>
              )}
              
              {normalBill.formData.paymentData.paymentStatus === 'credit' && (
                <>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Credit Amount"
                      type="number"
                      value={normalBill.formData.paymentData.creditAmount || 0}
                      onChange={(e) => updateNormalBill({
                        paymentData: {
                          ...normalBill.formData.paymentData,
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
                      value={normalBill.formData.paymentData.creditDueDate || ''}
                      onChange={(e) => updateNormalBill({
                        paymentData: {
                          ...normalBill.formData.paymentData,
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
                value={normalBill.formData.notes}
                onChange={(e) => updateNormalBill({ notes: e.target.value })}
              />
            </Box>

            <Box sx={{ mt: 2 }}>
              <TextField
                fullWidth
                label="Terms & Conditions (Optional)"
                multiline
                rows={3}
                value={normalBill.formData.terms}
                onChange={(e) => updateNormalBill({ terms: e.target.value })}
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
          {billId ? 'Edit Normal Bill' : 'Create Normal Bill'}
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
            disabled={normalBill.isSubmitting || isCalculatingGST}
          >
            {normalBill.isSubmitting ? <CircularProgress size={20} /> : (billId ? 'Update Bill' : 'Create Bill')}
          </Button>
        </Box>
      </Box>

      {/* Stepper */}
      <Stepper activeStep={activeStep} orientation="horizontal" sx={{ mb: 3 }}>
        <Step>
          <StepLabel>Bill Details</StepLabel>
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
              disabled={normalBill.isSubmitting || isCalculatingGST}
            >
              {normalBill.isSubmitting ? <CircularProgress size={20} /> : (billId ? 'Update Bill' : 'Create Bill')}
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

export default NormalBillFormEnhanced;
