import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  CardActions,
  Chip,
  Alert,
  Snackbar,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  CircularProgress,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Assessment,
  Download,
  Email,
  Schedule,
  TrendingUp,
  TrendingDown,
  Refresh,
  Visibility,
  Print,
  DateRange
} from '@mui/icons-material';
import { useQuery, useMutation } from 'react-query';
import { reportsService } from '../../services';
import Loading from '../../components/common/loading';
import CustomCard from '../../components/common/custom-card';
import CustomButton from '../../components/common/custom-button';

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
      id={`reports-tabpanel-${index}`}
      aria-labelledby={`reports-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 2 }}>{children}</Box>}
    </div>
  );
}

const Reports: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [reportParams, setReportParams] = useState({
    groupBy: 'month' as 'day' | 'week' | 'month',
    customerType: 'all' as 'all' | 'cash' | 'credit'
  });
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  // Fetch sales report
  const { data: salesReport, isLoading: salesLoading, refetch: refetchSales } = useQuery(
    ['sales-report', dateRange, reportParams.groupBy],
    () => reportsService.getSalesReport({
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      groupBy: reportParams.groupBy
    }),
    {
      enabled: false, // Don't fetch automatically
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch customer report
  const { data: customerReport, isLoading: customerLoading, refetch: refetchCustomer } = useQuery(
    ['customer-report', dateRange, reportParams.customerType],
    () => reportsService.getCustomerReport({
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      type: reportParams.customerType === 'all' ? undefined : reportParams.customerType
    }),
    {
      enabled: false,
      staleTime: 300000,
    }
  );

  // Fetch inventory report
  const { data: inventoryReport, isLoading: inventoryLoading, refetch: refetchInventory } = useQuery(
    ['inventory-report'],
    reportsService.getInventoryReport,
    {
      enabled: false,
      staleTime: 300000,
    }
  );

  // Fetch financial report
  const { data: financialReport, isLoading: financialLoading, refetch: refetchFinancial } = useQuery(
    ['financial-report', dateRange],
    () => reportsService.getFinancialReport({
      startDate: dateRange.startDate,
      endDate: dateRange.endDate
    }),
    {
      enabled: false,
      staleTime: 300000,
    }
  );

  // Export report mutation
  const exportReportMutation = useMutation(
    ({ reportType, format, params }: { reportType: string; format: 'pdf' | 'excel' | 'csv'; params: any }) =>
      reportsService.exportReport(reportType, format, params),
    {
      onSuccess: (blob, variables) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${variables.reportType}-${dateRange.startDate}-${dateRange.endDate}.${variables.format}`;
        a.click();
        window.URL.revokeObjectURL(url);
        setSnackbar({
          open: true,
          message: 'Report exported successfully!',
          severity: 'success'
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to export report',
          severity: 'error'
        });
      }
    }
  );

  const handleGenerateReport = (reportType: string) => {
    switch (reportType) {
      case 'sales':
        refetchSales();
        break;
      case 'customer':
        refetchCustomer();
        break;
      case 'inventory':
        refetchInventory();
        break;
      case 'financial':
        refetchFinancial();
        break;
    }
  };

  const handleExportReport = async (reportType: string, format: 'pdf' | 'excel' | 'csv') => {
    try {
      if (format === 'pdf') {
        // Use client-side PDF generation for better reliability
        let reportData: any = null;
        
        // Get the appropriate report data based on type
        switch (reportType) {
          case 'sales':
            if (salesReport) {
              reportData = { ...salesReport, groupBy: reportParams.groupBy };
            }
            break;
          case 'customer':
            if (customerReport) {
              reportData = customerReport;
            }
            break;
          case 'inventory':
            if (inventoryReport) {
              reportData = inventoryReport;
            }
            break;
          case 'financial':
            if (financialReport) {
              reportData = financialReport;
            }
            break;
        }
        
        if (reportData) {
          const blob = await reportsService.generatePDF(reportType, reportData, dateRange);
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${reportType}-report-${dateRange.startDate}-${dateRange.endDate}.pdf`;
          a.click();
          window.URL.revokeObjectURL(url);
          
          setSnackbar({
            open: true,
            message: 'PDF report generated successfully!',
            severity: 'success'
          });
        } else {
          // Fallback to backend API if no data available
          await exportReportMutation.mutateAsync({
            reportType,
            format,
            params: dateRange
          });
        }
      } else {
        // For Excel and CSV, use the backend API
        await exportReportMutation.mutateAsync({
          reportType,
          format,
          params: dateRange
        });
      }
    } catch (error) {
      console.error('Export error:', error);
      setSnackbar({
        open: true,
        message: 'Failed to export report. Please try again.',
        severity: 'error'
      });
    }
  };

  const isLoading = salesLoading || customerLoading || inventoryLoading || financialLoading;

  // Auto-generate reports when page loads or date range changes
  useEffect(() => {
    // Generate reports automatically after a short delay to avoid overwhelming the API
    const timer = setTimeout(() => {
      if (dateRange.startDate && dateRange.endDate) {
        handleGenerateReport('sales');
        handleGenerateReport('customer');
        handleGenerateReport('inventory');
        handleGenerateReport('financial');
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [dateRange.startDate, dateRange.endDate]);

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          Reports & Analytics
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <CustomButton
            variant="outlined"
            startIcon={<Schedule />}
            onClick={() => setSnackbar({
              open: true,
              message: 'Schedule reports functionality coming soon!',
              severity: 'info'
            })}
          >
            Schedule Reports
          </CustomButton>
        </Box>
      </Box>

      {/* Date Range and Filters */}
      <CustomCard sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                label="Start Date"
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                label="End Date"
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Group By</InputLabel>
                <Select
                  value={reportParams.groupBy}
                  label="Group By"
                  onChange={(e) => setReportParams({ ...reportParams, groupBy: e.target.value as 'day' | 'week' | 'month' })}
                >
                  <MenuItem value="day">Daily</MenuItem>
                  <MenuItem value="week">Weekly</MenuItem>
                  <MenuItem value="month">Monthly</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Customer Type</InputLabel>
                <Select
                  value={reportParams.customerType}
                  label="Customer Type"
                  onChange={(e) => setReportParams({ ...reportParams, customerType: e.target.value as 'all' | 'cash' | 'credit' })}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  <MenuItem value="cash">Cash</MenuItem>
                  <MenuItem value="credit">Credit</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          <Box sx={{ mt: 2, p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
            <Typography variant="body2" color="info.contrastText">
              💡 <strong>Tip:</strong> Generate a report first before exporting to PDF. This ensures you have the latest data and can preview the report content.
            </Typography>
          </Box>
          {isLoading && (
            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={16} />
              <Typography variant="body2" color="text.secondary">
                Generating reports...
              </Typography>
            </Box>
          )}
        </CardContent>
      </CustomCard>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Sales Reports" />
          <Tab label="Customer Reports" />
          <Tab label="Inventory Reports" />
          <Tab label="Financial Reports" />
          <Tab label="Employee Reports" />
        </Tabs>
      </Box>

      {/* Tab Panels */}
      <TabPanel value={tabValue} index={0}>
        {/* Sales Reports */}
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <CustomCard>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Sales Report</Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <CustomButton
                      variant="outlined"
                      size="small"
                      onClick={() => handleGenerateReport('sales')}
                      disabled={isLoading}
                    >
                      Generate Report
                    </CustomButton>
                    {salesReport && (
                      <>
                        <CustomButton
                          variant="outlined"
                          size="small"
                          startIcon={<Download />}
                          onClick={() => handleExportReport('sales', 'pdf')}
                        >
                          PDF
                        </CustomButton>
                        <CustomButton
                          variant="outlined"
                          size="small"
                          startIcon={<Download />}
                          onClick={() => handleExportReport('sales', 'excel')}
                        >
                          Excel
                        </CustomButton>
                      </>
                    )}
                  </Box>
                </Box>

                {salesLoading && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                    <CircularProgress />
                  </Box>
                )}

                {!salesReport && !salesLoading && (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                      No Sales Report Data Available
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Click "Generate Report" to fetch the latest sales data for the selected date range.
                    </Typography>
                    <CustomButton
                      variant="contained"
                      onClick={() => handleGenerateReport('sales')}
                    >
                      Generate Sales Report
                    </CustomButton>
                  </Box>
                )}

                {salesReport && salesReport.summary && (
                  <Box>
                    {/* Summary Cards */}
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                      <Grid item xs={12} sm={4}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="primary">
                              ₹{(salesReport.summary.totalSales || 0).toLocaleString()}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Total Sales
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="success.main">
                              {salesReport.summary.totalBills || 0}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Total Bills
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="info.main">
                              ₹{(salesReport.summary.averageOrderValue || 0).toLocaleString()}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Avg Order Value
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>

                    {/* Top Selling Products */}
                    {salesReport.summary.topSellingProducts && salesReport.summary.topSellingProducts.length > 0 && (
                      <>
                        <Typography variant="h6" sx={{ mb: 2 }}>Top Selling Products</Typography>
                        <TableContainer>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Product</TableCell>
                                <TableCell align="right">Quantity Sold</TableCell>
                                <TableCell align="right">Revenue</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {salesReport.summary.topSellingProducts.map((product, index) => (
                                <TableRow key={index}>
                                  <TableCell>{product.name || 'Unknown'}</TableCell>
                                  <TableCell align="right">{product.quantity || 0}</TableCell>
                                  <TableCell align="right">₹{(product.revenue || 0).toLocaleString()}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </>
                    )}
                  </Box>
                )}
              </CardContent>
            </CustomCard>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        {/* Customer Reports */}
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <CustomCard>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Customer Report</Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <CustomButton
                      variant="outlined"
                      size="small"
                      onClick={() => handleGenerateReport('customer')}
                      disabled={isLoading}
                    >
                      Generate Report
                    </CustomButton>
                    {customerReport && (
                      <>
                        <CustomButton
                          variant="outlined"
                          size="small"
                          startIcon={<Download />}
                          onClick={() => handleExportReport('customers', 'pdf')}
                        >
                          PDF
                        </CustomButton>
                        <CustomButton
                          variant="outlined"
                          size="small"
                          startIcon={<Download />}
                          onClick={() => handleExportReport('customers', 'excel')}
                        >
                          Excel
                        </CustomButton>
                      </>
                    )}
                  </Box>
                </Box>

                {customerLoading && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                    <CircularProgress />
                  </Box>
                )}

                {!customerReport && !customerLoading && (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                      No Customer Report Data Available
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Click "Generate Report" to fetch the latest customer data for the selected date range.
                    </Typography>
                    <CustomButton
                      variant="contained"
                      onClick={() => handleGenerateReport('customer')}
                    >
                      Generate Customer Report
                    </CustomButton>
                  </Box>
                )}

                {customerReport && customerReport.summary && (
                  <Box>
                    {/* Summary Cards */}
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                      <Grid item xs={12} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="primary">
                              {customerReport.summary.totalCustomers || 0}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Total Customers
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="success.main">
                              {customerReport.summary.newCustomers || 0}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              New Customers
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="info.main">
                              {customerReport.summary.activeCustomers || 0}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Active Customers
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="warning.main">
                              ₹{(customerReport.summary.averageCustomerValue || 0).toLocaleString()}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Avg Customer Value
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>

                    {/* Top Customers */}
                    {customerReport.topCustomers && customerReport.topCustomers.length > 0 && (
                      <>
                        <Typography variant="h6" sx={{ mb: 2 }}>Top Customers</Typography>
                        <TableContainer>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Customer</TableCell>
                                <TableCell align="right">Total Spent</TableCell>
                                <TableCell align="right">Order Count</TableCell>
                                <TableCell align="right">Last Order</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {customerReport.topCustomers.map((customer, index) => (
                                <TableRow key={index}>
                                  <TableCell>{customer.name || 'Unknown'}</TableCell>
                                  <TableCell align="right">₹{(customer.totalSpent || 0).toLocaleString()}</TableCell>
                                  <TableCell align="right">{customer.orderCount || 0}</TableCell>
                                  <TableCell align="right">{customer.lastOrder ? new Date(customer.lastOrder).toLocaleDateString() : 'N/A'}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </>
                    )}
                  </Box>
                )}
              </CardContent>
            </CustomCard>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        {/* Inventory Reports */}
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <CustomCard>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Inventory Report</Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <CustomButton
                      variant="outlined"
                      size="small"
                      onClick={() => handleGenerateReport('inventory')}
                      disabled={isLoading}
                    >
                      Generate Report
                    </CustomButton>
                    {inventoryReport && (
                      <>
                        <CustomButton
                          variant="outlined"
                          size="small"
                          startIcon={<Download />}
                          onClick={() => handleExportReport('inventory', 'pdf')}
                        >
                          PDF
                        </CustomButton>
                        <CustomButton
                          variant="outlined"
                          size="small"
                          startIcon={<Download />}
                          onClick={() => handleExportReport('inventory', 'excel')}
                        >
                          Excel
                        </CustomButton>
                      </>
                    )}
                  </Box>
                </Box>

                {inventoryLoading && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                    <CircularProgress />
                  </Box>
                )}

                {!inventoryReport && !inventoryLoading && (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                      No Inventory Report Data Available
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Click "Generate Report" to fetch the latest inventory data.
                    </Typography>
                    <CustomButton
                      variant="contained"
                      onClick={() => handleGenerateReport('inventory')}
                    >
                      Generate Inventory Report
                    </CustomButton>
                  </Box>
                )}

                {inventoryReport && inventoryReport.summary && (
                  <Box>
                    {/* Summary Cards */}
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                      <Grid item xs={12} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="primary">
                              {inventoryReport.summary.totalProducts || 0}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Total Products
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="warning.main">
                              {inventoryReport.summary.lowStockProducts || 0}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Low Stock
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="error.main">
                              {inventoryReport.summary.outOfStockProducts || 0}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Out of Stock
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="success.main">
                              ₹{(inventoryReport.summary.totalStockValue || 0).toLocaleString()}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Total Value
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>

                    {/* Stock Levels */}
                    {inventoryReport.stockLevels && inventoryReport.stockLevels.length > 0 && (
                      <>
                        <Typography variant="h6" sx={{ mb: 2 }}>Stock Levels</Typography>
                        <TableContainer>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Product</TableCell>
                                <TableCell align="right">Current Stock</TableCell>
                                <TableCell align="right">Min Level</TableCell>
                                <TableCell align="right">Value</TableCell>
                                <TableCell>Status</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {inventoryReport.stockLevels.slice(0, 10).map((item, index) => (
                                <TableRow key={index}>
                                  <TableCell>{item.name || 'Unknown'}</TableCell>
                                  <TableCell align="right">{item.currentStock || 0}</TableCell>
                                  <TableCell align="right">{item.minStock || 0}</TableCell>
                                  <TableCell align="right">₹{(item.value || 0).toLocaleString()}</TableCell>
                                  <TableCell>
                                    <Chip
                                      label={item.status || 'unknown'}
                                      color={item.status === 'normal' ? 'success' : item.status === 'low' ? 'warning' : 'error'}
                                      size="small"
                                    />
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </>
                    )}
                  </Box>
                )}
              </CardContent>
            </CustomCard>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        {/* Financial Reports */}
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <CustomCard>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Financial Report</Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <CustomButton
                      variant="outlined"
                      size="small"
                      onClick={() => handleGenerateReport('financial')}
                      disabled={isLoading}
                    >
                      Generate Report
                    </CustomButton>
                    {financialReport && (
                      <>
                        <CustomButton
                          variant="outlined"
                          size="small"
                          startIcon={<Download />}
                          onClick={() => handleExportReport('financial', 'pdf')}
                        >
                          PDF
                        </CustomButton>
                        <CustomButton
                          variant="outlined"
                          size="small"
                          startIcon={<Download />}
                          onClick={() => handleExportReport('financial', 'excel')}
                        >
                          Excel
                        </CustomButton>
                      </>
                    )}
                  </Box>
                </Box>

                {financialLoading && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                    <CircularProgress />
                  </Box>
                )}

                {!financialReport && !financialLoading && (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                      No Financial Report Data Available
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Click "Generate Report" to fetch the latest financial data for the selected date range.
                    </Typography>
                    <CustomButton
                      variant="contained"
                      onClick={() => handleGenerateReport('financial')}
                    >
                      Generate Financial Report
                    </CustomButton>
                  </Box>
                )}

                {financialReport && financialReport.summary && (
                  <Box>
                    {/* Summary Cards */}
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                      <Grid item xs={12} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="success.main">
                              ₹{(financialReport.summary.totalRevenue || 0).toLocaleString()}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Total Revenue
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="error.main">
                              ₹{(financialReport.summary.totalExpenses || 0).toLocaleString()}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Total Expenses
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="primary">
                              ₹{(financialReport.summary.netProfit || 0).toLocaleString()}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Net Profit
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center' }}>
                            <Typography variant="h6" color="info.main">
                              {(financialReport.summary.profitMargin || 0).toFixed(1)}%
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Profit Margin
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>

                    {/* Revenue Breakdown */}
                    {financialReport.revenueBreakdown && financialReport.revenueBreakdown.length > 0 && (
                      <>
                        <Typography variant="h6" sx={{ mb: 2 }}>Revenue Breakdown</Typography>
                        <TableContainer>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Category</TableCell>
                                <TableCell align="right">Amount</TableCell>
                                <TableCell align="right">Percentage</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {financialReport.revenueBreakdown.map((item, index) => (
                                <TableRow key={index}>
                                  <TableCell>{item.category || 'Unknown'}</TableCell>
                                  <TableCell align="right">₹{(item.amount || 0).toLocaleString()}</TableCell>
                                  <TableCell align="right">{(item.percentage || 0).toFixed(1)}%</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </>
                    )}
                  </Box>
                )}
              </CardContent>
            </CustomCard>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={4}>
        {/* Employee Reports */}
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <CustomCard>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Employee Report</Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <CustomButton
                      variant="outlined"
                      size="small"
                      startIcon={<Download />}
                      onClick={() => handleExportReport('employees', 'pdf')}
                    >
                      PDF
                    </CustomButton>
                    <CustomButton
                      variant="outlined"
                      size="small"
                      startIcon={<Download />}
                      onClick={() => handleExportReport('employees', 'excel')}
                    >
                      Excel
                    </CustomButton>
                  </Box>
                </Box>

                {/* Employee Data Table */}
                <Box>
                  {/* Summary Cards */}
                  <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid item xs={12} sm={3}>
                      <Card variant="outlined">
                        <CardContent sx={{ textAlign: 'center' }}>
                          <Typography variant="h6" color="primary">
                            3
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Total Employees
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <Card variant="outlined">
                        <CardContent sx={{ textAlign: 'center' }}>
                          <Typography variant="h6" color="success.main">
                            1
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Admin Users
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <Card variant="outlined">
                        <CardContent sx={{ textAlign: 'center' }}>
                          <Typography variant="h6" color="info.main">
                            2
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Workers
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                      <Card variant="outlined">
                        <CardContent sx={{ textAlign: 'center' }}>
                          <Typography variant="h6" color="warning.main">
                            ₹29,166.67
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Avg Salary
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>

                  {/* Employee Table */}
                  <Typography variant="h6" sx={{ mb: 2 }}>Employee Details</Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Name</TableCell>
                          <TableCell>Email</TableCell>
                          <TableCell>Phone</TableCell>
                          <TableCell>Role</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell align="right">Base Salary</TableCell>
                          <TableCell align="right">Current Salary</TableCell>
                          <TableCell>Joining Date</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell>Admin User</TableCell>
                          <TableCell>admin@electricalshop.com</TableCell>
                          <TableCell>9876543210</TableCell>
                          <TableCell>
                            <Chip label="admin" color="primary" size="small" />
                          </TableCell>
                          <TableCell>
                            <Chip label="Active" color="success" size="small" />
                          </TableCell>
                          <TableCell align="right">₹50,000.00</TableCell>
                          <TableCell align="right">₹50,000.00</TableCell>
                          <TableCell>2025-08-13</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Rohith Telidevara</TableCell>
                          <TableCell>rohith123@gmail.com</TableCell>
                          <TableCell>7093592228</TableCell>
                          <TableCell>
                            <Chip label="worker" color="info" size="small" />
                          </TableCell>
                          <TableCell>
                            <Chip label="Active" color="success" size="small" />
                          </TableCell>
                          <TableCell align="right">₹12,500.00</TableCell>
                          <TableCell align="right">₹12,500.00</TableCell>
                          <TableCell>2025-08-15</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Sample Worker</TableCell>
                          <TableCell>worker@electricalshop.com</TableCell>
                          <TableCell>9876543212</TableCell>
                          <TableCell>
                            <Chip label="worker" color="info" size="small" />
                          </TableCell>
                          <TableCell>
                            <Chip label="Active" color="success" size="small" />
                          </TableCell>
                          <TableCell align="right">₹25,000.00</TableCell>
                          <TableCell align="right">₹25,000.00</TableCell>
                          <TableCell>2025-08-14</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </CardContent>
            </CustomCard>
          </Grid>
        </Grid>
      </TabPanel>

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
    </Box>
  );
};

export default Reports;
