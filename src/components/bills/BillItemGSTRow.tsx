import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  TextField,
  Typography,
  Chip,
  Alert,
  InputAdornment,
  Collapse,
  IconButton
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Receipt as ReceiptIcon,
  Calculate as CalculateIcon
} from '@mui/icons-material';
import { BillItemGSTData, GstConfig, GstCalculationResult } from '../../types';
import { useGSTCalculation } from '../../hooks';
import GSTRateSelector from '../gst/GSTRateSelector';

interface BillItemGSTRowProps {
  item: BillItemGSTData;
  gstConfigs: GstConfig[];
  onGSTConfigChange: (itemId: string, configId: string) => void;
  onDiscountChange: (itemId: string, discount: number) => void;
  onGSTCalculationUpdate: (itemId: string, gstData: Partial<BillItemGSTData>) => void;
  showAdvanced?: boolean;
}

const BillItemGSTRow: React.FC<BillItemGSTRowProps> = ({
  item,
  gstConfigs,
  onGSTConfigChange,
  onDiscountChange,
  onGSTCalculationUpdate,
  showAdvanced = false
}) => {
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(showAdvanced);
  const [gstCalculation, setGstCalculation] = useState<GstCalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const { calculateGST, isCalculating: hookIsCalculating } = useGSTCalculation();

  // Calculate GST when item changes
  useEffect(() => {
    const calculateItemGST = async () => {
      if (item.gstConfigId && item.quantity > 0 && item.unitPrice > 0) {
        try {
          setIsCalculating(true);
          const result = await calculateGST({
            amount: item.quantity * item.unitPrice,
            gstConfigId: item.gstConfigId,
            discountPercentage: item.discountPercentage
          });
          
          if (result) {
            setGstCalculation(result);
            // Update the item with calculated GST data
            onGSTCalculationUpdate(item.stockItemId, {
              taxableValue: result.taxableValue,
              cgstAmount: result.cgstAmount,
              sgstAmount: result.sgstAmount,
              igstAmount: result.igstAmount,
              cessAmount: result.cessAmount,
              totalAmount: result.totalAmount
            });
          }
        } catch (error) {
          console.error('Failed to calculate GST for item:', error);
        } finally {
          setIsCalculating(false);
        }
      }
    };

    calculateItemGST();
  }, [item.gstConfigId, item.quantity, item.unitPrice, item.discountPercentage, calculateGST, onGSTCalculationUpdate]);

  // Handle GST configuration change
  const handleGSTConfigChange = (configId: string) => {
    onGSTConfigChange(item.stockItemId, configId);
  };

  // Handle discount change
  const handleDiscountChange = (discount: number) => {
    onDiscountChange(item.stockItemId, discount);
  };

  // Get selected GST configuration
  const selectedGSTConfig = gstConfigs.find(config => config.id === item.gstConfigId);

  // Get GST type display
  const getGSTTypeDisplay = (config: GstConfig) => {
    switch (config.gstType) {
      case 'cgst_sgst':
        return `${config.cgstRate + config.sgstRate}% (CGST: ${config.cgstRate}% + SGST: ${config.sgstRate}%)`;
      case 'igst':
        return `${config.igstRate}% (IGST)`;
      case 'exempt':
        return '0% (Exempt)';
      case 'nil':
        return '0% (Nil)';
      default:
        return 'Unknown';
    }
  };

  // Calculate subtotal
  const subtotal = item.quantity * item.unitPrice;

  return (
    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, p: 2, mb: 2 }}>
      {/* Basic Item Information */}
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} md={3}>
          <Typography variant="body2" fontWeight="medium">
            Item: {item.stockItemId}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Qty: {item.quantity} × ₹{item.unitPrice}
          </Typography>
        </Grid>

        <Grid item xs={12} md={3}>
          <Typography variant="body2">
            <strong>Subtotal:</strong> ₹{subtotal.toFixed(2)}
          </Typography>
        </Grid>

        <Grid item xs={12} md={3}>
          <TextField
            fullWidth
            label="Discount %"
            type="number"
            value={item.discountPercentage || 0}
            onChange={(e) => handleDiscountChange(parseFloat(e.target.value) || 0)}
            size="small"
            InputProps={{
              endAdornment: <InputAdornment position="end">%</InputAdornment>
            }}
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <IconButton
            size="small"
            onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
          >
            {showAdvancedSettings ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Grid>
      </Grid>

      {/* Advanced GST Settings */}
      <Collapse in={showAdvancedSettings}>
        <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="subtitle2" gutterBottom>
            <ReceiptIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            GST Configuration
          </Typography>

          <Grid container spacing={2}>
            {/* GST Configuration Selector */}
            <Grid item xs={12} md={6}>
              <GSTRateSelector
                value={item.gstConfigId}
                onChange={handleGSTConfigChange}
                configs={gstConfigs}
                showRates={true}
                placeholder="Select GST Configuration"
              />
            </Grid>

            {/* Selected Configuration Info */}
            {selectedGSTConfig && (
              <Grid item xs={12} md={6}>
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
                  <Typography variant="body2" fontWeight="medium">
                    Selected Configuration
                  </Typography>
                  <Typography variant="caption" display="block">
                    {selectedGSTConfig.name} - {getGSTTypeDisplay(selectedGSTConfig)}
                  </Typography>
                  {selectedGSTConfig.hsnCode && (
                    <Typography variant="caption" display="block">
                      HSN: {selectedGSTConfig.hsnCode}
                    </Typography>
                  )}
                  {selectedGSTConfig.sacCode && (
                    <Typography variant="caption" display="block">
                      SAC: {selectedGSTConfig.sacCode}
                    </Typography>
                  )}
                </Box>
              </Grid>
            )}
          </Grid>

          {/* GST Calculation Results */}
          {gstCalculation && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                <CalculateIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                GST Calculation Results
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} md={3}>
                  <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
                    <Typography variant="h6" color="primary">
                      ₹{gstCalculation.taxableValue.toFixed(2)}
                    </Typography>
                    <Typography variant="caption">Taxable Value</Typography>
                  </Box>
                </Grid>

                {gstCalculation.cgstAmount > 0 && (
                  <Grid item xs={12} md={3}>
                    <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
                      <Typography variant="h6" color="success.main">
                        ₹{gstCalculation.cgstAmount.toFixed(2)}
                      </Typography>
                      <Typography variant="caption">CGST</Typography>
                    </Box>
                  </Grid>
                )}

                {gstCalculation.sgstAmount > 0 && (
                  <Grid item xs={12} md={3}>
                    <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
                      <Typography variant="h6" color="success.main">
                        ₹{gstCalculation.sgstAmount.toFixed(2)}
                      </Typography>
                      <Typography variant="caption">SGST</Typography>
                    </Box>
                  </Grid>
                )}

                {gstCalculation.igstAmount > 0 && (
                  <Grid item xs={12} md={3}>
                    <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
                      <Typography variant="h6" color="info.main">
                        ₹{gstCalculation.igstAmount.toFixed(2)}
                      </Typography>
                      <Typography variant="caption">IGST</Typography>
                    </Box>
                  </Grid>
                )}

                {gstCalculation.cessAmount > 0 && (
                  <Grid item xs={12} md={3}>
                    <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
                      <Typography variant="h6" color="warning.main">
                        ₹{gstCalculation.cessAmount.toFixed(2)}
                      </Typography>
                      <Typography variant="caption">CESS</Typography>
                    </Box>
                  </Grid>
                )}

                <Grid item xs={12} md={3}>
                  <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
                    <Typography variant="h6" color="error.main">
                      ₹{gstCalculation.totalGstAmount.toFixed(2)}
                    </Typography>
                    <Typography variant="caption">Total GST</Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} md={3}>
                  <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'background.paper', borderRadius: 1 }}>
                    <Typography variant="h6" color="primary">
                      ₹{gstCalculation.totalAmount.toFixed(2)}
                    </Typography>
                    <Typography variant="caption">Total Amount</Typography>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}

          {/* Loading State */}
          {isCalculating && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Calculating GST...
            </Alert>
          )}

          {/* Error State */}
          {!selectedGSTConfig && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Please select a GST configuration for this item.
            </Alert>
          )}
        </Box>
      </Collapse>

      {/* Summary Row */}
      <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <Typography variant="body2" color="text.secondary">
              Discount: ₹{((subtotal * (item.discountPercentage || 0)) / 100).toFixed(2)}
            </Typography>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Typography variant="body2" color="text.secondary">
              Taxable Value: ₹{gstCalculation?.taxableValue.toFixed(2) || '0.00'}
            </Typography>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Typography variant="body2" fontWeight="medium">
              Total: ₹{gstCalculation?.totalAmount.toFixed(2) || subtotal.toFixed(2)}
            </Typography>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default BillItemGSTRow;
