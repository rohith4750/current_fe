import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Autocomplete,
  FormHelperText,
  InputAdornment,
  Collapse,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Settings as SettingsIcon,
  Receipt as ReceiptIcon,
  TrendingUp as TrendingUpIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Business as BusinessIcon,
  Category as CategoryIcon,
  Percent as PercentIcon
} from '@mui/icons-material';
import { useGSTCalculationEnhanced } from '../../hooks/useGSTCalculationEnhanced';
import {
  GSTConfigurationEnhanced,
  GstCategory,
  GstType,
  CreateGstConfigData,
  UpdateGstConfigData
} from '../../types';

interface GSTConfigManagementProps {
  onConfigSelect?: (config: GSTConfigurationEnhanced) => void;
  selectedConfigId?: string;
  showAnalytics?: boolean;
}

const GSTConfigManagement: React.FC<GSTConfigManagementProps> = ({
  onConfigSelect,
  selectedConfigId,
  showAnalytics = true
}) => {
  const {
    gstConfigs,
    selectedConfig,
    isCreating,
    isUpdating,
    isDeleting,
    createGSTConfig,
    updateGSTConfig,
    deleteGSTConfig,
    selectGSTConfig,
    activeConfigs,
    recommendedConfigs,
    mostUsedConfigs,
    categoryBreakdown
  } = useGSTCalculationEnhanced();

  const [activeTab, setActiveTab] = useState(0);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingConfig, setEditingConfig] = useState<GSTConfigurationEnhanced | null>(null);
  const [deletingConfig, setDeletingConfig] = useState<GSTConfigurationEnhanced | null>(null);
  const [formData, setFormData] = useState<Partial<GSTConfigurationEnhanced>>({});
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<GstCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Filter configs based on search and filters
  const filteredConfigs = gstConfigs.filter(config => {
    const matchesSearch = config.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         config.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || config.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && config.isActive) ||
                         (statusFilter === 'inactive' && !config.isActive);
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Initialize form data
  const initializeFormData = useCallback((config?: GSTConfigurationEnhanced) => {
    if (config) {
      setFormData({
        name: config.name,
        description: config.description,
        category: config.category,
        gstType: config.gstType,
        cgstRate: config.cgstRate,
        sgstRate: config.sgstRate,
        igstRate: config.igstRate,
        cessRate: config.cessRate,
        hsnCode: config.hsnCode,
        sacCode: config.sacCode,
        effectiveFrom: config.effectiveFrom,
        effectiveTo: config.effectiveTo,
        isDefault: config.isDefault,
        isActive: config.isActive
      });
    } else {
      setFormData({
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
        isDefault: false,
        isActive: true
      });
    }
    setValidationErrors({});
  }, []);

  // Handle form field changes
  const handleFieldChange = useCallback((field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  }, [validationErrors]);

  // Validate form
  const validateForm = useCallback((): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      errors.name = 'Configuration name is required';
    }

    if (!formData.category) {
      errors.category = 'Category is required';
    }

    if (!formData.gstType) {
      errors.gstType = 'GST type is required';
    }

    if (formData.gstType === 'cgst_sgst') {
      if (!formData.cgstRate || formData.cgstRate < 0) {
        errors.cgstRate = 'CGST rate is required and must be non-negative';
      }
      if (!formData.sgstRate || formData.sgstRate < 0) {
        errors.sgstRate = 'SGST rate is required and must be non-negative';
      }
    }

    if (formData.gstType === 'igst') {
      if (!formData.igstRate || formData.igstRate < 0) {
        errors.igstRate = 'IGST rate is required and must be non-negative';
      }
    }

    if (formData.cessRate && formData.cessRate < 0) {
      errors.cessRate = 'CESS rate must be non-negative';
    }

    if (!formData.effectiveFrom) {
      errors.effectiveFrom = 'Effective from date is required';
    }

    if (formData.effectiveTo && formData.effectiveFrom && 
        new Date(formData.effectiveTo) <= new Date(formData.effectiveFrom)) {
      errors.effectiveTo = 'Effective to date must be after effective from date';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  // Handle create config
  const handleCreateConfig = useCallback(async () => {
    if (!validateForm()) return;

    try {
      await createGSTConfig(formData as GSTConfigurationEnhanced);
      setShowCreateDialog(false);
      initializeFormData();
    } catch (error) {
      console.error('Failed to create GST configuration:', error);
    }
  }, [formData, validateForm, createGSTConfig, initializeFormData]);

  // Handle update config
  const handleUpdateConfig = useCallback(async () => {
    if (!validateForm() || !editingConfig) return;

    try {
      await updateGSTConfig(editingConfig.id, formData);
      setShowEditDialog(false);
      setEditingConfig(null);
      initializeFormData();
    } catch (error) {
      console.error('Failed to update GST configuration:', error);
    }
  }, [formData, validateForm, editingConfig, updateGSTConfig, initializeFormData]);

  // Handle delete config
  const handleDeleteConfig = useCallback(async () => {
    if (!deletingConfig) return;

    try {
      await deleteGSTConfig(deletingConfig.id);
      setShowDeleteDialog(false);
      setDeletingConfig(null);
    } catch (error) {
      console.error('Failed to delete GST configuration:', error);
    }
  }, [deletingConfig, deleteGSTConfig]);

  // Handle config selection
  const handleConfigSelect = useCallback((config: GSTConfigurationEnhanced) => {
    selectGSTConfig(config);
    onConfigSelect?.(config);
  }, [selectGSTConfig, onConfigSelect]);

  // Get GST type display
  const getGSTTypeDisplay = (config: GSTConfigurationEnhanced) => {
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

  // Get category color
  const getCategoryColor = (category: GstCategory) => {
    switch (category) {
      case 'goods':
        return 'primary';
      case 'services':
        return 'secondary';
      case 'both':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          <SettingsIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          GST Configuration Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            initializeFormData();
            setShowCreateDialog(true);
          }}
        >
          Add Configuration
        </Button>
      </Box>

      {/* Tabs */}
      <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
        <Tab label="All Configurations" />
        <Tab label="Recommended" />
        <Tab label="Most Used" />
        {showAnalytics && <Tab label="Analytics" />}
      </Tabs>

      {/* Tab Content */}
      {activeTab === 0 && (
        <Box>
          {/* Filters */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Search Configurations"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><InfoIcon /></InputAdornment>
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={categoryFilter}
                      label="Category"
                      onChange={(e) => setCategoryFilter(e.target.value as GstCategory | 'all')}
                    >
                      <MenuItem value="all">All Categories</MenuItem>
                      <MenuItem value="goods">Goods</MenuItem>
                      <MenuItem value="services">Services</MenuItem>
                      <MenuItem value="both">Both</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={statusFilter}
                      label="Status"
                      onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
                    >
                      <MenuItem value="all">All Status</MenuItem>
                      <MenuItem value="active">Active</MenuItem>
                      <MenuItem value="inactive">Inactive</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setSearchQuery('');
                      setCategoryFilter('all');
                      setStatusFilter('all');
                    }}
                  >
                    Clear Filters
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Configurations Table */}
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>GST Type</TableCell>
                  <TableCell>Rate</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Usage</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredConfigs.map((config) => (
                  <TableRow 
                    key={config.id}
                    selected={selectedConfigId === config.id}
                    hover
                    onClick={() => handleConfigSelect(config)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell>
                      <Box>
                        <Typography variant="body1" fontWeight="medium">
                          {config.name}
                          {config.isDefault && (
                            <Chip
                              label="Default"
                              size="small"
                              color="primary"
                              sx={{ ml: 1 }}
                            />
                          )}
                        </Typography>
                        {config.description && (
                          <Typography variant="caption" color="text.secondary">
                            {config.description}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={config.category}
                        color={getCategoryColor(config.category)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {config.gstType.replace('_', ' + ').toUpperCase()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {getGSTTypeDisplay(config)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={config.isActive ? 'Active' : 'Inactive'}
                        color={config.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {config.usageCount} times
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingConfig(config);
                          initializeFormData(config);
                          setShowEditDialog(true);
                        }}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingConfig(config);
                          setShowDeleteDialog(true);
                        }}
                        color="error"
                        disabled={config.isDefault}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {activeTab === 1 && (
        <Box>
          <Typography variant="h6" gutterBottom>
            Recommended Configurations
          </Typography>
          <Grid container spacing={2}>
            {recommendedConfigs.map((config) => (
              <Grid item xs={12} md={6} lg={4} key={config.id}>
                <Card 
                  sx={{ 
                    cursor: 'pointer',
                    border: selectedConfigId === config.id ? 2 : 1,
                    borderColor: selectedConfigId === config.id ? 'primary.main' : 'divider'
                  }}
                  onClick={() => handleConfigSelect(config)}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                      <Typography variant="h6" component="h3">
                        {config.name}
                      </Typography>
                      <StarIcon color="warning" />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {config.description}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                      <Chip
                        label={config.category}
                        color={getCategoryColor(config.category)}
                        size="small"
                      />
                      <Chip
                        label={getGSTTypeDisplay(config)}
                        variant="outlined"
                        size="small"
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      Used {config.usageCount} times
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {activeTab === 2 && (
        <Box>
          <Typography variant="h6" gutterBottom>
            Most Used Configurations
          </Typography>
          <List>
            {mostUsedConfigs.map((config, index) => (
              <ListItem
                key={config.id}
                button
                onClick={() => handleConfigSelect(config)}
                sx={{
                  border: selectedConfigId === config.id ? 2 : 1,
                  borderColor: selectedConfigId === config.id ? 'primary.main' : 'divider',
                  borderRadius: 1,
                  mb: 1
                }}
              >
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="h6" component="span">
                        #{index + 1}
                      </Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {config.name}
                      </Typography>
                      {config.isDefault && (
                        <Chip label="Default" size="small" color="primary" />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        {config.description}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                        <Chip
                          label={config.category}
                          color={getCategoryColor(config.category)}
                          size="small"
                        />
                        <Chip
                          label={getGSTTypeDisplay(config)}
                          variant="outlined"
                          size="small"
                        />
                      </Box>
                    </Box>
                  }
                />
                <ListItemSecondaryAction>
                  <Typography variant="h6" color="primary">
                    {config.usageCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    times used
                  </Typography>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        </Box>
      )}

      {activeTab === 3 && showAnalytics && (
        <Box>
          <Typography variant="h6" gutterBottom>
            GST Configuration Analytics
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    <CategoryIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Category Breakdown
                  </Typography>
                  {Object.entries(categoryBreakdown).map(([category, count]) => (
                    <Box key={category} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                        {category}
                      </Typography>
                      <Typography variant="body2" fontWeight="medium">
                        {count} configurations
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    <TrendingUpIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Usage Statistics
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Total Configurations:</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {gstConfigs.length}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Active Configurations:</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {activeConfigs.length}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Recommended Configurations:</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {recommendedConfigs.length}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Create Dialog */}
      <Dialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Create GST Configuration</DialogTitle>
        <DialogContent>
          <GSTConfigForm
            formData={formData}
            validationErrors={validationErrors}
            onFieldChange={handleFieldChange}
            showAdvancedSettings={showAdvancedSettings}
            onToggleAdvancedSettings={() => setShowAdvancedSettings(!showAdvancedSettings)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCreateDialog(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateConfig}
            disabled={isCreating}
            startIcon={isCreating ? <CircularProgress size={20} /> : <SaveIcon />}
          >
            {isCreating ? 'Creating...' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={showEditDialog}
        onClose={() => setShowEditDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Edit GST Configuration</DialogTitle>
        <DialogContent>
          <GSTConfigForm
            formData={formData}
            validationErrors={validationErrors}
            onFieldChange={handleFieldChange}
            showAdvancedSettings={showAdvancedSettings}
            onToggleAdvancedSettings={() => setShowAdvancedSettings(!showAdvancedSettings)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowEditDialog(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleUpdateConfig}
            disabled={isUpdating}
            startIcon={isUpdating ? <CircularProgress size={20} /> : <SaveIcon />}
          >
            {isUpdating ? 'Updating...' : 'Update'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
      >
        <DialogTitle>Delete GST Configuration</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the configuration "{deletingConfig?.name}"?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteConfig}
            disabled={isDeleting}
            startIcon={isDeleting ? <CircularProgress size={20} /> : <DeleteIcon />}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// GST Configuration Form Component
interface GSTConfigFormProps {
  formData: Partial<GSTConfigurationEnhanced>;
  validationErrors: Record<string, string>;
  onFieldChange: (field: string, value: any) => void;
  showAdvancedSettings: boolean;
  onToggleAdvancedSettings: () => void;
}

const GSTConfigForm: React.FC<GSTConfigFormProps> = ({
  formData,
  validationErrors,
  onFieldChange,
  showAdvancedSettings,
  onToggleAdvancedSettings
}) => {
  return (
    <Box sx={{ mt: 2 }}>
      <Grid container spacing={2}>
        {/* Basic Information */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Configuration Name"
            value={formData.name || ''}
            onChange={(e) => onFieldChange('name', e.target.value)}
            error={!!validationErrors.name}
            helperText={validationErrors.name}
            required
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <FormControl fullWidth error={!!validationErrors.category}>
            <InputLabel>Category</InputLabel>
            <Select
              value={formData.category || 'goods'}
              label="Category"
              onChange={(e) => onFieldChange('category', e.target.value)}
            >
              <MenuItem value="goods">Goods</MenuItem>
              <MenuItem value="services">Services</MenuItem>
              <MenuItem value="both">Both</MenuItem>
            </Select>
            {validationErrors.category && (
              <FormHelperText>{validationErrors.category}</FormHelperText>
            )}
          </FormControl>
        </Grid>
        
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Description"
            multiline
            rows={2}
            value={formData.description || ''}
            onChange={(e) => onFieldChange('description', e.target.value)}
          />
        </Grid>

        {/* GST Type and Rates */}
        <Grid item xs={12} md={6}>
          <FormControl fullWidth error={!!validationErrors.gstType}>
            <InputLabel>GST Type</InputLabel>
            <Select
              value={formData.gstType || 'cgst_sgst'}
              label="GST Type"
              onChange={(e) => onFieldChange('gstType', e.target.value)}
            >
              <MenuItem value="cgst_sgst">CGST + SGST</MenuItem>
              <MenuItem value="igst">IGST</MenuItem>
              <MenuItem value="exempt">Exempt</MenuItem>
              <MenuItem value="nil">Nil Rated</MenuItem>
            </Select>
            {validationErrors.gstType && (
              <FormHelperText>{validationErrors.gstType}</FormHelperText>
            )}
          </FormControl>
        </Grid>

        {formData.gstType === 'cgst_sgst' && (
          <>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="CGST Rate (%)"
                type="number"
                value={formData.cgstRate || 0}
                onChange={(e) => onFieldChange('cgstRate', parseFloat(e.target.value) || 0)}
                error={!!validationErrors.cgstRate}
                helperText={validationErrors.cgstRate}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="SGST Rate (%)"
                type="number"
                value={formData.sgstRate || 0}
                onChange={(e) => onFieldChange('sgstRate', parseFloat(e.target.value) || 0)}
                error={!!validationErrors.sgstRate}
                helperText={validationErrors.sgstRate}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>
                }}
              />
            </Grid>
          </>
        )}

        {formData.gstType === 'igst' && (
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="IGST Rate (%)"
              type="number"
              value={formData.igstRate || 0}
              onChange={(e) => onFieldChange('igstRate', parseFloat(e.target.value) || 0)}
              error={!!validationErrors.igstRate}
              helperText={validationErrors.igstRate}
              InputProps={{
                endAdornment: <InputAdornment position="end">%</InputAdornment>
              }}
            />
          </Grid>
        )}

        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="CESS Rate (%)"
            type="number"
            value={formData.cessRate || 0}
            onChange={(e) => onFieldChange('cessRate', parseFloat(e.target.value) || 0)}
            error={!!validationErrors.cessRate}
            helperText={validationErrors.cessRate}
            InputProps={{
              endAdornment: <InputAdornment position="end">%</InputAdornment>
            }}
          />
        </Grid>

        {/* Advanced Settings */}
        <Grid item xs={12}>
          <Button
            startIcon={showAdvancedSettings ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            onClick={onToggleAdvancedSettings}
          >
            Advanced Settings
          </Button>
        </Grid>

        <Collapse in={showAdvancedSettings} timeout="auto" unmountOnExit>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="HSN Code"
                value={formData.hsnCode || ''}
                onChange={(e) => onFieldChange('hsnCode', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SAC Code"
                value={formData.sacCode || ''}
                onChange={(e) => onFieldChange('sacCode', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Effective From"
                type="date"
                value={formData.effectiveFrom || ''}
                onChange={(e) => onFieldChange('effectiveFrom', e.target.value)}
                error={!!validationErrors.effectiveFrom}
                helperText={validationErrors.effectiveFrom}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Effective To"
                type="date"
                value={formData.effectiveTo || ''}
                onChange={(e) => onFieldChange('effectiveTo', e.target.value)}
                error={!!validationErrors.effectiveTo}
                helperText={validationErrors.effectiveTo}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isDefault || false}
                    onChange={(e) => onFieldChange('isDefault', e.target.checked)}
                  />
                }
                label="Set as Default Configuration"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isActive !== false}
                    onChange={(e) => onFieldChange('isActive', e.target.checked)}
                  />
                }
                label="Active"
              />
            </Grid>
          </Grid>
        </Collapse>
      </Grid>
    </Box>
  );
};

export default GSTConfigManagement;
