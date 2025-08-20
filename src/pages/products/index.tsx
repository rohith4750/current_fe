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
  Switch,
  FormControlLabel,
  Fab,
  Card,
  CardContent,
  LinearProgress
} from '@mui/material';
import {
  Add,
  Search,
  Edit,
  Delete,
  Visibility,
  Category,
  Inventory,
  Warning,
  Download,
  Refresh,
  LocalOffer,
  AttachMoney,
  Storage,
  CheckCircle,
  Error
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { stockService, productService } from '../../services';
import { StockItem, CreateStockItemData, UpdateStockItemData, Category as CategoryType, StockItemQueryParams } from '../../types';
import Loading from '../../components/common/loading';
import CustomCard from '../../components/common/custom-card';
import CustomButton from '../../components/common/custom-button';

interface StockItemFormData {
  name: string;
  description: string;
  sku: string;
  categoryId: string;
  sellingPrice: number;
  costPrice: number;
  currentStock: number;
  minimumStock: number;
  unit: string;
  isGstApplicable: boolean;
  gstRate: number;
}

const Products: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStock, setFilterStock] = useState<StockItemQueryParams['stockStatus']>('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingStockItem, setEditingStockItem] = useState<StockItem | null>(null);
  const [formData, setFormData] = useState<StockItemFormData>({
    name: '',
    description: '',
    sku: '',
    categoryId: '',
    sellingPrice: 0,
    costPrice: 0,
    currentStock: 0,
    minimumStock: 0,
    unit: 'pieces',
    isGstApplicable: false,
    gstRate: 0
  });


  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  // Fetch stock items with pagination and filters
  const { data: stockItemsData, isLoading, error } = useQuery(
    ['stockItems', page, rowsPerPage, searchQuery, filterCategory, filterStock],
    () => stockService.getStockItems({
      page: page + 1,
      limit: rowsPerPage,
      search: searchQuery || undefined,
      categoryId: filterCategory === 'all' ? undefined : filterCategory,
      stockStatus: filterStock === 'all' ? undefined : filterStock
    }),
    {
      keepPreviousData: true,
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch categories
  const { data: categories, error: categoriesError, isLoading: categoriesLoading } = useQuery(
    ['categories'],
    productService.getCategories,
    {
      staleTime: 600000, // 10 minutes
      retry: 3, // Retry on error
      refetchOnWindowFocus: false, // Don't refetch on window focus
      refetchOnMount: true, // Always refetch on mount
      onSuccess: (data) => {
        console.log('Categories fetched successfully:', data);
      },
      onError: (error) => {
        console.error('Categories fetch error:', error);
      }
    }
  );

  // Ensure categories is always an array with additional safety checks
  const safeCategories: CategoryType[] = React.useMemo(() => {
    if (Array.isArray(categories)) {
      return categories;
    }
    if (categories && typeof categories === 'object' && categories !== null) {
      const categoriesObj = categories as any;
      
      // Check for different possible structures
      if ('categories' in categoriesObj && Array.isArray(categoriesObj.categories)) {
        return categoriesObj.categories;
      }
      if ('data' in categoriesObj && Array.isArray(categoriesObj.data)) {
        return categoriesObj.data;
      }
      if ('items' in categoriesObj && Array.isArray(categoriesObj.items)) {
        return categoriesObj.items;
      }
    }
    // Fallback to empty array if all else fails
    return [];
  }, [categories]);

  // Create product mutation
  const createStockItemMutation = useMutation(
    stockService.createStockItem,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['stockItems']);
        setSnackbar({
          open: true,
          message: 'Stock item created successfully!',
          severity: 'success'
        });
        handleCloseDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to create stock item',
          severity: 'error'
        });
      }
    }
  );

  // Update stock item mutation
  const updateStockItemMutation = useMutation(
    ({ id, data }: { id: string; data: UpdateStockItemData }) =>
      stockService.updateStockItem(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['stockItems']);
        setSnackbar({
          open: true,
          message: 'Product updated successfully!',
          severity: 'success'
        });
        handleCloseDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to update product',
          severity: 'error'
        });
      }
    }
  );

  // Delete stock item mutation
  const deleteStockItemMutation = useMutation(
    stockService.deleteStockItem,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['stockItems']);
        setSnackbar({
          open: true,
          message: 'Stock item deleted successfully!',
          severity: 'success'
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to delete stock item',
          severity: 'error'
        });
      }
    }
  );

  const handleOpenDialog = (stockItem?: StockItem) => {
    if (stockItem) {
      setEditingStockItem(stockItem);
      setFormData({
        name: stockItem.name,
        description: stockItem.description,
        sku: stockItem.sku,
        categoryId: stockItem.categoryId,
        sellingPrice: stockItem.sellingPrice,
        costPrice: stockItem.costPrice,
        currentStock: stockItem.currentStock,
        minimumStock: stockItem.minimumStock,
        unit: stockItem.unit,
        isGstApplicable: stockItem.isGstApplicable,
        gstRate: stockItem.gstRate
      });
    } else {
      setEditingStockItem(null);
      setFormData({
        name: '',
        description: '',
        sku: '',
        categoryId: '',
        sellingPrice: 0,
        costPrice: 0,
        currentStock: 0,
        minimumStock: 0,
        unit: 'pieces',
        isGstApplicable: false,
        gstRate: 0
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingStockItem(null);
    setFormData({
      name: '',
      description: '',
      sku: '',
      categoryId: '',
      sellingPrice: 0,
      costPrice: 0,
      currentStock: 0,
      minimumStock: 0,
      unit: 'pieces',
      isGstApplicable: false,
      gstRate: 0
    });
  };

  const handleSubmit = async () => {
    if (!formData.name?.trim() || !formData.sku?.trim() || !formData.categoryId?.trim()) {
      setSnackbar({
        open: true,
        message: 'Name, SKU, and category are required',
        severity: 'error'
      });
      return;
    }

    try {
      if (editingStockItem) {
        await updateStockItemMutation.mutateAsync({
          id: editingStockItem.id,
          data: formData
        });
      } else {
        await createStockItemMutation.mutateAsync(formData as CreateStockItemData);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleDelete = async (stockItem: StockItem) => {
    if (window.confirm(`Are you sure you want to delete ${stockItem.name}?`)) {
      try {
        await deleteStockItemMutation.mutateAsync(stockItem.id);
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const getStockStatus = (stockItem: StockItem) => {
    if (stockItem.currentStock === 0) return { status: 'Out of Stock', color: 'error' as const };
    if (stockItem.currentStock <= stockItem.minimumStock) return { status: 'Low Stock', color: 'warning' as const };
    return { status: 'In Stock', color: 'success' as const };
  };

  const getStockPercentage = (stockItem: StockItem) => {
    const maxStock = Math.max(stockItem.currentStock, stockItem.minimumStock * 2);
    return (stockItem.currentStock / maxStock) * 100;
  };

  const filteredStockItems = useMemo(() => {
    // Handle both API response structures
    let stockItems: StockItem[] = [];
    const data = stockItemsData as any; // Type assertion to handle API structure mismatch
    
    if (data?.stockItems && Array.isArray(data.stockItems)) {
      stockItems = data.stockItems;
    } else if (data?.data && Array.isArray(data.data)) {
      stockItems = data.data;
    }
    
    if (stockItems.length === 0) {
      return [];
    }

    // Apply stock filter
    if (filterStock !== 'all') {
      stockItems = stockItems.filter(stockItem => {
        const stockStatus = getStockStatus(stockItem);
        if (filterStock === 'low') return stockStatus.color === 'warning';
        if (filterStock === 'out') return stockStatus.color === 'error';
        if (filterStock === 'normal') return stockStatus.color === 'success';
        return true;
      });
    }

    return stockItems;
  }, [stockItemsData, filterStock]);

  if (isLoading || categoriesLoading) {
    return <Loading text="Loading stock items and categories..." size="large" />;
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Failed to load stock items. Please try again.
      </Alert>
    );
  }

  if (categoriesError) {
    console.error('Categories error:', categoriesError);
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
            <Inventory sx={{ fontSize: 24, color: 'white' }} />
          </Box>
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
              Inventory Management
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, fontSize: '1.125rem' }}>
              ⚡ Manage Your Electrical Inventory
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpenDialog(true)}
            sx={{
              background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
              color: 'white',
              '&:hover': {
                background: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)'
              }
            }}
          >
            Add Product
          </Button>
        </Box>
      </Box>

      {/* Search and Filters */}
      <CustomCard sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search stock items..."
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
                <InputLabel>Category</InputLabel>
                <Select
                  value={filterCategory}
                  label="Category"
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <MenuItem value="all">All Categories</MenuItem>
                  {safeCategories.map((category) => (
                    <MenuItem key={category.id} value={category.id}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Stock Status</InputLabel>
                <Select
                  value={filterStock}
                  label="Stock Status"
                  onChange={(e) => setFilterStock(e.target.value as StockItemQueryParams['stockStatus'])}
                >
                  <MenuItem value="all">All Stock</MenuItem>
                  <MenuItem value="normal">Normal Stock</MenuItem>
                  <MenuItem value="low">Low Stock</MenuItem>
                  <MenuItem value="out">Out of Stock</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <CustomButton
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => queryClient.invalidateQueries(['stockItems'])}
              >
                Refresh
              </CustomButton>
            </Grid>
          </Grid>
        </CardContent>
      </CustomCard>

      {/* Products Table */}
      <CustomCard>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Stock Item</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>SKU</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Stock</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredStockItems.map((stockItem) => {
                const stockStatus = getStockStatus(stockItem);
                const stockPercentage = getStockPercentage(stockItem);
                const category = safeCategories.find(c => c.id === stockItem.categoryId);

                return (
                  <TableRow key={stockItem.id} hover>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: '#1e293b' }}>
                          {stockItem.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748b' }} noWrap>
                          {stockItem.description}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={category?.name || 'Unknown'}
                        size="small"
                        variant="outlined"
                        icon={<Category />}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontFamily="monospace">
                        {stockItem.sku}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: '#1e293b' }}>
                          ₹{stockItem.sellingPrice.toLocaleString()}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748b' }}>
                          Cost: ₹{stockItem.costPrice.toLocaleString()}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ minWidth: 120 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2" sx={{ color: '#1e293b' }}>
                            {stockItem.currentStock}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#64748b' }}>
                            Min: {stockItem.minimumStock}
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={stockPercentage}
                          color={stockStatus.color}
                          sx={{ height: 6, borderRadius: 3 }}
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={stockStatus.status}
                        color={stockStatus.color}
                        size="small"
                        icon={stockStatus.color === 'success' ? <CheckCircle /> : 
                              stockStatus.color === 'warning' ? <Warning /> : <Error />}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title="View Details">
                          <IconButton size="small" sx={{ color: '#3b82f6' }}>
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit Stock Item">
                          <IconButton
                            size="small"
                            sx={{ color: '#3b82f6' }}
                            onClick={() => handleOpenDialog(stockItem)}
                          >
                            <Edit />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Stock Item">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(stockItem)}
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
          count={(stockItemsData as any)?.pagination?.total || 0}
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

      {/* Add/Edit Product Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingStockItem ? 'Edit Stock Item' : 'Add New Stock Item'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Product Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="SKU"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  multiline
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={formData.categoryId}
                    label="Category"
                    onChange={(e) => {
                      setFormData({ ...formData, categoryId: e.target.value });
                    }}
                  >
                    {safeCategories.length === 0 ? (
                      <MenuItem disabled>Loading categories...</MenuItem>
                    ) : (
                      safeCategories.map((category) => (
                        <MenuItem key={category.id} value={category.id}>
                          {category.name}
                        </MenuItem>
                      ))
                    )}
                  </Select>
                  {safeCategories.length === 0 && (
                    <Typography variant="caption" color="error">
                      No categories available
                    </Typography>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Selling Price (₹)"
                  type="number"
                  value={formData.sellingPrice}
                  onChange={(e) => setFormData({ ...formData, sellingPrice: parseFloat(e.target.value) || 0 })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Cost Price (₹)"
                  type="number"
                  value={formData.costPrice}
                  onChange={(e) => setFormData({ ...formData, costPrice: parseFloat(e.target.value) || 0 })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Current Stock"
                  type="number"
                  value={formData.currentStock}
                  onChange={(e) => setFormData({ ...formData, currentStock: parseInt(e.target.value) || 0 })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Minimum Stock Level"
                  type="number"
                  value={formData.minimumStock}
                  onChange={(e) => setFormData({ ...formData, minimumStock: parseInt(e.target.value) || 0 })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Unit"
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  placeholder="pieces, kg, liters, etc."
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.isGstApplicable}
                      onChange={(e) => setFormData({ ...formData, isGstApplicable: e.target.checked })}
                    />
                  }
                  label="GST Applicable"
                />
              </Grid>
              {formData.isGstApplicable && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="GST Rate (%)"
                    type="number"
                    value={formData.gstRate}
                    onChange={(e) => setFormData({ ...formData, gstRate: parseFloat(e.target.value) || 0 })}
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
            disabled={createStockItemMutation.isLoading || updateStockItemMutation.isLoading}
          >
            {editingStockItem ? 'Update' : 'Create'}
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
        aria-label="add stock item"
        onClick={() => handleOpenDialog()}
      >
        <Add />
      </Fab>
    </Box>
  );
};

export default Products;
