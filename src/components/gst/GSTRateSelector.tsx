import React, { useState, useMemo } from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Chip,
  TextField,
  InputAdornment,
  Tooltip,
  IconButton,
  Collapse,
  Alert
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Info as InfoIcon,
  Receipt as ReceiptIcon
} from '@mui/icons-material';
import { GstConfig } from '../../types';

interface GSTRateSelectorProps {
  value?: string;
  onChange: (configId: string) => void;
  configs: GstConfig[];
  category?: 'goods' | 'services' | 'both';
  showRates?: boolean;
  disabled?: boolean;
  placeholder?: string;
  error?: boolean;
  helperText?: string;
}

const GSTRateSelector: React.FC<GSTRateSelectorProps> = ({
  value,
  onChange,
  configs,
  category,
  showRates = true,
  disabled = false,
  placeholder = 'Select GST Configuration',
  error = false,
  helperText
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [customRate, setCustomRate] = useState<string>('');

  // Filter configs by category if specified
  const filteredConfigs = useMemo(() => {
    if (!category || category === 'both') return configs;
    return configs.filter(config => 
      config.category === category || config.category === 'both'
    );
  }, [configs, category]);

  // Group configs by type for better organization
  const groupedConfigs = useMemo(() => {
    const groups = {
      cgst_sgst: [] as GstConfig[],
      igst: [] as GstConfig[],
      exempt: [] as GstConfig[],
      nil: [] as GstConfig[]
    };

    filteredConfigs.forEach(config => {
      if (groups[config.gstType]) {
        groups[config.gstType].push(config);
      }
    });

    return groups;
  }, [filteredConfigs]);

  const selectedConfig = configs.find(config => config.id === value);

  const getGSTTypeLabel = (gstType: string) => {
    switch (gstType) {
      case 'cgst_sgst': return 'CGST+SGST';
      case 'igst': return 'IGST';
      case 'exempt': return 'Exempt';
      case 'nil': return 'Nil';
      default: return gstType;
    }
  };

  const getRateDisplay = (config: GstConfig) => {
    if (config.gstType === 'exempt' || config.gstType === 'nil') {
      return '0%';
    }
    if (config.gstType === 'igst') {
      return `${config.igstRate}%`;
    }
    return `${config.cgstRate}% + ${config.sgstRate}%`;
  };

  const getGSTTypeColor = (gstType: string) => {
    switch (gstType) {
      case 'cgst_sgst': return 'success';
      case 'igst': return 'info';
      case 'exempt': return 'warning';
      case 'nil': return 'default';
      default: return 'default';
    }
  };

  const handleCustomRateChange = (rate: string) => {
    setCustomRate(rate);
    // You can implement custom rate handling here
    // For now, we'll just store it
  };

  const renderConfigOption = (config: GstConfig) => (
    <MenuItem key={config.id} value={config.id}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="body2" fontWeight="medium">
            {config.name}
          </Typography>
          {showRates && (
            <Typography variant="caption" color="text.secondary">
              {getRateDisplay(config)}
            </Typography>
          )}
        </Box>
        <Chip
          label={getGSTTypeLabel(config.gstType)}
          size="small"
          color={getGSTTypeColor(config.gstType) as any}
        />
        {config.isDefault && (
          <Chip label="Default" size="small" color="primary" />
        )}
      </Box>
    </MenuItem>
  );

  const renderConfigGroup = (gstType: string, configs: GstConfig[]) => {
    if (configs.length === 0) return null;

    return (
      <Box key={gstType}>
        <Typography variant="caption" color="text.secondary" sx={{ px: 2, py: 1, display: 'block' }}>
          {getGSTTypeLabel(gstType)} Configurations
        </Typography>
        {configs.map(renderConfigOption)}
      </Box>
    );
  };

  return (
    <Box>
      <FormControl fullWidth error={error} disabled={disabled}>
        <InputLabel>{placeholder}</InputLabel>
        <Select
          value={value || ''}
          label={placeholder}
          onChange={(e) => onChange(e.target.value)}
          renderValue={(selected) => {
            if (!selected) return placeholder;
            const config = configs.find(c => c.id === selected);
            if (!config) return selected;
            
            return (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ReceiptIcon fontSize="small" />
                <Typography variant="body2">
                  {config.name}
                </Typography>
                {showRates && (
                  <Chip
                    label={getRateDisplay(config)}
                    size="small"
                    color={getGSTTypeColor(config.gstType) as any}
                  />
                )}
              </Box>
            );
          }}
        >
          {Object.entries(groupedConfigs).map(([gstType, configs]) => 
            renderConfigGroup(gstType, configs)
          )}
        </Select>
      </FormControl>

      {helperText && (
        <Typography variant="caption" color={error ? 'error' : 'text.secondary'} sx={{ mt: 0.5, display: 'block' }}>
          {helperText}
        </Typography>
      )}

      {/* Selected Configuration Details */}
      {selectedConfig && (
        <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" color="primary">
              Selected Configuration Details
            </Typography>
            <IconButton
              size="small"
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              {showAdvanced ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            </IconButton>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
            <Chip
              icon={<InfoIcon />}
              label={selectedConfig.description}
              size="small"
              variant="outlined"
            />
            <Chip
              label={`Category: ${selectedConfig.category}`}
              size="small"
              color="default"
            />
          </Box>

          <Collapse in={showAdvanced}>
            <Box sx={{ mt: 2 }}>
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>GST Type:</strong> {getGSTTypeLabel(selectedConfig.gstType)}
                  {selectedConfig.gstType === 'cgst_sgst' && (
                    <><br /><strong>CGST:</strong> {selectedConfig.cgstRate}% | <strong>SGST:</strong> {selectedConfig.sgstRate}%</>
                  )}
                  {selectedConfig.gstType === 'igst' && (
                    <><br /><strong>IGST:</strong> {selectedConfig.igstRate}%</>
                  )}
                  {selectedConfig.cessRate > 0 && (
                    <><br /><strong>CESS:</strong> {selectedConfig.cessRate}%</>
                  )}
                  {selectedConfig.hsnCode && (
                    <><br /><strong>HSN Code:</strong> {selectedConfig.hsnCode}</>
                  )}
                  {selectedConfig.sacCode && (
                    <><br /><strong>SAC Code:</strong> {selectedConfig.sacCode}</>
                  )}
                </Typography>
              </Alert>

              {/* Custom Rate Input (Optional) */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Override Rate:
                </Typography>
                <TextField
                  size="small"
                  placeholder="Custom rate %"
                  value={customRate}
                  onChange={(e) => handleCustomRateChange(e.target.value)}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>
                  }}
                  sx={{ width: 120 }}
                />
                <Typography variant="caption" color="text.secondary">
                  (Leave empty to use default)
                </Typography>
              </Box>
            </Box>
          </Collapse>
        </Box>
      )}

      {/* No Configurations Warning */}
      {filteredConfigs.length === 0 && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          <Typography variant="body2">
            No GST configurations found for {category || 'this'} category. 
            Please create GST configurations first.
          </Typography>
        </Alert>
      )}
    </Box>
  );
};

export default GSTRateSelector;
