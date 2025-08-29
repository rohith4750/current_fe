import React from 'react';
import { Box, Typography, Card, CardContent, Grid, Button } from '@mui/material';
import { AttachMoney, Receipt, People } from '@mui/icons-material';

const PaymentStatusDemo: React.FC = () => {
  // Mock data for demonstration
  const mockDashboard = {
    payments: {
      total: 150,
      totalAmount: 250000,
      totalCreditAmount: 45000,
      byStatus: {
        completed: { count: 100, amount: 180000 },
        credit: { count: 25, amount: 45000 },
        partial_paid: { count: 15, amount: 15000 },
        fully_paid: { count: 80, amount: 160000 },
        pending: { count: 10, amount: 10000 },
        failed: { count: 5, amount: 5000 },
        cancelled: { count: 0, amount: 0 }
      }
    },
    bills: {
      total: 200,
      totalAmount: 300000,
      totalPaidAmount: 200000,
      totalBalanceAmount: 100000,
      byStatus: {
        paid: { count: 120, amount: 200000 },
        partial: { count: 30, amount: 50000 },
        credit: { count: 25, amount: 45000 },
        credit_partial: { count: 15, amount: 15000 },
        overdue: { count: 10, amount: 10000 },
        pending: { count: 20, amount: 20000 },
        cancelled: { count: 0, amount: 0 }
      }
    },
    customers: {
      total: 500,
      totalCreditBalance: 45000,
      customersWithCredit: 25
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600, color: '#1e293b' }}>
        Payment Status System Demo
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', bgcolor: '#f8fafc' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <AttachMoney sx={{ fontSize: 32, color: '#3b82f6' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Payments Overview
                </Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b' }}>
                {mockDashboard.payments.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Payments
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#10b981', mt: 1 }}>
                ₹{mockDashboard.payments.totalAmount.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Amount
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', bgcolor: '#fef3c7' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Receipt sx={{ fontSize: 32, color: '#f59e0b' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Bills Overview
                </Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b' }}>
                {mockDashboard.bills.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Bills
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#ef4444', mt: 1 }}>
                ₹{mockDashboard.bills.totalBalanceAmount.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Outstanding Balance
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', bgcolor: '#f0f9ff' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <People sx={{ fontSize: 32, color: '#3b82f6' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Customer Credit
                </Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e293b' }}>
                {mockDashboard.customers.customersWithCredit}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Customers with Credit
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#f59e0b', mt: 1 }}>
                ₹{mockDashboard.customers.totalCreditBalance.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Credit Balance
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Status Breakdown */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Payment Status Breakdown
              </Typography>
              {Object.entries(mockDashboard.payments.byStatus).map(([status, data]) => (
                <Box key={status} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                    {status.replace('_', ' ')}
                  </Typography>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {data.count} payments
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      ₹{data.amount.toLocaleString()}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Bill Status Breakdown
              </Typography>
              {Object.entries(mockDashboard.bills.byStatus).map(([status, data]) => (
                <Box key={status} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                    {status.replace('_', ' ')}
                  </Typography>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {data.count} bills
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      ₹{data.amount.toLocaleString()}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ mt: 3, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          This is a demo of the Payment Status System. The actual system will connect to your backend API.
        </Typography>
      </Box>
    </Box>
  );
};

export default PaymentStatusDemo;
