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
  Avatar,
  Tooltip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Badge,
  Fade,
  Slide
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
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Search as SearchIcon,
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
  FlashOn as FlashOnIcon,
  Print as PrintIcon,
  Download as DownloadIcon,
  Send as SendIcon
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

interface QuickBillCardProps extends QuickBillFormProps {
  stockItems?: StockItem[];
  customers?: CustomerEnhanced[];
  onStockItemSelect?: (item: StockItem) => void;
  onCustomerSelect?: (customer: CustomerEnhanced) => void;
}

const QuickBillCard: React.FC<QuickBillCardProps> = ({
  onSubmit,
  onCancel,
  initialData,
  businessSettings,
  stockItems = [],
  customers = [],
  onStockItemSelect,
  onCustomerSelect
}) => {
  const [customerName, setCustomerName] = useState(initialData?.customerName || '');
  const [customerPhone, setCustomerPhone] = useState(initialData?.customerPhone || '');
  const [customerEmail, setCustomerEmail] = useState(initialData?.customerEmail || '');
  const [customerAddress, setCustomerAddress] = useState(initialData?.customerAddress || '');
  const [items, setItems] = useState<BillItemEnhanced[]>(initialData?.items || []);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(initialData?.paymentMode || 'cash');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatusEnhanced>(initialData?.paymentStatus || 'pending');
  const [discountAmount, setDiscountAmount] = useState(initialData?.discountAmount || 0);
  const [isGstEnabled, setIsGstEnabled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [newItem, setNewItem] = useState<Partial<BillItemEnhanced>>({});
  const [editingItem, setEditingItem] = useState<BillItemEnhanced | null>(null);

  const {
    calculateGSTEnhanced,
    gstConfigs,
    isCalculating: isCalculatingGST
  } = useGSTCalculationEnhanced();

  // Calculate subtotal immediately
  const subtotal = items.reduce((sum, item) => {
    const itemSubtotal = (item.quantity || 0) * (item.unitPrice || 0);
    console.log('💰 Item calculation:', {
      name: item.stockItem?.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      calculated: itemSubtotal
    });
    return sum + itemSubtotal;
  }, 0);

  // Calculate GST
  const gstAmount = isGstEnabled ? (subtotal * 0.18) : 0; // 18% GST for simplicity
  const total = subtotal - discountAmount + gstAmount;

  console.log('💰 Real-time calculations:', { subtotal, discountAmount, gstAmount, total });

  // Handle add item
  const handleAddItem = useCallback(() => {
    if (newItem.stockItemId && newItem.quantity && newItem.unitPrice) {
      const stockItem = stockItems.find(item => item.id === newItem.stockItemId);
      const itemSubtotal = (newItem.quantity || 0) * (newItem.unitPrice || 0);
      
      const item: BillItemEnhanced = {
        id: Date.now().toString(),
        stockItemId: newItem.stockItemId,
        stockItem: stockItem!,
        quantity: newItem.quantity!,
        unitPrice: newItem.unitPrice!,
        subtotal: itemSubtotal,
        gstConfigId: 'default',
        gstConfig: { id: 'default', name: 'Default GST' } as any,
        discountPercentage: 0,
        discountAmount: 0,
        taxableValue: itemSubtotal,
        cgstRate: 0,
        cgstAmount: 0,
        sgstRate: 0,
        sgstAmount: 0,
        igstRate: 0,
        igstAmount: 0,
        cessRate: 0,
        cessAmount: 0,
        hsnCode: '',
        sacCode: '',
        totalAmount: itemSubtotal
      };

      setItems(prev => [...prev, item]);
      setNewItem({});
      setShowAddItem(false);
      onStockItemSelect?.(stockItem!);
      
      console.log('✅ Item added:', item);
    }
  }, [newItem, stockItems, onStockItemSelect]);

  // Handle update item
  const handleUpdateItem = useCallback((itemId: string, updates: Partial<BillItemEnhanced>) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const updatedItem = { ...item, ...updates };
        if (updates.quantity !== undefined || updates.unitPrice !== undefined) {
          const newSubtotal = (updatedItem.quantity || 0) * (updatedItem.unitPrice || 0);
          updatedItem.subtotal = newSubtotal;
          updatedItem.totalAmount = newSubtotal;
        }
        return updatedItem;
      }
      return item;
    }));
  }, []);

  // Handle remove item
  const handleRemoveItem = useCallback((itemId: string) => {
    setItems(prev => prev.filter(item => item.id !== itemId));
  }, []);

  // Handle submit
  const handleSubmit = useCallback(async () => {
    if (!customerName || !customerPhone || items.length === 0) {
      alert('Please fill in customer details and add at least one item');
      return;
    }

    setIsSubmitting(true);
    try {
      const billData = {
        customerName,
        customerPhone,
        customerEmail,
        customerAddress,
        items,
        paymentMode,
        paymentStatus,
        discountAmount,
        isGstEnabled,
        subtotal,
        gstAmount,
        total
      };

      console.log('🚀 Submitting bill:', billData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('✅ Bill submitted successfully');
      onSubmit?.(billData as any);
    } catch (error) {
      console.error('❌ Bill submission failed:', error);
      alert('Failed to submit bill. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [customerName, customerPhone, items, paymentMode, paymentStatus, discountAmount, isGstEnabled, subtotal, gstAmount, total, onSubmit]);

  console.log('🎯 QuickBillCard rendering with items:', items.length, 'subtotal:', subtotal);

  return (
    <Box sx={{ p: 2 }}>
      {/* Debug Info */}
      <Alert severity="success" sx={{ mb: 2, backgroundColor: '#4caf50', color: 'white' }}>
        <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
          🚀 QUICK BILL CARD IS NOW ON THE MAIN PAGE! 🚀
        </Typography>
        <Typography variant="h6" sx={{ color: 'white' }}>
          This should appear directly on the bills list page, not in a dialog!
        </Typography>
        <Typography variant="body2" sx={{ color: 'white' }}>
          Items: {items.length}, Subtotal: ₹{subtotal.toFixed(2)}
        </Typography>
      </Alert>
      
      <Grid container spacing={3}>
        {/* Customer Details Card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PersonIcon color="primary" />
                Customer Details
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Customer Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    InputProps={{
                      startAdornment: <PersonIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                    required
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    InputProps={{
                      startAdornment: <PhoneIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                    required
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Email (Optional)"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    InputProps={{
                      startAdornment: <EmailIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Address (Optional)"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    InputProps={{
                      startAdornment: <LocationIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Items Card */}
        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ShoppingCartIcon color="primary" />
                  Items ({items.length})
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setShowAddItem(true)}
                  size="small"
                >
                  Add Item
                </Button>
              </Box>

              {items.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <ShoppingCartIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No items added
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Click 'Add Item' to start adding items
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => setShowAddItem(true)}
                  >
                    Add First Item
                  </Button>
                </Box>
              ) : (
                <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ backgroundColor: 'grey.50' }}>
                        <TableCell>Item</TableCell>
                        <TableCell align="right">Qty</TableCell>
                        <TableCell align="right">Price</TableCell>
                        <TableCell align="right">Total</TableCell>
                        <TableCell align="center">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {items.map((item) => (
                        <TableRow key={item.id} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight="medium">
                              {item.stockItem?.name || 'Unknown Item'}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <TextField
                              type="number"
                              value={item.quantity}
                              onChange={(e) => handleUpdateItem(item.id, { quantity: parseFloat(e.target.value) || 0 })}
                              size="small"
                              sx={{ width: 80 }}
                              inputProps={{ min: 0.01, step: 0.01 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <TextField
                              type="number"
                              value={item.unitPrice}
                              onChange={(e) => handleUpdateItem(item.id, { unitPrice: parseFloat(e.target.value) || 0 })}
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
                              color="error"
                              onClick={() => handleRemoveItem(item.id)}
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

              {/* Add Item Form */}
              {showAddItem && (
                <Card sx={{ mt: 2, p: 2, backgroundColor: 'grey.50' }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Add New Item
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Select Product</InputLabel>
                        <Select
                          value={newItem.stockItemId || ''}
                          onChange={(e) => {
                            const stockItem = stockItems.find(item => item.id === e.target.value);
                            setNewItem({
                              ...newItem,
                              stockItemId: e.target.value,
                              unitPrice: stockItem?.sellingPrice || 0
                            });
                          }}
                          label="Select Product"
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
                        value={newItem.quantity || ''}
                        onChange={(e) => setNewItem({ ...newItem, quantity: parseFloat(e.target.value) || 0 })}
                        size="small"
                        inputProps={{ min: 0.01, step: 0.01 }}
                      />
                    </Grid>
                    
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        label="Unit Price"
                        type="number"
                        value={newItem.unitPrice || ''}
                        onChange={(e) => setNewItem({ ...newItem, unitPrice: parseFloat(e.target.value) || 0 })}
                        size="small"
                        inputProps={{ min: 0, step: 0.01 }}
                        InputProps={{
                          startAdornment: <Typography variant="body2">₹</Typography>
                        }}
                      />
                    </Grid>
                    
                    {(newItem.quantity && newItem.unitPrice) && (
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Total"
                          value={`₹${((newItem.quantity || 0) * (newItem.unitPrice || 0)).toFixed(2)}`}
                          InputProps={{ readOnly: true }}
                          size="small"
                          sx={{ '& .MuiInputBase-input': { color: 'success.main', fontWeight: 'bold' } }}
                        />
                      </Grid>
                    )}
                    
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                        <Button
                          size="small"
                          onClick={() => {
                            setShowAddItem(false);
                            setNewItem({});
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={handleAddItem}
                          disabled={!newItem.stockItemId || !newItem.quantity || !newItem.unitPrice}
                        >
                          Add Item
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                </Card>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Bill Summary Card */}
        <Grid item xs={12} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ReceiptIcon color="primary" />
                Bill Summary
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Subtotal:</Typography>
                  <Typography variant="body2" fontWeight="medium">
                    ₹{subtotal.toFixed(2)}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Discount:</Typography>
                  <TextField
                    type="number"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                    size="small"
                    sx={{ width: 100 }}
                    inputProps={{ min: 0, step: 0.01 }}
                    InputProps={{
                      startAdornment: <Typography variant="body2">₹</Typography>
                    }}
                  />
                </Box>
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={isGstEnabled}
                      onChange={(e) => setIsGstEnabled(e.target.checked)}
                    />
                  }
                  label="Enable GST (18%)"
                />
                
                {isGstEnabled && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">GST (18%):</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      ₹{gstAmount.toFixed(2)}
                    </Typography>
                  </Box>
                )}
                
                <Divider sx={{ my: 1 }} />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6">Total:</Typography>
                  <Typography variant="h6" color="primary" fontWeight="bold">
                    ₹{total.toFixed(2)}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ mb: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Payment Mode</InputLabel>
                  <Select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                    label="Payment Mode"
                  >
                    <MenuItem value="cash">Cash</MenuItem>
                    <MenuItem value="card">Card</MenuItem>
                    <MenuItem value="upi">UPI</MenuItem>
                    <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                    <MenuItem value="credit">Credit</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box sx={{ mb: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Payment Status</InputLabel>
                  <Select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value as PaymentStatusEnhanced)}
                    label="Payment Status"
                  >
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="partial_paid">Partial Paid</MenuItem>
                    <MenuItem value="credit">Credit</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleSubmit}
                disabled={!customerName || !customerPhone || items.length === 0 || isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={20} /> : <SendIcon />}
                sx={{ 
                  background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #1976D2 30%, #1CB5E0 90%)',
                  }
                }}
              >
                {isSubmitting ? 'Generating Bill...' : 'Generate Bill'}
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default QuickBillCard;
