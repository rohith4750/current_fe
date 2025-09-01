import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Divider,
  Grid
} from '@mui/material';
import { Bill } from '../../types';

interface BillReceiptProps {
  bill: Bill;
  showWatermark?: boolean;
}

const BillReceipt: React.FC<BillReceiptProps> = ({ bill, showWatermark = true }) => {
  console.log('🔍 BillReceipt received bill:', bill);
  console.log('📋 Bill items:', bill.items);
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const calculateGST = (subtotal: number, gstRate: number) => {
    return (subtotal * gstRate) / 100;
  };

  // Safe handling for bill.items
  const safeItems = bill.items || [];
  
  // Safe handling for other bill fields
  const safeBillDate = bill.billDate || new Date().toISOString();
  const safeBillNumber = bill.billNumber || 'N/A';
  const safeCustomer = bill.customer || { name: bill.customerName || 'Unknown Customer' };
  const safeSubtotal = bill.subtotal || 0;
  const safeDiscountAmount = bill.discountAmount || 0;
  const safeTotalAmount = bill.totalAmount || 0;
  
  const totalGST = safeItems.reduce((sum, item) => {
    if (item.stockItem?.isGstApplicable) {
      return sum + calculateGST(item.subtotal, item.stockItem.gstRate);
    }
    return sum;
  }, 0);

  const cgstAmount = totalGST / 2;
  const sgstAmount = totalGST / 2;

  return (
    <Paper
      elevation={0}
      sx={{
        width: '100%',
        maxWidth: 400,
        p: 3,
        fontFamily: 'monospace',
        backgroundColor: 'white',
        color: 'black',
        position: 'relative',
        overflow: 'hidden',
        '@media print': {
          boxShadow: 'none',
          border: '1px solid #ccc'
        }
      }}
    >
      {/* Watermark */}
      {showWatermark && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            right: '-20px',
            transform: 'rotate(45deg) translateY(-50%)',
            opacity: 0.1,
            fontSize: '24px',
            fontWeight: 'bold',
            color: 'green',
            zIndex: 0,
            pointerEvents: 'none'
          }}
        >
          bill generator
        </Box>
      )}

      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 2, position: 'relative', zIndex: 1 }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 'bold',
            fontSize: '20px',
            mb: 1
          }}
        >
          WELCOME!!!
        </Typography>
        <Typography
          variant="h6"
          sx={{
            fontSize: '16px',
            fontWeight: 'bold'
          }}
        >
          Original Receipt
        </Typography>
      </Box>

      {/* Bill Information */}
      <Box sx={{ mb: 2, position: 'relative', zIndex: 1 }}>
        <Grid container spacing={1}>
          <Grid item xs={6}>
            <Typography variant="body2">
              Date: {formatDate(safeBillDate)}
            </Typography>
          </Grid>
          <Grid item xs={6} sx={{ textAlign: 'right' }}>
            <Typography variant="body2">
              Time: {formatTime(safeBillDate)}
            </Typography>
          </Grid>
        </Grid>
        
        <Typography variant="body2" sx={{ mt: 1 }}>
          Receipt No.: {safeBillNumber}
        </Typography>
        
        {safeCustomer && (
          <Typography variant="body2" sx={{ mt: 1 }}>
            Customer: {safeCustomer.name}
          </Typography>
        )}
        
        {bill.customerName && (
          <Typography variant="body2" sx={{ mt: 1 }}>
            Customer: {bill.customerName}
          </Typography>
        )}
      </Box>

      <Divider sx={{ my: 2, borderColor: 'black' }} />

      {/* Items Table Header */}
      <Box sx={{ mb: 1, position: 'relative', zIndex: 1 }}>
        <Grid container>
          <Grid item xs={6}>
            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
              Description
            </Typography>
          </Grid>
          <Grid item xs={2} sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
              Qty
            </Typography>
          </Grid>
          <Grid item xs={2} sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
              Price
            </Typography>
          </Grid>
          <Grid item xs={2} sx={{ textAlign: 'right' }}>
            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
              Subtotal
            </Typography>
          </Grid>
        </Grid>
      </Box>

      <Divider sx={{ mb: 1, borderColor: 'black' }} />

      {/* Items */}
      <Box sx={{ mb: 2, position: 'relative', zIndex: 1 }}>
        {safeItems.map((item, index) => (
          <Box key={index} sx={{ mb: 1 }}>
            <Grid container spacing={1} alignItems="center">
              <Grid item xs={6}>
                <Typography variant="body2">
                  {item.stockItem?.name || 'Unknown Item'}
                </Typography>
              </Grid>
              <Grid item xs={2}>
                <Typography variant="body2" sx={{ textAlign: 'center' }}>
                  {item.quantity}
                </Typography>
              </Grid>
              <Grid item xs={2}>
                <Typography variant="body2" sx={{ textAlign: 'center' }}>
                  ₹{item.unitPrice}
                </Typography>
              </Grid>
              <Grid item xs={2}>
                <Typography variant="body2" sx={{ textAlign: 'right' }}>
                  ₹{item.subtotal}
                </Typography>
              </Grid>
            </Grid>
          </Box>
        ))}
      </Box>

      <Divider sx={{ my: 2, borderColor: 'black' }} />

      {/* Payment Mode */}
      <Box sx={{ mb: 2, position: 'relative', zIndex: 1 }}>
        <Typography variant="body2">
          MODE: {bill.paymentMode.toUpperCase()}
        </Typography>
      </Box>

      {/* Totals */}
      <Box sx={{ textAlign: 'right', mb: 2, position: 'relative', zIndex: 1 }}>
        <Typography variant="body2" sx={{ mb: 0.5 }}>
          Sub Total: ₹{safeSubtotal.toLocaleString()}
        </Typography>
        
        {safeDiscountAmount > 0 && (
          <Typography variant="body2" sx={{ mb: 0.5, color: 'red' }}>
            Discount: ₹{safeDiscountAmount.toLocaleString()}
          </Typography>
        )}
        
        {/* GST Information */}
        {bill.cgstAmount > 0 && (
          <Typography variant="body2" sx={{ mb: 0.5, color: '#1890ff' }}>
            CGST: ₹{bill.cgstAmount.toFixed(2)}
          </Typography>
        )}
        
        {bill.sgstAmount > 0 && (
          <Typography variant="body2" sx={{ mb: 0.5, color: '#1890ff' }}>
            SGST: ₹{bill.sgstAmount.toFixed(2)}
          </Typography>
        )}
        
        {bill.cgstAmount > 0 || bill.sgstAmount > 0 ? (
          <Typography variant="body2" sx={{ mb: 0.5, color: '#1890ff', fontWeight: 'bold' }}>
            Total GST: ₹{(bill.cgstAmount + bill.sgstAmount).toFixed(2)}
          </Typography>
        ) : null}
        
        <Typography variant="h6" sx={{ fontWeight: 'bold', fontSize: '16px' }}>
          Total: ₹{safeTotalAmount.toLocaleString()}
        </Typography>
      </Box>

      <Divider sx={{ my: 2, borderColor: 'black' }} />

      {/* Footer */}
      <Box sx={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
        <Typography variant="body2" sx={{ mb: 1, fontWeight: 'bold' }}>
          SAVE PAPER SAVE NATURE !!
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
          THANK YOU FOR A DELICIOUS MEAL.
        </Typography>
      </Box>
    </Paper>
  );
};

export default BillReceipt;
