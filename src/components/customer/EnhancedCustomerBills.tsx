import React, { useState } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  Card,
  CardContent,
  Grid,
  Divider,
  Tabs,
  Tab,
  CircularProgress
} from '@mui/material';
import {
  Visibility,
  Print,
  Download,
  Email,
  Payment,
  Receipt,
  CheckCircle,
  Warning,
  Error,
  AttachMoney,
  CalendarToday,
  Person,
  Close,
  CreditCard,
  Schedule,
  TrendingUp,
  TrendingDown
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { billService, paymentService } from '../../services';
import { Bill, Payment as PaymentType, CreatePaymentData, PaymentStatus, BillStatus } from '../../types';
import { useCustomerCreditSummary } from '../../hooks/usePaymentStatus';
import CreditPaymentsList from '../payment/CreditPaymentsList';

interface EnhancedCustomerBillsProps {
  customerId: string;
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
      id={`customer-bills-tabpanel-${index}`}
      aria-labelledby={`customer-bills-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const EnhancedCustomerBills: React.FC<EnhancedCustomerBillsProps> = ({ customerId }) => {
  const queryClient = useQueryClient();
  const [tabValue, setTabValue] = useState(0);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [openPaymentDialog, setOpenPaymentDialog] = useState(false);
  const [openBillDetailsDialog, setOpenBillDetailsDialog] = useState(false);
  const [openCreditPaymentDialog, setOpenCreditPaymentDialog] = useState(false);
  const [paymentData, setPaymentData] = useState<CreatePaymentData>({
    billId: '',
    amount: 0,
    paymentMethod: 'cash',
    reference: '',
    notes: ''
  });
  const [creditPaymentData, setCreditPaymentData] = useState({
    amount: 0,
    creditAmount: 0,
    creditDueDate: '',
    notes: ''
  });
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  // Fetch customer bills
  const { data: billsData, isLoading: billsLoading } = useQuery(
    ['customerBills', customerId],
    async () => {
      try {
        const result = await billService.getBills({
          customerId,
          limit: 100,
          page: 1
        });
        return result;
      } catch (error) {
        console.error('Error fetching customer bills:', error);
        return { data: [] };
      }
    },
    {
      enabled: !!customerId,
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch customer payments
  const { data: paymentsData, isLoading: paymentsLoading } = useQuery(
    ['customerPayments', customerId],
    async () => {
      try {
        const result = await paymentService.getPaymentsByCustomer(customerId);
        return result;
      } catch (error) {
        console.error('Error fetching customer payments:', error);
        return [];
      }
    },
    {
      enabled: !!customerId,
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch customer credit summary with error handling
  const { creditSummary, loading: creditLoading, error: creditError } = useCustomerCreditSummary(customerId);

  // Handle credit loading error gracefully
  const safeCreditLoading = creditLoading || !!creditError;

  // Create payment mutation
  const createPaymentMutation = useMutation(
    paymentService.createPayment,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['customerBills', customerId]);
        queryClient.invalidateQueries(['customerPayments', customerId]);
        setSnackbar({
          open: true,
          message: 'Payment recorded successfully!',
          severity: 'success'
        });
        setOpenPaymentDialog(false);
        setPaymentData({
          billId: '',
          amount: 0,
          paymentMethod: 'cash',
          reference: '',
          notes: ''
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error?.message || 'Failed to record payment',
          severity: 'error'
        });
      }
    }
  );

  // Create credit payment mutation
  const createCreditPaymentMutation = useMutation(
    paymentService.createCreditPayment,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['customerBills', customerId]);
        queryClient.invalidateQueries(['customerPayments', customerId]);
        setSnackbar({
          open: true,
          message: 'Credit payment created successfully!',
          severity: 'success'
        });
        setOpenCreditPaymentDialog(false);
        setCreditPaymentData({
          amount: 0,
          creditAmount: 0,
          creditDueDate: '',
          notes: ''
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error?.message || 'Failed to create credit payment',
          severity: 'error'
        });
      }
    }
  );

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handlePayment = (bill: Bill) => {
    setSelectedBill(bill);
    setPaymentData({
      billId: bill.id,
      amount: bill.balanceAmount || 0,
      paymentMethod: 'cash',
      reference: '',
      notes: ''
    });
    setOpenPaymentDialog(true);
  };

  const handleCreditPayment = (bill: Bill) => {
    setSelectedBill(bill);
    setCreditPaymentData({
      amount: bill.balanceAmount || 0,
      creditAmount: bill.balanceAmount || 0,
      creditDueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
      notes: ''
    });
    setOpenCreditPaymentDialog(true);
  };

  const handleViewBill = (bill: Bill) => {
    setSelectedBill(bill);
    setOpenBillDetailsDialog(true);
  };

  const handlePaymentSubmit = async () => {
    if (!paymentData.amount || paymentData.amount <= 0) {
      setSnackbar({
        open: true,
        message: 'Please enter a valid payment amount',
        severity: 'error'
      });
      return;
    }

    try {
      await createPaymentMutation.mutateAsync(paymentData);
    } catch (error) {
      console.error('Payment submission error:', error);
    }
  };

  const handleCreditPaymentSubmit = async () => {
    if (!creditPaymentData.amount || creditPaymentData.amount <= 0) {
      setSnackbar({
        open: true,
        message: 'Please enter a valid amount',
        severity: 'error'
      });
      return;
    }

    if (!creditPaymentData.creditDueDate) {
      setSnackbar({
        open: true,
        message: 'Please select a credit due date',
        severity: 'error'
      });
      return;
    }

    try {
      await createCreditPaymentMutation.mutateAsync({
        customerId,
        billId: selectedBill?.id,
        amount: creditPaymentData.amount,
        creditAmount: creditPaymentData.creditAmount,
        creditDueDate: creditPaymentData.creditDueDate,
        notes: creditPaymentData.notes
      });
    } catch (error) {
      console.error('Credit payment submission error:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'credit':
      case 'credit_partial':
        return 'info';
      case 'overdue':
        return 'error';
      case 'cancelled':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle />;
      case 'pending':
        return <Schedule />;
      case 'credit':
      case 'credit_partial':
        return <CreditCard />;
      case 'overdue':
        return <Warning />;
      case 'cancelled':
        return <Error />;
      default:
        return <Receipt />;
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'fully_paid':
      case 'paid':
        return 'success';
      case 'failed':
      case 'cancelled':
      case 'overdue':
        return 'error';
      case 'credit':
      case 'credit_partial':
        return 'warning';
      case 'partial_paid':
        return 'info';
      case 'pending':
      default:
        return 'warning';
    }
  };

  const getPaymentStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
      case 'fully_paid':
      case 'paid':
        return <CheckCircle />;
      case 'failed':
      case 'cancelled':
      case 'overdue':
        return <Error />;
      case 'credit':
      case 'credit_partial':
        return <CreditCard />;
      case 'partial_paid':
        return <Warning />;
      case 'pending':
      default:
        return <Schedule />;
    }
  };

  const bills = billsData?.data || [];
  const payments = paymentsData || [];

  // Calculate summary statistics
  const totalBills = bills.length;
  const paidBills = bills.filter(bill => bill.status === 'paid').length;
  const pendingBills = bills.filter(bill => bill.status === 'pending').length;
  const creditBills = bills.filter(bill => bill.status === 'pending' && bill.balanceAmount && bill.balanceAmount > 0).length;
  const totalAmount = bills.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0);
  const paidAmount = bills.reduce((sum, bill) => sum + (bill.paidAmount || 0), 0);
  const balanceAmount = bills.reduce((sum, bill) => sum + (bill.balanceAmount || 0), 0);

  if (billsLoading || paymentsLoading || safeCreditLoading) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <CircularProgress size={60} />
        <Typography sx={{ mt: 2 }}>Loading customer bills...</Typography>
      </Box>
    );
  }

  try {
    return (
      <Box>
        {/* Summary Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ p: 2, textAlign: 'center', bgcolor: '#f0f9ff' }}>
              <Typography variant="h6" color="primary">
                {totalBills}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Bills
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ p: 2, textAlign: 'center', bgcolor: '#f0fdf4' }}>
              <Typography variant="h6" color="success.main">
                {paidBills}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Paid Bills
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ p: 2, textAlign: 'center', bgcolor: '#fef3c7' }}>
              <Typography variant="h6" color="warning.main">
                {creditBills}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Credit Bills
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ p: 2, textAlign: 'center', bgcolor: '#fef2f2' }}>
              <Typography variant="h6" color="error.main">
                ₹{balanceAmount.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Outstanding Balance
              </Typography>
            </Card>
          </Grid>
        </Grid>

      {/* Credit Summary Card */}
      {creditSummary && (
        <Card sx={{ mb: 3, bgcolor: '#fef3c7' }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#92400e' }}>
              Credit Summary
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#92400e' }}>
                    ₹{creditSummary.customer.currentBalance.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Current Credit Balance
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h5" sx={{ fontWeight: 600, color: '#dc2626' }}>
                    {creditSummary.creditPayments.overdue.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Overdue Payments
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h5" sx={{ fontWeight: 600, color: '#059669' }}>
                    {creditSummary.creditPayments.completed.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completed Payments
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Card sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="customer bills tabs">
            <Tab label="Bills History" />
            <Tab label="Credit Payments" />
            <Tab label="Payment History" />
          </Tabs>
        </Box>

        {/* Bills History Tab */}
        <TabPanel value={tabValue} index={0}>
          <Typography variant="h6" sx={{ mb: 2, color: '#1e293b' }}>
            Bills History
          </Typography>
          
          {bills.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
              <Receipt sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
              <Typography>No bills found for this customer.</Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Bill Details</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Paid</TableCell>
                    <TableCell>Balance</TableCell>
                    <TableCell>Payment Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {bills.map((bill) => (
                    <TableRow key={bill.id} hover>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>
                            {bill.billNumber}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            {bill.type} • {bill.items?.length || 0} items
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CalendarToday fontSize="small" color="action" />
                          <Typography variant="body2">
                            {new Date(bill.billDate).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          ₹{bill.totalAmount?.toLocaleString() || 0}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="success.main">
                          ₹{bill.paidAmount?.toLocaleString() || 0}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography 
                          variant="body2" 
                          color={bill.balanceAmount && bill.balanceAmount > 0 ? 'error.main' : 'success.main'}
                          sx={{ fontWeight: 600 }}
                        >
                          ₹{bill.balanceAmount?.toLocaleString() || 0}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={bill.paymentStatus ? bill.paymentStatus.replace('_', ' ').toUpperCase() : (bill.status || 'PENDING')}
                          color={getPaymentStatusColor(bill.paymentStatus || bill.status)}
                          size="small"
                          icon={getPaymentStatusIcon(bill.paymentStatus || bill.status)}
                          sx={(() => {
                            const styles: any = {};
                            
                            if (bill.paymentStatus === 'pending') {
                              styles.borderColor = '#f59e0b';
                              styles.color = 'white';
                              styles.bgcolor = '#f59e0b';
                            } else if (bill.paymentStatus === 'completed') {
                              styles.borderColor = '#10b981';
                              styles.color = 'white';
                              styles.bgcolor = '#10b981';
                            } else if (bill.paymentStatus === 'credit') {
                              styles.borderColor = '#f97316';
                              styles.color = 'white';
                              styles.bgcolor = '#f97316';
                            } else if (bill.paymentStatus === 'failed') {
                              styles.borderColor = '#ef4444';
                              styles.color = 'white';
                              styles.bgcolor = '#ef4444';
                            } else if (bill.paymentStatus === 'cancelled') {
                              styles.borderColor = '#7c3aed';
                              styles.color = 'white';
                              styles.bgcolor = '#7c3aed';
                            } else if (bill.paymentStatus === 'partial_paid') {
                              styles.borderColor = '#3b82f6';
                              styles.color = 'white';
                              styles.bgcolor = '#3b82f6';
                            } else if (bill.paymentStatus === 'fully_paid') {
                              styles.borderColor = '#059669';
                              styles.color = 'white';
                              styles.bgcolor = '#059669';
                            } else if (!bill.paymentStatus && bill.status === 'paid') {
                              styles.borderColor = '#10b981';
                              styles.color = 'white';
                              styles.bgcolor = '#10b981';
                            } else if (!bill.paymentStatus && bill.status === 'cancelled') {
                              styles.borderColor = '#7c3aed';
                              styles.color = 'white';
                              styles.bgcolor = '#7c3aed';
                            } else if (!bill.paymentStatus && bill.status === 'pending') {
                              styles.borderColor = '#f59e0b';
                              styles.color = 'white';
                              styles.bgcolor = '#f59e0b';
                            }
                            
                            return styles;
                          })()}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <Tooltip title="View Details">
                            <IconButton 
                              size="small" 
                              sx={{ color: '#3b82f6' }}
                              onClick={() => handleViewBill(bill)}
                            >
                              <Visibility />
                            </IconButton>
                          </Tooltip>
                          {bill.status === 'pending' && bill.balanceAmount && bill.balanceAmount > 0 && (
                            <>
                              <Tooltip title="Record Payment">
                                <IconButton 
                                  size="small" 
                                  color="success"
                                  onClick={() => handlePayment(bill)}
                                >
                                  <Payment />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Create Credit Payment">
                                <IconButton 
                                  size="small" 
                                  color="warning"
                                  onClick={() => handleCreditPayment(bill)}
                                >
                                  <CreditCard />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                          <Tooltip title="Print Bill">
                            <IconButton size="small" sx={{ color: '#3b82f6' }}>
                              <Print />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </TabPanel>

        {/* Credit Payments Tab */}
        <TabPanel value={tabValue} index={1}>
          <CreditPaymentsList customerId={customerId} />
        </TabPanel>

        {/* Payment History Tab */}
        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" sx={{ mb: 2, color: '#1e293b' }}>
            Payment History
          </Typography>
          
          {payments.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
              <Payment sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
              <Typography>No payment history found.</Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Payment Details</TableCell>
                    <TableCell>Bill</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Method</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {payment.reference || 'N/A'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          {payment.bill?.billNumber || 'N/A'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          ₹{payment.amount.toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={payment.paymentMethod} 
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </TabPanel>

        {/* Credit Summary Tab */}
        <TabPanel value={tabValue} index={2}>
          {creditError ? (
            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
              <Warning sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
              <Typography>Unable to load credit summary. Please try again later.</Typography>
              <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
                Error: {creditError}
              </Typography>
            </Box>
          ) : creditSummary ? (
            <Box>
              {/* Credit Summary Cards */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ p: 2, textAlign: 'center', bgcolor: '#f0f9ff' }}>
                    <Typography variant="h6" color="primary">
                      ₹{creditSummary.customer.currentBalance.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Current Balance
                    </Typography>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ p: 2, textAlign: 'center', bgcolor: '#fef2f2' }}>
                    <Typography variant="h6" color="error.main">
                      {creditSummary.creditPayments.overdue.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Overdue Payments
                    </Typography>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ p: 2, textAlign: 'center', bgcolor: '#f0fdf4' }}>
                    <Typography variant="h6" color="success.main">
                      {creditSummary.creditPayments.completed.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Completed Payments
                    </Typography>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ p: 2, textAlign: 'center', bgcolor: '#fef3c7' }}>
                    <Typography variant="h6" color="warning.main">
                      {creditSummary.creditPayments.upcoming.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Upcoming Payments
                    </Typography>
                  </Card>
                </Grid>
              </Grid>

              {/* Credit Payments List */}
              <CreditPaymentsList customerId={customerId} />
            </Box>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
              <CircularProgress size={60} />
              <Typography sx={{ mt: 2 }}>Loading credit summary...</Typography>
            </Box>
          )}
        </TabPanel>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={openPaymentDialog} onClose={() => setOpenPaymentDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Payment sx={{ color: '#10b981' }} />
            Record Payment
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Bill:</strong> {selectedBill?.billNumber}
                </Typography>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  <strong>Outstanding Amount:</strong> ₹{selectedBill?.balanceAmount?.toLocaleString() || 0}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Payment Amount (₹)"
                  type="number"
                  value={paymentData.amount}
                  onChange={(e) => setPaymentData({ ...paymentData, amount: parseFloat(e.target.value) || 0 })}
                  required
                  inputProps={{ 
                    min: 0, 
                    max: selectedBill?.balanceAmount || 0,
                    step: 0.01
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Payment Method</InputLabel>
                  <Select
                    value={paymentData.paymentMethod}
                    label="Payment Method"
                    onChange={(e) => setPaymentData({ ...paymentData, paymentMethod: e.target.value as any })}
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
                  label="Reference Number"
                  value={paymentData.reference}
                  onChange={(e) => setPaymentData({ ...paymentData, reference: e.target.value })}
                  placeholder="Transaction ID, Cheque number, etc."
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={2}
                  value={paymentData.notes}
                  onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
                  placeholder="Additional payment details..."
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPaymentDialog(false)}>Cancel</Button>
          <Button
            onClick={handlePaymentSubmit}
            variant="contained"
            disabled={createPaymentMutation.isLoading}
            startIcon={<Payment />}
          >
            Record Payment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Credit Payment Dialog */}
      <Dialog open={openCreditPaymentDialog} onClose={() => setOpenCreditPaymentDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CreditCard sx={{ color: '#f59e0b' }} />
            Create Credit Payment
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Bill:</strong> {selectedBill?.billNumber}
                </Typography>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  <strong>Outstanding Amount:</strong> ₹{selectedBill?.balanceAmount?.toLocaleString() || 0}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Total Amount (₹)"
                  type="number"
                  value={creditPaymentData.amount}
                  onChange={(e) => setCreditPaymentData({ ...creditPaymentData, amount: parseFloat(e.target.value) || 0 })}
                  required
                  inputProps={{ 
                    min: 0, 
                    step: 0.01
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Credit Amount (₹)"
                  type="number"
                  value={creditPaymentData.creditAmount}
                  onChange={(e) => setCreditPaymentData({ ...creditPaymentData, creditAmount: parseFloat(e.target.value) || 0 })}
                  required
                  inputProps={{ 
                    min: 0, 
                    max: creditPaymentData.amount,
                    step: 0.01
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Credit Due Date"
                  type="date"
                  value={creditPaymentData.creditDueDate}
                  onChange={(e) => setCreditPaymentData({ ...creditPaymentData, creditDueDate: e.target.value })}
                  required
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={2}
                  value={creditPaymentData.notes}
                  onChange={(e) => setCreditPaymentData({ ...creditPaymentData, notes: e.target.value })}
                  placeholder="Credit payment details..."
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreditPaymentDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreditPaymentSubmit}
            variant="contained"
            disabled={createCreditPaymentMutation.isLoading}
            startIcon={<CreditCard />}
            sx={{ bgcolor: '#f59e0b', '&:hover': { bgcolor: '#d97706' } }}
          >
            Create Credit Payment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bill Details Dialog */}
      <Dialog open={openBillDetailsDialog} onClose={() => setOpenBillDetailsDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">
              Bill Details - {selectedBill?.billNumber}
            </Typography>
            <IconButton onClick={() => setOpenBillDetailsDialog(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedBill && (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                    Bill Information
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography variant="body2">
                      <strong>Date:</strong> {new Date(selectedBill.billDate).toLocaleDateString()}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Type:</strong> {selectedBill.type}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Status:</strong> 
                      <Chip 
                        label={selectedBill.status} 
                        size="small" 
                        color={getStatusColor(selectedBill.status)}
                        sx={{ ml: 1 }}
                      />
                    </Typography>
                    <Typography variant="body2">
                      <strong>Payment Mode:</strong> {selectedBill.paymentMode}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                    Amount Details
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography variant="body2">
                      <strong>Total Amount:</strong> ₹{selectedBill.totalAmount?.toLocaleString() || 0}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Paid Amount:</strong> ₹{selectedBill.paidAmount?.toLocaleString() || 0}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Balance:</strong> ₹{selectedBill.balanceAmount?.toLocaleString() || 0}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                    Bill Items
                  </Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Item</TableCell>
                          <TableCell>Quantity</TableCell>
                          <TableCell>Unit Price</TableCell>
                          <TableCell>Total</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedBill.items?.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell>{item.stockItem?.name || 'N/A'}</TableCell>
                            <TableCell>{item.quantity}</TableCell>
                            <TableCell>₹{item.unitPrice?.toLocaleString() || 0}</TableCell>
                            <TableCell>₹{item.totalAmount?.toLocaleString() || 0}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
      </Dialog>

      {/* Snackbar */}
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
    </Box>
  );
  } catch (error: unknown) {
    console.error('Runtime error in EnhancedCustomerBills:', error);
    return (
      <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
        <Error sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
        <Typography variant="h6">An unexpected error occurred.</Typography>
        <Typography variant="body2">Please try again later or contact support.</Typography>
        <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
          Error: {String(error)}
        </Typography>
      </Box>
    );
  }
};

export default EnhancedCustomerBills;
