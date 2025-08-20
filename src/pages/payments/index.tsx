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
  LinearProgress,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  Add,
  Search,
  Edit,
  Delete,
  Visibility,
  Payment,
  Receipt,
  Download,
  Refresh,
  Email,
  Print,
  CheckCircle,
  Warning,
  Error,
  TrendingUp,
  TrendingDown,
  AccountBalance,
  Schedule
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { paymentService, billService, customerService } from '../../services';
import { Payment as PaymentType, Bill, Customer } from '../../types';
import Loading from '../../components/common/loading';
import CustomCard from '../../components/common/custom-card';
import CustomButton from '../../components/common/custom-button';

interface PaymentFormData {
  billId: string;
  amount: number;
  paymentMethod: 'cash' | 'card' | 'bank_transfer' | 'upi';
  reference: string;
  notes?: string;
  paymentDate: string;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`payment-tabpanel-${index}`}
      aria-labelledby={`payment-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 2 }}>{children}</Box>}
    </div>
  );
}

const Payments: React.FC = () => {
  const queryClient = useQueryClient();
  const [tabValue, setTabValue] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterMethod, setFilterMethod] = useState<string>('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingPayment, setEditingPayment] = useState<PaymentType | null>(null);
  const [formData, setFormData] = useState<PaymentFormData>({
    billId: '',
    amount: 0,
    paymentMethod: 'cash',
    reference: '',
    notes: '',
    paymentDate: new Date().toISOString().split('T')[0]
  });
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  // Fetch payments with pagination and filters
  const { data: paymentsData, isLoading: paymentsLoading, error: paymentsError } = useQuery(
    ['payments', page, rowsPerPage, filterStatus, filterMethod],
    () => paymentService.getPayments({
      page: page + 1,
      limit: rowsPerPage,
      status: filterStatus === 'all' ? undefined : filterStatus as 'pending' | 'completed' | 'failed'
    }),
    {
      keepPreviousData: true,
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch payment statistics
  const { data: paymentStats } = useQuery(
    ['payment-statistics'],
    paymentService.getPaymentStatistics,
    {
      refetchInterval: 300000, // Refresh every 5 minutes
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch pending bills for payment
  const { data: pendingBills } = useQuery(
    ['pending-bills'],
    async () => {
      console.log('🚀 Fetching pending bills...');
      
      const result = await billService.getBillsByStatus('pending');
      
      console.log('📥 Pending bills API response:', result);
      return result;
    },
    {
      staleTime: 300000, // 5 minutes
    }
  );

  // Safe pending bills array
  const safePendingBills = useMemo(() => {
    console.log('🔍 Processing pending bills:', pendingBills);
    
    if (Array.isArray(pendingBills)) {
      console.log('✅ Pending bills is array:', pendingBills);
      return pendingBills;
    }
    if (pendingBills && typeof pendingBills === 'object' && pendingBills !== null) {
      const data = pendingBills as any;
      console.log('📋 Pending bills object structure:', data);
      
      // Check for different possible structures
      if ('bills' in data && Array.isArray(data.bills)) {
        console.log('✅ Found bills array:', data.bills);
        return data.bills;
      }
      if ('data' in data && Array.isArray(data.data)) {
        console.log('✅ Found data array:', data.data);
        return data.data;
      }
    }
    // Fallback to empty array if all else fails
    console.log('❌ No valid pending bills structure found, using empty array');
    return [];
  }, [pendingBills]);

  // Fetch customers for reference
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

  // Safe customers array
  const safeCustomers = useMemo(() => {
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

  // Create payment mutation
  const createPaymentMutation = useMutation(
    paymentService.createPayment,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['payments', 'payment-statistics', 'pending-bills']);
        setSnackbar({
          open: true,
          message: 'Payment recorded successfully!',
          severity: 'success'
        });
        handleCloseDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to record payment',
          severity: 'error'
        });
      }
    }
  );

  // Update payment status mutation
  const updatePaymentStatusMutation = useMutation(
    ({ id, status }: { id: string; status: 'pending' | 'completed' | 'failed' }) =>
      paymentService.updatePaymentStatus(id, status),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['payments', 'payment-statistics']);
        setSnackbar({
          open: true,
          message: 'Payment status updated successfully!',
          severity: 'success'
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to update payment status',
          severity: 'error'
        });
      }
    }
  );

  // Process payment mutation
  const processPaymentMutation = useMutation(
    (id: string) => paymentService.processPayment(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['payments', 'payment-statistics']);
        setSnackbar({
          open: true,
          message: 'Payment processed successfully!',
          severity: 'success'
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to process payment',
          severity: 'error'
        });
      }
    }
  );

  // Delete payment mutation
  const deletePaymentMutation = useMutation(
    paymentService.deletePayment,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['payments', 'payment-statistics']);
        setSnackbar({
          open: true,
          message: 'Payment deleted successfully!',
          severity: 'success'
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to delete payment',
          severity: 'error'
        });
      }
    }
  );

  const handleOpenDialog = (payment?: PaymentType) => {
    if (payment) {
      setEditingPayment(payment);
      setFormData({
        billId: payment.billId,
        amount: payment.amount,
        paymentMethod: payment.paymentMethod,
        reference: payment.reference,
        notes: payment.notes || '',
        paymentDate: new Date(payment.paymentDate).toISOString().split('T')[0]
      });
    } else {
      setEditingPayment(null);
      setFormData({
        billId: '',
        amount: 0,
        paymentMethod: 'cash',
        reference: '',
        notes: '',
        paymentDate: new Date().toISOString().split('T')[0]
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingPayment(null);
    setFormData({
      billId: '',
      amount: 0,
      paymentMethod: 'cash',
      reference: '',
      notes: '',
      paymentDate: new Date().toISOString().split('T')[0]
    });
  };

  const handleSubmit = async () => {
    if (!formData.billId || formData.amount <= 0 || !formData.reference) {
      setSnackbar({
        open: true,
        message: 'Bill, amount, and reference are required',
        severity: 'error'
      });
      return;
    }

    try {
      await createPaymentMutation.mutateAsync(formData);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleStatusUpdate = async (payment: PaymentType, newStatus: 'pending' | 'completed' | 'failed') => {
    try {
      await updatePaymentStatusMutation.mutateAsync({
        id: payment.id,
        status: newStatus
      });
    } catch (error) {
      console.error('Status update error:', error);
    }
  };

  const handleProcessPayment = async (payment: PaymentType) => {
    try {
      await processPaymentMutation.mutateAsync(payment.id);
    } catch (error) {
      console.error('Process payment error:', error);
    }
  };

  const handleDelete = async (payment: PaymentType) => {
    if (window.confirm(`Are you sure you want to delete this payment?`)) {
      try {
        await deletePaymentMutation.mutateAsync(payment.id);
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const handleGenerateReceipt = async (payment: PaymentType) => {
    try {
      const blob = await paymentService.generatePaymentReceipt(payment.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payment-receipt-${payment.reference}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to generate receipt',
        severity: 'error'
      });
    }
  };

  const handleSendReceipt = async (payment: PaymentType) => {
    try {
      const bill = pendingBills?.find(b => b.id === payment.billId);
      const customer = safeCustomers.find((c: Customer) => c.id === bill?.customerId);
      if (customer?.email) {
        await paymentService.sendPaymentReceipt(payment.id, customer.email);
        setSnackbar({
          open: true,
          message: 'Receipt sent via email successfully!',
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
        message: 'Failed to send receipt',
        severity: 'error'
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'pending': return 'warning';
      case 'failed': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle />;
      case 'pending': return <Warning />;
      case 'failed': return <Error />;
      default: return <Payment />;
    }
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'cash': return 'success';
      case 'card': return 'primary';
      case 'bank_transfer': return 'info';
      case 'upi': return 'secondary';
      default: return 'default';
    }
  };

  const filteredPayments = useMemo(() => {
    if (!paymentsData?.data) return [];
    return paymentsData.data;
  }, [paymentsData]);

  if (paymentsLoading) {
    return <Loading text="Loading payments..." size="large" />;
  }

  if (paymentsError) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Failed to load payments. Please try again.
      </Alert>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          Payments
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <CustomButton
            variant="outlined"
            startIcon={<Download />}
            onClick={() => setSnackbar({
              open: true,
              message: 'Export functionality coming soon!',
              severity: 'info'
            })}
          >
            Export
          </CustomButton>
          <CustomButton
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
          >
            Record Payment
          </CustomButton>
        </Box>
      </Box>

      {/* Payment Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <CardContent sx={{ textAlign: 'center' }}>
              <Payment sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
              <Typography variant="h4" component="div" sx={{ fontWeight: 600, mb: 1 }}>
                {paymentStats?.totalPayments || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Payments
              </Typography>
            </CardContent>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <CardContent sx={{ textAlign: 'center' }}>
              <CheckCircle sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
              <Typography variant="h4" component="div" sx={{ fontWeight: 600, mb: 1 }}>
                {paymentStats?.completedPayments || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Completed
              </Typography>
            </CardContent>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <CardContent sx={{ textAlign: 'center' }}>
              <Warning sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
              <Typography variant="h4" component="div" sx={{ fontWeight: 600, mb: 1 }}>
                {paymentStats?.pendingPayments || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Pending
              </Typography>
            </CardContent>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <CardContent sx={{ textAlign: 'center' }}>
              <TrendingUp sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
              <Typography variant="h4" component="div" sx={{ fontWeight: 600, mb: 1 }}>
                ₹{paymentStats?.totalAmount?.toLocaleString() || '0'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Amount
              </Typography>
            </CardContent>
          </CustomCard>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="All Payments" />
          <Tab label="Pending Bills" />
          <Tab label="Payment History" />
        </Tabs>
      </Box>

      {/* Tab Panels */}
      <TabPanel value={tabValue} index={0}>
        {/* Search and Filters for Payments */}
        <CustomCard sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder="Search payments..."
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
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="failed">Failed</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Method</InputLabel>
                  <Select
                    value={filterMethod}
                    label="Method"
                    onChange={(e) => setFilterMethod(e.target.value)}
                  >
                    <MenuItem value="all">All Methods</MenuItem>
                    <MenuItem value="cash">Cash</MenuItem>
                    <MenuItem value="card">Card</MenuItem>
                    <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                    <MenuItem value="upi">UPI</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <CustomButton
                  variant="outlined"
                  startIcon={<Refresh />}
                  onClick={() => queryClient.invalidateQueries(['payments'])}
                >
                  Refresh
                </CustomButton>
              </Grid>
            </Grid>
          </CardContent>
        </CustomCard>

        {/* Payments Table */}
        <CustomCard>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Payment Details</TableCell>
                  <TableCell>Bill Info</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Method</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredPayments.map((payment) => {
                  const bill = pendingBills?.find(b => b.id === payment.billId);
                  const customer = safeCustomers.find((c: Customer) => c.id === bill?.customerId);

                  return (
                    <TableRow key={payment.id} hover>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>
                            {payment.reference}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {payment.notes}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {bill?.billNumber || 'Unknown Bill'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {customer?.name || 'Unknown Customer'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          ₹{payment.amount.toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={payment.paymentMethod.replace('_', ' ')}
                          color={getMethodColor(payment.paymentMethod)}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={payment.status}
                          color={getStatusColor(payment.status)}
                          size="small"
                          icon={getStatusIcon(payment.status)}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {new Date(payment.paymentDate).toLocaleDateString()}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <Tooltip title="Generate Receipt">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleGenerateReceipt(payment)}
                            >
                              <Print />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Send Receipt">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleSendReceipt(payment)}
                            >
                              <Email />
                            </IconButton>
                          </Tooltip>
                          {payment.status === 'pending' && (
                            <>
                              <Tooltip title="Process Payment">
                                <IconButton
                                  size="small"
                                  color="success"
                                  onClick={() => handleProcessPayment(payment)}
                                >
                                  <CheckCircle />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Mark as Failed">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleStatusUpdate(payment, 'failed')}
                                >
                                  <Error />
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
            count={paymentsData?.pagination?.total || 0}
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
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        {/* Pending Bills for Payment */}
        <CustomCard>
          <List>
            {safePendingBills.map((bill: Bill, index: number) => {
              const customer = safeCustomers.find((c: Customer) => c.id === bill.customerId);
              const pendingAmount = bill.balanceAmount || bill.totalAmount;

              return (
                <React.Fragment key={bill.id}>
                  <ListItem>
                    <ListItemIcon>
                      <Receipt color="warning" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {bill.billNumber}
                          </Typography>
                          <Typography variant="h6" color="warning.main" sx={{ fontWeight: 600 }}>
                            ₹{pendingAmount.toLocaleString()}
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Customer: {customer?.name || 'Unknown'} | Due: {bill.dueDate ? new Date(bill.dueDate).toLocaleDateString() : 'No due date'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Total: ₹{bill.totalAmount.toLocaleString()} | Paid: ₹{(bill.totalAmount - pendingAmount).toLocaleString()}
                          </Typography>
                        </Box>
                      }
                    />
                    <CustomButton
                      size="small"
                      variant="contained"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          billId: bill.id,
                          amount: pendingAmount
                        });
                        setOpenDialog(true);
                      }}
                    >
                      Record Payment
                    </CustomButton>
                  </ListItem>
                  {index < safePendingBills.length - 1 && <Divider />}
                </React.Fragment>
              );
            })}
            {(!safePendingBills || safePendingBills.length === 0) && (
              <ListItem>
                <ListItemIcon>
                  <CheckCircle color="success" />
                </ListItemIcon>
                <ListItemText
                  primary="No pending bills"
                  secondary="All bills have been paid or are not due yet"
                />
              </ListItem>
            )}
          </List>
        </CustomCard>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        {/* Payment History Summary */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <CustomCard>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Payment Summary
                </Typography>
                <List>
                  <ListItem>
                    <ListItemText
                      primary="Total Payments"
                      secondary={`${paymentStats?.totalPayments || 0} payments`}
                    />
                    <Typography variant="body2" color="primary">
                      ₹{paymentStats?.totalAmount?.toLocaleString() || '0'}
                    </Typography>
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Completed Payments"
                      secondary={`${paymentStats?.completedPayments || 0} payments`}
                    />
                    <Typography variant="body2" color="success.main">
                      ₹{paymentStats?.receivedAmount?.toLocaleString() || '0'}
                    </Typography>
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Pending Payments"
                      secondary={`${paymentStats?.pendingPayments || 0} payments`}
                    />
                    <Typography variant="body2" color="warning.main">
                      ₹{((paymentStats?.totalAmount || 0) - (paymentStats?.receivedAmount || 0)).toLocaleString()}
                    </Typography>
                  </ListItem>
                </List>
              </CardContent>
            </CustomCard>
          </Grid>
          <Grid item xs={12} md={6}>
            <CustomCard>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Payment Status Overview
                </Typography>
                <List>
                  <ListItem>
                    <ListItemText
                      primary="Success Rate"
                      secondary="Payment completion rate"
                    />
                    <Typography variant="body2" color="success.main">
                      {paymentStats?.totalPayments ? Math.round((paymentStats.completedPayments / paymentStats.totalPayments) * 100) : 0}%
                    </Typography>
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Failed Payments"
                      secondary={`${paymentStats?.failedPayments || 0} payments`}
                    />
                    <Typography variant="body2" color="error.main">
                      ₹{paymentStats?.refundedAmount?.toLocaleString() || '0'}
                    </Typography>
                  </ListItem>
                </List>
              </CardContent>
            </CustomCard>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Record Payment Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingPayment ? 'Edit Payment' : 'Record New Payment'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth required>
                  <InputLabel>Bill</InputLabel>
                  <Select
                    value={formData.billId}
                    label="Bill"
                    onChange={(e) => setFormData({ ...formData, billId: e.target.value })}
                  >
                    {safePendingBills?.map((bill: Bill) => {
                      const customer = safeCustomers.find((c: Customer) => c.id === bill.customerId);
                      const pendingAmount = bill.balanceAmount || bill.totalAmount;
                      return (
                        <MenuItem key={bill.id} value={bill.id}>
                          {bill.billNumber} - {customer?.name} (₹{pendingAmount.toLocaleString()} pending)
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Amount (₹)"
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Payment Method</InputLabel>
                  <Select
                    value={formData.paymentMethod}
                    label="Payment Method"
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as any })}
                  >
                    <MenuItem value="cash">Cash</MenuItem>
                    <MenuItem value="card">Card</MenuItem>
                    <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                    <MenuItem value="upi">UPI</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Reference"
                  value={formData.reference}
                  onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                  placeholder="Transaction ID, cheque number, etc."
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Payment Date"
                  type="date"
                  value={formData.paymentDate}
                  onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={createPaymentMutation.isLoading}
          >
            {editingPayment ? 'Update' : 'Record'} Payment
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

      {/* Floating Action Button for mobile */}
      <Fab
        color="primary"
        aria-label="record payment"
        sx={{ position: 'fixed', bottom: 16, right: 16, display: { md: 'none' } }}
        onClick={() => handleOpenDialog()}
      >
        <Add />
      </Fab>
    </Box>
  );
};

export default Payments;
