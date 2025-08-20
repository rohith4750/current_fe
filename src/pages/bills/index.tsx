import React, { useState, useMemo } from 'react';
import {
  Box,
  Grid,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Fab,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Badge,
  Tabs,
  Tab
} from '@mui/material';
import {
  Add,
  Search,
  Edit,
  Delete,
  Visibility,
  Receipt,
  Payment,
  Download,
  Refresh,
  Email,
  Print,
  LocalOffer,
  Person,
  CalendarToday,
  AttachMoney,
  CheckCircle,
  Warning,
  Error,
  Fastfood,
  Description,
  ShoppingCart,
  Close,
  Info
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { billService, customerService, stockService } from '../../services';
import { Bill, CreateBillData, CreateQuickBillData, Customer, StockItem, CreateBillItemData } from '../../types';
import Loading from '../../components/common/loading';
import CustomCard from '../../components/common/custom-card';
import CustomButton from '../../components/common/custom-button';
import BillReceipt from '../../components/common/bill-receipt';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps): JSX.Element {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`bill-tabpanel-${index}`}
      aria-labelledby={`bill-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

interface QuickBillFormData {
  customerName: string;
  customerPhone: string;
  items: Array<{
    stockItemId: string;
    quantity: number;
    unitPrice: number;
  }>;
  paymentMode: 'cash' | 'debit' | 'card' | 'upi';
  discountAmount: number;
}

interface NormalBillFormData {
  customerId: string;
  items: Array<{
    stockItemId: string;
    quantity: number;
    unitPrice: number;
  }>;
  paymentMode: 'cash' | 'debit' | 'card' | 'upi';
  discountAmount: number;
  dueDate: string;
  notes: string;
  terms: string;
}

const Bills: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [tabValue, setTabValue] = useState(0);
  const [openQuickBillDialog, setOpenQuickBillDialog] = useState(false);
  const [openNormalBillDialog, setOpenNormalBillDialog] = useState(false);
  const [openPrintPreviewDialog, setOpenPrintPreviewDialog] = useState(false);
  const [selectedBillForPrint, setSelectedBillForPrint] = useState<Bill | null>(null);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  
  // Quick Bill Form State
  const [quickBillForm, setQuickBillForm] = useState<QuickBillFormData>({
    customerName: '',
    customerPhone: '',
    items: [],
    paymentMode: 'cash',
    discountAmount: 0,
  });

  // Normal Bill Form State
  const [normalBillForm, setNormalBillForm] = useState<NormalBillFormData>({
    customerId: '',
    items: [],
    paymentMode: 'cash',
    discountAmount: 0,
    dueDate: '',
    notes: '',
    terms: ''
  });

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  // Fetch bills with pagination and filters
  const { data: billsData, isLoading, error } = useQuery(
    ['bills', page, rowsPerPage, filterStatus, filterType],
    async () => {
      console.log('🚀 Fetching bills with params:', {
        page: page + 1,
        limit: rowsPerPage,
        status: filterStatus === 'all' ? undefined : filterStatus as 'pending' | 'paid' | 'cancelled',
        type: filterType === 'all' ? undefined : filterType as 'normal' | 'quick'
      });
      
      const result = await billService.getBills({
        page: page + 1,
        limit: rowsPerPage,
        status: filterStatus === 'all' ? undefined : filterStatus as 'pending' | 'paid' | 'cancelled',
        type: filterType === 'all' ? undefined : filterType as 'normal' | 'quick'
      });
      
      console.log('📥 Bills API response:', result);
      return result;
    },
    {
      keepPreviousData: true,
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch customers for form
  const { data: customers } = useQuery(
    ['customers'],
    async () => {
      console.log('🚀 Fetching customers...');
      
      const result = await customerService.getCustomers({ limit: 100 });
      
      console.log('📥 Customers API response:', result);
      return result;
    },
    {
      staleTime: 600000, // 10 minutes
    }
  );

  // Fetch stock items for form
  const { data: stockItems } = useQuery(
    ['stockItems'],
    async () => {
      console.log('🚀 Fetching stock items...');
      
      const result = await stockService.getStockItems({ limit: 100 });
      
      console.log('📥 Stock items API response:', result);
      return result;
    },
    {
      staleTime: 600000, // 10 minutes
    }
  );

  // Ensure stock items is always an array with additional safety checks
  const safeStockItems: StockItem[] = React.useMemo(() => {
    console.log('🔍 Processing stock items:', stockItems);
    
    if (Array.isArray(stockItems)) {
      console.log('✅ Stock items is array:', stockItems);
      return stockItems;
    }
    if (stockItems && typeof stockItems === 'object' && stockItems !== null) {
      const data = stockItems as any;
      console.log('📋 Stock items object structure:', data);
      
      // Check for different possible structures
      if ('stockItems' in data && Array.isArray(data.stockItems)) {
        console.log('✅ Found stockItems array:', data.stockItems);
        return data.stockItems;
      }
      if ('data' in data && Array.isArray(data.data)) {
        console.log('✅ Found data array:', data.data);
        return data.data;
      }
    }
    // Fallback to empty array if all else fails
    console.log('❌ No valid stock items structure found, using empty array');
    return [];
  }, [stockItems]);

  // Ensure customers is always an array with additional safety checks
  const safeCustomers: Customer[] = React.useMemo(() => {
    console.log('🔍 Processing customers:', customers);
    
    if (Array.isArray(customers)) {
      console.log('✅ Customers is array:', customers);
      return customers;
    }
    if (customers && typeof customers === 'object' && customers !== null) {
      const data = customers as any;
      console.log('📋 Customers object structure:', data);
      
      // Check for different possible structures
      if ('customers' in data && Array.isArray(data.customers)) {
        console.log('✅ Found customers array:', data.customers);
        return data.customers;
      }
      if ('data' in data && Array.isArray(data.data)) {
        console.log('✅ Found data array:', data.data);
        return data.data;
      }
    }
    // Fallback to empty array if all else fails
    console.log('❌ No valid customers structure found, using empty array');
    return [];
  }, [customers]);

  // Create quick bill mutation
  const createQuickBillMutation = useMutation(
    billService.createQuickBill,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['bills']);
        setSnackbar({
          open: true,
          message: '⚡ Quick bill generated successfully in seconds!',
          severity: 'success'
        });
        handleCloseQuickBillDialog();
      },
      onError: (error: any) => {
        console.error('Quick bill creation error:', error);
        
        // Handle different types of errors
        if (error.response?.status === 500) {
          setSnackbar({
            open: true,
            message: 'Server error: Backend service unavailable. Using development mode.',
            severity: 'info'
          });
        } else if (error.response?.status === 404) {
          setSnackbar({
            open: true,
            message: 'API endpoint not found. Please check backend configuration.',
            severity: 'error'
          });
        } else if (error.message?.includes('Network Error')) {
          setSnackbar({
            open: true,
            message: 'Network error: Cannot connect to server. Check if backend is running.',
            severity: 'error'
          });
        } else {
          setSnackbar({
            open: true,
            message: error.message || 'Failed to create quick bill',
            severity: 'error'
          });
        }
      }
    }
  );

  // Create normal bill mutation
  const createNormalBillMutation = useMutation(
    billService.createBill,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['bills']);
        setSnackbar({
          open: true,
          message: 'Normal bill created successfully!',
          severity: 'success'
        });
        handleCloseNormalBillDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to create normal bill',
          severity: 'error'
        });
      }
    }
  );

  // Update bill status mutation
  const updateBillStatusMutation = useMutation(
    ({ id, status }: { id: string; status: 'pending' | 'paid' | 'cancelled' }) =>
      billService.updateBillStatus(id, status),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['bills']);
        setSnackbar({
          open: true,
          message: 'Bill status updated successfully!',
          severity: 'success'
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to update bill status',
          severity: 'error'
        });
      }
    }
  );

  // Delete bill mutation
  const deleteBillMutation = useMutation(
    billService.deleteBill,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['bills']);
        setSnackbar({
          open: true,
          message: 'Bill deleted successfully!',
          severity: 'success'
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to delete bill',
          severity: 'error'
        });
      }
    }
  );

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleOpenQuickBillDialog = () => {
    setQuickBillForm({
      customerName: '',
      customerPhone: '',
      items: [],
      paymentMode: 'cash',
      discountAmount: 0,
    });
    setOpenQuickBillDialog(true);
  };

  const handleOpenNormalBillDialog = () => {
    setNormalBillForm({
      customerId: '',
      items: [],
      paymentMode: 'cash',
      discountAmount: 0,
      dueDate: '',
      notes: '',
      terms: ''
    });
    setOpenNormalBillDialog(true);
  };

  const handleCloseQuickBillDialog = () => {
    setOpenQuickBillDialog(false);
    setQuickBillForm({
      customerName: '',
      customerPhone: '',
      items: [],
      paymentMode: 'cash',
      discountAmount: 0,
    });
  };

  const handleCloseNormalBillDialog = () => {
    setOpenNormalBillDialog(false);
    setNormalBillForm({
      customerId: '',
      items: [],
      paymentMode: 'cash',
      discountAmount: 0,
      dueDate: '',
      notes: '',
      terms: ''
    });
  };

  const handleQuickBillSubmit = async () => {
    // Enhanced validation with specific messages
    if (!quickBillForm.customerName.trim()) {
      setSnackbar({
        open: true,
        message: 'Please enter customer name',
        severity: 'error'
      });
      return;
    }
    
    if (!quickBillForm.customerPhone.trim()) {
      setSnackbar({
        open: true,
        message: 'Please enter customer phone number',
        severity: 'error'
      });
      return;
    }
    
    if (quickBillForm.items.length === 0) {
      setSnackbar({
        open: true,
        message: 'Please add at least one item to the bill',
        severity: 'error'
      });
      return;
    }
    
    // Check if all items have valid data with better type handling
    const invalidItems = quickBillForm.items.filter(item => {
      const hasStockItem = !!item.stockItemId && item.stockItemId.trim() !== '';
      const hasValidQuantity = Number(item.quantity) > 0;
      const hasValidPrice = Number(item.unitPrice) > 0;
      
      return !hasStockItem || !hasValidQuantity || !hasValidPrice;
    });
    
    if (invalidItems.length > 0) {
      console.log('Invalid items:', invalidItems); // Debug log
      setSnackbar({
        open: true,
        message: 'Please complete all item details (item, quantity, and price)',
        severity: 'error'
      });
      return;
    }

    // Debug: Log the data being sent to identify constraint issues
    console.log('Submitting quick bill data:', {
      customerName: quickBillForm.customerName,
      customerPhone: quickBillForm.customerPhone,
      itemsCount: quickBillForm.items.length,
      items: quickBillForm.items.map(item => ({
        stockItemId: item.stockItemId,
        quantity: item.quantity,
        unitPrice: item.unitPrice
      })),
      paymentMode: quickBillForm.paymentMode,
      discountAmount: quickBillForm.discountAmount
    });

    // Retry mechanism for constraint violations
    const maxRetries = 3;
    let retryCount = 0;
    
    while (retryCount < maxRetries) {
      try {
        // Add timestamp and unique identifiers to ensure uniqueness
        const billDataWithTimestamp = {
          ...quickBillForm,
          timestamp: new Date().toISOString(),
          sessionId: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          retryAttempt: retryCount + 1
        };
        
        await createQuickBillMutation.mutateAsync(billDataWithTimestamp);
        break; // Success, exit retry loop
      } catch (error: any) {
        console.error(`Quick bill submission error (attempt ${retryCount + 1}):`, error);
        
        // Enhanced error logging for debugging
        if (error.response?.data) {
          console.error('Full error response:', error.response.data);
          console.error('Error details:', {
            status: error.response.status,
            statusText: error.response.statusText,
            error: error.response.data.error,
            message: error.response.data.message
          });
        }
        
        // Check if it's a constraint violation that might be resolved with retry
        if (error.message && error.message.includes('duplicate key value violates unique constraint')) {
          retryCount++;
          
          if (retryCount >= maxRetries) {
            setSnackbar({
              open: true,
              message: 'Bill creation failed after multiple attempts. Please try again with different details.',
              severity: 'error'
            });
            return;
          }
          
          // Wait before retrying (exponential backoff)
          const delay = Math.pow(2, retryCount) * 1000; // 2s, 4s, 8s
          await new Promise(resolve => setTimeout(resolve, delay));
          
          setSnackbar({
            open: true,
            message: `Retrying bill creation... (Attempt ${retryCount + 1}/${maxRetries})`,
            severity: 'info'
          });
        } else {
          // Non-retryable error
          setSnackbar({
            open: true,
            message: error.message || 'Failed to create quick bill. Please try again.',
            severity: 'error'
          });
          break;
        }
      }
    }
  };

  const handleNormalBillSubmit = async () => {
    if (!normalBillForm.customerId || normalBillForm.items.length === 0) {
      setSnackbar({
        open: true,
        message: 'Customer and at least one item are required',
        severity: 'error'
      });
      return;
    }

    try {
      await createNormalBillMutation.mutateAsync(normalBillForm);
    } catch (error) {
      console.error('Normal bill submission error:', error);
    }
  };

  const addItemToQuickBill = () => {
    setQuickBillForm({
      ...quickBillForm,
      items: [...quickBillForm.items, { stockItemId: '', quantity: 1, unitPrice: 0 }]
    });
  };

  const addItemToNormalBill = () => {
    setNormalBillForm({
      ...normalBillForm,
      items: [...normalBillForm.items, { stockItemId: '', quantity: 1, unitPrice: 0 }]
    });
  };

  const removeItemFromQuickBill = (index: number) => {
    const newItems = [...quickBillForm.items];
    newItems.splice(index, 1);
    setQuickBillForm({ ...quickBillForm, items: newItems });
  };

  const removeItemFromNormalBill = (index: number) => {
    const newItems = [...normalBillForm.items];
    newItems.splice(index, 1);
    setNormalBillForm({ ...normalBillForm, items: newItems });
  };

  const updateQuickBillItem = (index: number, field: string, value: any) => {
    const newItems = [...quickBillForm.items];
    
    // Ensure proper type conversion for numeric fields
    let processedValue = value;
    if (field === 'quantity') {
      processedValue = parseInt(value) || 1;
    } else if (field === 'unitPrice') {
      processedValue = parseFloat(value) || 0;
    }
    
    newItems[index] = { ...newItems[index], [field]: processedValue };
    
    // Auto-calculate unit price if stock item is selected
    if (field === 'stockItemId' && value) {
      const stockItem = safeStockItems.find(item => item.id === value);
      if (stockItem) {
        newItems[index].unitPrice = stockItem.sellingPrice;
      }
    }
    
    setQuickBillForm({ ...quickBillForm, items: newItems });
  };

  const updateNormalBillItem = (index: number, field: string, value: any) => {
    const newItems = [...normalBillForm.items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    // Auto-calculate unit price if stock item is selected
    if (field === 'stockItemId' && value) {
      const stockItem = safeStockItems.find(item => item.id === value);
      if (stockItem) {
        newItems[index].unitPrice = stockItem.sellingPrice;
      }
    }
    
    setNormalBillForm({ ...normalBillForm, items: newItems });
  };

  const calculateQuickBillTotals = () => {
    const subtotal = quickBillForm.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const discount = quickBillForm.discountAmount;
    const total = subtotal - discount;
    return { subtotal, discount, total };
  };

  const calculateNormalBillTotals = () => {
    const subtotal = normalBillForm.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const discount = normalBillForm.discountAmount;
    const total = subtotal - discount;
    return { subtotal, discount, total };
  };

  const handleStatusUpdate = async (bill: Bill, newStatus: 'pending' | 'paid' | 'cancelled') => {
    try {
      await updateBillStatusMutation.mutateAsync({
        id: bill.id,
        status: newStatus
      });
    } catch (error) {
      console.error('Status update error:', error);
    }
  };

  const handleDelete = async (bill: Bill) => {
    if (window.confirm(`Are you sure you want to delete bill ${bill.billNumber}?`)) {
      try {
        await deleteBillMutation.mutateAsync(bill.id);
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const handlePrintPreview = (bill: Bill) => {
    setSelectedBillForPrint(bill);
    setOpenPrintPreviewDialog(true);
  };

  const handlePrint = () => {
    if (selectedBillForPrint) {
      // Safe handling for bill data
      const safeItems = selectedBillForPrint.items || [];
      const safeBillDate = selectedBillForPrint.billDate || new Date().toISOString();
      const safeBillNumber = selectedBillForPrint.billNumber || 'N/A';
      const safeCustomer = selectedBillForPrint.customer || { name: selectedBillForPrint.customerName || 'Unknown Customer' };
      const safeSubtotal = selectedBillForPrint.subtotal || 0;
      const safeTotalAmount = selectedBillForPrint.totalAmount || 0;
      const safePaymentMode = selectedBillForPrint.paymentMode || 'cash';
      
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Print Bill - ${safeBillNumber}</title>
              <style>
                body { margin: 0; padding: 20px; font-family: monospace; }
                @media print { body { padding: 0; } }
              </style>
            </head>
            <body>
              <div id="bill-content"></div>
            </body>
          </html>
        `);
        
        // Render the bill receipt in the new window
        const billContent = printWindow.document.getElementById('bill-content');
        if (billContent) {
          // Create a temporary container to render the React component
          const tempContainer = document.createElement('div');
          tempContainer.innerHTML = `
            <div style="width: 100%; max-width: 400px; margin: 0 auto; padding: 20px; font-family: monospace; background: white; color: black;">
              <div style="text-align: center; margin-bottom: 20px;">
                <div style="font-weight: bold; font-size: 20px; margin-bottom: 10px;">WELCOME!!!</div>
                <div style="font-size: 16px; font-weight: bold;">Original Receipt</div>
              </div>
              
              <div style="margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                  <span>Date: ${new Date(safeBillDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  <span>Time: ${new Date(safeBillDate).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                </div>
                <div>Receipt No.: ${safeBillNumber}</div>
                ${safeCustomer.name ? `<div>Customer: ${safeCustomer.name}</div>` : ''}
              </div>
              
              <hr style="border: 1px solid black; margin: 20px 0;">
              
              <div style="margin-bottom: 20px;">
                <div style="display: grid; grid-template-columns: 3fr 1fr 1fr 1fr; gap: 10px; margin-bottom: 10px; font-weight: bold;">
                  <div>Description</div>
                  <div style="text-align: center;">Qty</div>
                  <div style="text-align: center;">Price</div>
                  <div style="text-align: right;">Subtotal</div>
                </div>
                <hr style="border: 1px solid black; margin: 10px 0;">
                ${safeItems.map(item => `
                  <div style="display: grid; grid-template-columns: 3fr 1fr 1fr 1fr; gap: 10px; margin-bottom: 10px;">
                    <div style="font-size: 12px;">${item.stockItem?.name || 'Unknown Item'}</div>
                    <div style="text-align: center;">${item.quantity || 0}</div>
                    <div style="text-align: center;">₹${item.unitPrice || 0}</div>
                    <div style="text-align: right;">₹${item.subtotal || 0}</div>
                  </div>
                `).join('')}
              </div>
              
              <hr style="border: 1px solid black; margin: 20px 0;">
              
              <div style="margin-bottom: 20px;">
                <div>MODE: ${safePaymentMode.toUpperCase()}</div>
              </div>
              
              <div style="text-align: right; margin-bottom: 20px;">
                <div style="margin-bottom: 5px;">Sub Total: ₹${safeSubtotal.toLocaleString()}</div>
                ${safeItems.some(item => item.stockItem?.isGstApplicable) ? 
                  '<div style="margin-bottom: 5px;">CGST: ' + (safeItems.find(item => item.stockItem?.isGstApplicable)?.stockItem?.gstRate || 0) + '% ₹' + ((safeSubtotal * (safeItems.find(item => item.stockItem?.isGstApplicable)?.stockItem?.gstRate || 0) / 100 / 2)).toFixed(2) + '</div>' +
                  '<div style="margin-bottom: 5px;">SGST: ' + (safeItems.find(item => item.stockItem?.isGstApplicable)?.stockItem?.gstRate || 0) + '% ₹' + ((safeSubtotal * (safeItems.find(item => item.stockItem?.isGstApplicable)?.stockItem?.gstRate || 0) / 100 / 2)).toFixed(2) + '</div>'
                : ''}
                <div style="font-weight: bold; font-size: 16px;">Total: ₹${safeTotalAmount.toLocaleString()}</div>
              </div>
              
              <hr style="border: 1px solid black; margin: 20px 0;">
              
              <div style="text-align: center;">
                <div style="margin-bottom: 10px; font-weight: bold;">SAVE PAPER SAVE NATURE !!</div>
                <div style="font-weight: bold;">THANK YOU FOR A DELICIOUS MEAL.</div>
              </div>
            </div>
          `;
          billContent.appendChild(tempContainer);
        }
        
        printWindow.document.close();
        printWindow.focus();
        
        // Wait for content to load then print
        setTimeout(() => {
          if (printWindow) {
            printWindow.print();
            printWindow.close();
          }
        }, 500);
      }
    }
  };

  const handleGeneratePDF = async (bill: Bill) => {
    try {
      const blob = await billService.generateBillPDF(bill.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${bill.billNumber}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to generate PDF',
        severity: 'error'
      });
    }
  };

  const handleSendEmail = async (bill: Bill) => {
    try {
      const customerEmail = bill.customer?.email || bill.customerEmail;
      if (customerEmail) {
        await billService.sendBillEmail(bill.id, customerEmail);
        setSnackbar({
          open: true,
          message: 'Bill sent via email successfully!',
          severity: 'success'
        });
      } else {
        setSnackbar({
          open: true,
          message: 'Customer email not found',
          severity: 'info'
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to send email',
        severity: 'error'
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'success';
      case 'pending': return 'warning';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle />;
      case 'pending': return <Warning />;
      case 'cancelled': return <Error />;
      default: return <Receipt />;
    }
  };

  const filteredBills = useMemo(() => {
    console.log('🔍 Processing bills data:', billsData);
    
    if (!billsData?.data) {
      console.log('❌ No bills data available');
      return [];
    }
    
    console.log('✅ Bills data found:', billsData.data);
    console.log('📊 Bills pagination:', billsData.pagination);
    
    return billsData.data;
  }, [billsData]);

  if (isLoading) {
    return <Loading text="Loading bills..." size="large" />;
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Failed to load bills. Please try again.
      </Alert>
    );
  }

  return (
    <Box sx={{ 
      p: 3, 
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', 
      minHeight: '100vh' 
    }}>
      {/* Header */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        mb: 4,
        background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
        p: 3,
        borderRadius: 4,
        color: 'white',
        boxShadow: '0 10px 25px rgba(30, 64, 175, 0.15)'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box sx={{ 
            width: 48, 
            height: 48, 
            bgcolor: '#f59e0b', 
            borderRadius: 2, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            mr: 2
          }}>
            <Receipt sx={{ fontSize: 24, color: 'white' }} />
          </Box>
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
              Sales & Billing
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, fontSize: '1.125rem' }}>
              ⚡ Generate bills in under 30 seconds with minimal clicks
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleOpenQuickBillDialog}
            sx={{
              background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
              color: 'white',
              '&:hover': {
                background: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)'
              }
            }}
          >
            New Bill
          </Button>
        </Box>
      </Box>

      {/* Bill Creation Tabs */}
      <CustomCard sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="bill creation tabs">
            <Tab 
              label="⚡ Quick Bill" 
              icon={<Fastfood />} 
              iconPosition="start"
              onClick={handleOpenQuickBillDialog}
              sx={{
                fontWeight: 600,
                '&.Mui-selected': {
                  color: '#1e3a8a',
                  fontWeight: 700
                }
              }}
            />
            <Tab 
              label="Normal Bill" 
              icon={<Description />} 
              iconPosition="start"
              onClick={handleOpenNormalBillDialog}
              sx={{
                fontWeight: 600,
                '&.Mui-selected': {
                  color: '#1e3a8a',
                  fontWeight: 700
                }
              }}
            />
          </Tabs>
        </Box>
      </CustomCard>

      {/* Search and Filters */}
      <CustomCard sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search bills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterStatus}
                  label="Status"
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="paid">Paid</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={filterType}
                  label="Type"
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  <MenuItem value="normal">Normal</MenuItem>
                  <MenuItem value="quick">Quick</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <CustomButton
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => queryClient.invalidateQueries(['bills'])}
              >
                Refresh
              </CustomButton>
            </Grid>
          </Grid>
        </CardContent>
      </CustomCard>

      {/* Bills Table */}
      <CustomCard>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Bill Details</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredBills.map((bill) => {
                console.log('🔍 Processing bill:', bill);
                console.log('📋 Bill items:', bill.items);
                console.log('💰 Bill amounts:', {
                  totalAmount: bill.totalAmount,
                  discountAmount: bill.discountAmount,
                  status: bill.status,
                  paymentMode: bill.paymentMode
                });
                
                const customer = bill.customer || { name: bill.customerName, phone: bill.customerPhone };
                const totalItems = bill.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
                const safeTotalAmount = bill.totalAmount || 0;
                const safeDiscountAmount = bill.discountAmount || 0;
                const safePaymentMode = bill.paymentMode || 'cash';
                const safeStatus = bill.status || 'pending';
                const safeBillDate = bill.billDate || new Date().toISOString().split('T')[0];
                const safeDueDate = bill.dueDate;

                return (
                  <TableRow key={bill.id} hover>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: 'monospace', color: '#1e293b' }}>
                          {bill.billNumber}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748b' }}>
                          {bill.type} • {totalItems} items
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: '#1e293b' }}>
                          {bill.customerName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748b' }}>
                          {safePaymentMode}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b' }}>
                          ₹{safeTotalAmount.toLocaleString()}
                        </Typography>
                        {safeDiscountAmount > 0 && (
                          <Typography variant="caption" sx={{ color: '#64748b' }}>
                            -₹{safeDiscountAmount.toLocaleString()} discount
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={safeStatus}
                        color={getStatusColor(safeStatus)}
                        size="small"
                        icon={getStatusIcon(safeStatus)}
                      />
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ color: '#1e293b' }}>
                          {new Date(safeBillDate).toLocaleDateString()}
                        </Typography>
                        {safeDueDate && (
                          <Typography variant="caption" sx={{ color: '#64748b' }}>
                            Due: {new Date(safeDueDate).toLocaleDateString()}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title="View Details">
                          <IconButton size="small" sx={{ color: '#3b82f6' }}>
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Print Bill">
                          <IconButton
                            size="small"
                            sx={{ color: '#3b82f6' }}
                            onClick={() => handlePrintPreview(bill)}
                          >
                            <Print />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Generate PDF">
                          <IconButton
                            size="small"
                            sx={{ color: '#3b82f6' }}
                            onClick={() => handleGeneratePDF(bill)}
                          >
                            <Download />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Send Email">
                          <IconButton
                            size="small"
                            sx={{ color: '#3b82f6' }}
                            onClick={() => handleSendEmail(bill)}
                          >
                            <Email />
                          </IconButton>
                        </Tooltip>
                        {safeStatus === 'pending' && (
                          <>
                            <Tooltip title="Mark as Paid">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleStatusUpdate(bill, 'paid')}
                              >
                                <Payment />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Cancel Bill">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleStatusUpdate(bill, 'cancelled')}
                              >
                                <Delete />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <TablePagination
          component="div"
          count={billsData?.pagination?.total || 0}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </CustomCard>

      {/* Quick Bill Dialog */}
      <Dialog open={openQuickBillDialog} onClose={handleCloseQuickBillDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#1e293b' }}>
                ⚡ Quick Bill - Fast & Simple
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b' }}>
                Generate bills in under 30 seconds with minimal clicks
              </Typography>
            </Box>
            <IconButton onClick={handleCloseQuickBillDialog}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            {/* Quick Tips */}
            <Box sx={{ mb: 3, p: 2, bgcolor: 'info.50', borderRadius: 1, border: '1px solid', borderColor: 'info.200' }}>
              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'info.700', mb: 1 }}>
                <Info sx={{ fontSize: 20 }} />
                <strong>Quick Tips:</strong> Just enter customer name & phone, add items, and generate bill in seconds!
              </Typography>
              <Typography variant="caption" sx={{ color: 'info.600', display: 'flex', alignItems: 'center', gap: 1 }}>
                💡 <strong>Pro tip:</strong> Press Tab to navigate quickly between fields. Use Enter to add items faster.
              </Typography>
            </Box>
            
            <Grid container spacing={3}>
              {/* Customer Details - Simplified */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Customer Name"
                  value={quickBillForm.customerName}
                  onChange={(e) => setQuickBillForm({ ...quickBillForm, customerName: e.target.value })}
                  required
                  placeholder="Enter customer name"
                  size="small"
                  autoFocus
                  inputProps={{ maxLength: 50 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Customer Phone"
                  value={quickBillForm.customerPhone}
                  onChange={(e) => setQuickBillForm({ ...quickBillForm, customerPhone: e.target.value })}
                  required
                  placeholder="Enter phone number"
                  size="small"
                />
              </Grid>
              
              {/* Payment Mode - Quick Toggle */}
              <Grid item xs={12} sm={6}>
                <Box>
                  <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Payment Mode</Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {['cash', 'debit', 'card', 'upi'].map((mode) => (
                      <Chip
                        key={mode}
                        label={mode.toUpperCase()}
                        onClick={() => setQuickBillForm({ ...quickBillForm, paymentMode: mode as any })}
                        color={quickBillForm.paymentMode === mode ? 'primary' : 'default'}
                        variant={quickBillForm.paymentMode === mode ? 'filled' : 'outlined'}
                        size="small"
                        clickable
                      />
                    ))}
                  </Box>
                </Box>
              </Grid>
              
              {/* Discount - Quick Input */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Discount (₹)"
                  type="number"
                  value={quickBillForm.discountAmount}
                  onChange={(e) => setQuickBillForm({ ...quickBillForm, discountAmount: parseFloat(e.target.value) || 0 })}
                  placeholder="0"
                  size="small"
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  }}
                />
              </Grid>
              
              {/* Bill Items Section - Streamlined */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Items</Typography>
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={addItemToQuickBill}
                    size="small"
                    data-testid="add-item-button"
                  >
                    Add Item
                  </Button>
                </Box>
                
                {quickBillForm.items.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                    <ShoppingCart sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
                    <Typography variant="body2">No items added yet. Click "Add Item" to start.</Typography>
                  </Box>
                ) : (
                  <Box sx={{ maxHeight: 300, overflowY: 'auto' }}>
                    {quickBillForm.items.map((item, index) => {
                      const stockItem = safeStockItems.find(p => p.id === item.stockItemId);
                      return (
                        <Card key={index} sx={{ mb: 2, p: 2 }}>
                          <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={5}>
                              <FormControl fullWidth size="small">
                                <InputLabel>Select Item</InputLabel>
                                <Select
                                  value={item.stockItemId}
                                  label="Select Item"
                                  onChange={(e) => updateQuickBillItem(index, 'stockItemId', e.target.value)}
                                  displayEmpty
                                  MenuProps={{
                                    PaperProps: {
                                      style: {
                                        maxHeight: 300
                                      }
                                    }
                                  }}
                                >
                                  <MenuItem value="" disabled>
                                    <em>Choose an item...</em>
                                  </MenuItem>
                                  {safeStockItems
                                    .filter(stockItem => 
                                      stockItem.currentStock > 0 && 
                                      stockItem.isActive
                                    )
                                    .map((stockItem) => (
                                    <MenuItem key={stockItem.id} value={stockItem.id}>
                                      <Box>
                                        <Typography variant="body2" sx={{ fontWeight: 500, color: '#1e293b' }}>
                                          {stockItem.name}
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: '#64748b' }}>
                                          ₹{stockItem.sellingPrice} | Stock: {stockItem.currentStock}
                                        </Typography>
                                      </Box>
                                    </MenuItem>
                                  ))}
                                </Select>
                              </FormControl>
                            </Grid>
                                                         <Grid item xs={12} sm={3}>
                               <TextField
                                 fullWidth
                                 label="Qty"
                                 type="number"
                                 value={item.quantity}
                                 onChange={(e) => updateQuickBillItem(index, 'quantity', parseInt(e.target.value) || 1)}
                                 onKeyPress={(e) => {
                                   if (e.key === 'Enter') {
                                     // Auto-focus to price field on Enter
                                     const target = e.target as HTMLInputElement;
                                     const priceField = target.parentElement?.parentElement?.nextElementSibling?.querySelector('input');
                                     if (priceField) {
                                       (priceField as HTMLInputElement).focus();
                                     }
                                   }
                                 }}
                                 size="small"
                                 inputProps={{ min: 1, max: stockItem?.currentStock || 999 }}
                               />
                             </Grid>
                                                         <Grid item xs={12} sm={3}>
                               <TextField
                                 fullWidth
                                 label="Price (₹)"
                                 type="number"
                                 value={item.unitPrice}
                                 onChange={(e) => updateQuickBillItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                                 onKeyPress={(e) => {
                                   if (e.key === 'Enter') {
                                     // If this is the last item, focus on Add Item button, otherwise add new item
                                     if (index === quickBillForm.items.length - 1) {
                                       // Focus on Add Item button
                                       const addButton = document.querySelector('[data-testid="add-item-button"]') as HTMLElement;
                                       if (addButton) {
                                         addButton.focus();
                                       }
                                     } else {
                                       // Focus on next item's stock selection
                                       const target = e.target as HTMLInputElement;
                                       const nextStockField = target.parentElement?.parentElement?.parentElement?.parentElement?.nextElementSibling?.querySelector('select');
                                       if (nextStockField) {
                                         (nextStockField as HTMLSelectElement).focus();
                                       }
                                     }
                                   }
                                 }}
                                 size="small"
                                 InputProps={{
                                   startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                                 }}
                               />
                             </Grid>
                            <Grid item xs={12} sm={1}>
                              <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'center' }}>
                                ₹{(item.quantity * item.unitPrice).toLocaleString()}
                              </Typography>
                            </Grid>
                            <Grid item xs={12} sm={1}>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => removeItemFromQuickBill(index)}
                                sx={{ ml: 'auto' }}
                              >
                                <Delete />
                              </IconButton>
                            </Grid>
                          </Grid>
                        </Card>
                      );
                    })}
                  </Box>
                )}
              </Grid>

              {/* Bill Summary - Enhanced */}
              <Grid item xs={12}>
                <Divider sx={{ my: 3 }} />
                
                {/* Validation Status */}
                {(() => {
                  const hasValidItems = quickBillForm.items.length > 0 && 
                    quickBillForm.items.every(item => 
                      !!item.stockItemId && 
                      Number(item.quantity) > 0 && 
                      Number(item.unitPrice) > 0
                    );
                  
                  return (
                    <Box sx={{ mb: 2 }}>
                      {hasValidItems ? (
                        <Alert severity="success" sx={{ mb: 2 }}>
                          ✅ All items are valid and ready for bill generation!
                        </Alert>
                      ) : (
                        <Alert severity="warning" sx={{ mb: 2 }}>
                          ⚠️ Please complete all item details to generate the bill
                        </Alert>
                      )}
                    </Box>
                  );
                })()}
                
                <Card sx={{ p: 3, bgcolor: 'grey.50' }}>
                  <Typography variant="h6" sx={{ mb: 2, textAlign: 'center' }}>
                    Bill Summary
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" sx={{ color: '#64748b' }}>Sub Total:</Typography>
                    </Grid>
                    <Grid item xs={6} sx={{ textAlign: 'right' }}>
                      <Typography variant="body2" sx={{ color: '#1e293b' }}>₹{calculateQuickBillTotals().subtotal.toLocaleString()}</Typography>
                    </Grid>
                    
                    <Grid item xs={6}>
                      <Typography variant="body2" sx={{ color: '#64748b' }}>Discount:</Typography>
                    </Grid>
                    <Grid item xs={6} sx={{ textAlign: 'right' }}>
                      <Typography variant="body2" sx={{ color: '#dc2626' }}>
                        -₹{calculateQuickBillTotals().discount.toLocaleString()}
                      </Typography>
                    </Grid>
                    
                    <Grid item xs={6}>
                      <Typography variant="body2" sx={{ color: '#64748b' }}>GST (18%):</Typography>
                    </Grid>
                    <Grid item xs={6} sx={{ textAlign: 'right' }}>
                      <Typography variant="body2" sx={{ color: '#1e293b' }}>
                        ₹{((calculateQuickBillTotals().subtotal - calculateQuickBillTotals().discount) * 0.18).toLocaleString()}
                      </Typography>
                    </Grid>
                    
                    <Divider sx={{ my: 1, width: '100%' }} />
                    
                    <Grid item xs={6}>
                      <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>Total Amount:</Typography>
                    </Grid>
                    <Grid item xs={6} sx={{ textAlign: 'right' }}>
                      <Typography variant="h5" sx={{ fontWeight: 700, color: '#1e3a8a' }}>
                        ₹{((calculateQuickBillTotals().subtotal - calculateQuickBillTotals().discount) * 1.18).toLocaleString()}
                      </Typography>
                    </Grid>
                  </Grid>
                </Card>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button 
            onClick={handleCloseQuickBillDialog}
            variant="outlined"
            size="large"
          >
            Cancel
          </Button>
          <Button
            onClick={handleQuickBillSubmit}
            variant="contained"
            size="large"
            disabled={createQuickBillMutation.isLoading || quickBillForm.items.length === 0}
            startIcon={createQuickBillMutation.isLoading ? <Loading /> : <Receipt />}
            sx={{ 
              px: 4, 
              py: 1.5,
              fontSize: '1.1rem',
              fontWeight: 600
            }}
          >
            {createQuickBillMutation.isLoading ? 'Generating...' : 'Generate Bill'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Normal Bill Dialog */}
      <Dialog open={openNormalBillDialog} onClose={handleCloseNormalBillDialog} maxWidth="lg" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ color: '#1e293b' }}>Create Normal Bill</Typography>
            <IconButton onClick={handleCloseNormalBillDialog}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Customer</InputLabel>
                  <Select
                    value={normalBillForm.customerId}
                    label="Customer"
                    onChange={(e) => setNormalBillForm({ ...normalBillForm, customerId: e.target.value })}
                  >
                    {safeCustomers.map((customer) => (
                      <MenuItem key={customer.id} value={customer.id}>
                        {customer.name} ({customer.phone})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Payment Mode</InputLabel>
                  <Select
                    value={normalBillForm.paymentMode}
                    label="Payment Mode"
                    onChange={(e) => setNormalBillForm({ ...normalBillForm, paymentMode: e.target.value as any })}
                  >
                    <MenuItem value="cash">Cash</MenuItem>
                    <MenuItem value="debit">Debit</MenuItem>
                    <MenuItem value="card">Card</MenuItem>
                    <MenuItem value="upi">UPI</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Discount Amount (₹)"
                  type="number"
                  value={normalBillForm.discountAmount}
                  onChange={(e) => setNormalBillForm({ ...normalBillForm, discountAmount: parseFloat(e.target.value) || 0 })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Due Date"
                  type="date"
                  value={normalBillForm.dueDate}
                  onChange={(e) => setNormalBillForm({ ...normalBillForm, dueDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={2}
                  value={normalBillForm.notes}
                  onChange={(e) => setNormalBillForm({ ...normalBillForm, notes: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Terms & Conditions"
                  multiline
                  rows={3}
                  value={normalBillForm.terms}
                  onChange={(e) => setNormalBillForm({ ...normalBillForm, terms: e.target.value })}
                />
              </Grid>
              
              {/* Bill Items Section */}
              <Grid item xs={12}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Bill Items
                </Typography>
                <List>
                  {normalBillForm.items.map((item, index) => {
                    const stockItem = safeStockItems.find(p => p.id === item.stockItemId);
                    return (
                      <ListItem key={index} divider>
                        <Grid container spacing={2} alignItems="center">
                          <Grid item xs={12} sm={4}>
                            <FormControl fullWidth required>
                              <InputLabel>Stock Item</InputLabel>
                              <Select
                                value={item.stockItemId}
                                label="Stock Item"
                                onChange={(e) => updateNormalBillItem(index, 'stockItemId', e.target.value)}
                              >
                                {safeStockItems.map((stockItem) => (
                                  <MenuItem key={stockItem.id} value={stockItem.id}>
                                    {stockItem.name} - ₹{stockItem.sellingPrice} (Stock: {stockItem.currentStock})
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          </Grid>
                          <Grid item xs={12} sm={3}>
                            <TextField
                              fullWidth
                              label="Quantity"
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateNormalBillItem(index, 'quantity', parseInt(e.target.value) || 1)}
                              required
                            />
                          </Grid>
                          <Grid item xs={12} sm={3}>
                            <TextField
                              fullWidth
                              label="Unit Price (₹)"
                              type="number"
                              value={item.unitPrice}
                              onChange={(e) => updateNormalBillItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                              required
                            />
                          </Grid>
                          <Grid item xs={12} sm={1}>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              ₹{(item.quantity * item.unitPrice).toLocaleString()}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={1}>
                            <IconButton
                              edge="end"
                              color="error"
                              onClick={() => removeItemFromNormalBill(index)}
                            >
                              <Delete />
                            </IconButton>
                          </Grid>
                        </Grid>
                      </ListItem>
                    );
                  })}
                </List>
                
                {/* Add Item Button */}
                <Button
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={addItemToNormalBill}
                  sx={{ mt: 1 }}
                >
                  Add Item
                </Button>
              </Grid>

              {/* Bill Summary */}
              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="body2">
                      Sub Total: ₹{calculateNormalBillTotals().subtotal.toLocaleString()}
                    </Typography>
                    <Typography variant="body2">
                      Discount: ₹{calculateNormalBillTotals().discount.toLocaleString()}
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Total: ₹{calculateNormalBillTotals().total.toLocaleString()}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseNormalBillDialog}>Cancel</Button>
          <Button
            onClick={handleNormalBillSubmit}
            variant="contained"
            disabled={createNormalBillMutation.isLoading}
          >
            Create Normal Bill
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Print Preview Dialog */}
      <Dialog 
        open={openPrintPreviewDialog} 
        onClose={() => setOpenPrintPreviewDialog(false)} 
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">Print Preview - {selectedBillForPrint?.billNumber}</Typography>
            <IconButton onClick={() => setOpenPrintPreviewDialog(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            {selectedBillForPrint && <BillReceipt bill={selectedBillForPrint} />}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPrintPreviewDialog(false)}>Cancel</Button>
          <Button
            onClick={handlePrint}
            variant="contained"
            startIcon={<Print />}
          >
            Print
          </Button>
        </DialogActions>
      </Dialog>

      {/* Floating Action Button for mobile */}
      <Fab
        sx={{ 
          position: 'fixed', 
          bottom: 16, 
          right: 16, 
          display: { md: 'none' },
          background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
          color: 'white',
          '&:hover': {
            background: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)'
          }
        }}
        aria-label="create bill"
        onClick={handleOpenQuickBillDialog}
      >
        <Add />
      </Fab>
    </Box>
  );
};

export default Bills;
