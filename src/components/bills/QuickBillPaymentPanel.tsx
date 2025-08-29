import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  FormControlLabel,
  Switch,
  Button,
  Alert,
  Divider,
  Chip,
  InputAdornment,
  Collapse,
  IconButton
} from '@mui/material';
import {
  Payment as PaymentIcon,
  CreditCard as CreditCardIcon,
  Schedule as ScheduleIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Info as InfoIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import { QuickBillPaymentData, CustomerEnhanced, PaymentStatus } from '../../types';
import { quickBillPaymentAPI } from '../../services';

interface QuickBillPaymentPanelProps {
  billData: QuickBillPaymentData;
  onPaymentUpdate: (paymentData: Partial<QuickBillPaymentData>) => void;
  customerData?: CustomerEnhanced;
  showAdvanced?: boolean;
}

const QuickBillPaymentPanel: React.FC<QuickBillPaymentPanelProps> = ({
  billData,
  onPaymentUpdate,
  customerData,
  showAdvanced = false
}) => {
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(showAdvanced);
  const [customerCreditSummary, setCustomerCreditSummary] = useState<any>(null);
  const [loadingCreditSummary, setLoadingCreditSummary] = useState(false);

  // Load customer credit summary when customer changes
  useEffect(() => {
    const loadCreditSummary = async () => {
      if (customerData?.id) {
        try {
          setLoadingCreditSummary(true);
          const summary = await quickBillPaymentAPI.getCustomerCreditSummary(customerData.id);
          setCustomerCreditSummary(summary);
        } catch (error) {
          console.error('Failed to load customer credit summary:', error);
        } finally {
          setLoadingCreditSummary(false);
        }
      }
    };

    loadCreditSummary();
  }, [customerData?.id]);

  // Handle payment mode change
  const handlePaymentModeChange = (mode: string) => {
    onPaymentUpdate({ 
      paymentMode: mode as any,
      paymentStatus: mode === 'credit' ? 'credit' : 'pending'
    });
  };

  // Handle payment status change
  const handlePaymentStatusChange = (status: string) => {
    onPaymentUpdate({ paymentStatus: status as PaymentStatus });
  };

  // Handle paid amount change
  const handlePaidAmountChange = (amount: number) => {
    onPaymentUpdate({ paidAmount: amount });
  };

  // Handle credit amount change
  const handleCreditAmountChange = (amount: number) => {
    onPaymentUpdate({ creditAmount: amount });
  };

  // Handle credit due date change
  const handleCreditDueDateChange = (date: string) => {
    onPaymentUpdate({ creditDueDate: date });
  };

  // Handle credit notes change
  const handleCreditNotesChange = (notes: string) => {
    onPaymentUpdate({ creditNotes: notes });
  };

  // Handle credit terms change
  const handleCreditTermsChange = (terms: string) => {
    onPaymentUpdate({ creditTerms: terms });
  };

  // Handle payment reference change
  const handlePaymentReferenceChange = (reference: string) => {
    onPaymentUpdate({ paymentReference: reference });
  };

  // Handle payment notes change
  const handlePaymentNotesChange = (notes: string) => {
    onPaymentUpdate({ paymentNotes: notes });
  };

  // Get payment mode label
  const getPaymentModeLabel = (mode: string) => {
    switch (mode) {
      case 'cash': return 'Cash';
      case 'debit': return 'Debit Card';
      case 'card': return 'Credit Card';
      case 'upi': return 'UPI';
      case 'credit': return 'Credit';
      default: return mode;
    }
  };

  // Get payment status label and color
  const getPaymentStatusInfo = (status: PaymentStatus) => {
    switch (status) {
      case 'pending':
        return { label: 'Pending', color: 'warning' as const };
      case 'completed':
        return { label: 'Completed', color: 'success' as const };
      case 'failed':
        return { label: 'Failed', color: 'error' as const };
      case 'credit':
        return { label: 'Credit', color: 'info' as const };
      case 'partial_paid':
        return { label: 'Partial Paid', color: 'warning' as const };
      case 'fully_paid':
        return { label: 'Fully Paid', color: 'success' as const };
      default:
        return { label: status, color: 'info' as const };
    }
  };

  // Calculate remaining amount
  const remainingAmount = (billData.gstSummary?.grandTotal || 0) - (billData.paidAmount || 0);

  // Check if credit is allowed
  const isCreditAllowed = customerData?.type === 'credit' || customerData?.type === 'regular';

  // Check credit limit
  const creditLimitExceeded = customerCreditSummary && 
    (customerCreditSummary.currentBalance + (billData.creditAmount || 0)) > customerCreditSummary.creditLimit;

  const paymentStatusInfo = getPaymentStatusInfo(billData.paymentStatus);

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" component="h3">
            <PaymentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Payment Configuration
          </Typography>
          <IconButton
            size="small"
            onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
          >
            {showAdvancedSettings ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Basic Payment Settings */}
        <Grid container spacing={2}>
          {/* Payment Mode */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Payment Mode</InputLabel>
              <Select
                value={billData.paymentMode}
                label="Payment Mode"
                onChange={(e) => handlePaymentModeChange(e.target.value)}
              >
                <MenuItem value="cash">Cash</MenuItem>
                <MenuItem value="debit">Debit Card</MenuItem>
                <MenuItem value="card">Credit Card</MenuItem>
                <MenuItem value="upi">UPI</MenuItem>
                {isCreditAllowed && (
                  <MenuItem value="credit">Credit</MenuItem>
                )}
              </Select>
            </FormControl>
          </Grid>

          {/* Payment Status */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Payment Status</InputLabel>
              <Select
                value={billData.paymentStatus}
                label="Payment Status"
                onChange={(e) => handlePaymentStatusChange(e.target.value)}
              >
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="failed">Failed</MenuItem>
                <MenuItem value="credit">Credit</MenuItem>
                <MenuItem value="partial_paid">Partial Paid</MenuItem>
                <MenuItem value="fully_paid">Fully Paid</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Current Status Display */}
          <Grid item xs={12}>
            <Alert severity={paymentStatusInfo.color} icon={<InfoIcon />}>
              <Typography variant="body2">
                <strong>Current Status:</strong> {paymentStatusInfo.label}
                {billData.paymentMode === 'credit' && (
                  <><br />Credit payment with due date management</>
                )}
              </Typography>
            </Alert>
          </Grid>
        </Grid>

        {/* Credit Payment Settings */}
        {billData.paymentMode === 'credit' && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              <CreditCardIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Credit Payment Details
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Credit Amount"
                  type="number"
                  value={billData.creditAmount || (billData.gstSummary?.grandTotal || 0)}
                  onChange={(e) => handleCreditAmountChange(parseFloat(e.target.value) || 0)}
                  size="small"
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Credit Due Date"
                  type="date"
                  value={billData.creditDueDate || ''}
                  onChange={(e) => handleCreditDueDateChange(e.target.value)}
                  size="small"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Payment Terms"
                  value={billData.creditTerms || '30 days'}
                  onChange={(e) => handleCreditTermsChange(e.target.value)}
                  size="small"
                  placeholder="e.g., 30 days"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Credit Notes"
                  value={billData.creditNotes || ''}
                  onChange={(e) => handleCreditNotesChange(e.target.value)}
                  size="small"
                  placeholder="Credit payment notes"
                />
              </Grid>
            </Grid>

            {/* Credit Limit Warning */}
            {creditLimitExceeded && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  <strong>Credit Limit Warning:</strong> This credit payment will exceed the customer's credit limit.
                  Current Balance: ₹{customerCreditSummary?.currentBalance || 0} | 
                  Credit Limit: ₹{customerCreditSummary?.creditLimit || 0}
                </Typography>
              </Alert>
            )}
          </Box>
        )}

        {/* Regular Payment Settings */}
        {billData.paymentMode !== 'credit' && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Payment Details
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Paid Amount"
                  type="number"
                  value={billData.paidAmount || 0}
                  onChange={(e) => handlePaidAmountChange(parseFloat(e.target.value) || 0)}
                  size="small"
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Payment Reference"
                  value={billData.paymentReference || ''}
                  onChange={(e) => handlePaymentReferenceChange(e.target.value)}
                  size="small"
                  placeholder="Transaction reference"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Payment Notes"
                  value={billData.paymentNotes || ''}
                  onChange={(e) => handlePaymentNotesChange(e.target.value)}
                  size="small"
                  placeholder="Payment notes"
                  multiline
                  rows={2}
                />
              </Grid>
            </Grid>

            {/* Payment Summary */}
            <Box sx={{ mt: 2 }}>
              <Alert severity="info">
                <Typography variant="body2">
                  <strong>Payment Summary:</strong><br />
                  Total Amount: ₹{billData.gstSummary?.grandTotal || 0}<br />
                  Paid Amount: ₹{billData.paidAmount || 0}<br />
                  Remaining: ₹{remainingAmount}
                </Typography>
              </Alert>
            </Box>
          </Box>
        )}

        {/* Advanced Payment Settings */}
        <Collapse in={showAdvancedSettings}>
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Advanced Payment Settings
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={billData.paymentStatus === 'partial_paid'}
                      onChange={(e) => handlePaymentStatusChange(e.target.checked ? 'partial_paid' : 'pending')}
                    />
                  }
                  label="Allow Partial Payment"
                />
                <Typography variant="caption" color="text.secondary" display="block">
                  Enable partial payment processing
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={billData.paymentStatus === 'credit'}
                      onChange={(e) => handlePaymentStatusChange(e.target.checked ? 'credit' : 'pending')}
                    />
                  }
                  label="Auto Credit Creation"
                />
                <Typography variant="caption" color="text.secondary" display="block">
                  Automatically create credit entry for unpaid amounts
                </Typography>
              </Grid>
            </Grid>
          </Box>
        </Collapse>

        {/* Customer Credit Information */}
        {customerData && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              <ScheduleIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Customer Credit Information
            </Typography>
            
            {loadingCreditSummary ? (
              <Alert severity="info">Loading customer credit information...</Alert>
            ) : customerCreditSummary ? (
              <Grid container spacing={2}>
                <Grid item xs={12} md={3}>
                  <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
                    <Typography variant="h6" color="primary">
                      ₹{customerCreditSummary.currentBalance}
                    </Typography>
                    <Typography variant="caption">Current Balance</Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={3}>
                  <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
                    <Typography variant="h6" color="success.main">
                      ₹{customerCreditSummary.availableCredit}
                    </Typography>
                    <Typography variant="caption">Available Credit</Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={3}>
                  <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
                    <Typography variant="h6" color="warning.main">
                      ₹{customerCreditSummary.overdueAmount}
                    </Typography>
                    <Typography variant="caption">Overdue Amount</Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={12} md={3}>
                  <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
                    <Typography variant="h6" color="info.main">
                      ₹{customerCreditSummary.creditLimit}
                    </Typography>
                    <Typography variant="caption">Credit Limit</Typography>
                  </Box>
                </Grid>
              </Grid>
            ) : (
              <Alert severity="info">No credit information available for this customer.</Alert>
            )}
          </Box>
        )}

        {/* Payment Compliance Information */}
        <Alert severity="info" sx={{ mt: 2 }}>
          <Typography variant="body2">
            <strong>Payment Compliance:</strong> Ensure proper payment documentation and tracking for audit purposes.
            {billData.paymentMode === 'credit' && ' Credit payments require due date management and customer approval.'}
          </Typography>
        </Alert>
      </CardContent>
    </Card>
  );
};

export default QuickBillPaymentPanel;
