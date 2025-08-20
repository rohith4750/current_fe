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
  Fab,
  Card,
  CardContent,
  LinearProgress,
  Avatar,
  Switch,
  FormControlLabel,
  Divider,
  Badge
} from '@mui/material';
import {
  Add,
  Search,
  Edit,
  Delete,
  Visibility,
  Person,
  AdminPanelSettings,
  Work,
  Email,
  Phone,
  LocationOn,
  CalendarToday,
  AttachMoney,
  Refresh,
  Download,
  FilterList,
  CheckCircle,
  Cancel,
  Warning,
  Info
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { userService } from '../../services';
import { User, CreateUserData, UpdateUserData } from '../../types';
import Loading from '../../components/common/loading';
import CustomCard from '../../components/common/custom-card';
import CustomButton from '../../components/common/custom-button';

interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role: 'admin' | 'worker';
  baseSalary: number;
  joiningDate: string;
  address: string;
  emergencyContact: string;
}

const Users: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<UserFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    role: 'worker',
    baseSalary: 0,
    joiningDate: '',
    address: '',
    emergencyContact: ''
  });
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  // Fetch users with pagination and filters
  const { data: usersData, isLoading, error } = useQuery(
    ['users', page, rowsPerPage, filterRole, filterStatus, searchQuery],
    async () => {
      try {
        const result = await userService.getUsers({
          page: page + 1,
          limit: rowsPerPage,
          role: filterRole === 'all' ? undefined : filterRole as 'admin' | 'worker',
          search: searchQuery || undefined
        });
        
        return result;
      } catch (error) {
        throw error;
      }
    },
    {
      keepPreviousData: true,
      staleTime: 300000, // 5 minutes
      retry: 1,
      retryDelay: 1000,
    }
  );

  // Safe users array
  const safeUsers = useMemo(() => {
    // Handle both "data" and "users" properties from API response
    const response = usersData as any;
    const usersArray = response?.data || response?.users;
    
    if (!usersArray) {
      return [];
    }
    
    if (!Array.isArray(usersArray)) {
      return [];
    }
    
    return usersArray;
  }, [usersData]);

  // Create user mutation
  const createUserMutation = useMutation(
    (data: CreateUserData) => userService.createUser(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['users']);
        setSnackbar({
          open: true,
          message: 'User created successfully!',
          severity: 'success'
        });
        handleCloseDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: (error as any)?.message || 'Failed to create user',
          severity: 'error'
        });
      }
    }
  );

  // Update user mutation
  const updateUserMutation = useMutation(
    ({ id, data }: { id: string; data: UpdateUserData }) =>
      userService.updateUser(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['users']);
        setSnackbar({
          open: true,
          message: 'User updated successfully!',
          severity: 'success'
        });
        handleCloseDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: (error as any)?.message || 'Failed to update user',
          severity: 'error'
        });
      }
    }
  );

  // Delete user mutation
  const deleteUserMutation = useMutation(
    userService.deleteUser,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['users']);
        setSnackbar({
          open: true,
          message: 'User deleted successfully!',
          severity: 'success'
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: (error as any)?.message || 'Failed to delete user',
          severity: 'error'
        });
      }
    }
  );

  // Deactivate user mutation
  const deactivateUserMutation = useMutation(
    userService.deactivateUser,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['users']);
        setSnackbar({
          open: true,
          message: 'User status updated successfully!',
          severity: 'success'
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: (error as any)?.message || 'Failed to update user status',
          severity: 'error'
        });
      }
    }
  );

  const handleOpenDialog = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        password: '', // Don't show password when editing
        role: user.role,
        baseSalary: user.baseSalary,
        joiningDate: user.joiningDate.split('T')[0], // Format date for input
        address: user.address,
        emergencyContact: user.emergencyContact
      });
    } else {
      setEditingUser(null);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        role: 'worker',
        baseSalary: 0,
        joiningDate: '',
        address: '',
        emergencyContact: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingUser(null);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      role: 'worker',
      baseSalary: 0,
      joiningDate: '',
      address: '',
      emergencyContact: ''
    });
  };

  const handleSubmit = async () => {
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      setSnackbar({
        open: true,
        message: 'First name, last name, email, and phone are required',
        severity: 'error'
      });
      return;
    }

    if (!editingUser && !formData.password) {
      setSnackbar({
        open: true,
        message: 'Password is required for new users',
        severity: 'error'
      });
      return;
    }

    try {
      if (editingUser) {
        const updateData: UpdateUserData = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          address: formData.address,
          emergencyContact: formData.emergencyContact
        };
        await updateUserMutation.mutateAsync({
          id: editingUser.id,
          data: updateData
        });
      } else {
        const createData: CreateUserData = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          role: formData.role,
          baseSalary: formData.baseSalary,
          joiningDate: formData.joiningDate,
          address: formData.address,
          emergencyContact: formData.emergencyContact
        };
        await createUserMutation.mutateAsync(createData);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleDelete = async (user: User) => {
    if (window.confirm(`Are you sure you want to delete ${user.firstName} ${user.lastName}? This action cannot be undone.`)) {
      try {
        await deleteUserMutation.mutateAsync(user.id);
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const handleToggleStatus = async (user: User) => {
    try {
      await deactivateUserMutation.mutateAsync(user.id);
    } catch (error) {
      console.error('Status toggle error:', error);
    }
  };

  const handleExport = async () => {
    try {
      // This would need to be implemented in the user service
      setSnackbar({
        open: true,
        message: 'Export feature coming soon!',
        severity: 'info'
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to export user report',
        severity: 'error'
      });
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'error';
      case 'worker': return 'primary';
      default: return 'default';
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'success' : 'error';
  };

  if (isLoading) {
    return <Loading text="Loading users..." size="large" />;
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            User Management Unavailable
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            The user management features are currently unavailable. Please check your backend API.
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Error: {(error as any)?.message || 'Unknown error occurred'}
          </Typography>
          <Button 
            variant="outlined" 
            onClick={() => window.location.reload()}
            sx={{ mr: 1 }}
          >
            Retry
          </Button>
          <Button 
            variant="contained" 
            onClick={() => queryClient.invalidateQueries(['users'])}
          >
            Refresh Data
          </Button>
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          User Management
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
            Add User
          </CustomButton>
        </Box>
      </Box>

      {/* Search and Filters */}
      <CustomCard sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search users..."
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
                <InputLabel>Role</InputLabel>
                <Select
                  value={filterRole}
                  label="Role"
                  onChange={(e) => setFilterRole(e.target.value)}
                >
                  <MenuItem value="all">All Roles</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="worker">Worker</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterStatus}
                  label="Status"
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <CustomButton
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => queryClient.invalidateQueries(['users'])}
              >
                Refresh
              </CustomButton>
            </Grid>
          </Grid>
        </CardContent>
      </CustomCard>

      {/* Users Table */}
      <CustomCard>
        
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Salary</TableCell>
                <TableCell>Joining Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {safeUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                        {isLoading ? 'Loading users...' : 'No users found'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {isLoading 
                          ? 'Please wait while we fetch the user data...' 
                          : 'Try adjusting your search criteria or add a new user.'
                        }
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                safeUsers.map((user) => (
                  <TableRow key={user.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {user.firstName} {user.lastName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {user.id.slice(0, 8)}...
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Email fontSize="small" />
                          {user.email}
                        </Typography>
                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Phone fontSize="small" />
                          {user.phone}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.role}
                        color={getRoleColor(user.role)}
                        size="small"
                        icon={user.role === 'admin' ? <AdminPanelSettings /> : <Work />}
                      />
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          ₹{user.currentSalary?.toLocaleString() || '0'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Base: ₹{user.baseSalary?.toLocaleString() || '0'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {new Date(user.joiningDate).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          label={user.isActive ? 'Active' : 'Inactive'}
                          color={getStatusColor(user.isActive)}
                          size="small"
                        />
                        <FormControlLabel
                          control={
                            <Switch
                              checked={user.isActive}
                              onChange={() => handleToggleStatus(user)}
                              size="small"
                            />
                          }
                          label=""
                        />
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title="View Details">
                          <IconButton size="small" color="primary">
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit User">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenDialog(user)}
                          >
                            <Edit />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete User">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(user)}
                          >
                            <Delete />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <TablePagination
          component="div"
          count={usersData?.pagination?.total || 0}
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

      {/* Add/Edit User Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingUser ? 'Edit User' : 'Add New User'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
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
                  required
                  disabled={!!editingUser} // Don't allow email change for existing users
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </Grid>
              {!editingUser && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                </Grid>
              )}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Role</InputLabel>
                  <Select
                    value={formData.role}
                    label="Role"
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as 'admin' | 'worker' })}
                    disabled={!!editingUser} // Don't allow role change for existing users
                  >
                    <MenuItem value="worker">Worker</MenuItem>
                    <MenuItem value="admin">Admin</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Base Salary (₹)"
                  type="number"
                  value={formData.baseSalary}
                  onChange={(e) => setFormData({ ...formData, baseSalary: parseFloat(e.target.value) || 0 })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Joining Date"
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                  required
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address"
                  multiline
                  rows={2}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Emergency Contact"
                  value={formData.emergencyContact}
                  onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                  required
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={createUserMutation.isLoading || updateUserMutation.isLoading}
          >
            {editingUser ? 'Update' : 'Create'} User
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
        aria-label="add user"
        sx={{ position: 'fixed', bottom: 16, right: 16, display: { md: 'none' } }}
        onClick={() => handleOpenDialog()}
      >
        <Add />
      </Fab>
    </Box>
  );
};

export default Users;
