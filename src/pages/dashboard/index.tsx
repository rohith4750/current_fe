import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  IconButton,
  Tooltip,
  Button
} from '@mui/material';
import {
  TrendingUp,
  People,
  Inventory,
  Receipt,
  Payment,
  Schedule,
  Refresh,
  Download,
  Visibility,
  Bolt
} from '@mui/icons-material';
import { useQuery } from 'react-query';
import { dashboardService } from '../../services';
import { DashboardData, DashboardSummary } from '../../types';
import Loading from '../../components/common/loading';
import CustomCard from '../../components/common/custom-card';

const Dashboard: React.FC = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch dashboard data
  const { data: dashboardData, isLoading, error, refetch } = useQuery(
    ['dashboard', refreshKey],
    dashboardService.getDashboardData,
    {
      refetchInterval: 300000, // Refresh every 5 minutes
      staleTime: 300000,
      retry: 3, // Retry failed requests
      retryDelay: 1000, // Wait 1 second between retries
      onError: (error) => {
        console.error('Dashboard data fetch error:', error);
      }
    }
  );

  // Fetch summary data
  const { data: summary, error: summaryError } = useQuery(
    ['dashboard-summary', refreshKey],
    dashboardService.getDashboardSummary,
    {
      refetchInterval: 300000,
      staleTime: 300000,
      retry: 3,
      retryDelay: 1000,
      onError: (error) => {
        console.error('Dashboard summary fetch error:', error);
      }
    }
  );

  // Debug logging
  useEffect(() => {
    console.log('Dashboard data:', dashboardData);
    console.log('Summary data:', summary);
    console.log('Dashboard error:', error);
    console.log('Summary error:', summaryError);
  }, [dashboardData, summary, error, summaryError]);

  const handleRefresh = () => {
    console.log('Refreshing dashboard data...');
    setRefreshKey(prev => prev + 1);
    refetch();
  };

  const handleExportReport = async () => {
    try {
      console.log('Exporting dashboard report...');
      const blob = await dashboardService.exportDashboardReport('pdf');
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dashboard-report-${new Date().toISOString().split('T')[0]}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export dashboard report:', error);
    }
  };

  if (isLoading) {
    return <Loading text="Loading dashboard..." size="large" />;
  }

  // Show error if both main data and summary fail
  if (error && summaryError) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load dashboard data. Please check your connection and try again.
        </Alert>
        <Alert severity="info" sx={{ mb: 2 }}>
          <Typography variant="body2">
            <strong>Debug Info:</strong>
          </Typography>
          <Typography variant="body2">
            Dashboard Error: {String(error)}
          </Typography>
          <Typography variant="body2">
            Summary Error: {String(summaryError)}
          </Typography>
        </Alert>
        <Button 
          variant="contained" 
          onClick={handleRefresh}
          startIcon={<Refresh />}
        >
          Retry
        </Button>
      </Box>
    );
  }

  // Use fallback data if main data fails but summary works
  const data = dashboardData || {
    summary: summary || {
      totalSales: 0,
      totalBills: 0,
      pendingBills: 0,
      totalCustomers: 0,
      lowStockProducts: 0
    },
    recentBills: [],
    topProducts: [],
    monthlySales: []
  };
  
  const summaryData = summary || data.summary || {
    totalSales: 0,
    totalBills: 0,
    pendingBills: 0,
    totalCustomers: 0,
    lowStockProducts: 0
  };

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
            <TrendingUp sx={{ fontSize: 24, color: 'white' }} />
          </Box>
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
              Dashboard
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, fontSize: '1.125rem' }}>
              ⚡ Powering Your Business Insights
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Refresh Data">
            <IconButton 
              onClick={handleRefresh} 
              sx={{ 
                color: 'white', 
                '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' } 
              }}
            >
              <Refresh />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={handleExportReport}
            sx={{ 
              background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
              color: 'white',
              '&:hover': {
                background: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)'
              }
            }}
          >
            Export Report
          </Button>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard sx={{ 
            background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
            color: 'white'
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Box sx={{ 
                  width: 48, 
                  height: 48, 
                  bgcolor: 'rgba(255,255,255,0.1)', 
                  borderRadius: 2, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  mr: 1
                }}>
                  <Receipt sx={{ fontSize: 24, color: 'white' }} />
                </Box>
              </Box>
              <Typography variant="h4" component="div" sx={{ fontWeight: 700, mb: 1 }}>
                ₹{summaryData?.totalSales?.toLocaleString() || '0'}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Total Sales
              </Typography>
            </CardContent>
          </CustomCard>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <CustomCard sx={{ 
            background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
            color: 'white'
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Box sx={{ 
                  width: 48, 
                  height: 48, 
                  bgcolor: 'rgba(255,255,255,0.1)', 
                  borderRadius: 2, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  mr: 1
                }}>
                  <Receipt sx={{ fontSize: 24, color: 'white' }} />
                </Box>
              </Box>
              <Typography variant="h4" component="div" sx={{ fontWeight: 700, mb: 1 }}>
                ₹{summaryData?.pendingBills?.toLocaleString() || '0'}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Pending Bills
              </Typography>
            </CardContent>
          </CustomCard>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <CustomCard sx={{ 
            background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
            color: 'white'
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Box sx={{ 
                  width: 48, 
                  height: 48, 
                  bgcolor: 'rgba(255,255,255,0.1)', 
                  borderRadius: 2, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  mr: 1
                }}>
                  <People sx={{ fontSize: 24, color: 'white' }} />
                </Box>
              </Box>
              <Typography variant="h4" component="div" sx={{ fontWeight: 700, mb: 1 }}>
                {summaryData?.totalCustomers || '0'}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Total Customers
              </Typography>
            </CardContent>
          </CustomCard>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <CustomCard sx={{ 
            background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
            color: 'white'
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Box sx={{ 
                  width: 48, 
                  height: 48, 
                  bgcolor: 'rgba(255,255,255,0.1)', 
                  borderRadius: 2, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  mr: 1
                }}>
                  <Inventory sx={{ fontSize: 24, color: 'white' }} />
                </Box>
              </Box>
              <Typography variant="h4" component="div" sx={{ fontWeight: 700, mb: 1 }}>
                {summaryData?.lowStockProducts || '0'}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Low Stock Items
              </Typography>
            </CardContent>
          </CustomCard>
        </Grid>
      </Grid>

      {/* Pending Bills Alert */}
      {summaryData?.pendingBills > 0 && (
        <Alert 
          severity="warning" 
          sx={{ 
            mb: 4, 
            borderRadius: 3,
            background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
            color: 'white',
            '& .MuiAlert-icon': { color: 'white' }
          }}
          action={
            <Button 
              color="inherit" 
              size="small"
              sx={{ 
                color: 'white',
                borderColor: 'white',
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  borderColor: 'white'
                }
              }}
              variant="outlined"
            >
              View All
            </Button>
          }
        >
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            ⚠️ You have {summaryData.pendingBills} pending bills totaling ₹{summaryData.pendingBills * 1000} that require attention.
          </Typography>
        </Alert>
      )}

      {/* Recent Activity and Charts */}
      <Grid container spacing={3}>
        {/* Recent Bills */}
        <Grid item xs={12} md={6}>
          <CustomCard>
            <CardContent>
              <Typography variant="h6" component="h2" sx={{ 
                mb: 3, 
                display: 'flex', 
                alignItems: 'center',
                color: '#1e293b',
                fontWeight: 600
              }}>
                <Receipt sx={{ mr: 1, color: '#3b82f6' }} />
                Recent Bills
              </Typography>
              {data?.recentBills?.length > 0 ? (
                <Box>
                  {data.recentBills.slice(0, 5).map((bill) => (
                    <Box
                      key={bill.id}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        py: 1.5,
                        px: 2,
                        mb: 1,
                        borderRadius: 2,
                        bgcolor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': {
                          bgcolor: '#f1f5f9',
                          transform: 'translateX(4px)'
                        }
                      }}
                    >
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b' }}>
                          {bill.billNumber}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748b' }}>
                          {bill.customerName}
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b' }}>
                          ₹{bill.totalAmount.toLocaleString()}
                        </Typography>
                        <Chip
                          label={bill.status}
                          size="small"
                          color={bill.status === 'paid' ? 'success' : bill.status === 'pending' ? 'warning' : 'error'}
                          variant="outlined"
                          sx={{ mt: 0.5 }}
                        />
                      </Box>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Receipt sx={{ fontSize: 48, color: '#94a3b8', mb: 2 }} />
                  <Typography variant="body2" sx={{ color: '#64748b' }}>
                    No recent bills
                  </Typography>
                </Box>
              )}
            </CardContent>
          </CustomCard>
        </Grid>

        {/* Top Products */}
        <Grid item xs={12} md={6}>
          <CustomCard>
            <CardContent>
              <Typography variant="h6" component="h2" sx={{ 
                mb: 3, 
                display: 'flex', 
                alignItems: 'center',
                color: '#1e293b',
                fontWeight: 600
              }}>
                <Inventory sx={{ mr: 1, color: '#3b82f6' }} />
                Top Selling Products
              </Typography>
              {data?.topProducts?.length > 0 ? (
                <Box>
                  {data.topProducts.slice(0, 5).map((product) => (
                    <Box
                      key={product.id}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        py: 1.5,
                        px: 2,
                        mb: 1,
                        borderRadius: 2,
                        bgcolor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': {
                          bgcolor: '#f1f5f9',
                          transform: 'translateX(4px)'
                        }
                      }}
                    >
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b' }}>
                          {product.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748b' }}>
                          {product.totalSold} units sold
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#059669' }}>
                        ₹{product.totalRevenue.toLocaleString()}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Inventory sx={{ fontSize: 48, color: '#94a3b8', mb: 2 }} />
                  <Typography variant="body2" sx={{ color: '#64748b' }}>
                    No product data available
                  </Typography>
                </Box>
              )}
            </CardContent>
          </CustomCard>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" component="h2" sx={{ 
          mb: 3, 
          color: '#1e293b',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center'
        }}>
          <Bolt sx={{ mr: 1, color: '#1e40af' }} />
          Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid item>
            <Button 
              variant="contained" 
              startIcon={<Receipt />}
              sx={{ 
                background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)'
                }
              }}
            >
              Create Bill
            </Button>
          </Grid>
          <Grid item>
            <Button 
              variant="outlined" 
              startIcon={<People />}
              sx={{ 
                borderColor: '#3b82f6',
                color: '#3b82f6',
                '&:hover': {
                  borderColor: '#1e40af',
                  backgroundColor: 'rgba(59, 130, 246, 0.04)'
                }
              }}
            >
              Add Customer
            </Button>
          </Grid>
          <Grid item>
            <Button 
              variant="outlined" 
              startIcon={<Inventory />}
              sx={{ 
                borderColor: '#10b981',
                color: '#10b981',
                '&:hover': {
                  borderColor: '#059669',
                  backgroundColor: 'rgba(16, 185, 129, 0.04)'
                }
              }}
            >
              Add Product
            </Button>
          </Grid>
          <Grid item>
            <Button 
              variant="outlined" 
              startIcon={<Payment />}
              sx={{ 
                borderColor: '#f59e0b',
                color: '#f59e0b',
                '&:hover': {
                  borderColor: '#d97706',
                  backgroundColor: 'rgba(245, 158, 11, 0.04)'
                }
              }}
            >
              Record Payment
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default Dashboard;
