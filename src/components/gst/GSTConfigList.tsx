import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Tooltip,
  Alert,
  Snackbar
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon
} from '@mui/icons-material';
import { GstConfig } from '../../types';

interface GSTConfigListProps {
  configs: GstConfig[];
  onConfigSelect: (config: GstConfig) => void;
  onConfigEdit: (config: GstConfig) => void;
  onConfigDelete: (id: string) => void;
  onAddNew: () => void;
  selectedConfigId?: string;
  isLoading?: boolean;
}

const GSTConfigList: React.FC<GSTConfigListProps> = ({
  configs,
  onConfigSelect,
  onConfigEdit,
  onConfigDelete,
  onAddNew,
  selectedConfigId,
  isLoading = false
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filteredConfigs = configs.filter(config => {
    const matchesSearch = config.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         config.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || config.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || config.isActive === (statusFilter === 'active');
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getGSTTypeLabel = (gstType: string) => {
    switch (gstType) {
      case 'cgst_sgst': return 'CGST+SGST';
      case 'igst': return 'IGST';
      case 'exempt': return 'Exempt';
      case 'nil': return 'Nil';
      default: return gstType;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'goods': return 'Goods';
      case 'services': return 'Services';
      case 'both': return 'Both';
      default: return category;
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

  const handleDelete = (configId: string) => {
    setDeleteConfirm(configId);
  };

  const confirmDelete = () => {
    if (deleteConfirm) {
      onConfigDelete(deleteConfirm);
      setDeleteConfirm(null);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirm(null);
  };

  return (
    <Box>
      {/* Header and Controls */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h2">
          GST Configurations
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={onAddNew}
          color="primary"
        >
          Add New Configuration
        </Button>
      </Box>

      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField
              label="Search Configurations"
              variant="outlined"
              size="small"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
              sx={{ minWidth: 250 }}
            />
            
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Category</InputLabel>
              <Select
                value={categoryFilter}
                label="Category"
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <MenuItem value="all">All Categories</MenuItem>
                <MenuItem value="goods">Goods</MenuItem>
                <MenuItem value="services">Services</MenuItem>
                <MenuItem value="both">Both</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
              </Select>
            </FormControl>
          </Box>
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
              <TableCell>HSN/SAC</TableCell>
              <TableCell>Default</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredConfigs.map((config) => (
              <TableRow
                key={config.id}
                hover
                selected={selectedConfigId === config.id}
                onClick={() => onConfigSelect(config)}
                sx={{ cursor: 'pointer' }}
              >
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      {config.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {config.description}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={getCategoryLabel(config.category)}
                    size="small"
                    color={config.category === 'both' ? 'primary' : 'default'}
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={getGSTTypeLabel(config.gstType)}
                    size="small"
                    color={config.gstType === 'cgst_sgst' ? 'success' : 'info'}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {getRateDisplay(config)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {config.hsnCode || config.sacCode || '-'}
                  </Typography>
                </TableCell>
                <TableCell>
                  {config.isDefault && (
                    <Chip label="Default" size="small" color="primary" />
                  )}
                </TableCell>
                <TableCell>
                  <Chip
                    label={config.isActive ? 'Active' : 'Inactive'}
                    size="small"
                    color={config.isActive ? 'success' : 'default'}
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Tooltip title="Edit Configuration">
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          onConfigEdit(config);
                        }}
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Configuration">
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(config.id);
                        }}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Empty State */}
      {filteredConfigs.length === 0 && !isLoading && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body1" color="text.secondary">
            No GST configurations found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {searchQuery || categoryFilter !== 'all' || statusFilter !== 'all' 
              ? 'Try adjusting your search or filters'
              : 'Create your first GST configuration to get started'
            }
          </Typography>
        </Box>
      )}

      {/* Delete Confirmation Dialog */}
      <Snackbar
        open={!!deleteConfirm}
        autoHideDuration={6000}
        onClose={cancelDelete}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={cancelDelete}
          severity="warning"
          action={
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button color="inherit" size="small" onClick={cancelDelete}>
                Cancel
              </Button>
              <Button color="error" size="small" onClick={confirmDelete}>
                Delete
              </Button>
            </Box>
          }
        >
          Are you sure you want to delete this GST configuration?
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default GSTConfigList;
