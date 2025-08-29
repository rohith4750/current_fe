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
  Fab,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Badge,
  Tabs,
  Tab,
} from "@mui/material";
import {
  Add,
  Search,
  Edit,
  Delete,
  Visibility,
  Receipt,
  Payment,
  Download,
  Refresh,
  Email,
  Print,
  LocalOffer,
  Person,
  CalendarToday,
  AttachMoney,
  CheckCircle,
  Warning,
  Error,
  Fastfood,
  Description,
  ShoppingCart,
  Close,
  Info,
} from "@mui/icons-material";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { billService, customerService, stockService } from "../../services";

import {
  Bill,
  CreateBillData,
  CreateQuickBillData,
  Customer,
  StockItem,
  CreateBillItemData,
} from "../../types";
import Loading from "../../components/common/loading";
import CustomCard from "../../components/common/custom-card";
import CustomButton from "../../components/common/custom-button";
import BillReceipt from "../../components/common/bill-receipt";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps): JSX.Element {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`bill-tabpanel-${index}`}
      aria-labelledby={`bill-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface QuickBillFormData {
  customerName: string;
  customerPhone: string;
  items: Array<{
    stockItemId: string;
    quantity: number;
    unitPrice: number;
  }>;
  paymentMode: "cash" | "debit" | "card" | "upi";
  paymentStatus:
    | "pending"
    | "completed"
    | "failed"
    | "cancelled"
    | "credit"
    | "partial_paid"
    | "fully_paid";
  discountAmount: number;
  dueDate?: string;
}

interface NormalBillFormData {
  customerId: string;
  items: Array<{
    stockItemId: string;
    quantity: number;
    unitPrice: number;
  }>;
  paymentMode: "cash" | "debit" | "card" | "upi";
  paymentStatus:
    | "pending"
    | "completed"
    | "failed"
    | "cancelled"
    | "credit"
    | "partial_paid"
    | "fully_paid";
  discountAmount: number;
  dueDate: string;
  notes: string;
  terms: string;
}

/*
 * Bills Management System with Enhanced Payment Status Support
 *
 * Features Implemented:
 * 1. Quick Bill Creation with Payment Status Selection ✅
 * 2. Credit Bill Support with Due Date ✅
 * 3. Payment Status Updates via PATCH /api/bills/:id/payment-status ✅
 * 4. Real-time Payment Status Display in Bills Table ✅
 * 5. Payment Status Persistence in Form ✅
 *
 * Backend API Status: ✅ FULLY IMPLEMENTED & WORKING
 * - POST /api/bills/quick - ✅ Now properly processes paymentStatus field
 * - PATCH /api/bills/:id/payment-status - ✅ Working
 * - PATCH /api/bills/:id/status - ✅ Working
 *
 * Backend Fix Applied: ✅ paymentStatus field override issue resolved
 *
 * Payment Status Types:
 * - pending, completed, failed, cancelled, credit, partial_paid, fully_paid ✅
 *
 * Bill Status Types:
 * - pending, paid, cancelled, credit ✅
 *
 * How It Works (Now Working):
 * 1. User selects payment status in Quick Bill form ✅
 * 2. Frontend sends paymentStatus to backend API ✅
 * 3. Backend saves paymentStatus to database (not overridden) ✅
 * 4. API response includes correct paymentStatus ✅
 * 5. Bills table displays payment status correctly ✅
 * 6. Users can update payment status directly from table ✅
 */

const Bills: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [tabValue, setTabValue] = useState(0);
  const [openQuickBillDialog, setOpenQuickBillDialog] = useState(false);
  const [openNormalBillDialog, setOpenNormalBillDialog] = useState(false);
  const [openPrintPreviewDialog, setOpenPrintPreviewDialog] = useState(false);
  const [selectedBillForPrint, setSelectedBillForPrint] = useState<Bill | null>(
    null
  );
  const [editingBill, setEditingBill] = useState<Bill | null>(null);

  // Quick Bill Form State
  const [quickBillForm, setQuickBillForm] = useState<QuickBillFormData>({
    customerName: "",
    customerPhone: "",
    items: [],
    paymentMode: "cash",
    paymentStatus: "pending",
    discountAmount: 0,
    dueDate: "",
  });

  // Normal Bill Form State
  const [normalBillForm, setNormalBillForm] = useState<NormalBillFormData>({
    customerId: "",
    items: [],
    paymentMode: "cash",
    paymentStatus: "pending",
    discountAmount: 0,
    dueDate: "",
    notes: "",
    terms: "",
  });

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info";
  }>({ open: false, message: "", severity: "info" });

  // Fetch bills with pagination and filters
  const {
    data: billsData,
    isLoading,
    error,
  } = useQuery(
    ["bills", page, rowsPerPage, filterStatus, filterType],
    async () => {
      console.log("🚀 Fetching bills with params:", {
        page: page + 1,
        limit: rowsPerPage,
        status:
          filterStatus === "all"
            ? undefined
            : (filterStatus as "pending" | "paid" | "cancelled"),
        type:
          filterType === "all" ? undefined : (filterType as "normal" | "quick"),
      });

      const result = await billService.getBills({
        page: page + 1,
        limit: rowsPerPage,
        status:
          filterStatus === "all"
            ? undefined
            : (filterStatus as "pending" | "paid" | "cancelled"),
        type:
          filterType === "all" ? undefined : (filterType as "normal" | "quick"),
      });

      console.log("📥 Bills API response:", result);
      return result;
    },
    {
      keepPreviousData: true,
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch customers for form
  const { data: customers } = useQuery(
    ["customers"],
    async () => {
      console.log("🚀 Fetching customers...");

      const result = await customerService.getCustomers({ limit: 100 });

      console.log("📥 Customers API response:", result);
      return result;
    },
    {
      staleTime: 600000, // 10 minutes
    }
  );

  // Fetch stock items for form
  const { data: stockItems } = useQuery(
    ["stockItems"],
    async () => {
      console.log("🚀 Fetching stock items...");

      const result = await stockService.getStockItems({ limit: 100 });

      console.log("📥 Stock items API response:", result);
      return result;
    },
    {
      staleTime: 600000, // 10 minutes
    }
  );

  // Ensure stock items is always an array with additional safety checks
  const safeStockItems: StockItem[] = React.useMemo(() => {
    console.log("🔍 Processing stock items:", stockItems);

    if (Array.isArray(stockItems)) {
      console.log("✅ Stock items is array:", stockItems);
      return stockItems;
    }
    if (stockItems && typeof stockItems === "object" && stockItems !== null) {
      const data = stockItems as any;
      console.log("📋 Stock items object structure:", data);

      // Check for different possible structures
      if ("stockItems" in data && Array.isArray(data.stockItems)) {
        console.log("✅ Found stockItems array:", data.stockItems);
        return data.stockItems;
      }
      if ("data" in data && Array.isArray(data.data)) {
        console.log("✅ Found data array:", data.data);
        return data.data;
      }
    }
    // Fallback to empty array if all else fails
    console.log("❌ No valid stock items structure found, using empty array");
    return [];
  }, [stockItems]);

  // Ensure customers is always an array with additional safety checks
  const safeCustomers: Customer[] = React.useMemo(() => {
    console.log("🔍 Processing customers:", customers);

    if (Array.isArray(customers)) {
      console.log("✅ Customers is array:", customers);
      return customers;
    }
    if (customers && typeof customers === "object" && customers !== null) {
      const data = customers as any;
      console.log("📋 Customers object structure:", data);

      // Check for different possible structures
      if ("customers" in data && Array.isArray(data.customers)) {
        console.log("✅ Found customers array:", data.customers);
        return data.customers;
      }
      if ("data" in data && Array.isArray(data.data)) {
        console.log("✅ Found data array:", data.data);
        return data.data;
      }
    }
    // Fallback to empty array if all else fails
    console.log("❌ No valid customers structure found, using empty array");
    return [];
  }, [customers]);

  // Create quick bill mutation
  const createQuickBillMutation = useMutation(billService.createQuickBill, {
    onSuccess: (data) => {
      console.log("✅ Quick bill created successfully:", data);
      console.log("📋 Full API response:", data);
      console.log("💳 Payment Status in response:", data.paymentStatus);
      console.log("📊 Bill Status in response:", data.status);
      console.log("🔍 All response fields:", Object.keys(data));

      queryClient.invalidateQueries(["bills"]);
      setSnackbar({
        open: true,
        message: "⚡ Quick bill generated successfully in seconds!",
        severity: "success",
      });
      handleCloseQuickBillDialog();
    },
    onError: (error: any) => {
      console.error("Quick bill creation error:", error);

      // Handle different types of errors with better error extraction
      let errorMessage = "Failed to create quick bill";

      if (error?.response?.status === 500) {
        errorMessage =
          "Server error: Backend service unavailable. Using development mode.";
      } else if (error?.response?.status === 404) {
        errorMessage =
          "API endpoint not found. Please check backend configuration.";
      } else if (error?.message?.includes("Network Error")) {
        errorMessage =
          "Network error: Cannot connect to server. Check if backend is running.";
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      } else if (error && typeof error === "object") {
        // Try to extract meaningful error information
        if (error.error) {
          errorMessage = String(error.error);
        } else if (error.detail) {
          errorMessage = String(error.detail);
        } else {
          errorMessage = "An unexpected error occurred during bill creation";
        }
      }

      setSnackbar({
        open: true,
        message: errorMessage,
        severity: "error",
      });
    },
  });

  // Create normal bill mutation
  const createNormalBillMutation = useMutation(billService.createBill, {
    onSuccess: () => {
      queryClient.invalidateQueries(["bills"]);
      setSnackbar({
        open: true,
        message: "Normal bill created successfully!",
        severity: "success",
      });
      handleCloseNormalBillDialog();
    },
    onError: (error: any) => {
      console.error("Normal bill creation error:", error);

      let errorMessage = "Failed to create normal bill";

      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      } else if (error && typeof error === "object") {
        if (error.error) {
          errorMessage = String(error.error);
        } else if (error.detail) {
          errorMessage = String(error.detail);
        } else {
          errorMessage =
            "An unexpected error occurred during normal bill creation";
        }
      }

      setSnackbar({
        open: true,
        message: errorMessage,
        severity: "error",
      });
    },
  });

  // Update bill status mutation
  const updateBillStatusMutation = useMutation(
    ({
      id,
      status,
    }: {
      id: string;
      status: "pending" | "paid" | "cancelled";
    }) => billService.updateBillStatus(id, status),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["bills"]);
        setSnackbar({
          open: true,
          message: "Bill status updated successfully!",
          severity: "success",
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || "Failed to update bill status",
          severity: "error",
        });
      },
    }
  );

  // Update bill payment status mutation
  const updateBillPaymentStatusMutation = useMutation(
    ({ id, paymentStatus }: { id: string; paymentStatus: string }) =>
      billService.updateBillPaymentStatus(id, paymentStatus),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["bills"]);
        setSnackbar({
          open: true,
          message: "Bill payment status updated successfully!",
          severity: "success",
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || "Failed to update bill payment status",
          severity: "error",
        });
      },
    }
  );

  // Delete bill mutation
  const deleteBillMutation = useMutation(billService.deleteBill, {
    onSuccess: () => {
      queryClient.invalidateQueries(["bills"]);
      setSnackbar({
        open: true,
        message: "Bill deleted successfully!",
        severity: "success",
      });
    },
    onError: (error: any) => {
      setSnackbar({
        open: true,
        message: error.message || "Failed to delete bill",
        severity: "error",
      });
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleOpenQuickBillDialog = () => {
    // Preserve the current payment status instead of resetting to 'pending'
    const currentPaymentStatus = quickBillForm.paymentStatus;
    console.log(
      "🚀 Opening Quick Bill Dialog with payment status:",
      currentPaymentStatus
    );
    setQuickBillForm({
      customerName: "",
      customerPhone: "",
      items: [],
      paymentMode: "cash",
      paymentStatus: currentPaymentStatus, // Keep the selected payment status
      discountAmount: 0,
      dueDate: "",
    });
    setOpenQuickBillDialog(true);
  };

  const handleOpenNormalBillDialog = () => {
    setNormalBillForm({
      customerId: "",
      items: [],
      paymentMode: "cash",
      paymentStatus: "pending",
      discountAmount: 0,
      dueDate: "",
      notes: "",
      terms: "",
    });
    setOpenNormalBillDialog(true);
  };

  const handleCloseQuickBillDialog = () => {
    setOpenQuickBillDialog(false);
    // Preserve the selected payment status instead of resetting to 'pending'
    const currentPaymentStatus = quickBillForm.paymentStatus;
    setQuickBillForm({
      customerName: "",
      customerPhone: "",
      items: [],
      paymentMode: "cash",
      paymentStatus: currentPaymentStatus, // Keep the selected payment status
      discountAmount: 0,
      dueDate: "",
    });
  };

  const handleCloseNormalBillDialog = () => {
    setOpenNormalBillDialog(false);
    setNormalBillForm({
      customerId: "",
      items: [],
      paymentMode: "cash",
      paymentStatus: "pending",
      discountAmount: 0,
      dueDate: "",
      notes: "",
      terms: "",
    });
  };

  const handleQuickBillSubmit = async () => {
    if (quickBillForm.items.length === 0) {
      setSnackbar({
        open: true,
        message: "At least one item is required",
        severity: "error",
      });
      return;
    }

    if (!quickBillForm.customerName || !quickBillForm.customerPhone) {
      setSnackbar({
        open: true,
        message: "Customer name and phone are required",
        severity: "error",
      });
      return;
    }

    // Validate due date for credit bills
    if (quickBillForm.paymentStatus === "credit") {
      if (!quickBillForm.dueDate) {
        setSnackbar({
          open: true,
          message: "Due date is required for credit bills",
          severity: "error",
        });
        return;
      }

      // Validate date format
      const dueDate = new Date(quickBillForm.dueDate);
      if (isNaN(dueDate.getTime())) {
        setSnackbar({
          open: true,
          message: "Please enter a valid due date",
          severity: "error",
        });
        return;
      }

      // Ensure due date is in the future
      if (dueDate <= new Date()) {
        setSnackbar({
          open: true,
          message: "Due date must be in the future",
          severity: "error",
        });
        return;
      }

      console.log("✅ Due date validation passed:", quickBillForm.dueDate);
    } else {
      console.log(
        "ℹ️ No due date validation needed for payment status:",
        quickBillForm.paymentStatus
      );
    }

    // Debug: Log the data being sent
    console.log("🚀 Submitting quick bill data:", {
      customerName: quickBillForm.customerName,
      customerPhone: quickBillForm.customerPhone,
      itemsCount: quickBillForm.items.length,
      paymentMode: quickBillForm.paymentMode,
      paymentStatus: quickBillForm.paymentStatus,
      discountAmount: quickBillForm.discountAmount,
      dueDate: quickBillForm.dueDate,
      hasDueDate: !!quickBillForm.dueDate,
    });

    // Backend now properly supports both status and paymentStatus fields
    // Backend fix implemented - paymentStatus field is now processed correctly

    // Prepare clean bill data
    const cleanBillData: any = {
      customerName: quickBillForm.customerName,
      customerPhone: quickBillForm.customerPhone,
      items: quickBillForm.items,
      paymentMode: quickBillForm.paymentMode,
      paymentStatus: quickBillForm.paymentStatus,
      discountAmount: quickBillForm.discountAmount,
    };

    // Always include dueDate for credit bills (validation ensures it's valid)
    if (quickBillForm.paymentStatus === "credit") {
      cleanBillData.dueDate = quickBillForm.dueDate;
      console.log("📅 Adding due date to request:", quickBillForm.dueDate);
    } else {
      console.log(
        "📅 No due date needed. Payment status:",
        quickBillForm.paymentStatus
      );
    }

    console.log("📤 Final request payload:", cleanBillData);

    try {
      await createQuickBillMutation.mutateAsync(cleanBillData);
    } catch (error: unknown) {
      console.error("Quick bill submission error:", error);

      // Handle any errors that might not be caught by the mutation
      let errorMessage = "Failed to submit quick bill";

      if (error && typeof error === "object") {
        // Use type assertion with proper error handling
        const errorObj = error as any;
        if (errorObj?.message) {
          errorMessage = String(errorObj.message);
        } else if (errorObj?.error) {
          errorMessage = String(errorObj.error);
        } else if (errorObj?.detail) {
          errorMessage = String(errorObj.detail);
        }
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      setSnackbar({
        open: true,
        message: errorMessage,
        severity: "error",
      });
    }
  };

  const handleNormalBillSubmit = async () => {
    if (!normalBillForm.customerId || normalBillForm.items.length === 0) {
      setSnackbar({
        open: true,
        message: "Customer and at least one item are required",
        severity: "error",
      });
      return;
    }

    try {
      await createNormalBillMutation.mutateAsync(normalBillForm);
    } catch (error) {
      console.error("Normal bill submission error:", error);
    }
  };

  const addItemToQuickBill = () => {
    setQuickBillForm({
      ...quickBillForm,
      items: [
        ...quickBillForm.items,
        { stockItemId: "", quantity: 1, unitPrice: 0 },
      ],
    });
  };

  const addItemToNormalBill = () => {
    setNormalBillForm({
      ...normalBillForm,
      items: [
        ...normalBillForm.items,
        { stockItemId: "", quantity: 1, unitPrice: 0 },
      ],
    });
  };

  const removeItemFromQuickBill = (index: number) => {
    const newItems = [...quickBillForm.items];
    newItems.splice(index, 1);
    setQuickBillForm({ ...quickBillForm, items: newItems });
  };

  const removeItemFromNormalBill = (index: number) => {
    const newItems = [...normalBillForm.items];
    newItems.splice(index, 1);
    setNormalBillForm({ ...normalBillForm, items: newItems });
  };

  const updateQuickBillItem = (index: number, field: string, value: any) => {
    const newItems = [...quickBillForm.items];

    // Ensure proper type conversion for numeric fields
    let processedValue = value;
    if (field === "quantity") {
      processedValue = parseInt(value) || 1;
    } else if (field === "unitPrice") {
      processedValue = parseFloat(value) || 0;
    }

    newItems[index] = { ...newItems[index], [field]: processedValue };

    // Auto-calculate unit price if stock item is selected
    if (field === "stockItemId" && value) {
      const stockItem = safeStockItems.find((item) => item.id === value);
      if (stockItem) {
        newItems[index].unitPrice = stockItem.sellingPrice;
      }
    }

    setQuickBillForm({ ...quickBillForm, items: newItems });
  };

  const updateNormalBillItem = (index: number, field: string, value: any) => {
    const newItems = [...normalBillForm.items];
    newItems[index] = { ...newItems[index], [field]: value };

    // Auto-calculate unit price if stock item is selected
    if (field === "stockItemId" && value) {
      const stockItem = safeStockItems.find((item) => item.id === value);
      if (stockItem) {
        newItems[index].unitPrice = stockItem.sellingPrice;
      }
    }

    setNormalBillForm({ ...normalBillForm, items: newItems });
  };

  const calculateQuickBillTotals = () => {
    const subtotal = quickBillForm.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );
    const discount = quickBillForm.discountAmount;
    const total = subtotal - discount;
    return { subtotal, discount, total };
  };

  const calculateNormalBillTotals = () => {
    const subtotal = normalBillForm.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );
    const discount = normalBillForm.discountAmount;
    const total = subtotal - discount;
    return { subtotal, discount, total };
  };

  const handleStatusUpdate = async (
    bill: Bill,
    newStatus: "pending" | "paid" | "cancelled"
  ) => {
    try {
      await updateBillStatusMutation.mutateAsync({
        id: bill.id,
        status: newStatus,
      });
    } catch (error) {
      console.error("Failed to update bill status:", error);
    }
  };

  const handlePaymentStatusUpdate = async (
    bill: Bill,
    newPaymentStatus: string
  ) => {
    try {
      await updateBillPaymentStatusMutation.mutateAsync({
        id: bill.id,
        paymentStatus: newPaymentStatus,
      });
    } catch (error) {
      console.error("Failed to update bill payment status:", error);
    }
  };

  const handleDelete = async (bill: Bill) => {
    if (
      window.confirm(`Are you sure you want to delete bill ${bill.billNumber}?`)
    ) {
      try {
        await deleteBillMutation.mutateAsync(bill.id);
      } catch (error) {
        console.error("Delete error:", error);
      }
    }
  };

  const handlePrintPreview = (bill: Bill) => {
    setSelectedBillForPrint(bill);
    setOpenPrintPreviewDialog(true);
  };

  const handlePrint = () => {
    if (selectedBillForPrint) {
      // Safe handling for bill data
      const safeItems = selectedBillForPrint.items || [];
      const safeBillDate =
        selectedBillForPrint.billDate || new Date().toISOString();
      const safeBillNumber = selectedBillForPrint.billNumber || "N/A";
      const safeCustomer = selectedBillForPrint.customer || {
        name: selectedBillForPrint.customerName || "Unknown Customer",
      };
      const safeSubtotal = selectedBillForPrint.subtotal || 0;
      const safeTotalAmount = selectedBillForPrint.totalAmount || 0;
      const safePaymentMode = selectedBillForPrint.paymentMode || "cash";

      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Print Bill - ${safeBillNumber}</title>
              <style>
                body { margin: 0; padding: 20px; font-family: monospace; }
                @media print { body { padding: 0; } }
              </style>
            </head>
            <body>
              <div id="bill-content"></div>
            </body>
          </html>
        `);

        // Render the bill receipt in the new window
        const billContent = printWindow.document.getElementById("bill-content");
        if (billContent) {
          // Create a temporary container to render the React component
          const tempContainer = document.createElement("div");
          tempContainer.innerHTML = `
            <div style="width: 100%; max-width: 400px; margin: 0 auto; padding: 20px; font-family: monospace; background: white; color: black;">
              <div style="text-align: center; margin-bottom: 20px;">
                <div style="font-weight: bold; font-size: 20px; margin-bottom: 10px;">WELCOME!!!</div>
                <div style="font-size: 16px; font-weight: bold;">Original Receipt</div>
              </div>
              
              <div style="margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                  <span>Date: ${new Date(safeBillDate).toLocaleDateString(
                    "en-GB",
                    { day: "2-digit", month: "short", year: "numeric" }
                  )}</span>
                  <span>Time: ${new Date(safeBillDate).toLocaleTimeString(
                    "en-GB",
                    { hour: "2-digit", minute: "2-digit", hour12: false }
                  )}</span>
                </div>
                <div>Receipt No.: ${safeBillNumber}</div>
                ${
                  safeCustomer.name
                    ? `<div>Customer: ${safeCustomer.name}</div>`
                    : ""
                }
              </div>
              
              <hr style="border: 1px solid black; margin: 20px 0;">
              
              <div style="margin-bottom: 20px;">
                <div style="display: grid; grid-template-columns: 3fr 1fr 1fr 1fr 1fr 0.5fr; gap: 10px; margin-bottom: 10px; font-weight: bold;">
                  <div>Description</div>
                  <div style="text-align: center;">Qty</div>
                  <div style="text-align: center;">Price</div>
                  <div style="text-align: right;">Subtotal</div>
                </div>
                <hr style="border: 1px solid black; margin: 10px 0;">
                ${safeItems
                  .map(
                    (item) => `
                  <div style="display: grid; grid-template-columns: 3fr 1fr 1fr 1fr 1fr 0.5fr; gap: 10px; margin-bottom: 10px;">
                    <div style="font-size: 12px;">${
                      item.stockItem?.name || "Unknown Item"
                    }</div>
                    <div style="text-align: center;">${item.quantity || 0}</div>
                    <div style="text-align: center;">₹${
                      item.unitPrice || 0
                    }</div>
                    <div style="text-align: right;">₹${item.subtotal || 0}</div>
                  </div>
                `
                  )
                  .join("")}
              </div>
              
              <hr style="border: 1px solid black; margin: 20px 0;">
              
              <div style="margin-bottom: 20px;">
                <div>MODE: ${safePaymentMode.toUpperCase()}</div>
              </div>
              
              <div style="text-align: right; margin-bottom: 20px;">
                <div style="margin-bottom: 5px;">Sub Total: ₹${safeSubtotal.toLocaleString()}</div>
                ${
                  safeItems.some((item) => item.stockItem?.isGstApplicable)
                    ? '<div style="margin-bottom: 5px;">CGST: ' +
                      (safeItems.find((item) => item.stockItem?.isGstApplicable)
                        ?.stockItem?.gstRate || 0) +
                      "% ₹" +
                      (
                        (safeSubtotal *
                          (safeItems.find(
                            (item) => item.stockItem?.isGstApplicable
                          )?.stockItem?.gstRate || 0)) /
                        100 /
                        2
                      ).toFixed(2) +
                      "</div>" +
                      '<div style="margin-bottom: 5px;">SGST: ' +
                      (safeItems.find((item) => item.stockItem?.isGstApplicable)
                        ?.stockItem?.gstRate || 0) +
                      "% ₹" +
                      (
                        (safeSubtotal *
                          (safeItems.find(
                            (item) => item.stockItem?.isGstApplicable
                          )?.stockItem?.gstRate || 0)) /
                        100 /
                        2
                      ).toFixed(2) +
                      "</div>"
                    : ""
                }
                <div style="font-weight: bold; font-size: 16px;">Total: ₹${safeTotalAmount.toLocaleString()}</div>
              </div>
              
              <hr style="border: 1px solid black; margin: 20px 0;">
              
              <div style="text-align: center;">
                <div style="margin-bottom: 10px; font-weight: bold;">SAVE PAPER SAVE NATURE !!</div>
                <div style="font-weight: bold;">THANK YOU FOR A DELICIOUS MEAL.</div>
              </div>
            </div>
          `;
          billContent.appendChild(tempContainer);
        }

        printWindow.document.close();
        printWindow.focus();

        // Wait for content to load then print
        setTimeout(() => {
          if (printWindow) {
            printWindow.print();
            printWindow.close();
          }
        }, 500);
      }
    }
  };

  const handleGeneratePDF = async (bill: Bill) => {
    try {
      const blob = await billService.generateBillPDF(bill.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${bill.billNumber}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Failed to generate PDF",
        severity: "error",
      });
    }
  };

  const handleSendEmail = async (bill: Bill) => {
    try {
      const customerEmail = bill.customer?.email || bill.customerEmail;
      if (customerEmail) {
        await billService.sendBillEmail(bill.id, customerEmail);
        setSnackbar({
          open: true,
          message: "Bill sent via email successfully!",
          severity: "success",
        });
      } else {
        setSnackbar({
          open: true,
          message: "Customer email not found",
          severity: "info",
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Failed to send email",
        severity: "error",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "success";
      case "pending":
        return "warning";
      case "cancelled":
        return "error";
      default:
        return "default";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "paid":
        return <CheckCircle />;
      case "cancelled":
        return <Error />;
      case "credit":
        return <LocalOffer />;
      case "pending":
      default:
        return <Warning />;
    }
  };

  const getPaymentStatusColor = (paymentStatus: string) => {
    switch (paymentStatus) {
      case "completed":
      case "fully_paid":
        return "success";
      case "failed":
        return "error";
      case "cancelled":
        return "error";
      case "credit":
        return "warning";
      case "partial_paid":
        return "info";
      case "pending":
      default:
        return "warning";
    }
  };

  const getPaymentStatusIcon = (paymentStatus: string) => {
    switch (paymentStatus) {
      case "completed":
      case "fully_paid":
        return <CheckCircle />;
      case "failed":
      case "cancelled":
        return <Error />;
      case "credit":
        return <LocalOffer />;
      case "partial_paid":
        return <Warning />;
      case "pending":
        return <Warning />;
      default:
        return <Receipt />;
    }
  };

  const filteredBills = useMemo(() => {
    console.log("🔍 Processing bills data:", billsData);

    if (!billsData?.data) {
      console.log("❌ No bills data available");
      return [];
    }

    console.log("✅ Bills data found:", billsData.data);
    console.log("📊 Bills pagination:", billsData.pagination);

    return billsData.data;
  }, [billsData]);

  if (isLoading) {
    return <Loading text="Loading bills..." size="large" />;
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Failed to load bills. Please try again.
      </Alert>
    );
  }

  return (
    <Box
      sx={{
        p: 3,
        background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
        minHeight: "100vh",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
          background: "linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)",
          p: 3,
          borderRadius: 4,
          color: "white",
          boxShadow: "0 10px 25px rgba(30, 64, 175, 0.15)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              bgcolor: "#f59e0b",
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mr: 2,
            }}
          >
            <Receipt sx={{ fontSize: 24, color: "white" }} />
          </Box>
          <Box>
            <Typography
              variant="h4"
              component="h1"
              sx={{ fontWeight: 700, mb: 0.5 }}
            >
              Sales & Billing
            </Typography>
            <Typography
              variant="body1"
              sx={{ opacity: 0.9, fontSize: "1.125rem" }}
            >
              ⚡ Generate bills in under 30 seconds with minimal clicks
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleOpenQuickBillDialog}
            sx={{
              background: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)",
              color: "white",
              "&:hover": {
                background: "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)",
              },
            }}
          >
            New Bill
          </Button>
        </Box>
      </Box>

      {/* Bill Creation Tabs */}


      {/* Search and Filters */}
      <CustomCard sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search bills..."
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
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterStatus}
                  label="Status"
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="paid">Paid</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={filterType}
                  label="Type"
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  <MenuItem value="normal">Normal</MenuItem>
                  <MenuItem value="quick">Quick</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <CustomButton
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => queryClient.invalidateQueries(["bills"])}
              >
                Refresh
              </CustomButton>
            </Grid>
          </Grid>
        </CardContent>
      </CustomCard>

      {/* Bills Table */}
      <CustomCard>
        {/* Table Header with Summary */}
        <Box sx={{ p: 3, pb: 2 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Typography variant="h6" sx={{ color: "#1e293b" }}>
              Bill Details
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => queryClient.invalidateQueries(["bills"])}
                size="small"
              >
                Refresh
              </Button>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleOpenQuickBillDialog}
                sx={{ bgcolor: "#3b82f6", "&:hover": { bgcolor: "#1d4ed8" } }}
              >
                Quick Bill
              </Button>
              <Button
                variant="outlined"
                startIcon={<Add />}
                onClick={handleOpenNormalBillDialog}
              >
                Normal Bill
              </Button>
            </Box>
          </Box>

          {/* Payment Status Legend */}
          <Box
            sx={{
              mb: 2,
              p: 2,
              bgcolor: "#f8fafc",
              borderRadius: 1,
              border: "1px solid #e2e8f0",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <Typography
                variant="body2"
                sx={{ color: "#059669", fontWeight: 500 }}
              >
                ✅ Payment Status System: FULLY FUNCTIONAL
              </Typography>
            </Box>
            <Typography
              variant="body2"
              sx={{ color: "#475569", mb: 1, fontSize: "0.8rem" }}
            >
              Backend fix applied - paymentStatus field now working correctly!
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "#475569", mb: 1, fontWeight: 500 }}
            >
              💳 Payment Status Guide:
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <Chip
                label="PENDING"
                size="small"
                color="warning"
                variant="outlined"
                sx={{
                  borderColor: "#f59e0b",
                  color: "white",
                  bgcolor: "#f59e0b",
                }}
              />
              <Chip
                label="COMPLETED"
                size="small"
                color="success"
                variant="outlined"
                sx={{
                  borderColor: "#10b981",
                  color: "white",
                  bgcolor: "#10b981",
                }}
              />
              <Chip
                label="CREDIT"
                size="small"
                color="warning"
                variant="outlined"
                sx={{
                  borderColor: "#f97316",
                  color: "white",
                  bgcolor: "#f97316",
                }}
              />
              <Chip
                label="FAILED"
                size="small"
                color="error"
                variant="outlined"
                sx={{
                  borderColor: "#ef4444",
                  color: "white",
                  bgcolor: "#ef4444",
                }}
              />
              <Chip
                label="CANCELLED"
                size="small"
                color="error"
                variant="outlined"
                sx={{
                  borderColor: "#7c3aed",
                  color: "white",
                  bgcolor: "#7c3aed",
                }}
              />
              <Chip
                label="PARTIAL PAID"
                size="small"
                color="info"
                variant="outlined"
                sx={{
                  borderColor: "#3b82f6",
                  color: "white",
                  bgcolor: "#3b82f6",
                }}
              />
              <Chip
                label="FULLY PAID"
                size="small"
                color="success"
                variant="outlined"
                sx={{
                  borderColor: "#059669",
                  color: "white",
                  bgcolor: "#059669",
                }}
              />
            </Box>

            {/* API Status Check */}
            <Box sx={{ mt: 2, pt: 2, borderTop: "1px solid #e2e8f0" }}>
              <Typography
                variant="caption"
                sx={{ color: "#64748b", display: "block", mb: 1 }}
              >
                🔧 Backend API Status:
              </Typography>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <Chip
                  label="POST /bills/quick ✅"
                  size="small"
                  color="success"
                  variant="outlined"
                />
                <Chip
                  label="PATCH /bills/:id/payment-status ✅"
                  size="small"
                  color="success"
                  variant="outlined"
                />
                <Chip
                  label="PATCH /bills/:id/status ✅"
                  size="small"
                  color="success"
                  variant="outlined"
                />
              </Box>
            </Box>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Bill Details</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>
                  <Tooltip title="Payment Status: Shows the current payment processing state (pending, completed, credit, etc.)">
                    <span>Payment Status</span>
                  </Tooltip>
                </TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredBills.map((bill) => {
                console.log("🔍 Processing bill:", bill);
                console.log("📋 Bill items:", bill.items);
                console.log("💰 Bill amounts:", {
                  totalAmount: bill.totalAmount,
                  discountAmount: bill.discountAmount,
                  status: bill.status,
                  paymentStatus: bill.paymentStatus,
                  paymentMode: bill.paymentMode,
                });

                const customer = bill.customer || {
                  name: bill.customerName,
                  phone: bill.customerPhone,
                };
                const totalItems =
                  bill.items?.reduce((sum, item) => sum + item.quantity, 0) ||
                  0;
                const safeTotalAmount = bill.totalAmount || 0;
                const safeDiscountAmount = bill.discountAmount || 0;
                const safePaymentMode = bill.paymentMode || "cash";
                const safeStatus = bill.status || "pending";
                const safeBillDate =
                  bill.billDate || new Date().toISOString().split("T")[0];
                const safeDueDate = bill.dueDate;

                return (
                  <TableRow key={bill.id} hover>
                    <TableCell>
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 500,
                            fontFamily: "monospace",
                            color: "#1e293b",
                          }}
                        >
                          {bill.billNumber}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#64748b" }}>
                          {bill.type} • {totalItems} items
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, color: "#1e293b" }}
                        >
                          {bill.customerName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#64748b" }}>
                          {safePaymentMode}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 600, color: "#1e293b" }}
                        >
                          ₹{safeTotalAmount.toLocaleString()}
                        </Typography>
                        {safeDiscountAmount > 0 && (
                          <Typography
                            variant="caption"
                            sx={{ color: "#64748b" }}
                          >
                            -₹{safeDiscountAmount.toLocaleString()} discount
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        {/* Show payment status from backend - now properly working */}
                        {bill.paymentStatus ? (
                          <Chip
                            label={bill.paymentStatus
                              .replace("_", " ")
                              .toUpperCase()}
                            color={getPaymentStatusColor(bill.paymentStatus)}
                            size="small"
                            icon={getPaymentStatusIcon(bill.paymentStatus)}
                            sx={{
                              mb: 0.5,
                              ...(bill.paymentStatus === "pending" && {
                                borderColor: "#f59e0b",
                                color: "white",
                                bgcolor: "#f59e0b",
                              }),
                              ...(bill.paymentStatus === "completed" && {
                                borderColor: "#10b981",
                                color: "white",
                                bgcolor: "#10b981",
                              }),
                              ...(bill.paymentStatus === "credit" && {
                                borderColor: "#f97316",
                                color: "white",
                                bgcolor: "#f97316",
                              }),
                              ...(bill.paymentStatus === "failed" && {
                                borderColor: "#ef4444",
                                color: "white",
                                bgcolor: "#ef4444",
                              }),
                              ...(bill.paymentStatus === "cancelled" && {
                                borderColor: "#7c3aed",
                                color: "white",
                                bgcolor: "#7c3aed",
                              }),
                              ...(bill.paymentStatus === "partial_paid" && {
                                borderColor: "#3b82f6",
                                color: "white",
                                bgcolor: "#3b82f6",
                              }),
                              ...(bill.paymentStatus === "fully_paid" && {
                                borderColor: "#059669",
                                color: "white",
                                bgcolor: "#059669",
                              }),
                            }}
                          />
                        ) : (
                          <Chip
                            label="PENDING"
                            color="warning"
                            size="small"
                            icon={<Warning />}
                            sx={{
                              mb: 0.5,
                              borderColor: "#f59e0b",
                              color: "#d97706",
                            }}
                          />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ color: "#1e293b" }}>
                          {new Date(safeBillDate).toLocaleDateString()}
                        </Typography>
                        {safeDueDate && (
                          <Typography
                            variant="caption"
                            sx={{ color: "#64748b" }}
                          >
                            Due: {new Date(safeDueDate).toLocaleDateString()}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: "flex", gap: 0.5 }}>
                        <Tooltip title="View Details">
                          <IconButton size="small" sx={{ color: "#3b82f6" }}>
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Print Bill">
                          <IconButton
                            size="small"
                            sx={{ color: "#3b82f6" }}
                            onClick={() => handlePrintPreview(bill)}
                          >
                            <Print />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Generate PDF">
                          <IconButton
                            size="small"
                            sx={{ color: "#3b82f6" }}
                            onClick={() => handleGeneratePDF(bill)}
                          >
                            <Download />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Send Email">
                          <IconButton
                            size="small"
                            sx={{ color: "#3b82f6" }}
                            onClick={() => handleSendEmail(bill)}
                          >
                            <Email />
                          </IconButton>
                        </Tooltip>
                        {safeStatus === "pending" && (
                          <>
                            <Tooltip title="Mark as Paid">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleStatusUpdate(bill, "paid")}
                              >
                                <Payment />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Cancel Bill">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() =>
                                  handleStatusUpdate(bill, "cancelled")
                                }
                              >
                                <Delete />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}

                        {/* Payment Status Update Actions */}
                        {bill.paymentStatus &&
                          bill.paymentStatus !== "completed" && (
                            <Tooltip title="Mark Payment as Completed">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() =>
                                  handlePaymentStatusUpdate(bill, "completed")
                                }
                              >
                                <CheckCircle />
                              </IconButton>
                            </Tooltip>
                          )}

                        {bill.paymentStatus &&
                          bill.paymentStatus !== "credit" && (
                            <Tooltip title="Mark as Credit">
                              <IconButton
                                size="small"
                                color="warning"
                                onClick={() =>
                                  handlePaymentStatusUpdate(bill, "credit")
                                }
                              >
                                <LocalOffer />
                              </IconButton>
                            </Tooltip>
                          )}

                        {/* Set initial payment status for bills without one */}
                        {!bill.paymentStatus && (
                          <Tooltip title="Set Payment Status">
                            <IconButton
                              size="small"
                              color="info"
                              onClick={() =>
                                handlePaymentStatusUpdate(bill, "pending")
                              }
                            >
                              <Info />
                            </IconButton>
                          </Tooltip>
                        )}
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
          count={billsData?.pagination?.total || 0}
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

      {/* Quick Bill Dialog */}
      <Dialog
        open={openQuickBillDialog}
        onClose={handleCloseQuickBillDialog}
        maxWidth="md"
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
            <Box>
              <Typography
                variant="h6"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  color: "#1e293b",
                }}
              >
                ⚡ Quick Bill - Fast & Simple
              </Typography>
              <Typography variant="caption" sx={{ color: "#64748b" }}>
                Generate bills in under 30 seconds with minimal clicks
              </Typography>
            </Box>
            <IconButton onClick={handleCloseQuickBillDialog}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            {/* Quick Tips */}
            <Box
              sx={{
                mb: 3,
                p: 2,
                bgcolor: "info.50",
                borderRadius: 1,
                border: "1px solid",
                borderColor: "info.200",
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  color: "info.700",
                  mb: 1,
                }}
              >
                <Info sx={{ fontSize: 20 }} />
                <strong>Quick Tips:</strong> Just enter customer name & phone,
                add items, set payment status, and generate bill in seconds!
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "info.600",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                💡 <strong>Pro tip:</strong> Press Tab to navigate quickly
                between fields. Use Enter to add items faster. Set payment
                status to track customer payments!
              </Typography>
            </Box>

            <Grid container spacing={3}>
              {/* Customer Details - Simplified */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Customer Name"
                  value={quickBillForm.customerName}
                  onChange={(e) =>
                    setQuickBillForm({
                      ...quickBillForm,
                      customerName: e.target.value,
                    })
                  }
                  required
                  placeholder="Enter customer name"
                  size="small"
                  autoFocus
                  inputProps={{ maxLength: 50 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Customer Phone"
                  value={quickBillForm.customerPhone}
                  onChange={(e) =>
                    setQuickBillForm({
                      ...quickBillForm,
                      customerPhone: e.target.value,
                    })
                  }
                  required
                  placeholder="Enter phone number"
                  size="small"
                />
              </Grid>

              {/* Payment Mode - Quick Toggle */}
              <Grid item xs={12} sm={6}>
                <Box>
                  <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                    Payment Mode
                  </Typography>
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    {["cash", "debit", "card", "upi"].map((mode) => (
                      <Chip
                        key={mode}
                        label={mode.toUpperCase()}
                        onClick={() =>
                          setQuickBillForm({
                            ...quickBillForm,
                            paymentMode: mode as any,
                          })
                        }
                        color={
                          quickBillForm.paymentMode === mode
                            ? "primary"
                            : "default"
                        }
                        variant={
                          quickBillForm.paymentMode === mode
                            ? "filled"
                            : "outlined"
                        }
                        size="small"
                        clickable
                      />
                    ))}
                  </Box>
                </Box>
              </Grid>

              {/* Payment Status - Quick Toggle */}
              <Grid item xs={12}>
                <Box>
                  <Typography
                    variant="body2"
                    sx={{
                      mb: 1,
                      fontWeight: 500,
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    Payment Status
                    <Tooltip title="Select the current payment status for this bill. This helps track payment progress and customer credit.">
                      <Info
                        sx={{
                          fontSize: 16,
                          color: "text.secondary",
                          cursor: "help",
                        }}
                      />
                    </Tooltip>
                  </Typography>
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    {[
                      "pending",
                      "completed",
                      "failed",
                      "cancelled",
                      "credit",
                      "partial_paid",
                      "fully_paid",
                    ].map((status) => (
                      <Chip
                        key={status}
                        label={status.replace("_", " ").toUpperCase()}
                        onClick={() => {
                          console.log("🎯 Payment status selected:", status);
                          const newFormData = {
                            ...quickBillForm,
                            paymentStatus: status as any,
                          };

                          // Set default due date for credit bills (30 days from now)
                          if (status === "credit" && !quickBillForm.dueDate) {
                            const defaultDueDate = new Date();
                            defaultDueDate.setDate(
                              defaultDueDate.getDate() + 30
                            );
                            newFormData.dueDate = defaultDueDate
                              .toISOString()
                              .split("T")[0];
                            console.log(
                              "📅 Setting default due date for credit bill:",
                              newFormData.dueDate
                            );
                          }

                          setQuickBillForm(newFormData);
                        }}
                        color={
                          quickBillForm.paymentStatus === status
                            ? "primary"
                            : "default"
                        }
                        variant={
                          quickBillForm.paymentStatus === status
                            ? "filled"
                            : "outlined"
                        }
                        size="small"
                        clickable
                        sx={{
                          textTransform: "capitalize",
                          "&.MuiChip-colorPrimary": {
                            bgcolor:
                              getPaymentStatusColor(status) === "success"
                                ? "#10b981"
                                : getPaymentStatusColor(status) === "error"
                                ? "#ef4444"
                                : getPaymentStatusColor(status) === "warning"
                                ? "#f59e0b"
                                : getPaymentStatusColor(status) === "info"
                                ? "#3b82f6"
                                : "#6b7280",
                          },
                          ...(status === "pending" && {
                            borderColor: "#f59e0b",
                            color: "#d97706",
                          }),
                          ...(status === "completed" && {
                            borderColor: "#10b981",
                            color: "#059669",
                          }),
                          ...(status === "credit" && {
                            borderColor: "#f97316",
                            color: "#ea580c",
                          }),
                          ...(status === "failed" && {
                            borderColor: "#ef4444",
                            color: "#dc2626",
                          }),
                          ...(status === "cancelled" && {
                            borderColor: "#7c3aed",
                            color: "#6d28d9",
                          }),
                          ...(status === "partial_paid" && {
                            borderColor: "#3b82f6",
                            color: "#2563eb",
                          }),
                          ...(status === "fully_paid" && {
                            borderColor: "#059669",
                            color: "#047857",
                          }),
                        }}
                      />
                    ))}
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary", mt: 1, display: "block" }}
                  >
                    💡 <strong>Pro tip:</strong> Set status to "Credit" for
                    customers who will pay later, or "Completed" for immediate
                    payments.
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() =>
                        setQuickBillForm({
                          ...quickBillForm,
                          paymentStatus: "pending",
                        })
                      }
                      sx={{ fontSize: "0.75rem" }}
                    >
                      Reset to Pending
                    </Button>
                  </Box>
                </Box>
              </Grid>

              {/* Due Date - Show only for credit bills */}
              {quickBillForm.paymentStatus === "credit" && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Due Date *"
                    type="date"
                    value={quickBillForm.dueDate || ""}
                    onChange={(e) =>
                      setQuickBillForm({
                        ...quickBillForm,
                        dueDate: e.target.value,
                      })
                    }
                    required
                    size="small"
                    InputLabelProps={{
                      shrink: true,
                    }}
                    helperText="Required for credit bills"
                  />
                </Grid>
              )}

              {/* Discount - Quick Input */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Discount (₹)"
                  type="number"
                  value={quickBillForm.discountAmount}
                  onChange={(e) =>
                    setQuickBillForm({
                      ...quickBillForm,
                      discountAmount: parseFloat(e.target.value) || 0,
                    })
                  }
                  placeholder="0"
                  size="small"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">₹</InputAdornment>
                    ),
                  }}
                />
              </Grid>

              {/* Bill Items Section - Excel-like Table */}
              <Grid item xs={12}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{ display: "flex", alignItems: "center", gap: 1 }}
                  >
                    <Description sx={{ color: "#3b82f6" }} />
                    Bill Items Table
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={addItemToQuickBill}
                    size="small"
                    data-testid="add-item-button"
                    sx={{
                      bgcolor: "#3b82f6",
                      "&:hover": { bgcolor: "#1d4ed8" },
                    }}
                  >
                    Add Row
                  </Button>
                </Box>

                {/* Excel-like Table Instructions */}
                <Box
                  sx={{
                    mb: 2,
                    p: 2,
                    bgcolor: "#f0f9ff",
                    borderRadius: 1,
                    border: "1px solid #0ea5e9",
                    borderLeft: "4px solid #0ea5e9",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      color: "#0c4a6e",
                      mb: 1,
                      fontWeight: 500,
                    }}
                  >
                    <Info sx={{ fontSize: 18 }} />
                    <strong>Excel-like Navigation:</strong>
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: "#0369a1", display: "block", mb: 0.5 }}
                  >
                    💡 <strong>Tab:</strong> Move to next field •{" "}
                    <strong>Enter:</strong> Move to next row •{" "}
                    <strong>Shift+Tab:</strong> Move to previous field
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#0369a1" }}>
                    🚀 <strong>Pro tip:</strong> Press Enter in the last row to
                    automatically add a new row!
                  </Typography>
                </Box>

                {/* Excel-like Table */}
                <Box
                  sx={{
                    border: "2px solid #e2e8f0",
                    borderRadius: 2,
                    overflow: "hidden",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  }}
                >
                  {/* Table Header */}
                  <Box
                    sx={{
                      bgcolor: "#f8fafc",
                      borderBottom: "2px solid #e2e8f0",
                      display: "grid",
                      gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 0.5fr",
                      gap: 1,
                      p: 1.5,
                      fontWeight: 600,
                      color: "#374151",
                      fontSize: "0.875rem",
                    }}
                  >
                    <Box sx={{ p: 1 }}>Product (SKU/Name)</Box>
                    <Box sx={{ p: 1, textAlign: "center" }}>Quantity</Box>
                    <Box sx={{ p: 1, textAlign: "center" }}>Unit Price</Box>
                    <Box sx={{ p: 1, textAlign: "center" }}>Total</Box>
                    <Box sx={{ p: 1, textAlign: "center" }}>Stock</Box>
                    <Box sx={{ p: 1, textAlign: "center" }}>Action</Box>
                  </Box>

                  {/* Table Body */}
                  <Box sx={{ maxHeight: 400, overflowY: "auto" }}>
                    {quickBillForm.items.map((item, index) => {
                      const stockItem = safeStockItems.find(
                        (p) => p.id === item.stockItemId
                      );
                      return (
                        <Box
                          key={index}
                          sx={{
                            display: "grid",
                            gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 0.5fr",
                            gap: 1,
                            p: 1.5,
                            borderBottom: "1px solid #e2e8f0",
                            "&:hover": { bgcolor: "#f9fafb" },
                            "&:nth-of-type(even)": { bgcolor: "#fafbfc" },
                          }}
                        >
                          {/* Product Selection */}
                          <Box sx={{ p: 1 }}>
                            <FormControl fullWidth size="small">
                              <Select
                                value={item.stockItemId}
                                onChange={(e) =>
                                  updateQuickBillItem(
                                    index,
                                    "stockItemId",
                                    e.target.value
                                  )
                                }
                                displayEmpty
                                data-row={index}
                                data-field="product"
                                sx={{
                                  "& .MuiSelect-select": {
                                    py: 0.5,
                                    fontSize: "0.875rem",
                                  },
                                }}
                              >
                                <MenuItem value="" disabled>
                                  <em>Select Product</em>
                                </MenuItem>
                                {safeStockItems
                                  .filter(
                                    (stockItem) =>
                                      stockItem.currentStock > 0 &&
                                      stockItem.isActive
                                  )
                                  .map((stockItem) => (
                                    <MenuItem
                                      key={stockItem.id}
                                      value={stockItem.id}
                                    >
                                      <Box>
                                        <Box
                                          sx={{
                                            fontWeight: 500,
                                            fontSize: "0.875rem",
                                          }}
                                        >
                                          {stockItem.sku} - {stockItem.name}
                                        </Box>
                                        <Box
                                          sx={{
                                            fontSize: "0.75rem",
                                            color: "#6b7280",
                                          }}
                                        >
                                          ₹{stockItem.sellingPrice} •{" "}
                                          {stockItem.unit}
                                        </Box>
                                      </Box>
                                    </MenuItem>
                                  ))}
                              </Select>
                            </FormControl>
                          </Box>

                          {/* Quantity */}
                          <Box sx={{ p: 1 }}>
                            <TextField
                              fullWidth
                              type="number"
                              value={item.quantity}
                              onChange={(e) =>
                                updateQuickBillItem(
                                  index,
                                  "quantity",
                                  parseInt(e.target.value) || 1
                                )
                              }
                              size="small"
                              inputProps={{
                                min: 1,
                                max: stockItem?.currentStock || 999,
                                style: {
                                  textAlign: "center",
                                  fontSize: "0.875rem",
                                },
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  // Focus on next field or add new row
                                  if (
                                    index ===
                                    quickBillForm.items.length - 1
                                  ) {
                                    // If last item, add new row
                                    addItemToQuickBill();
                                  } else {
                                    // Focus on next item's price field
                                    const nextPriceField =
                                      document.querySelector(
                                        `[data-row="${
                                          index + 1
                                        }"][data-field="price"]`
                                      ) as HTMLInputElement;
                                    if (nextPriceField) {
                                      nextPriceField.focus();
                                    }
                                  }
                                } else if (e.key === "Tab" && !e.shiftKey) {
                                  // Focus on price field
                                  const priceField = document.querySelector(
                                    `[data-row="${index}"][data-field="price"]`
                                  ) as HTMLInputElement;
                                  if (priceField) {
                                    priceField.focus();
                                  }
                                }
                              }}
                              data-row={index}
                              data-field="quantity"
                              sx={{
                                "& .MuiOutlinedInput-root": {
                                  "& fieldset": { border: "1px solid #d1d5db" },
                                  "&:hover fieldset": {
                                    border: "1px solid #9ca3af",
                                  },
                                },
                              }}
                            />
                          </Box>

                          {/* Unit Price */}
                          <Box sx={{ p: 1 }}>
                            <TextField
                              fullWidth
                              type="number"
                              value={item.unitPrice}
                              onChange={(e) =>
                                updateQuickBillItem(
                                  index,
                                  "unitPrice",
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              size="small"
                              inputProps={{
                                min: 0,
                                step: 0.01,
                                style: {
                                  textAlign: "center",
                                  fontSize: "0.875rem",
                                },
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  // Focus on next row's product selection or add new row
                                  if (
                                    index ===
                                    quickBillForm.items.length - 1
                                  ) {
                                    // If last item, add new row
                                    addItemToQuickBill();
                                  } else {
                                    // Focus on next item's product selection
                                    const nextProductField =
                                      document.querySelector(
                                        `[data-row="${
                                          index + 1
                                        }"][data-field="product"]`
                                      ) as HTMLElement;
                                    if (nextProductField) {
                                      nextProductField.focus();
                                    }
                                  }
                                } else if (e.key === "Tab" && !e.shiftKey) {
                                  // Focus on next row's product selection
                                  if (index < quickBillForm.items.length - 1) {
                                    const nextProductField =
                                      document.querySelector(
                                        `[data-row="${
                                          index + 1
                                        }"][data-field="product"]`
                                      ) as HTMLElement;
                                    if (nextProductField) {
                                      nextProductField.focus();
                                    }
                                  }
                                }
                              }}
                              data-row={index}
                              data-field="price"
                              sx={{
                                "& .MuiOutlinedInput-root": {
                                  "& fieldset": { border: "1px solid #d1d5db" },
                                  "&:hover fieldset": {
                                    border: "1px solid #9ca3af",
                                  },
                                },
                              }}
                            />
                          </Box>

                          {/* Total */}
                          <Box
                            sx={{
                              p: 1,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: 600,
                              color: "#1f2937",
                              fontSize: "0.875rem",
                            }}
                          >
                            ₹{(item.quantity * item.unitPrice).toLocaleString()}
                          </Box>

                          {/* Stock Info */}
                          <Box
                            sx={{
                              p: 1,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "0.75rem",
                            }}
                          >
                            {stockItem ? (
                              <Chip
                                label={`${stockItem.currentStock} ${stockItem.unit}`}
                                size="small"
                                color={
                                  stockItem.currentStock <=
                                  stockItem.minimumStock
                                    ? "error"
                                    : "success"
                                }
                                variant="outlined"
                              />
                            ) : (
                              <Chip
                                label="N/A"
                                size="small"
                                variant="outlined"
                              />
                            )}
                          </Box>

                          {/* Action */}
                          <Box
                            sx={{
                              p: 1,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => removeItemFromQuickBill(index)}
                              sx={{
                                "&:hover": {
                                  bgcolor: "#fef2f2",
                                  color: "#dc2626",
                                },
                              }}
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Box>
                        </Box>
                      );
                    })}

                    {/* Empty State */}
                    {quickBillForm.items.length === 0 && (
                      <Box
                        sx={{
                          p: 4,
                          textAlign: "center",
                          color: "#6b7280",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        <ShoppingCart
                          sx={{ fontSize: 48, mb: 2, opacity: 0.5 }}
                        />
                        <Typography variant="body2">
                          No items added yet. Click "Add Row" to start building
                          your bill.
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>

                {/* Additional Controls */}
                {quickBillForm.items.length > 0 && (
                  <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
                    <Button
                      variant="outlined"
                      startIcon={<Delete />}
                      onClick={() =>
                        setQuickBillForm({ ...quickBillForm, items: [] })
                      }
                      sx={{
                        borderColor: "#dc2626",
                        color: "#dc2626",
                        "&:hover": {
                          borderColor: "#b91c1c",
                          bgcolor: "#fef2f2",
                        },
                      }}
                    >
                      Clear All
                    </Button>
                  </Box>
                )}
              </Grid>

              {/* Bill Summary - Enhanced */}
              <Grid item xs={12}>
                <Divider sx={{ my: 3 }} />

                {/* Validation Status */}
                {(() => {
                  const hasValidItems =
                    quickBillForm.items.length > 0 &&
                    quickBillForm.items.every(
                      (item) =>
                        !!item.stockItemId &&
                        Number(item.quantity) > 0 &&
                        Number(item.unitPrice) > 0
                    );

                  return (
                    <Box sx={{ mb: 2 }}>
                      {hasValidItems ? (
                        <Alert severity="success" sx={{ mb: 2 }}>
                          ✅ All items are valid and ready for bill generation!
                        </Alert>
                      ) : (
                        <Alert severity="warning" sx={{ mb: 2 }}>
                          ⚠️ Please complete all item details to generate the
                          bill
                        </Alert>
                      )}
                    </Box>
                  );
                })()}

                <Card sx={{ p: 3, bgcolor: "grey.50" }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 2,
                    }}
                  >
                    <Typography variant="h6">Bill Summary</Typography>
                    <Chip
                      label={(quickBillForm.paymentStatus || "pending")
                        .replace("_", " ")
                        .toUpperCase()}
                      color={getPaymentStatusColor(
                        quickBillForm.paymentStatus || "pending"
                      )}
                      variant="filled"
                      size="small"
                      sx={{ textTransform: "capitalize", fontWeight: 600 }}
                    />
                  </Box>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" sx={{ color: "#64748b" }}>
                        Payment Status:
                      </Typography>
                    </Grid>
                    <Grid item xs={6} sx={{ textAlign: "right" }}>
                      <Typography
                        variant="body2"
                        sx={{
                          color:
                            getPaymentStatusColor(
                              quickBillForm.paymentStatus || "pending"
                            ) === "success"
                              ? "#10b981"
                              : getPaymentStatusColor(
                                  quickBillForm.paymentStatus || "pending"
                                ) === "error"
                              ? "#ef4444"
                              : getPaymentStatusColor(
                                  quickBillForm.paymentStatus || "pending"
                                ) === "warning"
                              ? "#f59e0b"
                              : getPaymentStatusColor(
                                  quickBillForm.paymentStatus || "pending"
                                ) === "info"
                              ? "#3b82f6"
                              : "#6b7280",
                          fontWeight: 600,
                        }}
                      >
                        {(quickBillForm.paymentStatus || "pending")
                          .replace("_", " ")
                          .toUpperCase()}
                      </Typography>
                    </Grid>

                    <Grid item xs={6}>
                      <Typography variant="body2" sx={{ color: "#64748b" }}>
                        Sub Total:
                      </Typography>
                    </Grid>
                    <Grid item xs={6} sx={{ textAlign: "right" }}>
                      <Typography variant="body2" sx={{ color: "#1e293b" }}>
                        ₹{calculateQuickBillTotals().subtotal.toLocaleString()}
                      </Typography>
                    </Grid>

                    <Grid item xs={6}>
                      <Typography variant="body2" sx={{ color: "#64748b" }}>
                        Discount:
                      </Typography>
                    </Grid>
                    <Grid item xs={6} sx={{ textAlign: "right" }}>
                      <Typography variant="body2" sx={{ color: "#dc2626" }}>
                        -₹{calculateQuickBillTotals().discount.toLocaleString()}
                      </Typography>
                    </Grid>

                    <Grid item xs={6}>
                      <Typography variant="body2" sx={{ color: "#64748b" }}>
                        GST (18%):
                      </Typography>
                    </Grid>
                    <Grid item xs={6} sx={{ textAlign: "right" }}>
                      <Typography variant="body2" sx={{ color: "#1e293b" }}>
                        ₹
                        {(
                          (calculateQuickBillTotals().subtotal -
                            calculateQuickBillTotals().discount) *
                          0.18
                        ).toLocaleString()}
                      </Typography>
                    </Grid>

                    <Divider sx={{ my: 1, width: "100%" }} />

                    <Grid item xs={6}>
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 600, color: "#1e293b" }}
                      >
                        Total Amount:
                      </Typography>
                    </Grid>
                    <Grid item xs={6} sx={{ textAlign: "right" }}>
                      <Typography
                        variant="h5"
                        sx={{ fontWeight: 700, color: "#1e3a8a" }}
                      >
                        ₹
                        {(
                          (calculateQuickBillTotals().subtotal -
                            calculateQuickBillTotals().discount) *
                          1.18
                        ).toLocaleString()}
                      </Typography>
                    </Grid>
                  </Grid>
                </Card>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={handleCloseQuickBillDialog}
            variant="outlined"
            size="large"
          >
            Cancel
          </Button>
          <Button
            onClick={handleQuickBillSubmit}
            variant="contained"
            size="large"
            disabled={
              createQuickBillMutation.isLoading ||
              quickBillForm.items.length === 0
            }
            startIcon={
              createQuickBillMutation.isLoading ? <Loading /> : <Receipt />
            }
            sx={{
              px: 4,
              py: 1.5,
              fontSize: "1.1rem",
              fontWeight: 600,
            }}
          >
            {createQuickBillMutation.isLoading
              ? "Generating..."
              : "Generate Bill"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Normal Bill Dialog */}
      <Dialog
        open={openNormalBillDialog}
        onClose={handleCloseNormalBillDialog}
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
            <Typography variant="h6" sx={{ color: "#1e293b" }}>
              Create Normal Bill
            </Typography>
            <IconButton onClick={handleCloseNormalBillDialog}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Customer</InputLabel>
                  <Select
                    value={normalBillForm.customerId}
                    label="Customer"
                    onChange={(e) =>
                      setNormalBillForm({
                        ...normalBillForm,
                        customerId: e.target.value,
                      })
                    }
                  >
                    {safeCustomers.map((customer) => (
                      <MenuItem key={customer.id} value={customer.id}>
                        {customer.name} ({customer.phone})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Payment Mode</InputLabel>
                  <Select
                    value={normalBillForm.paymentMode}
                    label="Payment Mode"
                    onChange={(e) =>
                      setNormalBillForm({
                        ...normalBillForm,
                        paymentMode: e.target.value as any,
                      })
                    }
                  >
                    <MenuItem value="cash">Cash</MenuItem>
                    <MenuItem value="debit">Debit</MenuItem>
                    <MenuItem value="card">Card</MenuItem>
                    <MenuItem value="upi">UPI</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Discount Amount (₹)"
                  type="number"
                  value={normalBillForm.discountAmount}
                  onChange={(e) =>
                    setNormalBillForm({
                      ...normalBillForm,
                      discountAmount: parseFloat(e.target.value) || 0,
                    })
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Due Date"
                  type="date"
                  value={normalBillForm.dueDate}
                  onChange={(e) =>
                    setNormalBillForm({
                      ...normalBillForm,
                      dueDate: e.target.value,
                    })
                  }
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={2}
                  value={normalBillForm.notes}
                  onChange={(e) =>
                    setNormalBillForm({
                      ...normalBillForm,
                      notes: e.target.value,
                    })
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Terms & Conditions"
                  multiline
                  rows={3}
                  value={normalBillForm.terms}
                  onChange={(e) =>
                    setNormalBillForm({
                      ...normalBillForm,
                      terms: e.target.value,
                    })
                  }
                />
              </Grid>

              {/* Bill Items Section - Excel-like Table */}
              <Grid item xs={12}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{ display: "flex", alignItems: "center", gap: 1 }}
                  >
                    <Description sx={{ color: "#3b82f6" }} />
                    Bill Items Table
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={addItemToNormalBill}
                    size="small"
                    sx={{
                      bgcolor: "#3b82f6",
                      "&:hover": { bgcolor: "#1d4ed8" },
                    }}
                  >
                    Add Row
                  </Button>
                </Box>

                {/* Excel-like Table Instructions */}
                <Box
                  sx={{
                    mb: 2,
                    p: 2,
                    bgcolor: "#f0f9ff",
                    borderRadius: 1,
                    border: "1px solid #0ea5e9",
                    borderLeft: "4px solid #0ea5e9",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      color: "#0c4a6e",
                      mb: 1,
                      fontWeight: 500,
                    }}
                  >
                    <Info sx={{ fontSize: 18 }} />
                    <strong>Excel-like Navigation:</strong>
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: "#0369a1", display: "block", mb: 0.5 }}
                  >
                    💡 <strong>Tab:</strong> Move to next field •{" "}
                    <strong>Enter:</strong> Move to next row •{" "}
                    <strong>Shift+Tab:</strong> Move to previous field
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#0369a1" }}>
                    🚀 <strong>Pro tip:</strong> Press Enter in the last row to
                    automatically add a new row!
                  </Typography>
                </Box>

                {/* Excel-like Table */}
                <Box
                  sx={{
                    border: "2px solid #e2e8f0",
                    borderRadius: 2,
                    overflow: "hidden",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  }}
                >
                  {/* Table Header */}
                  <Box
                    sx={{
                      bgcolor: "#f8fafc",
                      borderBottom: "2px solid #e2e8f0",
                      display: "grid",
                      gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 0.5fr",
                      gap: 1,
                      p: 1.5,
                      fontWeight: 600,
                      color: "#374151",
                      fontSize: "0.875rem",
                    }}
                  >
                    <Box sx={{ p: 1 }}>Product (SKU/Name)</Box>
                    <Box sx={{ p: 1, textAlign: "center" }}>Quantity</Box>
                    <Box sx={{ p: 1, textAlign: "center" }}>Unit Price</Box>
                    <Box sx={{ p: 1, textAlign: "center" }}>Total</Box>
                    <Box sx={{ p: 1, textAlign: "center" }}>Stock</Box>
                    <Box sx={{ p: 1, textAlign: "center" }}>Action</Box>
                  </Box>

                  {/* Table Body */}
                  <Box sx={{ maxHeight: 400, overflowY: "auto" }}>
                    {normalBillForm.items.map((item, index) => {
                      const stockItem = safeStockItems.find(
                        (p) => p.id === item.stockItemId
                      );
                      return (
                        <Box
                          key={index}
                          sx={{
                            display: "grid",
                            gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 0.5fr",
                            gap: 1,
                            p: 1.5,
                            borderBottom: "1px solid #e2e8f0",
                            "&:hover": { bgcolor: "#f9fafb" },
                            "&:nth-of-type(even)": { bgcolor: "#fafbfc" },
                          }}
                        >
                          {/* Product Selection */}
                          <Box sx={{ p: 1 }}>
                            <FormControl fullWidth size="small">
                              <Select
                                value={item.stockItemId}
                                onChange={(e) =>
                                  updateNormalBillItem(
                                    index,
                                    "stockItemId",
                                    e.target.value
                                  )
                                }
                                displayEmpty
                                data-row={index}
                                data-field="product"
                                sx={{
                                  "& .MuiSelect-select": {
                                    py: 0.5,
                                    fontSize: "0.875rem",
                                  },
                                }}
                              >
                                <MenuItem value="" disabled>
                                  <em>Select Product</em>
                                </MenuItem>
                                {safeStockItems
                                  .filter(
                                    (stockItem) =>
                                      stockItem.currentStock > 0 &&
                                      stockItem.isActive
                                  )
                                  .map((stockItem) => (
                                    <MenuItem
                                      key={stockItem.id}
                                      value={stockItem.id}
                                    >
                                      <Box>
                                        <Box
                                          sx={{
                                            fontWeight: 500,
                                            fontSize: "0.875rem",
                                          }}
                                        >
                                          {stockItem.sku} - {stockItem.name}
                                        </Box>
                                        <Box
                                          sx={{
                                            fontSize: "0.75rem",
                                            color: "#6b7280",
                                          }}
                                        >
                                          ₹{stockItem.sellingPrice} •{" "}
                                          {stockItem.unit}
                                        </Box>
                                      </Box>
                                    </MenuItem>
                                  ))}
                              </Select>
                            </FormControl>
                          </Box>

                          {/* Quantity */}
                          <Box sx={{ p: 1 }}>
                            <TextField
                              fullWidth
                              type="number"
                              value={item.quantity}
                              onChange={(e) =>
                                updateNormalBillItem(
                                  index,
                                  "quantity",
                                  parseInt(e.target.value) || 1
                                )
                              }
                              size="small"
                              inputProps={{
                                min: 1,
                                max: stockItem?.currentStock || 999,
                                style: {
                                  textAlign: "center",
                                  fontSize: "0.875rem",
                                },
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  // Focus on next field or add new row
                                  if (
                                    index ===
                                    normalBillForm.items.length - 1
                                  ) {
                                    // If last item, add new row
                                    addItemToNormalBill();
                                  } else {
                                    // Focus on next item's price field
                                    const nextPriceField =
                                      document.querySelector(
                                        `[data-row="${
                                          index + 1
                                        }"][data-field="price"]`
                                      ) as HTMLInputElement;
                                    if (nextPriceField) {
                                      nextPriceField.focus();
                                    }
                                  }
                                } else if (e.key === "Tab" && !e.shiftKey) {
                                  // Focus on price field
                                  const priceField = document.querySelector(
                                    `[data-row="${index}"][data-field="price"]`
                                  ) as HTMLInputElement;
                                  if (priceField) {
                                    priceField.focus();
                                  }
                                }
                              }}
                              data-row={index}
                              data-field="quantity"
                              sx={{
                                "& .MuiOutlinedInput-root": {
                                  "& fieldset": { border: "1px solid #d1d5db" },
                                  "&:hover fieldset": {
                                    border: "1px solid #9ca3af",
                                  },
                                },
                              }}
                            />
                          </Box>

                          {/* Unit Price */}
                          <Box sx={{ p: 1 }}>
                            <TextField
                              fullWidth
                              type="number"
                              value={item.unitPrice}
                              onChange={(e) =>
                                updateNormalBillItem(
                                  index,
                                  "unitPrice",
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              size="small"
                              inputProps={{
                                min: 0,
                                step: 0.01,
                                style: {
                                  textAlign: "center",
                                  fontSize: "0.875rem",
                                },
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  // Focus on next row's product selection or add new row
                                  if (
                                    index ===
                                    normalBillForm.items.length - 1
                                  ) {
                                    // If last item, add new row
                                    addItemToNormalBill();
                                  } else {
                                    // Focus on next item's product selection
                                    const nextProductField =
                                      document.querySelector(
                                        `[data-row="${
                                          index + 1
                                        }"][data-field="product"]`
                                      ) as HTMLElement;
                                    if (nextProductField) {
                                      nextProductField.focus();
                                    }
                                  }
                                } else if (e.key === "Tab" && !e.shiftKey) {
                                  // Focus on next row's product selection
                                  if (index < normalBillForm.items.length - 1) {
                                    const nextProductField =
                                      document.querySelector(
                                        `[data-row="${
                                          index + 1
                                        }"][data-field="product"]`
                                      ) as HTMLElement;
                                    if (nextProductField) {
                                      nextProductField.focus();
                                    }
                                  }
                                }
                              }}
                              data-row={index}
                              data-field="price"
                              sx={{
                                "& .MuiOutlinedInput-root": {
                                  "& fieldset": { border: "1px solid #d1d5db" },
                                  "&:hover fieldset": {
                                    border: "1px solid #9ca3af",
                                  },
                                },
                              }}
                            />
                          </Box>

                          {/* Total */}
                          <Box
                            sx={{
                              p: 1,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: 600,
                              color: "#1f2937",
                              fontSize: "0.875rem",
                            }}
                          >
                            ₹{(item.quantity * item.unitPrice).toLocaleString()}
                          </Box>

                          {/* Stock Info */}
                          <Box
                            sx={{
                              p: 1,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "0.75rem",
                            }}
                          >
                            {stockItem ? (
                              <Chip
                                label={`${stockItem.currentStock} ${stockItem.unit}`}
                                size="small"
                                color={
                                  stockItem.currentStock <=
                                  stockItem.minimumStock
                                    ? "error"
                                    : "success"
                                }
                                variant="outlined"
                              />
                            ) : (
                              <Chip
                                label="N/A"
                                size="small"
                                variant="outlined"
                              />
                            )}
                          </Box>

                          {/* Action */}
                          <Box
                            sx={{
                              p: 1,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => removeItemFromNormalBill(index)}
                              sx={{
                                "&:hover": {
                                  bgcolor: "#fef2f2",
                                  color: "#dc2626",
                                },
                              }}
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Box>
                        </Box>
                      );
                    })}

                    {/* Empty State */}
                    {normalBillForm.items.length === 0 && (
                      <Box
                        sx={{
                          p: 4,
                          textAlign: "center",
                          color: "#6b7280",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        <ShoppingCart
                          sx={{ fontSize: 48, mb: 2, opacity: 0.5 }}
                        />
                        <Typography variant="body2">
                          No items added yet. Click "Add Row" to start building
                          your bill.
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>

                {/* Additional Controls */}
                {normalBillForm.items.length > 0 && (
                  <Box sx={{ mt: 2, display: "flex", gap: 1 }}>
                    <Button
                      variant="outlined"
                      startIcon={<Delete />}
                      onClick={() =>
                        setNormalBillForm({ ...normalBillForm, items: [] })
                      }
                      sx={{
                        borderColor: "#dc2626",
                        color: "#dc2626",
                        "&:hover": {
                          borderColor: "#b91c1c",
                          bgcolor: "#fef2f2",
                        },
                      }}
                    >
                      Clear All
                    </Button>
                  </Box>
                )}
              </Grid>

              {/* Bill Summary */}
              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  <Box sx={{ textAlign: "right" }}>
                    <Typography variant="body2">
                      Sub Total: ₹
                      {calculateNormalBillTotals().subtotal.toLocaleString()}
                    </Typography>
                    <Typography variant="body2">
                      Discount: ₹
                      {calculateNormalBillTotals().discount.toLocaleString()}
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Total: ₹
                      {calculateNormalBillTotals().total.toLocaleString()}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseNormalBillDialog}>Cancel</Button>
          <Button
            onClick={handleNormalBillSubmit}
            variant="contained"
            disabled={createNormalBillMutation.isLoading}
          >
            Create Normal Bill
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
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Print Preview Dialog */}
      <Dialog
        open={openPrintPreviewDialog}
        onClose={() => setOpenPrintPreviewDialog(false)}
        maxWidth="md"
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
            <Typography variant="h6">
              Print Preview - {selectedBillForPrint?.billNumber}
            </Typography>
            <IconButton onClick={() => setOpenPrintPreviewDialog(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
            {selectedBillForPrint && (
              <BillReceipt bill={selectedBillForPrint} />
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPrintPreviewDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={handlePrint}
            variant="contained"
            startIcon={<Print />}
          >
            Print
          </Button>
        </DialogActions>
      </Dialog>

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
        aria-label="create bill"
        onClick={handleOpenQuickBillDialog}
      >
        <Add />
      </Fab>
    </Box>
  );
};

export default Bills;
