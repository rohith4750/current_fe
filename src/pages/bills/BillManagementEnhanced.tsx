import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  Chip,
  Alert,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Menu,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import { message } from "antd";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Download as DownloadIcon,
  Email as EmailIcon,
  Print as PrintIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreVertIcon,
  Receipt as ReceiptIcon,
  FlashOn as FlashOnIcon,
  Business as BusinessIcon,
  Settings as SettingsIcon,
  Assessment as AssessmentIcon,
  GetApp as GetAppIcon,
  Send as SendIcon,
} from "@mui/icons-material";
import { useBillManagement } from "../../hooks/useBillManagement";
import { useGSTCalculationEnhanced } from "../../hooks/useGSTCalculationEnhanced";
import QuickBillCard from "../../components/bills/QuickBillCard";
import NormalBillFormEnhanced from "../../components/bills/NormalBillFormEnhanced";
import GSTConfigManagement from "../../components/gst/GSTConfigManagement";
import {
  BillEnhanced,
  StockItem,
  CustomerEnhanced,
  BillQueryParams,
  PaymentStatusEnhanced,
} from "../../types";
import { billServiceEnhanced } from "../../services/bill-service-enhanced";

interface BillManagementEnhancedProps {
  stockItems?: StockItem[];
  customers?: CustomerEnhanced[];
  businessSettings?: {
    gstin: string;
    pan: string;
    state: string;
  };
}

const BillManagementEnhanced: React.FC<BillManagementEnhancedProps> = ({
  stockItems = [],
  customers = [],
  businessSettings,
}) => {
  const {
    quickBill,
    normalBill,
    ui,
    setActiveTab,
    toggleGSTPanel,
    selectCustomer,
    selectStockItems,
  } = useBillManagement();

  const { gstConfigs, selectedConfig, selectGSTConfig } =
    useGSTCalculationEnhanced();

  const [activeTab, setActiveTabState] = useState(0);
  const [showNormalBillDialog, setShowNormalBillDialog] = useState(false);
  const [showGSTConfigDialog, setShowGSTConfigDialog] = useState(false);
  const [editingBill, setEditingBill] = useState<BillEnhanced | null>(null);
  const [bills, setBills] = useState<BillEnhanced[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    PaymentStatusEnhanced | "all"
  >("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "quick" | "normal">(
    "all"
  );
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedBill, setSelectedBill] = useState<BillEnhanced | null>(null);

  // Load bills
  const loadBills = useCallback(
    async (params: BillQueryParams = {}) => {
      setLoading(true);
      try {
        console.log("📋 Loading bills with params:", {
          page: pagination.page,
          limit: pagination.limit,
          search: searchQuery,
          status: statusFilter !== "all" ? statusFilter : undefined,
          type: typeFilter !== "all" ? typeFilter : undefined,
          ...params,
        });

        const response = await billServiceEnhanced.getBillsEnhanced({
          page: pagination.page,
          limit: pagination.limit,
          search: searchQuery,
          status: statusFilter !== "all" ? statusFilter : undefined,
          type: typeFilter !== "all" ? typeFilter : undefined,
          ...params,
        });

        console.log("📥 Bills API response:", response);
        console.log("📊 Bills data:", response.data);

        // Debug: Log each bill's structure
        response.data.forEach((bill, index) => {
          console.log(`📋 Bill ${index + 1}:`, {
            id: bill.id,
            billNumber: bill.billNumber,
            customerName: bill.customerName,
            customerPhone: bill.customerPhone,
            billDate: bill.billDate,
            totalAmount: bill.totalAmount,
            paymentStatus: bill.paymentStatus,
            type: bill.type,
          });
        });

        // Check for bills without IDs
        const billsWithoutIds = response.data.filter((bill) => !bill.id);
        if (billsWithoutIds.length > 0) {
          console.warn("⚠️ Found bills without IDs:", billsWithoutIds);
        }

        setBills(response.data);
        setPagination(response.pagination);
      } catch (error) {
        console.error("Failed to load bills:", error);
      } finally {
        setLoading(false);
      }
    },
    [pagination.page, pagination.limit, searchQuery, statusFilter, typeFilter]
  );

  // Load bills on mount and when filters change
  useEffect(() => {
    loadBills();
  }, [loadBills]);


  // Handle tab change
  const handleTabChange = useCallback(
    (event: React.SyntheticEvent, newValue: number) => {
      setActiveTabState(newValue);
      setActiveTab(
        newValue === 0 ? "quick" : newValue === 1 ? "normal" : "gst-config"
      );
    },
    [setActiveTab]
  );

  // Handle quick bill creation
  const handleQuickBillSubmit = useCallback(
    async (billData: any) => {
      try {
        console.log("✅ Quick bill submitted successfully:", billData);
        // Show success message
        message.success("Quick bill generated successfully!");
        // Refresh the bills list to show the new bill
        console.log("🔄 Refreshing bills list...");
        await loadBills();
        console.log("✅ Bills list refreshed");
        // Reset editing bill state
        setEditingBill(null);
      } catch (error) {
        console.error("Failed to create quick bill:", error);
        message.error("Failed to create quick bill. Please try again.");
      }
    },
    [loadBills]
  );

  // Handle normal bill creation
  const handleNormalBillSubmit = useCallback(
    async (billData: any) => {
      try {
        console.log("✅ Normal bill submitted successfully:", billData);
        // Show success message
        message.success("Normal bill generated successfully!");
        // Refresh the bills list to show the new bill
        await loadBills();
        // Close the dialog
        setShowNormalBillDialog(false);
        // Reset editing bill state
        setEditingBill(null);
      } catch (error) {
        console.error("Failed to create normal bill:", error);
        message.error("Failed to create normal bill. Please try again.");
      }
    },
    [loadBills]
  );

  // Handle bill edit
  const handleBillEdit = useCallback((bill: BillEnhanced) => {
    setEditingBill(bill);
    if (bill.type === "quick") {
      // For quick bills, we can scroll to the form or show a message
      message.info("Quick bill editing - scroll up to the Quick Bill Generator");
    } else {
      setShowNormalBillDialog(true);
    }
  }, []);

  // Handle bill delete
  const handleBillDelete = useCallback(
    async (bill: BillEnhanced) => {
      if (
        window.confirm(
          `Are you sure you want to delete bill ${bill.billNumber}?`
        )
      ) {
        try {
          await billServiceEnhanced.deleteBill(bill.id);
          await loadBills();
        } catch (error) {
          console.error("Failed to delete bill:", error);
        }
      }
    },
    [loadBills]
  );

  // Handle bill view
  const handleBillView = useCallback((bill: BillEnhanced) => {
    // Open bill view dialog or navigate to bill details page
    console.log("View bill:", bill);
  }, []);

  // Handle PDF generation
  const handleGeneratePDF = useCallback(async (bill: BillEnhanced) => {
    try {
      const pdfBlob = await billServiceEnhanced.generateBillPDF(bill.id);
      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `bill-${bill.billNumber}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
    }
  }, []);

  // Handle email sending
  const handleSendEmail = useCallback(async (bill: BillEnhanced) => {
    const email = prompt("Enter customer email address:");
    if (email) {
      try {
        await billServiceEnhanced.sendBillEmail(bill.id, email);
        alert("Bill sent successfully!");
      } catch (error) {
        console.error("Failed to send email:", error);
        alert("Failed to send email. Please try again.");
      }
    }
  }, []);

  // Handle menu actions
  const handleMenuOpen = useCallback(
    (event: React.MouseEvent<HTMLElement>, bill: BillEnhanced) => {
      setAnchorEl(event.currentTarget);
      setSelectedBill(bill);
    },
    []
  );

  const handleMenuClose = useCallback(() => {
    setAnchorEl(null);
    setSelectedBill(null);
  }, []);

  // Get status color
  const getStatusColor = (status: PaymentStatusEnhanced) => {
    switch (status) {
      case "completed":
      case "fully_paid":
        return "success";
      case "pending":
        return "warning";
      case "partial_paid":
        return "info";
      case "credit":
        return "secondary";
      case "overdue":
        return "error";
      default:
        return "default";
    }
  };

  // Get type color
  const getTypeColor = (type: "quick" | "normal") => {
    return type === "quick" ? "primary" : "secondary";
  };

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h4" component="h1">
          <ReceiptIcon sx={{ mr: 1, verticalAlign: "middle" }} />
          Bill Management
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<SettingsIcon />}
            onClick={() => setShowGSTConfigDialog(true)}
          >
            GST Settings
          </Button>
          <Button
            variant="contained"
            startIcon={<BusinessIcon />}
            onClick={() => setShowNormalBillDialog(true)}
            color="secondary"
          >
            Normal Bill
          </Button>
        </Box>
      </Box>

      {/* Quick Bill Card - Always Visible - FORCE REFRESH */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" component="h2" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <FlashOnIcon />
          Quick Bill Generator - NEW CARD INTERFACE
        </Typography>
        <QuickBillCard
          onSubmit={handleQuickBillSubmit}
          onCancel={() => {
            // Reset form when canceling
            console.log("Quick bill form reset");
          }}
          initialData={undefined}
          businessSettings={businessSettings}
          stockItems={stockItems}
          customers={customers}
          onStockItemSelect={(item: StockItem) => selectStockItems([item])}
          onCustomerSelect={(customer: CustomerEnhanced) => selectCustomer(customer)}
        />
      </Box>

      {/* Tabs */}
      <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
        <Tab label="Quick Bills" />
        <Tab label="Normal Bills" />
        <Tab label="All Bills" />
        <Tab label="GST Configurations" />
      </Tabs>

      {/* Tab Content */}
      {activeTab === 0 && (
        <Box>
          <Typography variant="h6" gutterBottom>
            Quick Bills
          </Typography>
          <BillList
            bills={bills.filter((bill) => bill.type === "quick")}
            loading={loading}
            onEdit={handleBillEdit}
            onDelete={handleBillDelete}
            onView={handleBillView}
            onGeneratePDF={handleGeneratePDF}
            onSendEmail={handleSendEmail}
            onMenuOpen={handleMenuOpen}
            onMenuClose={handleMenuClose}
            anchorEl={anchorEl}
            selectedBill={selectedBill}
          />
        </Box>
      )}

      {activeTab === 1 && (
        <Box>
          <Typography variant="h6" gutterBottom>
            Normal Bills
          </Typography>
          <BillList
            bills={bills.filter((bill) => bill.type === "normal")}
            loading={loading}
            onEdit={handleBillEdit}
            onDelete={handleBillDelete}
            onView={handleBillView}
            onGeneratePDF={handleGeneratePDF}
            onSendEmail={handleSendEmail}
            onMenuOpen={handleMenuOpen}
            onMenuClose={handleMenuClose}
            anchorEl={anchorEl}
            selectedBill={selectedBill}
          />
        </Box>
      )}

      {activeTab === 2 && (
        <Box>
          <Typography variant="h6" gutterBottom>
            All Bills
          </Typography>

          {/* Filters */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Search Bills"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={statusFilter}
                      label="Status"
                      onChange={(e) =>
                        setStatusFilter(
                          e.target.value as PaymentStatusEnhanced | "all"
                        )
                      }
                    >
                      <MenuItem value="all">All Status</MenuItem>
                      <MenuItem value="pending">Pending</MenuItem>
                      <MenuItem value="completed">Completed</MenuItem>
                      <MenuItem value="partial_paid">Partial Paid</MenuItem>
                      <MenuItem value="credit">Credit</MenuItem>
                      <MenuItem value="overdue">Overdue</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Type</InputLabel>
                    <Select
                      value={typeFilter}
                      label="Type"
                      onChange={(e) =>
                        setTypeFilter(
                          e.target.value as "all" | "quick" | "normal"
                        )
                      }
                    >
                      <MenuItem value="all">All Types</MenuItem>
                      <MenuItem value="quick">Quick Bills</MenuItem>
                      <MenuItem value="normal">Normal Bills</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setSearchQuery("");
                      setStatusFilter("all");
                      setTypeFilter("all");
                    }}
                  >
                    Clear
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <BillList
            bills={bills}
            loading={loading}
            onEdit={handleBillEdit}
            onDelete={handleBillDelete}
            onView={handleBillView}
            onGeneratePDF={handleGeneratePDF}
            onSendEmail={handleSendEmail}
            onMenuOpen={handleMenuOpen}
            onMenuClose={handleMenuClose}
            anchorEl={anchorEl}
            selectedBill={selectedBill}
          />

          {/* Pagination */}
          {pagination.pages > 1 && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
              <Pagination
                count={pagination.pages}
                page={pagination.page}
                onChange={(_, page) =>
                  setPagination((prev) => ({ ...prev, page }))
                }
                color="primary"
              />
            </Box>
          )}
        </Box>
      )}

      {activeTab === 3 && (
        <GSTConfigManagement
          onConfigSelect={selectGSTConfig}
          selectedConfigId={selectedConfig?.id}
          showAnalytics={true}
        />
      )}


      {/* Normal Bill Dialog */}
      <Dialog
        open={showNormalBillDialog}
        onClose={() => setShowNormalBillDialog(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogContent sx={{ p: 0 }}>
          <NormalBillFormEnhanced
            onSubmit={handleNormalBillSubmit}
            onCancel={() => setShowNormalBillDialog(false)}
            billId={editingBill?.id}
            initialData={
              editingBill
                ? {
                    customerId: editingBill.customerId || "",
                    billDate: editingBill.billDate,
                    dueDate: editingBill.dueDate,
                    paymentMode: editingBill.paymentMode,
                    paymentStatus: editingBill.paymentStatus,
                    items: (editingBill.items || []) as any,
                    discountAmount: editingBill.discountAmount,
                    notes: editingBill.notes,
                  }
                : undefined
            }
            businessSettings={businessSettings}
            stockItems={stockItems}
            customers={customers}
            onStockItemSelect={(item: StockItem) => selectStockItems([item])}
            onCustomerSelect={selectCustomer}
          />
        </DialogContent>
      </Dialog>

      {/* GST Configuration Dialog */}
      <Dialog
        open={showGSTConfigDialog}
        onClose={() => setShowGSTConfigDialog(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>GST Configuration Management</DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          <GSTConfigManagement
            onConfigSelect={selectGSTConfig}
            selectedConfigId={selectedConfig?.id}
            showAnalytics={true}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowGSTConfigDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// Bill List Component
interface BillListProps {
  bills: BillEnhanced[];
  loading: boolean;
  onEdit: (bill: BillEnhanced) => void;
  onDelete: (bill: BillEnhanced) => void;
  onView: (bill: BillEnhanced) => void;
  onGeneratePDF: (bill: BillEnhanced) => void;
  onSendEmail: (bill: BillEnhanced) => void;
  onMenuOpen: (
    event: React.MouseEvent<HTMLElement>,
    bill: BillEnhanced
  ) => void;
  onMenuClose: () => void;
  anchorEl: HTMLElement | null;
  selectedBill: BillEnhanced | null;
}

const BillList: React.FC<BillListProps> = ({
  bills,
  loading,
  onEdit,
  onDelete,
  onView,
  onGeneratePDF,
  onSendEmail,
  onMenuOpen,
  onMenuClose,
  anchorEl,
  selectedBill,
}) => {
  const getStatusColor = (status: PaymentStatusEnhanced) => {
    switch (status) {
      case "completed":
      case "fully_paid":
        return "success";
      case "pending":
        return "warning";
      case "partial_paid":
        return "info";
      case "credit":
        return "secondary";
      case "overdue":
        return "error";
      default:
        return "default";
    }
  };

  const getTypeColor = (type: "quick" | "normal") => {
    return type === "quick" ? "primary" : "secondary";
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (bills.length === 0) {
    return (
      <Alert severity="info">
        No bills found. Create your first bill to get started.
      </Alert>
    );
  }

  return (
    <>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Bill Number</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>GST</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bills.map((bill, index) => (
              <TableRow key={bill.id || `bill-${index}`} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {bill.billNumber}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={bill.type}
                    color={getTypeColor(bill.type)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {bill.customer?.name || bill.customerName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {bill.customer?.phone || bill.customerPhone}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {new Date(bill.billDate).toLocaleDateString()}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    ₹{bill.totalAmount.toFixed(2)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={bill.paymentStatus}
                    color={getStatusColor(bill.paymentStatus)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={bill.isGstInvoice ? "GST" : "Non-GST"}
                    color={bill.isGstInvoice ? "success" : "default"}
                    size="small"
                  />
                </TableCell>
                <TableCell align="center">
                  <IconButton size="small" onClick={(e) => onMenuOpen(e, bill)}>
                    <MoreVertIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Action Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={onMenuClose}>
        <MenuItem
          onClick={() => {
            onView(selectedBill!);
            onMenuClose();
          }}
        >
          <ListItemIcon>
            <ViewIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>View</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            onEdit(selectedBill!);
            onMenuClose();
          }}
        >
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            onGeneratePDF(selectedBill!);
            onMenuClose();
          }}
        >
          <ListItemIcon>
            <DownloadIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Download PDF</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            onSendEmail(selectedBill!);
            onMenuClose();
          }}
        >
          <ListItemIcon>
            <SendIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Send Email</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            onDelete(selectedBill!);
            onMenuClose();
          }}
        >
          <ListItemIcon>
            <DeleteIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};

export default BillManagementEnhanced;
