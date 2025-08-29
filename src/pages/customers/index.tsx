import React, { useState, useMemo } from "react";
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
} from "@mui/material";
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
  People,
  Close,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { customerService } from "../../services";
import { Customer, CreateCustomerData, UpdateCustomerData } from "../../types";
import Loading from "../../components/common/loading";
import CustomCard from "../../components/common/custom-card";
import CustomButton from "../../components/common/custom-button";
import PageTemplate from "../../components/common/page-template";
import CustomerBills from "../../components/customer/customer-bills";

interface CustomerFormData {
  name: string;
  phone: string;
  email: string;
  address: string;
  type: "cash" | "credit" | "regular";
}

const Customers: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [openDialog, setOpenDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<CustomerFormData>({
    name: "",
    phone: "",
    email: "",
    address: "",
    type: "cash",
  });
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info";
  }>({ open: false, message: "", severity: "info" });

  // Field-level error state
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
    type?: string;
  }>({});

  // Clear field errors when form data changes
  const clearFieldErrors = () => {
    setFieldErrors({});
  };

  // Update form data and clear field errors
  const updateFormData = (field: keyof CustomerFormData, value: string) => {
    setFormData({ ...formData, [field]: value });
    // Clear field error when user starts typing
    if (fieldErrors[field]) {
      setFieldErrors({ ...fieldErrors, [field]: undefined });
    }
  };

  // Fetch customers with pagination and filters
  const {
    data: customersData,
    isLoading,
    error,
    refetch,
  } = useQuery(
    ["customers", page, rowsPerPage, searchQuery, filterType],
    async () => {
      console.log("🚀 Fetching customers with params:", {
        page: page + 1,
        limit: rowsPerPage,
        search: searchQuery || undefined,
        type:
          filterType === "all"
            ? undefined
            : (filterType as "cash" | "credit" | "regular"),
      });

      const result = await customerService.getCustomers({
        page: page + 1,
        limit: rowsPerPage,
        search: searchQuery || undefined,
        type:
          filterType === "all"
            ? undefined
            : (filterType as "cash" | "credit" | "regular"),
      });

      console.log("📥 Raw API response:", result);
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
    queryClient.invalidateQueries(["customers"]);
    refetch();
  };

  // Create customer mutation
  const createCustomerMutation = useMutation(customerService.createCustomer, {
    onSuccess: (newCustomer) => {
      // Invalidate ALL customer-related queries to ensure all pages update
      queryClient.invalidateQueries(["customers"]);
      
            // Also invalidate dashboard queries to update customer count
      queryClient.invalidateQueries(["dashboard"]);
      queryClient.invalidateQueries(["dashboard-summary"]);
      
      // Invalidate report queries that show customer data
      queryClient.invalidateQueries(["customer-report"]);
      
      // Update the simple customers query used by other pages (bills, payments, etc.)
      queryClient.setQueryData(
        ["customers"],
        (oldData: any) => {
          if (oldData && oldData.data) {
            return {
              ...oldData,
              data: [newCustomer, ...oldData.data],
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
        ["customers", page, rowsPerPage, searchQuery, filterType],
        (oldData: any) => {
          if (oldData && oldData.data) {
            return {
              ...oldData,
              data: [newCustomer, ...oldData.data],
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
      queryClient.refetchQueries(["customers"]);
      queryClient.refetchQueries(["dashboard"]);
      queryClient.refetchQueries(["dashboard-summary"]);
      queryClient.refetchQueries(["customer-report"]);

      setSnackbar({
        open: true,
        message: "Customer created successfully!",
        severity: "success",
      });
      handleCloseDialog();
    },
    onError: (error: any) => {
      // Handle validation errors from backend
      if (error.errors && Array.isArray(error.errors)) {
        // Set field-level errors
        const newFieldErrors: typeof fieldErrors = {};
        error.errors.forEach((err: any) => {
          if (err.path && err.msg) {
            newFieldErrors[err.path as keyof CustomerFormData] = err.msg;
          }
        });
        setFieldErrors(newFieldErrors);

        // Format validation errors into a readable message for snackbar
        const errorMessages = error.errors
          .map((err: any) => {
            const field = err.path.charAt(0).toUpperCase() + err.path.slice(1);
            return `${field}: ${err.msg}`;
          })
          .join(", ");

        setSnackbar({
          open: true,
          message: `Validation failed: ${errorMessages}`,
          severity: "error",
        });
      } else {
        // Handle other types of errors
        setSnackbar({
          open: true,
          message: error.message || "Failed to create customer",
          severity: "error",
        });
      }
    },
  });

  // Update customer mutation
  const updateCustomerMutation = useMutation(
    ({ id, data }: { id: string; data: UpdateCustomerData }) =>
      customerService.updateCustomer(id, data),
    {
      onSuccess: (updatedCustomer) => {
        // Invalidate ALL customer-related queries
        queryClient.invalidateQueries(["customers"]);
        
        // Also invalidate dashboard queries to update customer count
        queryClient.invalidateQueries(["dashboard"]);
        queryClient.invalidateQueries(["dashboard-summary"]);
        
        // Invalidate report queries that show customer data
        queryClient.invalidateQueries(["customer-report"]);
        
        // Update the simple customers query used by other pages
        queryClient.setQueryData(
          ["customers"],
          (oldData: any) => {
            if (oldData && oldData.data) {
              return {
                ...oldData,
                data: oldData.data.map((customer: any) => 
                  customer.id === updatedCustomer.id ? updatedCustomer : customer
                ),
              };
            }
            return oldData;
          }
        );

        // Update the current page query
        queryClient.setQueryData(
          ["customers", page, rowsPerPage, searchQuery, filterType],
          (oldData: any) => {
            if (oldData && oldData.data) {
              return {
                ...oldData,
                data: oldData.data.map((customer: any) => 
                  customer.id === updatedCustomer.id ? updatedCustomer : customer
                ),
              };
            }
            return oldData;
          }
        );

        // Force refetch to ensure all data is in sync
        queryClient.refetchQueries(["customers"]);
        queryClient.refetchQueries(["dashboard"]);
        queryClient.refetchQueries(["dashboard-summary"]);
        queryClient.refetchQueries(["customer-report"]);

        setSnackbar({
          open: true,
          message: "Customer updated successfully!",
          severity: "success",
        });
        handleCloseDialog();
      },
      onError: (error: any) => {
        // Handle validation errors from backend
        if (error.errors && Array.isArray(error.errors)) {
          // Set field-level errors
          const newFieldErrors: typeof fieldErrors = {};
          error.errors.forEach((err: any) => {
            if (err.path && err.msg) {
              newFieldErrors[err.path as keyof CustomerFormData] = err.msg;
            }
          });
          setFieldErrors(newFieldErrors);

          // Format validation errors into a readable message for snackbar
          const errorMessages = error.errors
            .map((err: any) => {
              const field =
                err.path.charAt(0).toUpperCase() + err.path.slice(1);
              return `${field}: ${err.msg}`;
            })
            .join(", ");

          setSnackbar({
            open: true,
            message: `Validation failed: ${errorMessages}`,
            severity: "error",
          });
        } else {
          // Handle other types of errors
          setSnackbar({
            open: true,
            message: error.message || "Failed to update customer",
            severity: "error",
          });
        }
      },
    }
  );

  // Delete customer mutation
  const deleteCustomerMutation = useMutation(customerService.deleteCustomer, {
    onSuccess: (_, deletedCustomerId) => {
      // Invalidate ALL customer-related queries
      queryClient.invalidateQueries(["customers"]);
      
      // Also invalidate dashboard queries to update customer count
      queryClient.invalidateQueries(["dashboard"]);
      queryClient.invalidateQueries(["dashboard-summary"]);
      
      // Invalidate report queries that show customer data
      queryClient.invalidateQueries(["customer-report"]);
      
      // Update the simple customers query used by other pages
      queryClient.setQueryData(
        ["customers"],
        (oldData: any) => {
          if (oldData && oldData.data) {
            return {
              ...oldData,
              data: oldData.data.filter((customer: any) => customer.id !== deletedCustomerId),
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
        ["customers", page, rowsPerPage, searchQuery, filterType],
        (oldData: any) => {
          if (oldData && oldData.data) {
            return {
              ...oldData,
              data: oldData.data.filter((customer: any) => customer.id !== deletedCustomerId),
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
      queryClient.refetchQueries(["customers"]);
      queryClient.refetchQueries(["dashboard"]);
      queryClient.refetchQueries(["dashboard-summary"]);
      queryClient.refetchQueries(["customer-report"]);

      setSnackbar({
        open: true,
        message: "Customer deleted successfully!",
        severity: "success",
      });
    },
    onError: (error: any) => {
      // Handle validation errors from backend
      if (error.errors && Array.isArray(error.errors)) {
        // Format validation errors into a readable message
        const errorMessages = error.errors
          .map((err: any) => {
            const field = err.path.charAt(0).toUpperCase() + err.path.slice(1);
            return `${err.msg}`;
          })
          .join(", ");

        setSnackbar({
          open: true,
          message: `Delete failed: ${errorMessages}`,
          severity: "error",
        });
      } else {
        // Handle other types of errors
        setSnackbar({
          open: true,
          message: error.message || "Failed to delete customer",
          severity: "error",
        });
      }
    },
  });

  const handleOpenDialog = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer);
      setFormData({
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: customer.address,
        type: customer.type,
      });
      clearFieldErrors(); // Clear errors when opening edit dialog
    } else {
      setEditingCustomer(null);
      setFormData({
        name: "",
        phone: "",
        email: "",
        address: "",
        type: "cash",
      });
      clearFieldErrors(); // Clear errors when opening add dialog
    }
    setOpenDialog(true);
  };

  const handleViewCustomer = (customer: Customer) => {
    setViewingCustomer(customer);
    setOpenViewDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingCustomer(null);
    setFormData({
      name: "",
      phone: "",
      email: "",
      address: "",
      type: "cash",
    });
    clearFieldErrors(); // Clear errors when closing dialog
  };

  const handleSubmit = async () => {
    let hasError = false;
    const newFieldErrors: typeof fieldErrors = {};

    if (!formData.name) {
      newFieldErrors.name = "Name is required";
      hasError = true;
    }
    if (!formData.phone) {
      newFieldErrors.phone = "Phone number is required";
      hasError = true;
    }

    // Validate email format if provided
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newFieldErrors.email = "Please enter a valid email address";
      hasError = true;
    }

    // Validate phone number format (basic validation)
    if (
      formData.phone &&
      !/^\d{10,15}$/.test(formData.phone.replace(/\s/g, ""))
    ) {
      newFieldErrors.phone = "Please enter a valid phone number (10-15 digits)";
      hasError = true;
    }

    if (hasError) {
      setFieldErrors(newFieldErrors);
      setSnackbar({
        open: true,
        message: "Please fix the validation errors below.",
        severity: "error",
      });
      return;
    }

    try {
      if (editingCustomer) {
        await updateCustomerMutation.mutateAsync({
          id: editingCustomer.id,
          data: formData,
        });
      } else {
        await createCustomerMutation.mutateAsync(
          formData as CreateCustomerData
        );
      }
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  const handleDelete = async (customer: Customer) => {
    if (window.confirm(`Are you sure you want to delete ${customer.name}?`)) {
      try {
        await deleteCustomerMutation.mutateAsync(customer.id);
      } catch (error) {
        console.error("Delete error:", error);
      }
    }
  };

  const handleExport = async () => {
    try {
      // Implementation for export functionality
      setSnackbar({
        open: true,
        message: "Export functionality coming soon!",
        severity: "info",
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Failed to export data",
        severity: "error",
      });
    }
  };

  const filteredCustomers = useMemo(() => {
    if (!customersData?.data) {
      console.log("🔍 No customers data available:", customersData);
      return [];
    }

    console.log("✅ Customers data received:", customersData);
    console.log("📋 Filtered customers:", customersData.data);
    console.log("📊 Pagination info:", customersData.pagination);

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
    <PageTemplate
      title="Customer Management"
      subtitle="⚡ Powering Customer Relationships"
      icon={<People sx={{ fontSize: 24, color: "white" }} />}
      actionButton={
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Add Customer
        </Button>
      }
    >
      {/* Search and Filters */}
      <CustomCard variant="search-filter">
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
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Person sx={{ color: "#3b82f6" }} />
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 500, color: "#1e293b" }}
                      >
                        {customer.name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Phone fontSize="small" color="action" />
                      {customer.phone}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Email fontSize="small" color="action" />
                      {customer.email}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={customer.type}
                      color={customer.type === "cash" ? "success" : "warning"}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <AccountBalance fontSize="small" color="action" />
                      <Typography
                        variant="body2"
                        color={
                          customer.currentBalance > 0
                            ? "error.main"
                            : "success.main"
                        }
                        sx={{ fontWeight: 500 }}
                      >
                        ₹{customer.currentBalance.toLocaleString()}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={customer.isActive ? "Active" : "Inactive"}
                      color={customer.isActive ? "success" : "default"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: "flex", gap: 0.5 }}>
                      <Tooltip title="View Details">
                        <IconButton
                          size="small"
                          sx={{ color: "#3b82f6" }}
                          onClick={() => handleViewCustomer(customer)}
                        >
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit Customer">
                        <IconButton
                          size="small"
                          sx={{ color: "#3b82f6" }}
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
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editingCustomer ? "Edit Customer" : "Add New Customer"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Customer Name"
                  value={formData.name}
                  onChange={(e) => updateFormData("name", e.target.value)}
                  error={!!fieldErrors.name}
                  helperText={
                    fieldErrors.name || "Enter the customer's full name"
                  }
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={formData.phone}
                  onChange={(e) => updateFormData("phone", e.target.value)}
                  error={!!fieldErrors.phone}
                  helperText={
                    fieldErrors.phone || "Enter 10-15 digit phone number"
                  }
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateFormData("email", e.target.value)}
                  error={!!fieldErrors.email}
                  helperText={
                    fieldErrors.email ||
                    "Enter a valid email address (e.g., user@example.com)"
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address"
                  multiline
                  rows={3}
                  value={formData.address}
                  onChange={(e) => updateFormData("address", e.target.value)}
                  error={!!fieldErrors.address}
                  helperText={fieldErrors.address}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth error={!!fieldErrors.type}>
                  <InputLabel>Customer Type</InputLabel>
                  <Select
                    value={formData.type}
                    label="Customer Type"
                    onChange={(e) =>
                      updateFormData(
                        "type",
                        e.target.value as "cash" | "credit" | "regular"
                      )
                    }
                  >
                    <MenuItem value="cash">Cash</MenuItem>
                    <MenuItem value="credit">Credit</MenuItem>
                    <MenuItem value="regular">Regular</MenuItem>
                  </Select>
                  {fieldErrors.type && (
                    <Typography
                      variant="caption"
                      color="error"
                      sx={{ mt: 0.5, ml: 1.5 }}
                    >
                      {fieldErrors.type}
                    </Typography>
                  )}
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
            disabled={
              createCustomerMutation.isLoading ||
              updateCustomerMutation.isLoading
            }
          >
            {editingCustomer ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Customer Detail View Dialog */}
      <Dialog
        open={openViewDialog}
        onClose={() => setOpenViewDialog(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography
              variant="h6"
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
            >
              <Person sx={{ color: "#3b82f6" }} />
              Customer Details - {viewingCustomer?.name}
            </Typography>
            <IconButton onClick={() => setOpenViewDialog(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {viewingCustomer && (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={3}>
                {/* Customer Information */}
                <Grid item xs={12} md={4}>
                  <Card sx={{ p: 2, bgcolor: "#f8fafc" }}>
                    <Typography variant="h6" sx={{ mb: 2, color: "#1e293b" }}>
                      Customer Information
                    </Typography>
                    <Box
                      sx={{ display: "flex", flexDirection: "column", gap: 1 }}
                    >
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Person fontSize="small" color="action" />
                        <Typography variant="body2">
                          <strong>Name:</strong> {viewingCustomer.name}
                        </Typography>
                      </Box>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Phone fontSize="small" color="action" />
                        <Typography variant="body2">
                          <strong>Phone:</strong> {viewingCustomer.phone}
                        </Typography>
                      </Box>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Email fontSize="small" color="action" />
                        <Typography variant="body2">
                          <strong>Email:</strong>{" "}
                          {viewingCustomer.email || "N/A"}
                        </Typography>
                      </Box>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <LocationOn fontSize="small" color="action" />
                        <Typography variant="body2">
                          <strong>Address:</strong>{" "}
                          {viewingCustomer.address || "N/A"}
                        </Typography>
                      </Box>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <AccountBalance fontSize="small" color="action" />
                        <Typography variant="body2">
                          <strong>Type:</strong>
                          <Chip
                            label={viewingCustomer.type}
                            size="small"
                            color={
                              viewingCustomer.type === "cash"
                                ? "success"
                                : "warning"
                            }
                            sx={{ ml: 1 }}
                          />
                        </Typography>
                      </Box>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <AccountBalance fontSize="small" color="action" />
                        <Typography variant="body2">
                          <strong>Current Balance:</strong>
                          <Typography
                            component="span"
                            color={
                              viewingCustomer.currentBalance > 0
                                ? "error.main"
                                : "success.main"
                            }
                            sx={{ fontWeight: 600, ml: 1 }}
                          >
                            ₹{viewingCustomer.currentBalance.toLocaleString()}
                          </Typography>
                        </Typography>
                      </Box>
                    </Box>
                  </Card>
                </Grid>

                {/* Bills Summary */}
                <Grid item xs={12} md={8}>
                  <Card sx={{ p: 2, bgcolor: "#f8fafc" }}>
                    <Typography variant="h6" sx={{ mb: 2, color: "#1e293b" }}>
                      Bills Summary
                    </Typography>
                    <CustomerBills customerId={viewingCustomer.id} />
                  </Card>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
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
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Floating Action Button for mobile */}
      <Fab
        sx={{
          position: "fixed",
          bottom: 16,
          right: 16,
          display: { md: "none" },
          background: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)",
          color: "white",
          "&:hover": {
            background: "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)",
          },
        }}
        aria-label="add customer"
        onClick={() => handleOpenDialog()}
      >
        <Add />
      </Fab>
    </PageTemplate>
  );
};

export default Customers;
