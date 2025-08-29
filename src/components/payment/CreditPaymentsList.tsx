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
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Pagination,
  FormControlLabel,
  Switch
} from '@mui/material';
import {
  AttachMoney,
  Receipt,
  Warning,
  CheckCircle,
  Schedule,
  CalendarToday,
  Refresh,
  Download,
  Visibility,
  Payment,
  Edit,
  Delete,
  Add
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useCreditPayments } from '../../hooks/usePaymentStatus';
import { CreditPayment, PaymentStatus } from '../../types';

interface CreditPaymentsListProps {
  customerId?: string;
}

const CreditPaymentsList: React.FC<CreditPaymentsListProps> = ({ customerId }) => {
  const [filters, setFilters] = useState({
    customerId,
    overdue: false,
    page: 1,
    limit: 10
  });
  const [selectedPayment, setSelectedPayment] = useState<CreditPayment | null>(null);
  const [openPaymentDialog, setOpenPaymentDialog] = useState(false);
  const [openStatusDialog, setOpenStatusDialog] = useState(false);
  const [statusUpdateData, setStatusUpdateData] = useState({
    status: 'pending' as PaymentStatus,
    notes: ''
  });
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  const { payments, pagination, loading, error } = useCreditPayments(filters);

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setFilters(prev => ({ ...prev, page: value }));
  };

  const handleViewPayment = (payment: CreditPayment) => {
    setSelectedPayment(payment);
    setOpenPaymentDialog(true);
  };

  const handleStatusUpdate = (payment: CreditPayment) => {
    setSelectedPayment(payment);
    setStatusUpdateData({
      status: payment.status,
      notes: payment.notes || ''
    });
    setOpenStatusDialog(true);
  };

  const handleStatusSubmit = async () => {
    try {
      // Here you would call the API to update the payment status
      setSnackbar({
        open: true,
        message: 'Payment status updated successfully!',
        severity: 'success'
      });
      setOpenStatusDialog(false);
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to update payment status',
        severity: 'error'
      });
    }
  };

  const handleExport = () => {
    setSnackbar({
      open: true,
      message: 'Export functionality coming soon!',
      severity: 'info'
    });
  };

  const getStatusColor = (status: PaymentStatus) => {
    switch (status) {
      case 'fully_paid':
        return 'success';
      case 'partial_paid':
        return 'info';
      case 'credit':
        return 'warning';
      case 'pending':
        return 'default';
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: PaymentStatus) => {
    switch (status) {
      case 'fully_paid':
        return <CheckCircle />;
      case 'partial_paid':
        return <Receipt />;
      case 'credit':
        return <Warning />;
      case 'pending':
        return <Schedule />;
      case 'failed':
        return <Warning />;
      default:
        return <Receipt />;
    }
  };

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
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

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, color: '#1e293b' }}>
            Credit Payments
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => {/* Handle add new credit payment */}}
              size="small"
            >
              New Credit Payment
            </Button>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={() => {/* Handle refresh */}}
              size="small"
            >
              Refresh
            </Button>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={handleExport}
              size="small"
            >
              Export
            </Button>
          </Box>
        </Box>

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Filters
            </Typography>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={6} md={3}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={filters.overdue}
                      onChange={(e) => handleFilterChange('overdue', e.target.checked)}
                    />
                  }
                  label="Show Overdue Only"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Status</InputLabel>
                  <Select
                    value=""
                    label="Status"
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                  >
                    <MenuItem value="">All Statuses</MenuItem>
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="credit">Credit</MenuItem>
                    <MenuItem value="partial_paid">Partial Paid</MenuItem>
                    <MenuItem value="fully_paid">Fully Paid</MenuItem>
                    <MenuItem value="failed">Failed</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Limit</InputLabel>
                  <Select
                    value={filters.limit}
                    label="Limit"
                    onChange={(e) => handleFilterChange('limit', e.target.value)}
                  >
                    <MenuItem value={10}>10</MenuItem>
                    <MenuItem value={20}>20</MenuItem>
                    <MenuItem value={50}>50</MenuItem>
                    <MenuItem value={100}>100</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Payments Table */}
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Credit Payments ({payments.length})
            </Typography>
            
            {payments.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                <Receipt sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
                <Typography>No credit payments found.</Typography>
              </Box>
            ) : (
              <>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Payment Details</TableCell>
                        <TableCell>Customer</TableCell>
                        <TableCell>Amount</TableCell>
                        <TableCell>Credit Amount</TableCell>
                        <TableCell>Due Date</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {payments.map((payment) => (
                        <TableRow key={payment.id} hover>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>
                                {payment.paymentNumber}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                {new Date(payment.paymentDate).toLocaleDateString()}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {payment.customer?.name || 'N/A'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              ₹{payment.amount.toLocaleString()}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="warning.main" sx={{ fontWeight: 600 }}>
                              ₹{payment.creditAmount.toLocaleString()}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <CalendarToday fontSize="small" color="action" />
                              <Typography 
                                variant="body2" 
                                color={isOverdue(payment.creditDueDate || '') ? 'error.main' : 'text.primary'}
                                sx={{ fontWeight: isOverdue(payment.creditDueDate || '') ? 600 : 400 }}
                              >
                                {payment.creditDueDate ? new Date(payment.creditDueDate).toLocaleDateString() : 'N/A'}
                              </Typography>
                              {isOverdue(payment.creditDueDate || '') && (
                                <Chip 
                                  label="Overdue" 
                                  size="small" 
                                  color="error" 
                                  icon={<Warning />}
                                />
                              )}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={payment.status.replace('_', ' ')}
                              color={getStatusColor(payment.status)}
                              size="small"
                              icon={getStatusIcon(payment.status)}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                              <Tooltip title="View Details">
                                <IconButton 
                                  size="small" 
                                  sx={{ color: '#3b82f6' }}
                                  onClick={() => handleViewPayment(payment)}
                                >
                                  <Visibility />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Update Status">
                                <IconButton 
                                  size="small" 
                                  sx={{ color: '#f59e0b' }}
                                  onClick={() => handleStatusUpdate(payment)}
                                >
                                  <Edit />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Record Payment">
                                <IconButton 
                                  size="small" 
                                  color="success"
                                  onClick={() => {/* Handle record payment */}}
                                >
                                  <Payment />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                {/* Pagination */}
                {pagination && pagination.pages > 1 && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                    <Pagination
                      count={pagination.pages}
                      page={filters.page}
                      onChange={handlePageChange}
                      color="primary"
                      showFirstButton
                      showLastButton
                    />
                  </Box>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Payment Details Dialog */}
        <Dialog open={openPaymentDialog} onClose={() => setOpenPaymentDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            <Typography variant="h6">
              Payment Details - {selectedPayment?.paymentNumber}
            </Typography>
          </DialogTitle>
          <DialogContent>
            {selectedPayment && (
              <Box sx={{ pt: 2 }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                      Payment Information
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography variant="body2">
                        <strong>Payment Number:</strong> {selectedPayment.paymentNumber}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Date:</strong> {new Date(selectedPayment.paymentDate).toLocaleDateString()}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Status:</strong> 
                        <Chip 
                          label={selectedPayment.status.replace('_', ' ')} 
                          size="small" 
                          color={getStatusColor(selectedPayment.status)}
                          sx={{ ml: 1 }}
                        />
                      </Typography>
                      <Typography variant="body2">
                        <strong>Type:</strong> {selectedPayment.type}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                      Amount Details
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography variant="body2">
                        <strong>Total Amount:</strong> ₹{selectedPayment.amount.toLocaleString()}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Credit Amount:</strong> ₹{selectedPayment.creditAmount.toLocaleString()}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Due Date:</strong> {selectedPayment.creditDueDate ? new Date(selectedPayment.creditDueDate).toLocaleDateString() : 'N/A'}
                      </Typography>
                    </Box>
                  </Grid>
                  {selectedPayment.notes && (
                    <Grid item xs={12}>
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                        Notes
                      </Typography>
                      <Typography variant="body2">
                        {selectedPayment.notes}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenPaymentDialog(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* Status Update Dialog */}
        <Dialog open={openStatusDialog} onClose={() => setOpenStatusDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>
            <Typography variant="h6">
              Update Payment Status
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={statusUpdateData.status}
                      label="Status"
                      onChange={(e) => setStatusUpdateData({ ...statusUpdateData, status: e.target.value as PaymentStatus })}
                    >
                      <MenuItem value="pending">Pending</MenuItem>
                      <MenuItem value="credit">Credit</MenuItem>
                      <MenuItem value="partial_paid">Partial Paid</MenuItem>
                      <MenuItem value="fully_paid">Fully Paid</MenuItem>
                      <MenuItem value="failed">Failed</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Notes"
                    multiline
                    rows={3}
                    value={statusUpdateData.notes}
                    onChange={(e) => setStatusUpdateData({ ...statusUpdateData, notes: e.target.value })}
                    placeholder="Add notes about the status update..."
                  />
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenStatusDialog(false)}>Cancel</Button>
            <Button onClick={handleStatusSubmit} variant="contained">
              Update Status
            </Button>
          </DialogActions>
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
    </LocalizationProvider>
  );
};

export default CreditPaymentsList;
