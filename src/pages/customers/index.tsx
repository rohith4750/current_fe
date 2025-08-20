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
  Fab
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
  Person,
  Phone,
  Email,
  LocationOn,
  AccountBalance,
  People
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { customerService } from '../../services';
import { Customer, CreateCustomerData, UpdateCustomerData } from '../../types';
import Loading from '../../components/common/loading';
import CustomCard from '../../components/common/custom-card';
import CustomButton from '../../components/common/custom-button';

interface CustomerFormData {
  name: string;
  phone: string;
  email: string;
  address: string;
  type: 'cash' | 'credit' | 'regular';
}

const Customers: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<CustomerFormData>({
    name: '',
    phone: '',
    email: '',
    address: '',
    type: 'cash'
  });
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  // Fetch customers with pagination and filters
  const { data: customersData, isLoading, error, refetch } = useQuery(
    ['customers', page, rowsPerPage, searchQuery, filterType],
    async () => {
      console.log('🚀 Fetching customers with params:', {
        page: page + 1,
        limit: rowsPerPage,
        search: searchQuery || undefined,
        type: filterType === 'all' ? undefined : filterType as 'cash' | 'credit' | 'regular'
      });
      
      const result = await customerService.getCustomers({
        page: page + 1,
        limit: rowsPerPage,
        search: searchQuery || undefined,
        type: filterType === 'all' ? undefined : filterType as 'cash' | 'credit' | 'regular'
      });
      
      console.log('📥 Raw API response:', result);
      return result;
    },
    {
      keepPreviousData: true,
      staleTime: 300000, // 5 minutes
      retry: 3,
      retryDelay: 1000,
    }
  );

  // Manual refresh function
  const handleRefresh = () => {
    queryClient.invalidateQueries(['customers']);
    refetch();
  };

  // Create customer mutation
  const createCustomerMutation = useMutation(
    customerService.createCustomer,
    {
      onSuccess: (newCustomer) => {
        // Invalidate and refetch customers
        queryClient.invalidateQueries(['customers']);
        
        // Also add the new customer to the cache immediately
        queryClient.setQueryData(['customers', page, rowsPerPage, searchQuery, filterType], (oldData: any) => {
          if (oldData && oldData.data) {
            return {
              ...oldData,
              data: [newCustomer, ...oldData.data],
              pagination: {
                ...oldData.pagination,
                total: oldData.pagination.total + 1
              }
            };
          }
          return oldData;
        });
        
        setSnackbar({
          open: true,
          message: 'Customer created successfully!',
          severity: 'success'
        });
        handleCloseDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to create customer',
          severity: 'error'
        });
      }
    }
  );

  // Update customer mutation
  const updateCustomerMutation = useMutation(
    ({ id, data }: { id: string; data: UpdateCustomerData }) =>
      customerService.updateCustomer(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['customers']);
        setSnackbar({
          open: true,
          message: 'Customer updated successfully!',
          severity: 'success'
        });
        handleCloseDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to update customer',
          severity: 'error'
        });
      }
    }
  );

  // Delete customer mutation
  const deleteCustomerMutation = useMutation(
    customerService.deleteCustomer,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['customers']);
        setSnackbar({
          open: true,
          message: 'Customer deleted successfully!',
          severity: 'success'
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to delete customer',
          severity: 'error'
        });
      }
    }
  );

  const handleOpenDialog = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer);
      setFormData({
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: customer.address,
        type: customer.type
      });
    } else {
      setEditingCustomer(null);
      setFormData({
        name: '',
        phone: '',
        email: '',
        address: '',
        type: 'cash'
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingCustomer(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
      address: '',
      type: 'cash'
    });
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.phone) {
      setSnackbar({
        open: true,
        message: 'Name and phone are required',
        severity: 'error'
      });
      return;
    }

    try {
      if (editingCustomer) {
        await updateCustomerMutation.mutateAsync({
          id: editingCustomer.id,
          data: formData
        });
      } else {
        await createCustomerMutation.mutateAsync(formData as CreateCustomerData);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleDelete = async (customer: Customer) => {
    if (window.confirm(`Are you sure you want to delete ${customer.name}?`)) {
      try {
        await deleteCustomerMutation.mutateAsync(customer.id);
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const handleExport = async () => {
    try {
      // Implementation for export functionality
      setSnackbar({
        open: true,
        message: 'Export functionality coming soon!',
        severity: 'info'
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to export data',
        severity: 'error'
      });
    }
  };

  const filteredCustomers = useMemo(() => {
    if (!customersData?.data) {
      console.log('🔍 No customers data available:', customersData);
      return [];
    }
    
    console.log('✅ Customers data received:', customersData);
    console.log('📋 Filtered customers:', customersData.data);
    console.log('📊 Pagination info:', customersData.pagination);
    
    return customersData.data;
  }, [customersData]);

  if (isLoading) {
    return <Loading text="Loading customers..." size="large" />;
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Failed to load customers. Please try again.
      </Alert>
    );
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
            <People sx={{ fontSize: 24, color: 'white' }} />
          </Box>
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
              Customer Management
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, fontSize: '1.125rem' }}>
              ⚡ Powering Customer Relationships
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
            Add Customer
          </Button>
        </Box>
      </Box>

      {/* Search and Filters */}
      <CustomCard sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search customers..."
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
                <InputLabel>Customer Type</InputLabel>
                <Select
                  value={filterType}
                  label="Customer Type"
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  <MenuItem value="cash">Cash</MenuItem>
                  <MenuItem value="credit">Credit</MenuItem>
                  <MenuItem value="regular">Regular</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <CustomButton
                variant="outlined"
                startIcon={<Refresh />}
                onClick={handleRefresh}
              >
                Refresh
              </CustomButton>
            </Grid>
          </Grid>
        </CardContent>
      </CustomCard>

      {/* Customers Table */}
      <CustomCard>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Balance</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCustomers.map((customer) => (
                <TableRow key={customer.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Person sx={{ color: '#3b82f6' }} />
                      <Typography variant="body2" sx={{ fontWeight: 500, color: '#1e293b' }}>
                        {customer.name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Phone fontSize="small" color="action" />
                      {customer.phone}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Email fontSize="small" color="action" />
                      {customer.email}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={customer.type}
                      color={customer.type === 'cash' ? 'success' : 'warning'}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AccountBalance fontSize="small" color="action" />
                      <Typography
                        variant="body2"
                        color={customer.currentBalance > 0 ? 'error.main' : 'success.main'}
                        sx={{ fontWeight: 500 }}
                      >
                        ₹{customer.currentBalance.toLocaleString()}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={customer.isActive ? 'Active' : 'Inactive'}
                      color={customer.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Tooltip title="View Details">
                        <IconButton size="small" sx={{ color: '#3b82f6' }}>
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit Customer">
                        <IconButton
                          size="small"
                          sx={{ color: '#3b82f6' }}
                          onClick={() => handleOpenDialog(customer)}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Customer">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(customer)}
                        >
                          <Delete />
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
        <TablePagination
          component="div"
          count={customersData?.pagination?.total || 0}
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

      {/* Add/Edit Customer Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Customer Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address"
                  multiline
                  rows={3}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Customer Type</InputLabel>
                  <Select
                    value={formData.type}
                    label="Customer Type"
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'cash' | 'credit' | 'regular' })}
                  >
                    <MenuItem value="cash">Cash</MenuItem>
                    <MenuItem value="credit">Credit</MenuItem>
                    <MenuItem value="regular">Regular</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={createCustomerMutation.isLoading || updateCustomerMutation.isLoading}
          >
            {editingCustomer ? 'Update' : 'Create'}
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
        aria-label="add customer"
        onClick={() => handleOpenDialog()}
      >
        <Add />
      </Fab>
    </Box>
  );
};

export default Customers;
