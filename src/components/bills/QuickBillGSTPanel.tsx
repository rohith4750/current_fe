import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  FormControlLabel,
  Switch,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Divider,
  Button,
  InputAdornment,
  Tooltip,
  IconButton,
  Collapse
} from '@mui/material';
import {
  Receipt as ReceiptIcon,
  Business as BusinessIcon,
  Person as PersonIcon,
  LocationOn as LocationIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import { QuickBillGSTData, GstCalculationSummary, CustomerEnhanced } from '../../types';
import { useGSTCalculation, useGSTConfigs } from '../../hooks';
import GSTRateSelector from '../gst/GSTRateSelector';

interface QuickBillGSTPanelProps {
  billData: QuickBillGSTData;
  onGSTUpdate: (gstData: Partial<QuickBillGSTData>) => void;
  customerData?: CustomerEnhanced;
  businessState?: string;
  businessGstNumber?: string;
  businessPanNumber?: string;
  showAdvanced?: boolean;
}

const QuickBillGSTPanel: React.FC<QuickBillGSTPanelProps> = ({
  billData,
  onGSTUpdate,
  customerData,
  businessState = '27', // Default to Maharashtra
  businessGstNumber,
  businessPanNumber,
  showAdvanced = false
}) => {
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(showAdvanced);
  const [isInterState, setIsInterState] = useState(false);
  const [supplyType, setSupplyType] = useState<'intra_state' | 'inter_state'>('intra_state');

  const { configs, loading: configsLoading } = useGSTConfigs();
  const { checkInterStateSupply, getStateCodes } = useGSTCalculation();

  const [stateCodes, setStateCodes] = useState<Array<{ code: string; name: string }>>([]);

  // Load state codes
  useEffect(() => {
    const loadStateCodes = async () => {
      try {
        const codes = await getStateCodes();
        setStateCodes(codes);
      } catch (error) {
        console.error('Failed to load state codes:', error);
      }
    };
    loadStateCodes();
  }, [getStateCodes]);

  // Check inter-state supply when states change
  useEffect(() => {
    const checkSupplyType = async () => {
      if (customerData?.gstData?.stateCode && businessState) {
        try {
          const result = await checkInterStateSupply(businessState, customerData.gstData.stateCode);
          setIsInterState(result.isInterState);
          setSupplyType(result.supplyType);
        } catch (error) {
          console.error('Failed to check supply type:', error);
          // Fallback to simple comparison
          const isInter = businessState !== customerData.gstData.stateCode;
          setIsInterState(isInter);
          setSupplyType(isInter ? 'inter_state' : 'intra_state');
        }
      }
    };

    checkSupplyType();
  }, [customerData?.gstData?.stateCode, businessState, checkInterStateSupply]);

  // Get state name by code
  const getStateName = (code: string) => {
    const state = stateCodes.find(s => s.code === code);
    return state ? state.name : code;
  };

  // Handle GST invoice toggle
  const handleGSTInvoiceToggle = (checked: boolean) => {
    onGSTUpdate({
      isGstInvoice: checked,
      gstInvoiceNumber: checked ? billData.gstInvoiceNumber || '' : undefined
    });
  };

  // Handle GST invoice number change
  const handleGSTInvoiceNumberChange = (value: string) => {
    onGSTUpdate({ gstInvoiceNumber: value });
  };

  // Handle place of supply change
  const handlePlaceOfSupplyChange = (value: string) => {
    onGSTUpdate({ placeOfSupply: value });
  };

  // Handle reverse charge toggle
  const handleReverseChargeToggle = (checked: boolean) => {
    onGSTUpdate({ reverseCharge: checked });
  };

  // Handle e-commerce operator toggle
  const handleEcommerceOperatorToggle = (checked: boolean) => {
    onGSTUpdate({ ecommerceOperator: checked });
  };

  // Handle customer GST number change
  const handleCustomerGSTNumberChange = (value: string) => {
    onGSTUpdate({ customerGstNumber: value });
  };

  // Handle customer PAN number change
  const handleCustomerPANNumberChange = (value: string) => {
    onGSTUpdate({ customerPanNumber: value });
  };

  // Handle business GST number change
  const handleBusinessGSTNumberChange = (value: string) => {
    onGSTUpdate({ businessGstNumber: value });
  };

  // Handle business PAN number change
  const handleBusinessPANNumberChange = (value: string) => {
    onGSTUpdate({ businessPanNumber: value });
  };

  // Get supply type display
  const getSupplyTypeDisplay = () => {
    if (isInterState) {
      return {
        label: 'Inter-State Supply',
        description: 'IGST applicable',
        color: 'info' as const
      };
    }
    return {
      label: 'Intra-State Supply',
      description: 'CGST + SGST applicable',
      color: 'success' as const
    };
  };

  const supplyTypeInfo = getSupplyTypeDisplay();

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" component="h3">
            <ReceiptIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            GST Settings
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={billData.isGstInvoice}
                  onChange={(e) => handleGSTInvoiceToggle(e.target.checked)}
                />
              }
              label="GST Invoice"
            />
            <IconButton
              size="small"
              onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
            >
              {showAdvancedSettings ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            </IconButton>
          </Box>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Basic GST Settings */}
        <Grid container spacing={2}>
          {/* GST Invoice Number */}
          {billData.isGstInvoice && (
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="GST Invoice Number"
                value={billData.gstInvoiceNumber || ''}
                onChange={(e) => handleGSTInvoiceNumberChange(e.target.value)}
                placeholder="Auto-generated if empty"
                size="small"
              />
            </Grid>
          )}

          {/* Place of Supply */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Place of Supply</InputLabel>
              <Select
                value={billData.placeOfSupply || ''}
                label="Place of Supply"
                onChange={(e) => handlePlaceOfSupplyChange(e.target.value)}
              >
                {stateCodes.map(state => (
                  <MenuItem key={state.code} value={state.code}>
                    {state.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Supply Type Indicator */}
          <Grid item xs={12}>
            <Alert severity={supplyTypeInfo.color} icon={<LocationIcon />}>
              <Typography variant="body2">
                <strong>{supplyTypeInfo.label}:</strong> {supplyTypeInfo.description}
                {customerData?.gstData?.stateCode && (
                  <><br />Customer State: {getStateName(customerData.gstData.stateCode)} | 
                  Business State: {getStateName(businessState)}</>
                )}
              </Typography>
            </Alert>
          </Grid>
        </Grid>

        {/* Advanced GST Settings */}
        <Collapse in={showAdvancedSettings}>
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Advanced GST Settings
            </Typography>
            
            <Grid container spacing={2}>
              {/* Reverse Charge */}
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={billData.reverseCharge || false}
                      onChange={(e) => handleReverseChargeToggle(e.target.checked)}
                    />
                  }
                  label="Reverse Charge"
                />
                <Typography variant="caption" color="text.secondary" display="block">
                  Applicable when customer is liable to pay GST
                </Typography>
              </Grid>

              {/* E-commerce Operator */}
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={billData.ecommerceOperator || false}
                      onChange={(e) => handleEcommerceOperatorToggle(e.target.checked)}
                    />
                  }
                  label="E-commerce Operator"
                />
                <Typography variant="caption" color="text.secondary" display="block">
                  If sold through e-commerce platform
                </Typography>
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Customer GST Information */}
            <Typography variant="subtitle2" gutterBottom>
              <PersonIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Customer GST Information
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Customer GST Number"
                  value={billData.customerGstNumber || ''}
                  onChange={(e) => handleCustomerGSTNumberChange(e.target.value)}
                  placeholder="Customer GSTIN"
                  size="small"
                  InputProps={{
                    startAdornment: <InputAdornment position="start">GSTIN</InputAdornment>
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Customer PAN Number"
                  value={billData.customerPanNumber || ''}
                  onChange={(e) => handleCustomerPANNumberChange(e.target.value)}
                  placeholder="Customer PAN"
                  size="small"
                  InputProps={{
                    startAdornment: <InputAdornment position="start">PAN</InputAdornment>
                  }}
                />
              </Grid>
            </Grid>

            {/* Business GST Information */}
            <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
              <BusinessIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Business GST Information
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Business GST Number"
                  value={billData.businessGstNumber || businessGstNumber || ''}
                  onChange={(e) => handleBusinessGSTNumberChange(e.target.value)}
                  placeholder="Business GSTIN"
                  size="small"
                  InputProps={{
                    startAdornment: <InputAdornment position="start">GSTIN</InputAdornment>
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Business PAN Number"
                  value={billData.businessPanNumber || businessPanNumber || ''}
                  onChange={(e) => handleBusinessPANNumberChange(e.target.value)}
                  placeholder="Business PAN"
                  size="small"
                  InputProps={{
                    startAdornment: <InputAdornment position="start">PAN</InputAdornment>
                  }}
                />
              </Grid>
            </Grid>

            {/* GST Compliance Information */}
            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                <strong>GST Compliance:</strong> Ensure all required GST information is provided for proper tax calculation and invoice generation.
                {isInterState && ' Inter-state supplies require IGST calculation.'}
              </Typography>
            </Alert>
          </Box>
        </Collapse>

        {/* GST Summary (if available) */}
        {billData.gstSummary && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              GST Calculation Summary
            </Typography>
            <Alert severity="success">
              <Typography variant="body2">
                <strong>Taxable Value:</strong> ₹{billData.gstSummary.totalTaxableValue.toFixed(2)}<br />
                {billData.gstSummary.totalCgstAmount > 0 && (
                  <><strong>CGST:</strong> ₹{billData.gstSummary.totalCgstAmount.toFixed(2)}<br /></>
                )}
                {billData.gstSummary.totalSgstAmount > 0 && (
                  <><strong>SGST:</strong> ₹{billData.gstSummary.totalSgstAmount.toFixed(2)}<br /></>
                )}
                {billData.gstSummary.totalIgstAmount > 0 && (
                  <><strong>IGST:</strong> ₹{billData.gstSummary.totalIgstAmount.toFixed(2)}<br /></>
                )}
                {billData.gstSummary.totalCessAmount > 0 && (
                  <><strong>CESS:</strong> ₹{billData.gstSummary.totalCessAmount.toFixed(2)}<br /></>
                )}
                <strong>Total GST:</strong> ₹{billData.gstSummary.totalGstAmount.toFixed(2)}<br />
                <strong>Grand Total:</strong> ₹{billData.gstSummary.grandTotal.toFixed(2)}
              </Typography>
            </Alert>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default QuickBillGSTPanel;
