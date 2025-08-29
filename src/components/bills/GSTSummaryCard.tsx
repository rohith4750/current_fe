import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Divider,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from '@mui/material';
import {
  Receipt as ReceiptIcon,
  Calculate as CalculateIcon,
  LocationOn as LocationIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { GstCalculationSummary } from '../../types';

interface GSTSummaryCardProps {
  gstSummary: GstCalculationSummary;
  isInterState: boolean;
  showBreakdown?: boolean;
  showDetails?: boolean;
}

const GSTSummaryCard: React.FC<GSTSummaryCardProps> = ({
  gstSummary,
  isInterState,
  showBreakdown = true,
  showDetails = false
}) => {
  // Get supply type display
  const getSupplyTypeDisplay = () => {
    if (isInterState) {
      return {
        label: 'Inter-State Supply',
        description: 'IGST applicable',
        color: 'info' as const,
        icon: <LocationIcon />
      };
    }
    return {
      label: 'Intra-State Supply',
      description: 'CGST + SGST applicable',
      color: 'success' as const,
      icon: <LocationIcon />
    };
  };

  const supplyTypeInfo = getSupplyTypeDisplay();

  // Calculate percentages
  const getTaxPercentage = (amount: number) => {
    if (gstSummary.totalTaxableValue === 0) return 0;
    return ((amount / gstSummary.totalTaxableValue) * 100).toFixed(2);
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return `₹${amount.toFixed(2)}`;
  };

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <CalculateIcon sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6" component="h3">
            GST Calculation Summary
          </Typography>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Supply Type Indicator */}
        <Alert severity={supplyTypeInfo.color} icon={supplyTypeInfo.icon} sx={{ mb: 2 }}>
          <Typography variant="body2">
            <strong>{supplyTypeInfo.label}:</strong> {supplyTypeInfo.description}
          </Typography>
        </Alert>

        {/* Summary Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h5" color="primary" fontWeight="bold">
                {formatCurrency(gstSummary.totalTaxableValue)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Taxable Value
              </Typography>
            </Box>
          </Grid>

          {gstSummary.totalCgstAmount > 0 && (
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h5" color="success.main" fontWeight="bold">
                  {formatCurrency(gstSummary.totalCgstAmount)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  CGST ({getTaxPercentage(gstSummary.totalCgstAmount)}%)
                </Typography>
              </Box>
            </Grid>
          )}

          {gstSummary.totalSgstAmount > 0 && (
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h5" color="success.main" fontWeight="bold">
                  {formatCurrency(gstSummary.totalSgstAmount)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  SGST ({getTaxPercentage(gstSummary.totalSgstAmount)}%)
                </Typography>
              </Box>
            </Grid>
          )}

          {gstSummary.totalIgstAmount > 0 && (
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h5" color="info.main" fontWeight="bold">
                  {formatCurrency(gstSummary.totalIgstAmount)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  IGST ({getTaxPercentage(gstSummary.totalIgstAmount)}%)
                </Typography>
              </Box>
            </Grid>
          )}

          {gstSummary.totalCessAmount > 0 && (
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h5" color="warning.main" fontWeight="bold">
                  {formatCurrency(gstSummary.totalCessAmount)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  CESS ({getTaxPercentage(gstSummary.totalCessAmount)}%)
                </Typography>
              </Box>
            </Grid>
          )}

          <Grid item xs={12} md={3}>
            <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h5" color="error.main" fontWeight="bold">
                {formatCurrency(gstSummary.totalGstAmount)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total GST
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} md={3}>
            <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'primary.main', borderRadius: 1, color: 'white' }}>
              <Typography variant="h5" fontWeight="bold">
                {formatCurrency(gstSummary.grandTotal)}
              </Typography>
              <Typography variant="body2">
                Grand Total
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Detailed Breakdown */}
        {showBreakdown && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              <ReceiptIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Tax Breakdown
            </Typography>
            
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Tax Type</TableCell>
                    <TableCell align="right">Rate</TableCell>
                    <TableCell align="right">Taxable Value</TableCell>
                    <TableCell align="right">Tax Amount</TableCell>
                    <TableCell align="right">Percentage</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {gstSummary.totalCgstAmount > 0 && (
                    <TableRow>
                      <TableCell>CGST</TableCell>
                      <TableCell align="right">9%</TableCell>
                      <TableCell align="right">{formatCurrency(gstSummary.totalTaxableValue)}</TableCell>
                      <TableCell align="right">{formatCurrency(gstSummary.totalCgstAmount)}</TableCell>
                      <TableCell align="right">{getTaxPercentage(gstSummary.totalCgstAmount)}%</TableCell>
                    </TableRow>
                  )}
                  
                  {gstSummary.totalSgstAmount > 0 && (
                    <TableRow>
                      <TableCell>SGST</TableCell>
                      <TableCell align="right">9%</TableCell>
                      <TableCell align="right">{formatCurrency(gstSummary.totalTaxableValue)}</TableCell>
                      <TableCell align="right">{formatCurrency(gstSummary.totalSgstAmount)}</TableCell>
                      <TableCell align="right">{getTaxPercentage(gstSummary.totalSgstAmount)}%</TableCell>
                    </TableRow>
                  )}
                  
                  {gstSummary.totalIgstAmount > 0 && (
                    <TableRow>
                      <TableCell>IGST</TableCell>
                      <TableCell align="right">18%</TableCell>
                      <TableCell align="right">{formatCurrency(gstSummary.totalTaxableValue)}</TableCell>
                      <TableCell align="right">{formatCurrency(gstSummary.totalIgstAmount)}</TableCell>
                      <TableCell align="right">{getTaxPercentage(gstSummary.totalIgstAmount)}%</TableCell>
                    </TableRow>
                  )}
                  
                  {gstSummary.totalCessAmount > 0 && (
                    <TableRow>
                      <TableCell>CESS</TableCell>
                      <TableCell align="right">-</TableCell>
                      <TableCell align="right">{formatCurrency(gstSummary.totalTaxableValue)}</TableCell>
                      <TableCell align="right">{formatCurrency(gstSummary.totalCessAmount)}</TableCell>
                      <TableCell align="right">{getTaxPercentage(gstSummary.totalCessAmount)}%</TableCell>
                    </TableRow>
                  )}
                  
                  <TableRow sx={{ bgcolor: 'background.paper' }}>
                    <TableCell><strong>Total</strong></TableCell>
                    <TableCell align="right">-</TableCell>
                    <TableCell align="right"><strong>{formatCurrency(gstSummary.totalTaxableValue)}</strong></TableCell>
                    <TableCell align="right"><strong>{formatCurrency(gstSummary.totalGstAmount)}</strong></TableCell>
                    <TableCell align="right"><strong>100%</strong></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* Additional Details */}
        {showDetails && (
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              <InfoIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Additional Information
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="body2" color="text.secondary">
                    Supply Type
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {supplyTypeInfo.label}
                  </Typography>
                </Box>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="body2" color="text.secondary">
                    Tax Calculation Method
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {isInterState ? 'IGST (Single Tax)' : 'CGST + SGST (Split Tax)'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Compliance Information */}
        <Alert severity="info" sx={{ mt: 2 }}>
          <Typography variant="body2">
            <strong>GST Compliance:</strong> This summary ensures proper tax calculation and compliance with GST regulations.
            {isInterState && ' Inter-state supplies require IGST calculation as per GST law.'}
          </Typography>
        </Alert>
      </CardContent>
    </Card>
  );
};

export default GSTSummaryCard;
