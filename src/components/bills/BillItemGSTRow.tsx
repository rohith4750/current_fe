import React from 'react';
import {
  TableRow,
  TableCell,
  TextField,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Chip
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Edit as EditIcon
} from '@mui/icons-material';
import { 
  BillItemEnhanced, 
  GSTConfigurationEnhanced 
} from '../../types';

interface BillItemGSTRowProps {
  item: BillItemEnhanced;
  gstConfigs: GSTConfigurationEnhanced[];
  onItemUpdate: (itemId: string, updates: Partial<BillItemEnhanced>) => void;
  onItemRemove: (itemId: string) => void;
  showAdvanced?: boolean;
  isReadOnly?: boolean;
}

const BillItemGSTRow: React.FC<BillItemGSTRowProps> = ({
  item,
  gstConfigs,
  onItemUpdate,
  onItemRemove,
  showAdvanced = false,
  isReadOnly = false
}) => {
  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  };

  const handleQuantityChange = (value: string) => {
    const quantity = parseFloat(value) || 0;
    const subtotal = quantity * item.unitPrice;
    const discountAmount = subtotal * (item.discountPercentage / 100);
    const taxableValue = subtotal - discountAmount;
    
    // Calculate GST based on selected config
    const gstConfig = gstConfigs.find(config => config.id === item.gstConfigId);
    if (gstConfig) {
      const cgstAmount = taxableValue * (gstConfig.cgstRate / 100);
      const sgstAmount = taxableValue * (gstConfig.sgstRate / 100);
      const igstAmount = taxableValue * (gstConfig.igstRate / 100);
      const cessAmount = taxableValue * (gstConfig.cessRate / 100);
      const totalAmount = taxableValue + cgstAmount + sgstAmount + igstAmount + cessAmount;

      onItemUpdate(item.id, {
        quantity,
        subtotal,
        discountAmount,
        taxableValue,
        cgstAmount,
        sgstAmount,
        igstAmount,
        cessAmount,
        totalAmount
      });
    } else {
      onItemUpdate(item.id, {
        quantity,
        subtotal,
        discountAmount,
        taxableValue
      });
    }
  };

  const handleUnitPriceChange = (value: string) => {
    const unitPrice = parseFloat(value) || 0;
    const subtotal = item.quantity * unitPrice;
    const discountAmount = subtotal * (item.discountPercentage / 100);
    const taxableValue = subtotal - discountAmount;
    
    // Calculate GST based on selected config
    const gstConfig = gstConfigs.find(config => config.id === item.gstConfigId);
    if (gstConfig) {
      const cgstAmount = taxableValue * (gstConfig.cgstRate / 100);
      const sgstAmount = taxableValue * (gstConfig.sgstRate / 100);
      const igstAmount = taxableValue * (gstConfig.igstRate / 100);
      const cessAmount = taxableValue * (gstConfig.cessRate / 100);
      const totalAmount = taxableValue + cgstAmount + sgstAmount + igstAmount + cessAmount;

      onItemUpdate(item.id, {
        unitPrice,
        subtotal,
        discountAmount,
        taxableValue,
        cgstAmount,
        sgstAmount,
        igstAmount,
        cessAmount,
        totalAmount
      });
    } else {
      onItemUpdate(item.id, {
        unitPrice,
        subtotal,
        discountAmount,
        taxableValue
      });
    }
  };

  const handleDiscountChange = (value: string) => {
    const discountPercentage = parseFloat(value) || 0;
    const subtotal = item.quantity * item.unitPrice;
    const discountAmount = subtotal * (discountPercentage / 100);
    const taxableValue = subtotal - discountAmount;
    
    // Calculate GST based on selected config
    const gstConfig = gstConfigs.find(config => config.id === item.gstConfigId);
    if (gstConfig) {
      const cgstAmount = taxableValue * (gstConfig.cgstRate / 100);
      const sgstAmount = taxableValue * (gstConfig.sgstRate / 100);
      const igstAmount = taxableValue * (gstConfig.igstRate / 100);
      const cessAmount = taxableValue * (gstConfig.cessRate / 100);
      const totalAmount = taxableValue + cgstAmount + sgstAmount + igstAmount + cessAmount;

      onItemUpdate(item.id, {
        discountPercentage,
        discountAmount,
        taxableValue,
        cgstAmount,
        sgstAmount,
        igstAmount,
        cessAmount,
        totalAmount
      });
    } else {
      onItemUpdate(item.id, {
        discountPercentage,
        discountAmount,
        taxableValue
      });
    }
  };

  const handleGSTConfigChange = (gstConfigId: string) => {
    const gstConfig = gstConfigs.find(config => config.id === gstConfigId);
    if (gstConfig) {
      const cgstAmount = item.taxableValue * (gstConfig.cgstRate / 100);
      const sgstAmount = item.taxableValue * (gstConfig.sgstRate / 100);
      const igstAmount = item.taxableValue * (gstConfig.igstRate / 100);
      const cessAmount = item.taxableValue * (gstConfig.cessRate / 100);
      const totalAmount = item.taxableValue + cgstAmount + sgstAmount + igstAmount + cessAmount;

      onItemUpdate(item.id, {
        gstConfigId,
        cgstRate: gstConfig.cgstRate,
        sgstRate: gstConfig.sgstRate,
        igstRate: gstConfig.igstRate,
        cessRate: gstConfig.cessRate,
        cgstAmount,
        sgstAmount,
        igstAmount,
        cessAmount,
        totalAmount,
        hsnCode: gstConfig.hsnCode,
        sacCode: gstConfig.sacCode
      });
    }
  };

  const selectedGSTConfig = gstConfigs.find(config => config.id === item.gstConfigId);

  return (
    <TableRow>
      <TableCell>
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {item.stockItem?.name || 'Unknown Item'}
          </Typography>
          {item.stockItem?.sku && (
            <Typography variant="caption" color="textSecondary">
              SKU: {item.stockItem.sku}
            </Typography>
          )}
        </Box>
      </TableCell>

      <TableCell>
        <TextField
          size="small"
          type="number"
          value={item.quantity}
          onChange={(e) => handleQuantityChange(e.target.value)}
          disabled={isReadOnly}
          inputProps={{ min: 0, step: 0.01 }}
        />
      </TableCell>

      <TableCell>
        <TextField
          size="small"
          type="number"
          value={item.unitPrice}
          onChange={(e) => handleUnitPriceChange(e.target.value)}
          disabled={isReadOnly}
          inputProps={{ min: 0, step: 0.01 }}
        />
      </TableCell>

      <TableCell>
        <TextField
          size="small"
          type="number"
          value={item.discountPercentage}
          onChange={(e) => handleDiscountChange(e.target.value)}
          disabled={isReadOnly}
          inputProps={{ min: 0, max: 100, step: 0.01 }}
        />
      </TableCell>

      <TableCell>
        <Typography variant="body2">
          {formatCurrency(item.taxableValue)}
        </Typography>
      </TableCell>

      <TableCell>
        <FormControl size="small" fullWidth>
          <InputLabel>GST Config</InputLabel>
          <Select
            value={item.gstConfigId || ''}
            onChange={(e) => handleGSTConfigChange(e.target.value)}
            disabled={isReadOnly}
          >
            {gstConfigs.map((config) => (
              <MenuItem key={config.id} value={config.id}>
                <Box>
                  <Typography variant="body2">
                    {config.name}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    CGST: {config.cgstRate}% | SGST: {config.sgstRate}% | IGST: {config.igstRate}%
                  </Typography>
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </TableCell>

      {showAdvanced && (
        <>
          <TableCell>
            <Typography variant="body2">
              {formatCurrency(item.cgstAmount)}
            </Typography>
          </TableCell>

          <TableCell>
            <Typography variant="body2">
              {formatCurrency(item.sgstAmount)}
            </Typography>
          </TableCell>

          <TableCell>
            <Typography variant="body2">
              {formatCurrency(item.igstAmount)}
            </Typography>
          </TableCell>

          <TableCell>
            <Typography variant="body2">
              {formatCurrency(item.cessAmount)}
            </Typography>
          </TableCell>
        </>
      )}

      <TableCell>
        <Typography variant="body2" fontWeight="medium">
          {formatCurrency(item.totalAmount)}
        </Typography>
      </TableCell>

      {showAdvanced && (
        <TableCell>
          <Box display="flex" gap={1}>
            {item.hsnCode && (
              <Chip
                label={`HSN: ${item.hsnCode}`}
                size="small"
                variant="outlined"
              />
            )}
            {item.sacCode && (
              <Chip
                label={`SAC: ${item.sacCode}`}
                size="small"
                variant="outlined"
              />
            )}
          </Box>
        </TableCell>
      )}

      <TableCell>
        <Box display="flex" gap={1}>
          {!isReadOnly && (
            <>
              <IconButton
                size="small"
                onClick={() => onItemRemove(item.id)}
                color="error"
              >
                <DeleteIcon />
              </IconButton>
            </>
          )}
        </Box>
      </TableCell>
    </TableRow>
  );
};

export default BillItemGSTRow;
