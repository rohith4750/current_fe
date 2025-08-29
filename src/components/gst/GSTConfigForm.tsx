import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Button,
  Grid,
  Divider,
  Alert,
  InputAdornment,
  Chip
} from '@mui/material';
import { Save as SaveIcon, Cancel as CancelIcon } from '@mui/icons-material';
import { GstConfig, CreateGstConfigData, UpdateGstConfigData } from '../../types';

interface GSTConfigFormProps {
  config?: GstConfig;
  mode: 'create' | 'edit';
  onSubmit: (data: CreateGstConfigData | UpdateGstConfigData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const GSTConfigForm: React.FC<GSTConfigFormProps> = ({
  config,
  mode,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const [formData, setFormData] = useState<CreateGstConfigData>({
    name: '',
    description: '',
    category: 'goods',
    gstType: 'cgst_sgst',
    cgstRate: 0,
    sgstRate: 0,
    igstRate: 0,
    cessRate: 0,
    hsnCode: '',
    sacCode: '',
    effectiveFrom: new Date().toISOString().split('T')[0],
    effectiveTo: '',
    isDefault: false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (config && mode === 'edit') {
      setFormData({
        name: config.name,
        description: config.description,
        category: config.category,
        gstType: config.gstType,
        cgstRate: config.cgstRate,
        sgstRate: config.sgstRate,
        igstRate: config.igstRate,
        cessRate: config.cessRate,
        hsnCode: config.hsnCode || '',
        sacCode: config.sacCode || '',
        effectiveFrom: config.effectiveFrom.split('T')[0],
        effectiveTo: config.effectiveTo ? config.effectiveTo.split('T')[0] : '',
        isDefault: config.isDefault
      });
    }
  }, [config, mode]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!formData.effectiveFrom) {
      newErrors.effectiveFrom = 'Effective from date is required';
    }

    if (formData.effectiveTo && formData.effectiveFrom > formData.effectiveTo) {
      newErrors.effectiveTo = 'Effective to date must be after effective from date';
    }

    if (formData.gstType === 'cgst_sgst') {
      if (formData.cgstRate <= 0) {
        newErrors.cgstRate = 'CGST rate must be greater than 0';
      }
      if (formData.sgstRate <= 0) {
        newErrors.sgstRate = 'SGST rate must be greater than 0';
      }
      if (formData.cgstRate !== formData.sgstRate) {
        newErrors.sgstRate = 'CGST and SGST rates must be equal for intra-state supply';
      }
    } else if (formData.gstType === 'igst') {
      if (formData.igstRate <= 0) {
        newErrors.igstRate = 'IGST rate must be greater than 0';
      }
    }

    if (formData.cessRate < 0) {
      newErrors.cessRate = 'CESS rate cannot be negative';
    }

    if (formData.category === 'goods' && !formData.hsnCode) {
      newErrors.hsnCode = 'HSN code is required for goods';
    }

    if (formData.category === 'services' && !formData.sacCode) {
      newErrors.sacCode = 'SAC code is required for services';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleInputChange = (field: keyof CreateGstConfigData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const getGSTTypeDescription = () => {
    switch (formData.gstType) {
      case 'cgst_sgst':
        return 'CGST + SGST for intra-state supply';
      case 'igst':
        return 'IGST for inter-state supply';
      case 'exempt':
        return 'GST exempt items';
      case 'nil':
        return 'Nil rated items';
      default:
        return '';
    }
  };

  const isRateFieldVisible = (field: 'cgstRate' | 'sgstRate' | 'igstRate') => {
    if (field === 'cgstRate' || field === 'sgstRate') {
      return formData.gstType === 'cgst_sgst';
    }
    if (field === 'igstRate') {
      return formData.gstType === 'igst';
    }
    return false;
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {mode === 'create' ? 'Create New GST Configuration' : 'Edit GST Configuration'}
        </Typography>
        
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Basic Information
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Configuration Name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                error={!!errors.name}
                helperText={errors.name}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                error={!!errors.description}
                helperText={errors.description}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={formData.category}
                  label="Category"
                  onChange={(e) => handleInputChange('category', e.target.value)}
                >
                  <MenuItem value="goods">Goods</MenuItem>
                  <MenuItem value="services">Services</MenuItem>
                  <MenuItem value="both">Both</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>GST Type</InputLabel>
                <Select
                  value={formData.gstType}
                  label="GST Type"
                  onChange={(e) => handleInputChange('gstType', e.target.value)}
                >
                  <MenuItem value="cgst_sgst">CGST + SGST</MenuItem>
                  <MenuItem value="igst">IGST</MenuItem>
                  <MenuItem value="exempt">Exempt</MenuItem>
                  <MenuItem value="nil">Nil</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* GST Type Description */}
            <Grid item xs={12}>
              <Alert severity="info" sx={{ mb: 2 }}>
                {getGSTTypeDescription()}
              </Alert>
            </Grid>

            {/* Rate Configuration */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Rate Configuration
              </Typography>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="CGST Rate (%)"
                type="number"
                value={formData.cgstRate}
                onChange={(e) => handleInputChange('cgstRate', parseFloat(e.target.value) || 0)}
                error={!!errors.cgstRate}
                helperText={errors.cgstRate}
                disabled={!isRateFieldVisible('cgstRate')}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="SGST Rate (%)"
                type="number"
                value={formData.sgstRate}
                onChange={(e) => handleInputChange('sgstRate', parseFloat(e.target.value) || 0)}
                error={!!errors.sgstRate}
                helperText={errors.sgstRate}
                disabled={!isRateFieldVisible('sgstRate')}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="IGST Rate (%)"
                type="number"
                value={formData.igstRate}
                onChange={(e) => handleInputChange('igstRate', parseFloat(e.target.value) || 0)}
                error={!!errors.igstRate}
                helperText={errors.igstRate}
                disabled={!isRateFieldVisible('igstRate')}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="CESS Rate (%)"
                type="number"
                value={formData.cessRate}
                onChange={(e) => handleInputChange('cessRate', parseFloat(e.target.value) || 0)}
                error={!!errors.cessRate}
                helperText={errors.cessRate}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
            </Grid>

            {/* HSN/SAC Codes */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                HSN/SAC Codes
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="HSN Code (Goods)"
                value={formData.hsnCode}
                onChange={(e) => handleInputChange('hsnCode', e.target.value)}
                error={!!errors.hsnCode}
                helperText={errors.hsnCode || 'Harmonized System of Nomenclature code for goods'}
                disabled={formData.category === 'services'}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SAC Code (Services)"
                value={formData.sacCode}
                onChange={(e) => handleInputChange('sacCode', e.target.value)}
                error={!!errors.sacCode}
                helperText={errors.sacCode || 'Services Accounting Code for services'}
                disabled={formData.category === 'goods'}
              />
            </Grid>

            {/* Effective Dates */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Effective Dates
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Effective From"
                type="date"
                value={formData.effectiveFrom}
                onChange={(e) => handleInputChange('effectiveFrom', e.target.value)}
                error={!!errors.effectiveFrom}
                helperText={errors.effectiveFrom}
                required
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Effective To (Optional)"
                type="date"
                value={formData.effectiveTo}
                onChange={(e) => handleInputChange('effectiveTo', e.target.value)}
                error={!!errors.effectiveTo}
                helperText={errors.effectiveTo}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Settings */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Settings
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isDefault}
                    onChange={(e) => handleInputChange('isDefault', e.target.checked)}
                  />
                }
                label="Set as Default Configuration"
              />
              <Typography variant="caption" color="text.secondary" display="block">
                This configuration will be used as default for new items
              </Typography>
            </Grid>

            {/* Summary */}
            {formData.gstType !== 'exempt' && formData.gstType !== 'nil' && (
              <Grid item xs={12}>
                <Alert severity="info">
                  <Typography variant="body2">
                    <strong>Total GST Rate:</strong> {
                      formData.gstType === 'cgst_sgst' 
                        ? `${formData.cgstRate + formData.sgstRate}% (CGST: ${formData.cgstRate}% + SGST: ${formData.sgstRate}%)`
                        : `${formData.igstRate}% (IGST)`
                    }
                    {formData.cessRate > 0 && ` + CESS: ${formData.cessRate}%`}
                  </Typography>
                </Alert>
              </Grid>
            )}

            {/* Action Buttons */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  onClick={onCancel}
                  disabled={isLoading}
                  startIcon={<CancelIcon />}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isLoading}
                  startIcon={<SaveIcon />}
                >
                  {isLoading ? 'Saving...' : (mode === 'create' ? 'Create Configuration' : 'Update Configuration')}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </CardContent>
    </Card>
  );
};

export default GSTConfigForm;
