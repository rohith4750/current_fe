import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  Button,
  TextField,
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
  Paper,
  Divider,
  CircularProgress
} from '@mui/material';
import {
  AttachMoney,
  Receipt,
  People,
  TrendingUp,
  TrendingDown,
  Warning,
  CheckCircle,
  Error,
  Schedule,
  CalendarToday,
  Refresh,
  Download,
  Visibility
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { usePaymentStatusDashboard } from '../../hooks/usePaymentStatus';
import { PaymentStatus, BillStatus } from '../../types';

interface PaymentStatusDashboardProps {
  startDate?: Date;
  endDate?: Date;
}

const PaymentStatusDashboard: React.FC<PaymentStatusDashboardProps> = ({ 
  startDate: initialStartDate, 
  endDate: initialEndDate 
}) => {
  const [startDate, setStartDate] = useState<Date | null>(initialStartDate || new Date(new Date().getFullYear(), 0, 1));
  const [endDate, setEndDate] = useState<Date | null>(initialEndDate || new Date());
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  const { dashboard, loading, error } = usePaymentStatusDashboard(
    startDate?.toISOString(),
    endDate?.toISOString()
  );

  const handleRefresh = () => {
    // The hook will automatically refetch when dates change
  };

  const handleExport = () => {
    setSnackbar({
      open: true,
      message: 'Export functionality coming soon!',
      severity: 'info'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
      case 'completed':
      case 'fully_paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'credit':
      case 'partial':
      case 'partial_paid':
        return 'info';
      case 'overdue':
      case 'failed':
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
      case 'completed':
      case 'fully_paid':
        return <CheckCircle />;
      case 'pending':
        return <Schedule />;
      case 'credit':
      case 'partial':
      case 'partial_paid':
        return <Receipt />;
      case 'overdue':
      case 'failed':
        return <Warning />;
      case 'cancelled':
        return <Error />;
      default:
        return <Receipt />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        Error: {error}
      </Alert>
    );
  }

  if (!dashboard) {
    return (
      <Alert severity="info" sx={{ mb: 2 }}>
        No dashboard data available
      </Alert>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e293b' }}>
            Payment Status Dashboard
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <DatePicker
              label="Start Date"
              value={startDate}
              onChange={(newValue) => setStartDate(newValue)}
              slotProps={{ textField: { size: 'small' } }}
            />
            <DatePicker
              label="End Date"
              value={endDate}
              onChange={(newValue) => setEndDate(newValue)}
              slotProps={{ textField: { size: 'small' } }}
            />
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={handleRefresh}
              size="small"
            >
              Refresh
            </Button>
            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={handleExport}
              size="small"
            >
              Export
            </Button>
          </Box>
        </Box>

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Payments Summary */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%', bgcolor: '#f8fafc' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <AttachMoney sx={{ fontSize: 32, color: '#3b82f6' }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Payments Overview
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b' }}>
                      {dashboard.payments.total}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Payments
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#10b981' }}>
                      ₹{dashboard.payments.totalAmount.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Amount
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#f59e0b' }}>
                      ₹{dashboard.payments.totalCreditAmount.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Credit Amount
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Bills Summary */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%', bgcolor: '#fef3c7' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Receipt sx={{ fontSize: 32, color: '#f59e0b' }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Bills Overview
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b' }}>
                      {dashboard.bills.total}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Bills
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#10b981' }}>
                      ₹{dashboard.bills.totalPaidAmount.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Paid Amount
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#ef4444' }}>
                      ₹{dashboard.bills.totalBalanceAmount.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Outstanding Balance
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Detailed Statistics */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Payment Status Breakdown */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Payment Status Breakdown
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                     {Object.entries(dashboard.payments.byStatus).map(([status, data]) => {
                     const statusData = data as { count: number; amount: number };
                     return (
                       <Box key={status} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                         <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                           {getStatusIcon(status)}
                           <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                             {status.replace('_', ' ')}
                           </Typography>
                         </Box>
                         <Box sx={{ textAlign: 'right' }}>
                           <Typography variant="body2" sx={{ fontWeight: 600 }}>
                             {statusData.count} payments
                           </Typography>
                           <Typography variant="caption" color="text.secondary">
                             ₹{statusData.amount.toLocaleString()}
                           </Typography>
                         </Box>
                       </Box>
                     );
                   })}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Bill Status Breakdown */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Bill Status Breakdown
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                     {Object.entries(dashboard.bills.byStatus).map(([status, data]) => {
                     const statusData = data as { count: number; amount: number };
                     return (
                       <Box key={status} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                         <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                           {getStatusIcon(status)}
                           <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                             {status.replace('_', ' ')}
                           </Typography>
                         </Box>
                         <Box sx={{ textAlign: 'right' }}>
                           <Typography variant="body2" sx={{ fontWeight: 600 }}>
                             {statusData.count} bills
                           </Typography>
                           <Typography variant="caption" color="text.secondary">
                             ₹{statusData.amount.toLocaleString()}
                           </Typography>
                         </Box>
                       </Box>
                     );
                   })}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Customer Credit Summary */}
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Customer Credit Summary
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#f0f9ff', borderRadius: 2 }}>
                  <People sx={{ fontSize: 48, color: '#3b82f6', mb: 1 }} />
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b' }}>
                    {dashboard.customers.total}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Customers
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#fef3c7', borderRadius: 2 }}>
                  <Warning sx={{ fontSize: 48, color: '#f59e0b', mb: 1 }} />
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b' }}>
                    {dashboard.customers.customersWithCredit}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Customers with Credit
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#fef2f2', borderRadius: 2 }}>
                  <TrendingDown sx={{ fontSize: 48, color: '#ef4444', mb: 1 }} />
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b' }}>
                    ₹{dashboard.customers.totalCreditBalance.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Credit Balance
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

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
    </LocalizationProvider>
  );
};

export default PaymentStatusDashboard;
