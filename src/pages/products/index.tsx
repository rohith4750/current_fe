import React, { useState } from 'react';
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
  FormControlLabel,
  Switch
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
  AttachMoney,
  LocalOffer,
  ShoppingCart,
  Close,
  CheckCircle,
  Warning,
  Error
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { productService } from '../../services';
import { Product, CreateProductData, UpdateProductData } from '../../types';
import Loading from '../../components/common/loading';
import CustomCard from '../../components/common/custom-card';
import CustomButton from '../../components/common/custom-button';
import PageTemplate from '../../components/common/page-template';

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
  const [filterStock, setFilterStock] = useState<any>('all'); // Placeholder for stock status filter
  const [openDialog, setOpenDialog] = useState(false);
  const [editingStockItem, setEditingStockItem] = useState<any | null>(null); // Placeholder for stock item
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
    () => productService.getProducts({ // Changed to getProducts
      page: page + 1,
      limit: rowsPerPage,
      search: searchQuery || undefined,
      categoryId: filterCategory === 'all' ? undefined : filterCategory,
      // Removed stockStatus filter as it's not in the new Product type
    }),
    {
      keepPreviousData: true,
      staleTime: 300000, // 5 minutes
      onSuccess: (data) => {
        console.log('🎉 Products query successful:', data);
        console.log('📊 Data structure:', data ? Object.keys(data) : 'No data');
        if (data?.data) {
          console.log('✅ Found data array with', data.data.length, 'items');
        }
      },
      onError: (error) => {
        console.error('❌ Products query failed:', error);
      }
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
  const safeCategories: any[] = React.useMemo(() => { // Changed type to any[]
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
    productService.createProduct, // Changed to createProduct
    {
      onSuccess: (newProduct) => {
        // Invalidate ALL stockItems queries to ensure all pages update
        queryClient.invalidateQueries(['stockItems']);
        
        // Update the simple stockItems query used by other pages (bills, etc.)
        queryClient.setQueryData(
          ['stockItems'],
          (oldData: any) => {
            if (oldData && oldData.data) {
              return {
                ...oldData,
                data: [newProduct, ...oldData.data],
                pagination: {
                  ...oldData.pagination,
                  total: oldData.pagination.total + 1,
                },
              };
            } else if (oldData && oldData.stockItems) {
              // Fallback for old data structure
              return {
                ...oldData,
                stockItems: [newProduct, ...oldData.stockItems],
                pagination: {
                  ...oldData.pagination,
                  total: oldData.pagination.total + 1,
                },
              };
            }
            return oldData;
          }
        );

        // Update the current page query with pagination
        queryClient.setQueryData(
          ['stockItems', page, rowsPerPage, searchQuery, filterCategory, filterStock],
          (oldData: any) => {
            if (oldData && oldData.data) {
              return {
                ...oldData,
                data: [newProduct, ...oldData.data],
                pagination: {
                  ...oldData.pagination,
                  total: oldData.pagination.total + 1,
                },
              };
            } else if (oldData && oldData.stockItems) {
              // Fallback for old data structure
              return {
                ...oldData,
                stockItems: [newProduct, ...oldData.stockItems],
                pagination: {
                  ...oldData.pagination,
                  total: oldData.pagination.total + 1,
                },
              };
            }
            return oldData;
          }
        );

        // Force refetch to ensure all data is in sync
        queryClient.refetchQueries(['stockItems']);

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
    ({ id, data }: { id: string; data: UpdateProductData }) => // Changed type to UpdateProductData
      productService.updateProduct(id, data), // Changed to updateProduct
    {
      onSuccess: (updatedProduct) => {
        // Invalidate ALL stockItems queries
        queryClient.invalidateQueries(['stockItems']);
        
        // Update the simple stockItems query used by other pages
        queryClient.setQueryData(
          ['stockItems'],
          (oldData: any) => {
            if (oldData && oldData.data) {
              return {
                ...oldData,
                data: oldData.data.map((product: any) => 
                  product.id === updatedProduct.id ? updatedProduct : product
                ),
              };
            } else if (oldData && oldData.stockItems) {
              // Fallback for old data structure
              return {
                ...oldData,
                stockItems: oldData.stockItems.map((product: any) => 
                  product.id === updatedProduct.id ? updatedProduct : product
                ),
              };
            }
            return oldData;
          }
        );

        // Update the current page query
        queryClient.setQueryData(
          ['stockItems', page, rowsPerPage, searchQuery, filterCategory, filterStock],
          (oldData: any) => {
            if (oldData && oldData.data) {
              return {
                ...oldData,
                data: oldData.data.map((product: any) => 
                  product.id === updatedProduct.id ? updatedProduct : product
                ),
              };
            } else if (oldData && oldData.stockItems) {
              // Fallback for old data structure
              return {
                ...oldData,
                stockItems: oldData.stockItems.map((product: any) => 
                  product.id === updatedProduct.id ? updatedProduct : product
                ),
              };
            }
            return oldData;
          }
        );

        // Force refetch to ensure all data is in sync
        queryClient.refetchQueries(['stockItems']);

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
    productService.deleteProduct, // Changed to deleteProduct
    {
      onSuccess: (_, deletedProductId) => {
        // Invalidate ALL stockItems queries
        queryClient.invalidateQueries(['stockItems']);
        
        // Update the simple stockItems query used by other pages
        queryClient.setQueryData(
          ['stockItems'],
          (oldData: any) => {
            if (oldData && oldData.data) {
              return {
                ...oldData,
                data: oldData.data.filter((product: any) => product.id !== deletedProductId),
                pagination: {
                  ...oldData.pagination,
                  total: Math.max(0, oldData.pagination.total - 1),
                },
              };
            } else if (oldData && oldData.stockItems) {
              // Fallback for old data structure
              return {
                ...oldData,
                stockItems: oldData.stockItems.filter((product: any) => product.id !== deletedProductId),
                pagination: {
                  ...oldData.pagination,
                  total: Math.max(0, oldData.pagination.total - 1),
                },
              };
            }
            return oldData;
          }
        );

        // Update the current page query
        queryClient.setQueryData(
          ['stockItems', page, rowsPerPage, searchQuery, filterCategory, filterStock],
          (oldData: any) => {
            if (oldData && oldData.data) {
              return {
                ...oldData,
                data: oldData.data.filter((product: any) => product.id !== deletedProductId),
                pagination: {
                  ...oldData.pagination,
                  total: Math.max(0, oldData.pagination.total - 1),
                },
              };
            } else if (oldData && oldData.stockItems) {
              // Fallback for old data structure
              return {
                ...oldData,
                stockItems: oldData.stockItems.filter((product: any) => product.id !== deletedProductId),
                pagination: {
                  ...oldData.pagination,
                  total: Math.max(0, oldData.pagination.total - 1),
                },
              };
            }
            return oldData;
          }
        );

        // Force refetch to ensure all data is in sync
        queryClient.refetchQueries(['stockItems']);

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

  const handleOpenDialog = (stockItem?: any) => { // Changed type to any
    if (stockItem) {
      setEditingStockItem(stockItem);
      setFormData({
        name: stockItem.name,
        description: stockItem.description,
        sku: stockItem.sku,
        categoryId: stockItem.categoryId,
        sellingPrice: Number(stockItem.sellingPrice),
        costPrice: Number(stockItem.costPrice),
        currentStock: Number(stockItem.currentStock),
        minimumStock: Number(stockItem.minimumStock),
        unit: stockItem.unit,
        isGstApplicable: stockItem.isGstApplicable,
        gstRate: Number(stockItem.gstRate)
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
        // Convert StockItemFormData to CreateProductData format
        const productData: CreateProductData = {
          name: formData.name,
          description: formData.description,
          sku: formData.sku,
          categoryId: formData.categoryId,
          unitPrice: formData.sellingPrice,
          costPrice: formData.costPrice,
          currentStock: formData.currentStock,
          minStockLevel: formData.minimumStock,
          isGstApplicable: formData.isGstApplicable,
          gstRate: formData.gstRate
        };
        await createStockItemMutation.mutateAsync(productData);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleDelete = async (stockItem: any) => { // Changed type to any
    if (window.confirm(`Are you sure you want to delete ${stockItem.name}?`)) {
      try {
        await deleteStockItemMutation.mutateAsync(stockItem.id);
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const getStockStatus = (stockItem: any) => { // Changed type to any
    const currentStock = Number(stockItem.currentStock);
    const minimumStock = Number(stockItem.minimumStock);
    
    if (currentStock === 0) return { status: 'Out of Stock', color: 'error' as const };
    if (currentStock <= minimumStock) return { status: 'Low Stock', color: 'warning' as const };
    return { status: 'In Stock', color: 'success' as const };
  };

  const getStockPercentage = (stockItem: any) => { // Changed type to any
    const currentStock = Number(stockItem.currentStock);
    const minimumStock = Number(stockItem.minimumStock);
    const maxStock = Math.max(currentStock, minimumStock * 2);
    return (currentStock / maxStock) * 100;
  };

  const filteredStockItems = React.useMemo(() => {
    // Handle API response structure
    let stockItems: any[] = []; // Changed type to any[]
    const data = stockItemsData as any; // Type assertion to handle API structure mismatch
    
    console.log('🔍 Processing stockItemsData:', data);
    console.log('📋 Data structure keys:', data ? Object.keys(data) : 'No data');
    
    if (data?.data && Array.isArray(data.data)) {
      // Service now returns { data: [...], pagination: {...} } structure
      console.log('✅ Found data array with', data.data.length, 'items');
      stockItems = data.data;
    } else if (data?.stockItems && Array.isArray(data.stockItems)) {
      // Fallback to stockItems structure (direct API response)
      console.log('✅ Found stockItems array with', data.stockItems.length, 'items');
      stockItems = data.stockItems;
    } else if (data?.products && Array.isArray(data.products)) {
      // Fallback to products structure
      console.log('✅ Found products array with', data.products.length, 'items');
      stockItems = data.products;
    } else {
      console.log('❌ No valid array found in data structure');
    }
    
    console.log('📊 Final stockItems array length:', stockItems.length);
    
    if (stockItems.length === 0) {
      return [];
    }

    // Apply stock filter
    // Removed stock filter logic as it's not in the new Product type

    return stockItems;
  }, [stockItemsData]);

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
    <PageTemplate
      title="Inventory Management"
      subtitle="⚡ Manage Your Electrical Inventory"
      icon={<Inventory sx={{ fontSize: 24, color: "white" }} />}
             actionButton={
         <CustomButton
           variant="contained"
           color="primary"
           startIcon={<Add />}
           onClick={() => handleOpenDialog()}
         >
           Add Product
         </CustomButton>
       }
    >
                             {/* Search and Filters */}
        <CustomCard sx={{ 
          mb: 3, 
          borderRadius: 3, 
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
        }}>
          <CardContent sx={{ py: 4, px: 4 }}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ 
                color: '#1e293b', 
                fontWeight: 700, 
                mb: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}>
                <FilterList sx={{ color: '#3b82f6', fontSize: 24 }} />
                Search & Filters
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748b' }}>
                Find and filter your inventory items quickly
              </Typography>
            </Box>
            
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder="Search products, SKU, or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ color: '#3b82f6' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#ffffff',
                      borderRadius: 2,
                      border: '2px solid #e2e8f0',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        borderColor: '#3b82f6',
                        boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                      },
                      '&.Mui-focused': {
                        borderColor: '#3b82f6',
                        boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                      },
                    },
                    '& .MuiInputBase-input': {
                      fontSize: '0.95rem',
                      fontWeight: 500,
                    },
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel sx={{ color: '#64748b', fontWeight: 600 }}>Category</InputLabel>
                  <Select
                    value={filterCategory}
                    label="Category"
                    onChange={(e) => setFilterCategory(e.target.value)}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#ffffff',
                        borderRadius: 2,
                        border: '2px solid #e2e8f0',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          borderColor: '#3b82f6',
                          boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                        },
                        '&.Mui-focused': {
                          borderColor: '#3b82f6',
                          boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                        },
                      },
                    }}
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
                  <InputLabel sx={{ color: '#64748b', fontWeight: 600 }}>Stock Status</InputLabel>
                  <Select
                    value={filterStock}
                    label="Stock Status"
                    onChange={(e) => setFilterStock(e.target.value)}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#ffffff',
                        borderRadius: 2,
                        border: '2px solid #e2e8f0',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          borderColor: '#3b82f6',
                          boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                        },
                        '&.Mui-focused': {
                          borderColor: '#3b82f6',
                          boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                        },
                      },
                    }}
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
                  color="primary"
                  startIcon={<Refresh />}
                  onClick={() => queryClient.invalidateQueries(['stockItems'])}
                  sx={{
                    height: 56,
                    borderRadius: 2,
                    borderWidth: 2,
                    fontWeight: 600,
                    textTransform: 'none',
                    fontSize: '0.95rem',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 25px rgba(59, 130, 246, 0.3)',
                    },
                    transition: 'all 0.3s ease',
                  }}
                >
                  Refresh
                </CustomButton>
              </Grid>
            </Grid>
          </CardContent>
        </CustomCard>

                             {/* Products Table */}
        <CustomCard sx={{ 
          borderRadius: 3, 
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          border: '1px solid #e2e8f0',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
        }}>
          <Box sx={{ 
            p: 3, 
            borderBottom: '1px solid #e2e8f0',
            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            color: 'white'
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
                  Inventory Table
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  {filteredStockItems.length} products • {safeCategories.length} categories
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <CustomButton
                  variant="outlined"
                  color="primary"
                  startIcon={<Download />}
                  sx={{
                    borderColor: 'rgba(255,255,255,0.3)',
                    color: 'white',
                    '&:hover': {
                      borderColor: 'white',
                      backgroundColor: 'rgba(255,255,255,0.1)',
                    }
                  }}
                >
                  Export
                </CustomButton>
              </Box>
            </Box>
          </Box>
          
          <TableContainer sx={{ maxHeight: 600 }}>
            <Table 
              sx={{
                borderCollapse: 'separate',
                borderSpacing: 0,
                '& .MuiTableCell-root': {
                  border: 'none',
                  padding: '16px 20px',
                  verticalAlign: 'top',
                },
                '& .MuiTableHead-root .MuiTableCell-root': {
                  backgroundColor: '#f1f5f9',
                  borderBottom: '2px solid #e2e8f0',
                  fontWeight: 700,
                  color: '#1e293b',
                  fontSize: '0.875rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '20px',
                  position: 'sticky',
                  top: 0,
                  zIndex: 10,
                },
                '& .MuiTableBody-root .MuiTableRow-root': {
                  borderBottom: '1px solid #f1f5f9',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: '#f8fafc',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.1)',
                    '& .MuiTableCell-root': {
                      backgroundColor: '#f8fafc',
                    },
                  },
                  '&:nth-of-type(even)': {
                    backgroundColor: '#fafbfc',
                  },
                },
              }}
            >
             <TableHead>
               <TableRow>
                 <TableCell sx={{ width: '25%', minWidth: 200 }}>Stock Item</TableCell>
                 <TableCell sx={{ width: '15%', minWidth: 120 }}>Category</TableCell>
                 <TableCell sx={{ width: '12%', minWidth: 100 }}>SKU</TableCell>
                 <TableCell sx={{ width: '15%', minWidth: 120 }}>Price</TableCell>
                 <TableCell sx={{ width: '15%', minWidth: 120 }}>Stock</TableCell>
                 <TableCell sx={{ width: '10%', minWidth: 100 }}>Status</TableCell>
                 <TableCell sx={{ width: '8%', minWidth: 80 }} align="right">Actions</TableCell>
               </TableRow>
             </TableHead>
             <TableBody>
               {filteredStockItems.map((stockItem, index) => {
                 const stockStatus = getStockStatus(stockItem);
                 const stockPercentage = getStockPercentage(stockItem);
                 const category = safeCategories.find(c => c.id === stockItem.categoryId);

                 return (
                   <TableRow 
                     key={stockItem.id} 
                     sx={{
                       backgroundColor: index % 2 === 0 ? '#ffffff' : '#fafbfc',
                       transition: 'all 0.2s ease-in-out',
                       '&:hover': {
                         backgroundColor: '#f1f5f9',
                         transform: 'translateY(-1px)',
                         boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                       },
                     }}
                   >
                                           <TableCell>
                        <Box sx={{ py: 1 }}>
                          <Typography variant="body1" sx={{ 
                            fontWeight: 700, 
                            color: '#1e293b', 
                            mb: 1,
                            fontSize: '1rem'
                          }}>
                            {stockItem.name}
                          </Typography>
                          <Typography variant="body2" sx={{ 
                            color: '#64748b', 
                            lineHeight: 1.5,
                            fontSize: '0.875rem'
                          }} noWrap>
                            {stockItem.description}
                          </Typography>
                        </Box>
                      </TableCell>
                      
                      <TableCell>
                        <Box sx={{ py: 1 }}>
                          <Chip
                            label={category?.name || 'Unknown'}
                            size="medium"
                            variant="outlined"
                            icon={<Category sx={{ fontSize: 18 }} />}
                            sx={{
                              borderColor: '#3b82f6',
                              color: '#3b82f6',
                              backgroundColor: '#eff6ff',
                              fontWeight: 600,
                              fontSize: '0.8rem',
                              height: 32,
                              '&:hover': {
                                backgroundColor: '#dbeafe',
                                borderColor: '#2563eb',
                              }
                            }}
                          />
                        </Box>
                      </TableCell>
                      
                      <TableCell>
                        <Box sx={{ py: 1 }}>
                          <Typography 
                            variant="body2" 
                            fontFamily="'JetBrains Mono', monospace"
                            sx={{ 
                              color: '#475569',
                              fontWeight: 600,
                              backgroundColor: '#f8fafc',
                              px: 2,
                              py: 1,
                              borderRadius: 2,
                              fontSize: '0.8rem',
                              border: '1px solid #e2e8f0',
                              letterSpacing: '0.05em',
                            }}
                          >
                            {stockItem.sku}
                          </Typography>
                        </Box>
                      </TableCell>
                      
                      <TableCell>
                        <Box sx={{ py: 1 }}>
                          <Typography variant="h6" sx={{ 
                            fontWeight: 700, 
                            color: '#059669', 
                            mb: 0.5,
                            fontSize: '1.1rem'
                          }}>
                            ₹{Number(stockItem.sellingPrice).toLocaleString()}
                          </Typography>
                          <Typography variant="caption" sx={{ 
                            color: '#64748b', 
                            fontSize: '0.75rem',
                            backgroundColor: '#f1f5f9',
                            px: 1,
                            py: 0.5,
                            borderRadius: 1,
                            fontWeight: 500
                          }}>
                            Cost: ₹{Number(stockItem.costPrice).toLocaleString()}
                          </Typography>
                        </Box>
                      </TableCell>
                      
                      <TableCell>
                        <Box sx={{ py: 1, minWidth: 140 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                            <Typography variant="h6" sx={{ 
                              color: '#1e293b', 
                              fontWeight: 700,
                              fontSize: '1.1rem'
                            }}>
                              {stockItem.currentStock}
                            </Typography>
                            <Typography variant="caption" sx={{ 
                              color: '#64748b', 
                              fontSize: '0.75rem',
                              backgroundColor: '#f1f5f9',
                              px: 1,
                              py: 0.5,
                              borderRadius: 1,
                              fontWeight: 500
                            }}>
                              Min: {stockItem.minimumStock}
                            </Typography>
                          </Box>
                          <Box sx={{ 
                            width: '100%', 
                            height: 8, 
                            backgroundColor: '#e2e8f0', 
                            borderRadius: 4,
                            overflow: 'hidden',
                            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)'
                          }}>
                            <Box sx={{
                              width: `${Math.min(stockPercentage, 100)}%`,
                              height: '100%',
                              background: stockStatus.color === 'success' 
                                ? 'linear-gradient(90deg, #10b981 0%, #059669 100%)'
                                : stockStatus.color === 'warning' 
                                ? 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)'
                                : 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)',
                              borderRadius: 4,
                              transition: 'width 0.5s ease',
                              boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                            }} />
                          </Box>
                        </Box>
                      </TableCell>
                      
                      <TableCell>
                        <Box sx={{ py: 1 }}>
                          <Chip
                            label={stockStatus.status}
                            color={stockStatus.color}
                            size="medium"
                            icon={stockStatus.color === 'success' ? 
                              <CheckCircle sx={{ fontSize: 18 }} /> : 
                              stockStatus.color === 'warning' ? 
                              <Warning sx={{ fontSize: 18 }} /> : 
                              <Error sx={{ fontSize: 18 }} />}
                            sx={{
                              fontWeight: 700,
                              fontSize: '0.8rem',
                              minWidth: 90,
                              height: 32,
                              '& .MuiChip-label': {
                                px: 1.5,
                              }
                            }}
                          />
                        </Box>
                      </TableCell>
                      
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', gap: 1, py: 1 }}>
                          <Tooltip title="View Details" arrow>
                            <IconButton 
                              size="medium" 
                              sx={{ 
                                color: '#3b82f6',
                                backgroundColor: '#eff6ff',
                                border: '1px solid #dbeafe',
                                '&:hover': {
                                  backgroundColor: '#dbeafe',
                                  transform: 'scale(1.1)',
                                  boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                                },
                                transition: 'all 0.3s ease',
                              }}
                            >
                              <Visibility sx={{ fontSize: 20 }} />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Edit Product" arrow>
                            <IconButton
                              size="medium"
                              sx={{ 
                                color: '#f59e0b',
                                backgroundColor: '#fef3c7',
                                border: '1px solid #fed7aa',
                                '&:hover': {
                                  backgroundColor: '#fed7aa',
                                  transform: 'scale(1.1)',
                                  boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
                                },
                                transition: 'all 0.3s ease',
                              }}
                              onClick={() => handleOpenDialog(stockItem)}
                            >
                              <Edit sx={{ fontSize: 20 }} />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Delete Product" arrow>
                            <IconButton
                              size="medium"
                              sx={{ 
                                color: '#ef4444',
                                backgroundColor: '#fee2e2',
                                border: '1px solid #fecaca',
                                '&:hover': {
                                  backgroundColor: '#fecaca',
                                  transform: 'scale(1.1)',
                                  boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
                                },
                                transition: 'all 0.3s ease',
                              }}
                              onClick={() => handleDelete(stockItem)}
                            >
                              <Delete sx={{ fontSize: 20 }} />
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
          <Box sx={{ 
            borderTop: '1px solid #e2e8f0',
            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
            px: 4,
            py: 3,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2
          }}>
            <Box>
              <Typography variant="body2" sx={{ 
                color: '#64748b', 
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}>
                <Inventory sx={{ fontSize: 18, color: '#3b82f6' }} />
                Showing {page * rowsPerPage + 1} to {Math.min((page + 1) * rowsPerPage, (stockItemsData as any)?.pagination?.total || 0)} of {(stockItemsData as any)?.pagination?.total || 0} products
              </Typography>
            </Box>
            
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
              sx={{
                '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                  color: '#475569',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                },
                '& .MuiTablePagination-select': {
                  border: '2px solid #e2e8f0',
                  borderRadius: 2,
                  backgroundColor: '#ffffff',
                  '&:hover': {
                    borderColor: '#3b82f6',
                    boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                  },
                  '&.Mui-focused': {
                    borderColor: '#3b82f6',
                    boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                  },
                },
                '& .MuiTablePagination-actions button': {
                  color: '#64748b',
                  border: '2px solid #e2e8f0',
                  borderRadius: 2,
                  margin: '0 2px',
                  backgroundColor: '#ffffff',
                  '&:hover': {
                    backgroundColor: '#3b82f6',
                    color: '#ffffff',
                    borderColor: '#3b82f6',
                    transform: 'translateY(-1px)',
                    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                  },
                  '&.Mui-disabled': {
                    color: '#cbd5e1',
                    borderColor: '#e2e8f0',
                    backgroundColor: '#f8fafc',
                  },
                  transition: 'all 0.2s ease',
                },
              }}
            />
          </Box>
      </CustomCard>

             {/* Add/Edit Product Dialog */}
       <Dialog 
         open={openDialog} 
         onClose={handleCloseDialog} 
         maxWidth="md" 
         fullWidth
         PaperProps={{
           sx: {
             borderRadius: 3,
             boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
             border: '1px solid #e2e8f0',
           }
         }}
       >
         <DialogTitle sx={{ 
           background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
           color: 'white',
           py: 3,
           px: 4,
           display: 'flex',
           alignItems: 'center',
           gap: 2
         }}>
           <Box sx={{ 
             backgroundColor: 'rgba(255,255,255,0.2)', 
             borderRadius: 2, 
             p: 1,
             display: 'flex',
             alignItems: 'center',
             justifyContent: 'center'
           }}>
             {editingStockItem ? <Edit sx={{ color: 'white' }} /> : <Add sx={{ color: 'white' }} />}
           </Box>
           <Box>
             <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
               {editingStockItem ? 'Edit Product' : 'Add New Product'}
             </Typography>
             <Typography variant="body2" sx={{ opacity: 0.9 }}>
               {editingStockItem ? 'Update product information' : 'Create a new inventory item'}
             </Typography>
           </Box>
         </DialogTitle>
                 <DialogContent sx={{ p: 4, pt: 3 }}>
           <Box sx={{ pt: 1 }}>
             <Grid container spacing={3}>
               <Grid item xs={12} sm={6}>
                 <TextField
                   fullWidth
                   label="Product Name"
                   value={formData.name}
                   onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                   required
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       border: '2px solid #e2e8f0',
                       transition: 'all 0.2s ease',
                       '&:hover': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                       },
                       '&.Mui-focused': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                       },
                     },
                     '& .MuiInputLabel-root': {
                       fontWeight: 600,
                       color: '#64748b',
                     },
                   }}
                 />
               </Grid>
               <Grid item xs={12} sm={6}>
                 <TextField
                   fullWidth
                   label="SKU"
                   value={formData.sku}
                   onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                   required
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       border: '2px solid #e2e8f0',
                       transition: 'all 0.2s ease',
                       '&:hover': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                       },
                       '&.Mui-focused': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                       },
                     },
                     '& .MuiInputLabel-root': {
                       fontWeight: 600,
                       color: '#64748b',
                     },
                   }}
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
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       border: '2px solid #e2e8f0',
                       transition: 'all 0.2s ease',
                       '&:hover': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                       },
                       '&.Mui-focused': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                       },
                     },
                     '& .MuiInputLabel-root': {
                       fontWeight: 600,
                       color: '#64748b',
                     },
                   }}
                 />
               </Grid>
               <Grid item xs={12} sm={6}>
                 <FormControl fullWidth required>
                   <InputLabel sx={{ fontWeight: 600, color: '#64748b' }}>Category</InputLabel>
                   <Select
                     value={formData.categoryId}
                     label="Category"
                     onChange={(e) => {
                       setFormData({ ...formData, categoryId: e.target.value });
                     }}
                     sx={{
                       '& .MuiOutlinedInput-root': {
                         borderRadius: 2,
                         border: '2px solid #e2e8f0',
                         transition: 'all 0.2s ease',
                         '&:hover': {
                           borderColor: '#3b82f6',
                           boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                         },
                         '&.Mui-focused': {
                           borderColor: '#3b82f6',
                           boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                         },
                       },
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
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       border: '2px solid #e2e8f0',
                       transition: 'all 0.2s ease',
                       '&:hover': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                       },
                       '&.Mui-focused': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                       },
                     },
                     '& .MuiInputLabel-root': {
                       fontWeight: 600,
                       color: '#64748b',
                     },
                   }}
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
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       border: '2px solid #e2e8f0',
                       transition: 'all 0.2s ease',
                       '&:hover': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                       },
                       '&.Mui-focused': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                       },
                     },
                     '& .MuiInputLabel-root': {
                       fontWeight: 600,
                       color: '#64748b',
                     },
                   }}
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
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       border: '2px solid #e2e8f0',
                       transition: 'all 0.2s ease',
                       '&:hover': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                       },
                       '&.Mui-focused': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                       },
                     },
                     '& .MuiInputLabel-root': {
                       fontWeight: 600,
                       color: '#64748b',
                     },
                   }}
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
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       border: '2px solid #e2e8f0',
                       transition: 'all 0.2s ease',
                       '&:hover': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                       },
                       '&.Mui-focused': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                       },
                     },
                     '& .MuiInputLabel-root': {
                       fontWeight: 600,
                       color: '#64748b',
                     },
                   }}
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
                   sx={{
                     '& .MuiOutlinedInput-root': {
                       borderRadius: 2,
                       border: '2px solid #e2e8f0',
                       transition: 'all 0.2s ease',
                       '&:hover': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                       },
                       '&.Mui-focused': {
                         borderColor: '#3b82f6',
                         boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                       },
                     },
                     '& .MuiInputLabel-root': {
                       fontWeight: 600,
                       color: '#64748b',
                     },
                   }}
                 />
               </Grid>
               <Grid item xs={12} sm={6}>
                 <FormControlLabel
                   control={
                     <Switch
                       checked={formData.isGstApplicable}
                       onChange={(e) => setFormData({ ...formData, isGstApplicable: e.target.checked })}
                       sx={{
                         '& .MuiSwitch-switchBase.Mui-checked': {
                           color: '#3b82f6',
                         },
                         '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                           backgroundColor: '#3b82f6',
                         },
                       }}
                     />
                   }
                   label={<Typography sx={{ fontWeight: 600, color: '#64748b' }}>GST Applicable</Typography>}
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
                     sx={{
                       '& .MuiOutlinedInput-root': {
                         borderRadius: 2,
                         border: '2px solid #e2e8f0',
                         transition: 'all 0.2s ease',
                         '&:hover': {
                           borderColor: '#3b82f6',
                           boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)',
                         },
                         '&.Mui-focused': {
                           borderColor: '#3b82f6',
                           boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
                         },
                       },
                       '& .MuiInputLabel-root': {
                         fontWeight: 600,
                         color: '#64748b',
                       },
                     }}
                   />
                 </Grid>
               )}
             </Grid>
           </Box>
         </DialogContent>
                                   <DialogActions sx={{ 
                    p: 4, 
                    pt: 2, 
                    gap: 2,
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                    borderTop: '1px solid #e2e8f0'
                  }}>
            <CustomButton 
              variant="outlined" 
              color="secondary"
              onClick={handleCloseDialog}
              sx={{
                borderRadius: 2,
                borderWidth: 2,
                fontWeight: 600,
                textTransform: 'none',
                fontSize: '0.95rem',
                px: 4,
                py: 1.5,
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              Cancel
            </CustomButton>
            <CustomButton
              onClick={handleSubmit}
              variant="contained"
              color="primary"
              loading={createStockItemMutation.isLoading || updateStockItemMutation.isLoading}
              disabled={createStockItemMutation.isLoading || updateStockItemMutation.isLoading}
              sx={{
                borderRadius: 2,
                fontWeight: 700,
                textTransform: 'none',
                fontSize: '0.95rem',
                px: 4,
                py: 1.5,
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 25px rgba(59, 130, 246, 0.4)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              {editingStockItem ? 'Update Product' : 'Create Product'}
            </CustomButton>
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
            bottom: 24, 
            right: 24, 
            display: { md: 'none' },
            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            color: 'white',
            width: 64,
            height: 64,
            boxShadow: '0 10px 25px rgba(59, 130, 246, 0.4)',
            '&:hover': {
              background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
              transform: 'scale(1.1)',
              boxShadow: '0 15px 35px rgba(59, 130, 246, 0.6)',
            },
            transition: 'all 0.3s ease',
          }}
          aria-label="add product"
          onClick={() => handleOpenDialog()}
        >
          <Add sx={{ fontSize: 28 }} />
        </Fab>
    </PageTemplate>
  );
};

export default Products;

