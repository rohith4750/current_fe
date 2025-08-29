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
  Paper,
  Card,
  CardContent,
  Fab,
  LinearProgress,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import {
  Add,
  Search,
  Edit,
  Delete,
  Visibility,
  FilterList,
  Download,
  Refresh,
  Inventory,
  Category,
  Warning,
  Storage,
  CheckCircle,
  Error,
  LocalOffer,
  AttachMoney,
  LocalShipping,
  ShoppingCart,
  Build,
  TrendingUp
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { stockService } from '../../services';
import { StockItem, CreateStockItemData, UpdateStockItemData, Category as CategoryType, StockItemQueryParams, StockMovement } from '../../types';
import Loading from '../../components/common/loading';
import CustomCard from '../../components/common/custom-card';
import CustomButton from '../../components/common/custom-button';
import PageTemplate from '../../components/common/page-template';

interface StockMovementFormData {
  stockItemId: string;
  quantity: number;
  type: 'purchase' | 'sale' | 'adjustment' | 'restock';
  reference: string;
  notes?: string;
  unitPrice: number;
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
      id={`stock-tabpanel-${index}`}
      aria-labelledby={`stock-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 2 }}>{children}</Box>}
    </div>
  );
}

const Stock: React.FC = () => {
  const queryClient = useQueryClient();
  const [tabValue, setTabValue] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingMovement, setEditingMovement] = useState<StockMovement | null>(null);
  const [formData, setFormData] = useState<StockMovementFormData>({
    stockItemId: '',
    quantity: 0,
    type: 'purchase',
    reference: '',
    notes: '',
    unitPrice: 0
  });
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  // Fetch stock movements with pagination and filters
  const { data: movementsData, isLoading, error } = useQuery(
    ['stock-movements', page, rowsPerPage, filterType],
    async () => {
      console.log('🚀 Fetching stock movements...');
      
      try {
        const result = await stockService.getStockMovements({
          page: page + 1,
          limit: rowsPerPage,
          type: filterType === 'all' ? undefined : filterType as 'purchase' | 'sale' | 'adjustment'
        });
        
        console.log('📥 Stock movements response:', result);
        return result;
      } catch (error) {
        console.error('❌ Failed to fetch stock movements:', error);
        throw error;
      }
    },
    {
      keepPreviousData: true,
      staleTime: 300000, // 5 minutes
      retry: 1, // Only retry once to avoid spam
      retryDelay: 1000,
    }
  );

  // Fetch current stock levels
  const { data: stockLevels, isLoading: stockLoading } = useQuery(
    ['stock-levels'],
    async () => {
      console.log('🚀 Fetching stock levels...');
      try {
        const result = await stockService.getCurrentStockLevels();
        console.log('📥 Stock levels query result:', result);
        return result;
      } catch (error) {
        console.error('❌ Stock levels query failed:', error);
        throw error;
      }
    },
    {
      refetchInterval: 60000, // Refresh every minute
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch low stock alerts
  const { data: lowStockAlerts } = useQuery(
    ['low-stock-alerts'],
    stockService.getLowStockAlerts,
    {
      refetchInterval: 300000, // Refresh every 5 minutes
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch stock statistics
  const { data: stockStats } = useQuery(
    ['stock-statistics'],
    stockService.getStockStatistics,
    {
      refetchInterval: 300000, // Refresh every 5 minutes
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch stock items for form
  const { data: stockItems } = useQuery(
    ['stockItems'],
    async () => {
      console.log('🚀 Fetching stock items...');
      
      try {
        const result = await stockService.getStockItems({ limit: 100 });
        
        console.log('📥 Stock items response:', result);
        return result;
      } catch (error) {
        console.error('❌ Failed to fetch stock items:', error);
        throw error;
      }
    },
    {
      staleTime: 600000, // 10 minutes
      retry: 1,
      retryDelay: 1000,
    }
  );

  // Safe stock items array
  const safeStockItems = useMemo(() => {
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
      if ('products' in data && Array.isArray(data.products)) {
        console.log('✅ Found products array:', data.products);
        return data.products;
      }
    }
    // Fallback to empty array if all else fails
    console.log('❌ No valid stock items structure found, using empty array');
    return [];
  }, [stockItems]);

  // Safe stock levels array
  const safeStockLevels = useMemo(() => {
    console.log('🔍 Processing stock levels:', stockLevels);
    
    if (Array.isArray(stockLevels)) {
      console.log('✅ Stock levels is array:', stockLevels);
      return stockLevels;
    }
    if (stockLevels && typeof stockLevels === 'object' && stockLevels !== null) {
      const data = stockLevels as any;
      console.log('📋 Stock levels object structure:', data);
      
      // Check for different possible structures
      if ('stockItems' in data && Array.isArray(data.stockItems)) {
        console.log('✅ Found stockItems array:', data.stockItems);
        // Transform stockItems to stock levels format
        return data.stockItems.map((item: any) => ({
          stockItemId: item.id,
          stockItemName: item.name,
          currentStock: Number(item.currentStock) || 0,
          minimumStock: Number(item.minimumStock) || 0,
          status: (() => {
            const currentStock = Number(item.currentStock) || 0;
            const minimumStock = Number(item.minimumStock) || 0;
            if (currentStock === 0) return 'out_of_stock';
            if (currentStock <= minimumStock) return 'low';
            return 'normal';
          })()
        }));
      }
      if ('data' in data && Array.isArray(data.data)) {
        console.log('✅ Found data array:', data.data);
        return data.data;
      }
      if ('levels' in data && Array.isArray(data.levels)) {
        console.log('✅ Found levels array:', data.levels);
        return data.levels;
      }
    }
    // Fallback to empty array if all else fails
    console.log('❌ No valid stock levels structure found, using empty array');
    return [];
  }, [stockLevels]);

  // Safe low stock alerts array
  const safeLowStockAlerts = useMemo(() => {
    console.log('🔍 Processing low stock alerts:', lowStockAlerts);
    
    if (Array.isArray(lowStockAlerts)) {
      console.log('✅ Low stock alerts is array:', lowStockAlerts);
      return lowStockAlerts;
    }
    if (lowStockAlerts && typeof lowStockAlerts === 'object' && lowStockAlerts !== null) {
      const data = lowStockAlerts as any;
      console.log('📋 Low stock alerts object structure:', data);
      
      // Check for different possible structures
      if ('lowStockAlerts' in data && Array.isArray(data.lowStockAlerts)) {
        console.log('✅ Found lowStockAlerts array:', data.lowStockAlerts);
        return data.lowStockAlerts;
      }
      if ('data' in data && Array.isArray(data.data)) {
        console.log('✅ Found data array:', data.data);
        return data.data;
      }
    }
    // Fallback to empty array if all else fails
    console.log('❌ No valid low stock alerts structure found, using empty array');
    return [];
  }, [lowStockAlerts]);

  // Create stock movement mutation
  const createMovementMutation = useMutation(
    (data: StockMovementFormData) => stockService.createStockMovement(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['stock-movements', 'stock-levels', 'low-stock-alerts', 'stock-statistics']);
        setSnackbar({
          open: true,
          message: 'Stock movement recorded successfully!',
          severity: 'success'
        });
        handleCloseDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to record stock movement',
          severity: 'error'
        });
      }
    }
  );

  // Update stock movement mutation
  const updateMovementMutation = useMutation(
    ({ id, data }: { id: string; data: Partial<StockMovementFormData> }) =>
      stockService.updateStockMovement(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['stock-movements', 'stock-levels', 'low-stock-alerts', 'stock-statistics']);
        setSnackbar({
          open: true,
          message: 'Stock movement updated successfully!',
          severity: 'success'
        });
        handleCloseDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to update stock movement',
          severity: 'error'
        });
      }
    }
  );

  // Delete stock movement mutation
  const deleteMovementMutation = useMutation(
    stockService.deleteStockMovement,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['stock-movements', 'stock-levels', 'low-stock-alerts', 'stock-statistics']);
        setSnackbar({
          open: true,
          message: 'Stock movement deleted successfully!',
          severity: 'success'
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to delete stock movement',
          severity: 'error'
        });
      }
    }
  );

  const handleOpenDialog = (movement?: StockMovement) => {
    if (movement) {
      setEditingMovement(movement);
      setFormData({
        stockItemId: movement.stockItemId,
        quantity: movement.quantity,
        type: movement.type,
        reference: movement.reference,
        notes: movement.notes,
        unitPrice: movement.unitPrice
      });
    } else {
      setEditingMovement(null);
      setFormData({
        stockItemId: '',
        quantity: 0,
        type: 'purchase',
        reference: '',
        notes: '',
        unitPrice: 0
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingMovement(null);
    setFormData({
              stockItemId: '',
      quantity: 0,
      type: 'purchase',
      reference: '',
      notes: '',
      unitPrice: 0
    });
  };

  const handleSubmit = async () => {
    if (!formData.stockItemId || formData.quantity === 0 || !formData.reference) {
      setSnackbar({
        open: true,
        message: 'Product, quantity, and reference are required',
        severity: 'error'
      });
      return;
    }

    try {
      if (editingMovement) {
        await updateMovementMutation.mutateAsync({
          id: editingMovement.id,
          data: formData
        });
      } else {
        await createMovementMutation.mutateAsync(formData);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleDelete = async (movement: StockMovement) => {
    if (window.confirm(`Are you sure you want to delete this stock movement?`)) {
      try {
        await deleteMovementMutation.mutateAsync(movement.id);
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const handleExport = async () => {
    try {
      const blob = await stockService.exportStockReport('csv');
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `stock-report-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to export stock report',
        severity: 'error'
      });
    }
  };

  const getStockStatusColor = (status: string) => {
    switch (status) {
      case 'normal': return 'success';
      case 'low': return 'warning';
      case 'out_of_stock': return 'error';
      default: return 'info';
    }
  };

  const getMovementTypeIcon = (type: string) => {
    switch (type) {
      case 'purchase': return <LocalShipping color="success" />;
      case 'sale': return <ShoppingCart color="primary" />;
      case 'adjustment': return <Build color="warning" />;
      default: return <Inventory />;
    }
  };

  const getMovementTypeColor = (type: string) => {
    switch (type) {
      case 'purchase': return 'success';
      case 'sale': return 'primary';
      case 'adjustment': return 'warning';
      default: return 'default';
    }
  };

  const filteredMovements = useMemo(() => {
    if (!movementsData?.data) return [];
    return movementsData.data;
  }, [movementsData]);

  if (isLoading || stockLoading) {
    return <Loading text="Loading stock data..." size="large" />;
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Stock Management System Unavailable
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            The stock management features are currently unavailable because the backend API endpoints are not implemented yet.
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            <strong>Missing Endpoints:</strong>
          </Typography>
          <Box component="ul" sx={{ pl: 2, mb: 2 }}>
            <li><code>/stock</code> - Stock items</li>
            <li><code>/stock/movements</code> - Stock movements</li>
            <li><code>/stock/levels</code> - Stock levels</li>
            <li><code>/stock/alerts/low</code> - Low stock alerts</li>
            <li><code>/stock/statistics</code> - Stock statistics</li>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Please implement these endpoints in your backend or contact your development team.
          </Typography>
        </Alert>
        
        <CustomCard>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              What You Can Do:
            </Typography>
            <Box component="ul" sx={{ pl: 2 }}>
              <li>Check if your backend server is running on port 3001</li>
              <li>Verify the stock API endpoints are implemented</li>
              <li>Check backend logs for any errors</li>
              <li>Use other working features like Customers, Bills, or Payments</li>
            </Box>
          </CardContent>
        </CustomCard>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          Stock Management
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <CustomButton
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExport}
          >
            Export Report
          </CustomButton>
          <CustomButton
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
          >
            Record Movement
          </CustomButton>
          {process.env.NODE_ENV === 'development' && (
            <CustomButton
              variant="outlined"
              color="warning"
              startIcon={<Refresh />}
              onClick={async () => {
                console.log('🧪 Testing API endpoints...');
                try {
                  // Test stock items endpoint
                  const stockResponse = await stockService.getStockItems();
                  console.log('✅ Stock items test result:', stockResponse);
                  
                  // Test stock levels endpoint
                  const levelsResponse = await stockService.getCurrentStockLevels();
                  console.log('✅ Stock levels test result:', levelsResponse);
                  
                  // Test stock statistics endpoint
                  const statsResponse = await stockService.getStockStatistics();
                  console.log('✅ Stock statistics test result:', statsResponse);
                  
                  // Refresh queries
                  queryClient.invalidateQueries(['stockItems', 'stock-levels', 'stock-statistics']);
                  
                  setSnackbar({
                    open: true,
                    message: 'API test completed! Check console for results.',
                    severity: 'info'
                  });
                } catch (error) {
                  console.error('❌ API test failed:', error);
                  setSnackbar({
                    open: true,
                    message: 'API test failed! Check console for errors.',
                    severity: 'error'
                  });
                }
              }}
            >
              Test API
            </CustomButton>
          )}
        </Box>
      </Box>

      {/* Stock Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <CardContent sx={{ textAlign: 'center' }}>
              <Inventory sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
              <Typography variant="h4" component="div" sx={{ fontWeight: 600, mb: 1 }}>
                {stockStats?.totalProducts || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Products
              </Typography>
            </CardContent>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <CardContent sx={{ textAlign: 'center' }}>
              <Warning sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
              <Typography variant="h4" component="div" sx={{ fontWeight: 600, mb: 1 }}>
                {stockStats?.lowStockProducts || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Low Stock Items
              </Typography>
            </CardContent>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <CardContent sx={{ textAlign: 'center' }}>
              <Error sx={{ fontSize: 40, color: 'error.main', mb: 1 }} />
              <Typography variant="h4" component="div" sx={{ fontWeight: 600, mb: 1 }}>
                {stockStats?.outOfStockProducts || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Out of Stock
              </Typography>
            </CardContent>
          </CustomCard>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CustomCard>
            <CardContent sx={{ textAlign: 'center' }}>
              <TrendingUp sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
              <Typography variant="h4" component="div" sx={{ fontWeight: 600, mb: 1 }}>
                ₹{stockStats?.totalStockValue?.toLocaleString() || '0'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Stock Value
              </Typography>
            </CardContent>
          </CustomCard>
        </Grid>
      </Grid>

      {/* Low Stock Alerts */}
                  {safeLowStockAlerts && safeLowStockAlerts.length > 0 && (
        <Alert 
          severity="warning" 
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small">
              View All
            </Button>
          }
        >
                        You have {safeLowStockAlerts.length} products with low stock levels
        </Alert>
      )}

      {/* Debug Information
      {process.env.NODE_ENV === 'development' && (
        <CustomCard sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2, color: 'warning.main' }}>
              🐛 Debug Information (Development Only)
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Stock Items Query:
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                  {JSON.stringify(stockItems, null, 2)}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Stock Levels Query:
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                  {JSON.stringify(stockLevels, null, 2)}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Safe Stock Items (Processed):
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                  Count: {safeStockItems.length} | Data: {JSON.stringify(safeStockItems.slice(0, 2), null, 2)}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Safe Stock Levels (Processed):
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                  Count: {safeStockLevels.length} | Data: {JSON.stringify(safeStockLevels.slice(0, 2), null, 2)}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </CustomCard>
      )} */}

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Stock Levels" />
          <Tab label="Stock Movements" />
          <Tab label="Low Stock Alerts" />
        </Tabs>
      </Box>

      {/* Tab Panels */}
      <TabPanel value={tabValue} index={0}>
        {/* Stock Levels Table */}
        <CustomCard>
          <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">Current Stock Levels</Typography>
              <CustomButton
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => {
                  queryClient.invalidateQueries(['stock-levels']);
                  setSnackbar({
                    open: true,
                    message: 'Stock levels refreshed!',
                    severity: 'info'
                  });
                }}
              >
                Refresh
              </CustomButton>
            </Box>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Product</TableCell>
                  <TableCell>Current Stock</TableCell>
                  <TableCell>Min Level</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Stock Level</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {safeStockLevels.length > 0 ? (
                  safeStockLevels.map((item: any) => {
                    const stockItem = safeStockItems.find((p: StockItem) => p.id === item.stockItemId);
                    const stockPercentage = (item.currentStock / Math.max(item.minimumStock * 2, 1)) * 100;

                    return (
                      <TableRow key={item.stockItemId} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {item.stockItemName || stockItem?.name || 'Unknown Stock Item'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {item.currentStock}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {item.minimumStock}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={item.status.replace('_', ' ')}
                            color={getStockStatusColor(item.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ minWidth: 120 }}>
                            <LinearProgress
                              variant="determinate"
                              value={stockPercentage}
                              color={getStockStatusColor(item.status)}
                              sx={{ height: 8, borderRadius: 4 }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <CustomButton
                            size="small"
                            variant="outlined"
                            onClick={() => handleOpenDialog()}
                          >
                            Update Stock
                          </CustomButton>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  // Show sample data when no real data is available
                  <>
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Inventory sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                            No Stock Data Available
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {safeStockItems.length > 0 
                              ? `Found ${safeStockItems.length} stock items but stock levels data is not available. This might be because:
                      • The /stock/levels endpoint is not implemented
                      • The API is returning data in an unexpected format
                      • There's a mismatch between stock items and stock levels data`
                      : 'No stock items found. Please add some products first.'
                    }
                  </Typography>
                          <CustomButton
                            variant="contained"
                            startIcon={<Add />}
                            onClick={() => handleOpenDialog()}
                          >
                            Add Stock Item
                          </CustomButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  </>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CustomCard>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        {/* Search and Filters for Movements */}
        <CustomCard sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="Search movements..."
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
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Movement Type</InputLabel>
                  <Select
                    value={filterType}
                    label="Movement Type"
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    <MenuItem value="all">All Types</MenuItem>
                    <MenuItem value="purchase">Purchase</MenuItem>
                    <MenuItem value="sale">Sale</MenuItem>
                    <MenuItem value="adjustment">Adjustment</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <CustomButton
                  variant="outlined"
                  startIcon={<Refresh />}
                  onClick={() => queryClient.invalidateQueries(['stock-movements'])}
                >
                  Refresh
                </CustomButton>
              </Grid>
            </Grid>
          </CardContent>
        </CustomCard>

        {/* Stock Movements Table */}
        <CustomCard>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Product</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Quantity</TableCell>
                  <TableCell>Reference</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Notes</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredMovements.map((movement) => {
                  const stockItem = safeStockItems.find((p: StockItem) => p.id === movement.stockItemId);

                  return (
                    <TableRow key={movement.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {stockItem?.name || 'Unknown Stock Item'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={movement.type}
                          color={getMovementTypeColor(movement.type)}
                          size="small"
                          icon={getMovementTypeIcon(movement.type)}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          color={movement.type === 'sale' ? 'error.main' : 'success.main'}
                          sx={{ fontWeight: 600 }}
                        >
                          {movement.type === 'sale' ? '-' : '+'}{movement.quantity}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontFamily="monospace">
                          {movement.reference}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {new Date(movement.movementDate).toLocaleDateString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {movement.notes}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <Tooltip title="Edit Movement">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleOpenDialog(movement)}
                            >
                              <Edit />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete Movement">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(movement)}
                            >
                              <Delete />
                            </IconButton>
                          </Tooltip>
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
            count={movementsData?.pagination?.total || 0}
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

      <TabPanel value={tabValue} index={2}>
        {/* Low Stock Alerts */}
        <CustomCard>
          <List>
                            {safeLowStockAlerts.map((alert: any, index: number) => {
              const stockItem = safeStockItems.find((p: StockItem) => p.id === alert.stockItemId);
              const stockPercentage = (alert.currentStock / alert.minimumStock) * 100;

              return (
                <React.Fragment key={alert.stockItemId}>
                  <ListItem>
                    <ListItemIcon>
                      <Warning color="warning" />
                    </ListItemIcon>
                    <ListItemText
                      primary={stockItem?.name || 'Unknown Stock Item'}
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Current Stock: {alert.currentStock} | Min Level: {alert.minimumStock}
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={stockPercentage}
                            color="warning"
                            sx={{ mt: 1, height: 6, borderRadius: 3 }}
                          />
                        </Box>
                      }
                    />
                    <CustomButton
                      size="small"
                      variant="contained"
                      onClick={() => handleOpenDialog()}
                    >
                      Restock
                    </CustomButton>
                  </ListItem>
                  {index < safeLowStockAlerts.length - 1 && <Divider />}
                </React.Fragment>
              );
            })}
                          {(!safeLowStockAlerts || safeLowStockAlerts.length === 0) && (
              <ListItem>
                <ListItemIcon>
                  <CheckCircle color="success" />
                </ListItemIcon>
                <ListItemText
                  primary="All products have adequate stock levels"
                  secondary="No low stock alerts at this time"
                />
              </ListItem>
            )}
          </List>
        </CustomCard>
      </TabPanel>

      {/* Add/Edit Stock Movement Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingMovement ? 'Edit Stock Movement' : 'Record Stock Movement'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth required>
                  <InputLabel>Product</InputLabel>
                  <Select
                    value={formData.stockItemId}
                    label="Stock Item"
                    onChange={(e) => setFormData({ ...formData, stockItemId: e.target.value })}
                  >
                    {safeStockItems.map((stockItem: StockItem) => (
                      <MenuItem key={stockItem.id} value={stockItem.id}>
                        {stockItem.name} (Current: {stockItem.currentStock})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Movement Type</InputLabel>
                  <Select
                    value={formData.type}
                    label="Movement Type"
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'purchase' | 'sale' | 'adjustment' })}
                  >
                    <MenuItem value="purchase">Purchase</MenuItem>
                    <MenuItem value="sale">Sale</MenuItem>
                    <MenuItem value="adjustment">Adjustment</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Reference"
                  value={formData.reference}
                  onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                  placeholder="Invoice number, PO number, etc."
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
              {formData.type === 'purchase' && (
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Unit Price (₹)"
                    type="number"
                    value={formData.unitPrice}
                    onChange={(e) => setFormData({ ...formData, unitPrice: parseFloat(e.target.value) || 0 })}
                  />
                </Grid>
              )}
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={createMovementMutation.isLoading || updateMovementMutation.isLoading}
          >
            {editingMovement ? 'Update' : 'Record'} Movement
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
        aria-label="record stock movement"
        sx={{ position: 'fixed', bottom: 16, right: 16, display: { md: 'none' } }}
        onClick={() => handleOpenDialog()}
      >
        <Add />
      </Fab>
    </Box>
  );
};

export default Stock;
