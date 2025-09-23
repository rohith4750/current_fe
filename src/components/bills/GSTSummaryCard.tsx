import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  Divider,
  Button,
  Chip
} from '@mui/material';
import {
  PictureAsPdf as PdfIcon,
  Receipt as ReceiptIcon
} from '@mui/icons-material';
import { GstCalculationSummary } from '../../types';

interface GSTSummaryCardProps {
  gstSummary: GstCalculationSummary;
  isInterState: boolean;
  showBreakdown?: boolean;
  showDetails?: boolean;
  onExportPDF?: () => void;
  onGenerateEInvoice?: () => void;
}

const GSTSummaryCard: React.FC<GSTSummaryCardProps> = ({
  gstSummary,
  isInterState,
  showBreakdown = true,
  showDetails = true,
  onExportPDF,
  onGenerateEInvoice
}) => {
  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  };

  const getSupplyTypeColor = (supplyType: string) => {
    return supplyType === 'inter_state' ? 'error' : 'success';
  };

  const getSupplyTypeLabel = (supplyType: string) => {
    return supplyType === 'inter_state' ? 'Inter State' : 'Intra State';
  };

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">
            GST Summary
          </Typography>
          <Chip
            label={getSupplyTypeLabel(gstSummary.supplyType)}
            color={getSupplyTypeColor(gstSummary.supplyType)}
            size="small"
          />
        </Box>

        <Grid container spacing={2}>
          {/* Taxable Value */}
          <Grid item xs={12} sm={6}>
            <Box>
              <Typography variant="body2" color="textSecondary">
                Taxable Value
              </Typography>
              <Typography variant="h6">
                {formatCurrency(gstSummary.totalTaxableValue)}
              </Typography>
            </Box>
          </Grid>

          {/* Discount Amount */}
          {gstSummary.totalDiscountAmount > 0 && (
            <Grid item xs={12} sm={6}>
              <Box>
                <Typography variant="body2" color="textSecondary">
                  Discount Amount
                </Typography>
                <Typography variant="h6" color="success.main">
                  -{formatCurrency(gstSummary.totalDiscountAmount)}
                </Typography>
              </Box>
            </Grid>
          )}

          {showBreakdown && (
            <>
              <Grid item xs={12}>
                <Divider />
              </Grid>

              {/* CGST */}
              {!isInterState && gstSummary.totalCgstAmount > 0 && (
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      CGST
                    </Typography>
                    <Typography variant="h6">
                      {formatCurrency(gstSummary.totalCgstAmount)}
                    </Typography>
                  </Box>
                </Grid>
              )}

              {/* SGST */}
              {!isInterState && gstSummary.totalSgstAmount > 0 && (
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      SGST
                    </Typography>
                    <Typography variant="h6">
                      {formatCurrency(gstSummary.totalSgstAmount)}
                    </Typography>
                  </Box>
                </Grid>
              )}

              {/* IGST */}
              {isInterState && gstSummary.totalIgstAmount > 0 && (
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      IGST
                    </Typography>
                    <Typography variant="h6">
                      {formatCurrency(gstSummary.totalIgstAmount)}
                    </Typography>
                  </Box>
                </Grid>
              )}

              {/* CESS */}
              {gstSummary.totalCessAmount > 0 && (
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Typography variant="body2" color="textSecondary">
                      CESS
                    </Typography>
                    <Typography variant="h6">
                      {formatCurrency(gstSummary.totalCessAmount)}
                    </Typography>
                  </Box>
                </Grid>
              )}

              <Grid item xs={12}>
                <Divider />
              </Grid>
            </>
          )}

          {/* Total GST */}
          <Grid item xs={12} sm={6}>
            <Box>
              <Typography variant="body2" color="textSecondary">
                Total GST
              </Typography>
              <Typography variant="h6" color="primary">
                {formatCurrency(gstSummary.totalGstAmount)}
              </Typography>
            </Box>
          </Grid>

          {/* Grand Total */}
          <Grid item xs={12} sm={6}>
            <Box>
              <Typography variant="body2" color="textSecondary">
                Grand Total
              </Typography>
              <Typography variant="h5" color="primary" fontWeight="bold">
                {formatCurrency(gstSummary.grandTotal)}
              </Typography>
            </Box>
          </Grid>

          {showDetails && (
            <>
              <Grid item xs={12}>
                <Divider />
              </Grid>

              {/* Additional Details */}
              <Grid item xs={12}>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  Additional Details
                </Typography>
                <Box display="flex" flexDirection="column" gap={1}>
                  <Typography variant="body2">
                    <strong>Supply Type:</strong> {getSupplyTypeLabel(gstSummary.supplyType)}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Inter State:</strong> {gstSummary.isInterState ? 'Yes' : 'No'}
                  </Typography>
                </Box>
              </Grid>
            </>
          )}

          {/* Action Buttons */}
          {(onExportPDF || onGenerateEInvoice) && (
            <>
              <Grid item xs={12}>
                <Divider />
              </Grid>
              <Grid item xs={12}>
                <Box display="flex" gap={2}>
                  {onExportPDF && (
                    <Button
                      variant="outlined"
                      startIcon={<PdfIcon />}
                      onClick={onExportPDF}
                      size="small"
                    >
                      Export PDF
                    </Button>
                  )}
                  {onGenerateEInvoice && (
                    <Button
                      variant="contained"
                      startIcon={<ReceiptIcon />}
                      onClick={onGenerateEInvoice}
                      size="small"
                    >
                      Generate E-Invoice
                    </Button>
                  )}
                </Box>
              </Grid>
            </>
          )}
        </Grid>
      </CardContent>
    </Card>
  );
};

export default GSTSummaryCard;
