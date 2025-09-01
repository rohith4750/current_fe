import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import {
  Card,
  Table,
  Button,
  Input,
  Select,
  Space,
  Modal,
  Form,
  InputNumber,
  Switch,
  Tag,
  Progress,
  Tooltip,
  message,
  Row,
  Col,
  Typography,
  Divider,
  Badge,
  Avatar,
  Statistic
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  FilterOutlined,
  ReloadOutlined,
  ExportOutlined,
  InboxOutlined,
  ShoppingOutlined,
  DollarOutlined,
  BarcodeOutlined,
  SettingOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined
} from '@ant-design/icons';
import { stockService, productService } from '../../services';
import { StockItem, CreateStockItemData, UpdateStockItemData, Category as CategoryType, StockItemQueryParams } from '../../types';
import Loading from '../../components/common/loading';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface StockItemFormData {
  name: string;
  description: string;
  sku: string;
  categoryId: string;
  sellingPrice: number;
  costPrice: number;
  currentStock: number;
  minimumStock: number;
  unit: string;
  isGstApplicable: boolean;
  gstRate: number;
}

const Products: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStock, setFilterStock] = useState<StockItemQueryParams['stockStatus']>('all');
  const [openModal, setOpenModal] = useState(false);
  const [editingStockItem, setEditingStockItem] = useState<StockItem | null>(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Fetch stock items with pagination and filters
  const { data: stockItemsData, isLoading, error } = useQuery(
    ['stockItems', page, pageSize, searchQuery, filterCategory, filterStock],
    () => stockService.getStockItems({
      page,
      limit: pageSize,
      search: searchQuery || undefined,
      categoryId: filterCategory === 'all' ? undefined : filterCategory,
      stockStatus: filterStock === 'all' ? undefined : filterStock
    }),
    {
      keepPreviousData: true,
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch categories
  const { data: categories, error: categoriesError, isLoading: categoriesLoading } = useQuery(
    ['categories'],
    productService.getCategories,
    {
      staleTime: 600000, // 10 minutes
      retry: 3,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
    }
  );

  // Ensure categories is always an array
  const safeCategories: CategoryType[] = useMemo(() => {
    if (Array.isArray(categories)) {
      return categories;
    }
    if (categories && typeof categories === 'object' && categories !== null) {
      const categoriesObj = categories as any;
      
      if ('categories' in categoriesObj && Array.isArray(categoriesObj.categories)) {
        return categoriesObj.categories;
      }
      if ('data' in categoriesObj && Array.isArray(categoriesObj.data)) {
        return categoriesObj.data;
      }
      if ('items' in categoriesObj && Array.isArray(categoriesObj.items)) {
        return categoriesObj.items;
      }
    }
    return [];
  }, [categories]);

  // Create product mutation
  const createStockItemMutation = useMutation(
    stockService.createStockItem,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['stockItems']);
        message.success('Stock item created successfully!');
        handleCloseModal();
      },
      onError: (error: any) => {
        message.error(error.message || 'Failed to create stock item');
      }
    }
  );

  // Update stock item mutation
  const updateStockItemMutation = useMutation(
    ({ id, data }: { id: string; data: UpdateStockItemData }) =>
      stockService.updateStockItem(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['stockItems']);
        message.success('Product updated successfully!');
        handleCloseModal();
      },
      onError: (error: any) => {
        message.error(error.message || 'Failed to update product');
      }
    }
  );

  // Delete stock item mutation
  const deleteStockItemMutation = useMutation(
    stockService.deleteStockItem,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['stockItems']);
        message.success('Stock item deleted successfully!');
      },
      onError: (error: any) => {
        message.error(error.message || 'Failed to delete stock item');
      }
    }
  );

  const handleOpenModal = (stockItem?: StockItem) => {
    if (stockItem) {
      setEditingStockItem(stockItem);
      form.setFieldsValue({
        name: stockItem.name,
        description: stockItem.description,
        sku: stockItem.sku,
        categoryId: stockItem.categoryId,
        sellingPrice: stockItem.sellingPrice,
        costPrice: stockItem.costPrice,
        currentStock: stockItem.currentStock,
        minimumStock: stockItem.minimumStock,
        unit: stockItem.unit,
        isGstApplicable: stockItem.isGstApplicable,
        gstRate: stockItem.gstRate
      });
    } else {
      setEditingStockItem(null);
      form.resetFields();
    }
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setEditingStockItem(null);
    form.resetFields();
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();
      
      if (editingStockItem) {
        await updateStockItemMutation.mutateAsync({
          id: editingStockItem.id,
          data: values
        });
      } else {
        await createStockItemMutation.mutateAsync(values as CreateStockItemData);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (stockItem: StockItem) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this product?',
      content: `This will permanently delete "${stockItem.name}" and cannot be undone.`,
      okText: 'Yes, Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
      try {
        await deleteStockItemMutation.mutateAsync(stockItem.id);
      } catch (error) {
        console.error('Delete error:', error);
      }
      },
    });
  };

  const getStockStatus = (stockItem: StockItem) => {
    if (stockItem.currentStock === 0) return { status: 'Out of Stock', color: 'error' as const };
    if (stockItem.currentStock <= stockItem.minimumStock) return { status: 'Low Stock', color: 'warning' as const };
    return { status: 'In Stock', color: 'success' as const };
  };

  const getStockPercentage = (stockItem: StockItem) => {
    const maxStock = Math.max(stockItem.currentStock, stockItem.minimumStock * 2);
    return (stockItem.currentStock / maxStock) * 100;
  };

  const filteredStockItems = useMemo(() => {
    let stockItems: StockItem[] = [];
    const data = stockItemsData as any;
    
    if (data?.stockItems && Array.isArray(data.stockItems)) {
      stockItems = data.stockItems;
    } else if (data?.data && Array.isArray(data.data)) {
      stockItems = data.data;
    }
    
    if (stockItems.length === 0) {
      return [];
    }

    // Apply stock filter
    if (filterStock !== 'all') {
      stockItems = stockItems.filter(stockItem => {
        const stockStatus = getStockStatus(stockItem);
        if (filterStock === 'low') return stockStatus.color === 'warning';
        if (filterStock === 'out') return stockStatus.color === 'error';
        if (filterStock === 'normal') return stockStatus.color === 'success';
        return true;
      });
    }

    return stockItems;
  }, [stockItemsData, filterStock]);

  // Table columns
  const columns = [
    {
      title: 'Stock Item',
      key: 'name',
      render: (stockItem: StockItem) => (
        <div>
          <div style={{ fontWeight: 600, color: '#1f2937', marginBottom: 4 }}>
            {stockItem.name}
          </div>
          <div style={{ color: '#6b7280', fontSize: '12px' }}>
            {stockItem.description}
          </div>
        </div>
      ),
    },
    {
      title: 'Category',
      key: 'category',
      render: (stockItem: StockItem) => {
        const category = safeCategories.find(c => c.id === stockItem.categoryId);
        return (
          <Tag 
            icon={<InboxOutlined />} 
            color="blue"
            style={{ borderRadius: 6, padding: '4px 8px' }}
          >
            {category?.name || 'Unknown'}
          </Tag>
        );
      },
    },
    {
      title: 'SKU',
      key: 'sku',
      render: (stockItem: StockItem) => (
        <Tag 
          icon={<BarcodeOutlined />}
          style={{ 
            fontFamily: 'monospace', 
            backgroundColor: '#f3f4f6',
            border: '1px solid #d1d5db',
            color: '#374151'
          }}
        >
          {stockItem.sku}
        </Tag>
      ),
    },
    {
      title: 'Price',
      key: 'price',
      render: (stockItem: StockItem) => (
        <div>
          <div style={{ fontWeight: 600, color: '#059669', fontSize: '14px' }}>
            ₹{stockItem.sellingPrice.toLocaleString()}
          </div>
          <div style={{ color: '#6b7280', fontSize: '12px' }}>
            Cost: ₹{stockItem.costPrice.toLocaleString()}
          </div>
        </div>
      ),
    },
    {
      title: 'Stock',
      key: 'stock',
      render: (stockItem: StockItem) => {
        const stockStatus = getStockStatus(stockItem);
        const stockPercentage = getStockPercentage(stockItem);
        
        return (
          <div style={{ minWidth: 140 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 600, color: '#1f2937' }}>
                {stockItem.currentStock}
              </span>
              <span style={{ color: '#6b7280', fontSize: '12px' }}>
                Min: {stockItem.minimumStock}
              </span>
            </div>
            <Progress
              percent={Math.min(stockPercentage, 100)}
              size="small"
              status={stockStatus.color === 'error' ? 'exception' : undefined}
              strokeColor={
                stockStatus.color === 'success' ? '#10b981' :
                stockStatus.color === 'warning' ? '#f59e0b' : '#ef4444'
              }
            />
          </div>
        );
      },
    },
    {
      title: 'Status',
      key: 'status',
      render: (stockItem: StockItem) => {
        const stockStatus = getStockStatus(stockItem);
        const icon = 
          stockStatus.color === 'success' ? <CheckCircleOutlined /> :
          stockStatus.color === 'warning' ? <ExclamationCircleOutlined /> :
          <CloseCircleOutlined />;
        
        return (
          <Badge
            status={stockStatus.color}
            text={
              <Tag 
                color={stockStatus.color}
                icon={icon}
                style={{ borderRadius: 6, padding: '4px 8px' }}
              >
                {stockStatus.status}
              </Tag>
            }
          />
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right' as const,
      render: (stockItem: StockItem) => (
        <Space size="small">
          <Tooltip title="View Details">
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              size="small"
              style={{ color: '#3b82f6' }}
            />
          </Tooltip>
          <Tooltip title="Edit Product">
            <Button 
              type="text" 
              icon={<EditOutlined />} 
              size="small"
              style={{ color: '#f59e0b' }}
              onClick={() => handleOpenModal(stockItem)}
            />
          </Tooltip>
          <Tooltip title="Delete Product">
            <Button 
              type="text" 
              icon={<DeleteOutlined />} 
              size="small"
              danger
              onClick={() => handleDelete(stockItem)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  if (isLoading || categoriesLoading) {
    return <Loading text="Loading stock items and categories..." size="large" />;
  }

  if (error) {
    return (
      <Card style={{ margin: 16 }}>
        <div style={{ textAlign: 'center', padding: 32 }}>
          <CloseCircleOutlined style={{ fontSize: 48, color: '#ef4444', marginBottom: 16 }} />
          <Title level={4} style={{ color: '#ef4444' }}>
            Failed to load stock items
          </Title>
          <Text type="secondary">Please try again later</Text>
        </div>
      </Card>
    );
  }

  if (categoriesError) {
    console.error('Categories error:', categoriesError);
  }

  const totalItems = (stockItemsData as any)?.pagination?.total || 0;

  return (
    <div style={{ padding: 24, background: '#f5f5f5', minHeight: '100vh' }}>
      {/* Header */}
      <Card
        style={{
          marginBottom: 24,
          background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
          border: 'none',
          borderRadius: 12,
        }}
        bodyStyle={{ padding: 24 }}
      >
        <Row justify="space-between" align="middle">
          <Col>
            <Row align="middle" gutter={16}>
              <Col>
                <Avatar 
                  size={48} 
                  icon={<InboxOutlined />} 
                  style={{ backgroundColor: '#f59e0b' }}
                />
              </Col>
              <Col>
                <Title level={2} style={{ color: 'white', margin: 0 }}>
                  Inventory Management
                </Title>
                <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 16 }}>
                  ⚡ Manage Your Electrical Inventory
                </Text>
              </Col>
            </Row>
          </Col>
          <Col>
        <Button
              type="primary"
              size="large"
              icon={<PlusOutlined />}
              onClick={() => handleOpenModal()}
              style={{
            background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
                border: 'none',
                borderRadius: 8,
                height: 48,
                padding: '0 24px',
                fontSize: 16,
                fontWeight: 600,
          }}
        >
          Add Product
        </Button>
          </Col>
        </Row>
      </Card>

      {/* Stats Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Products"
              value={totalItems}
              prefix={<InboxOutlined />}
              valueStyle={{ color: '#3b82f6' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Categories"
              value={safeCategories.length}
              prefix={<FilterOutlined />}
              valueStyle={{ color: '#10b981' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="In Stock"
              value={filteredStockItems.filter(item => getStockStatus(item).color === 'success').length}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#10b981' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Low Stock"
              value={filteredStockItems.filter(item => getStockStatus(item).color === 'warning').length}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: '#f59e0b' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Search and Filters */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={16} align="middle">
          <Col span={6}>
            <Input
              placeholder="Search products, SKU, or description..."
              prefix={<SearchOutlined />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              size="large"
              style={{ borderRadius: 8 }}
            />
          </Col>
          <Col span={5}>
                <Select
              placeholder="Select Category"
                  value={filterCategory}
              onChange={setFilterCategory}
              size="large"
              style={{ width: '100%', borderRadius: 8 }}
                >
              <Option value="all">All Categories</Option>
                  {safeCategories.map((category) => (
                <Option key={category.id} value={category.id}>
                      {category.name}
                </Option>
                  ))}
                </Select>
          </Col>
          <Col span={5}>
                <Select
              placeholder="Select Stock Status"
                  value={filterStock}
              onChange={setFilterStock}
              size="large"
              style={{ width: '100%', borderRadius: 8 }}
            >
              <Option value="all">All Stock</Option>
              <Option value="normal">Normal Stock</Option>
              <Option value="low">Low Stock</Option>
              <Option value="out">Out of Stock</Option>
                </Select>
          </Col>
          <Col span={4}>
            <Button
              icon={<ReloadOutlined />}
              size="large"
                onClick={() => queryClient.invalidateQueries(['stockItems'])}
              style={{ width: '100%', borderRadius: 8 }}
              >
                Refresh
            </Button>
          </Col>
          <Col span={4}>
            <Button
              icon={<ExportOutlined />}
              size="large"
              style={{ width: '100%', borderRadius: 8 }}
            >
              Export
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Products Table */}
      <Card
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0 }}>
                Inventory Table
              </Title>
              <Text type="secondary">
                {filteredStockItems.length} products • {safeCategories.length} categories
              </Text>
            </Col>
          </Row>
        }
        extra={
          <Space>
            <Text type="secondary">
              Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, totalItems)} of {totalItems} products
            </Text>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={filteredStockItems}
          rowKey="id"
          pagination={{
            current: page,
            pageSize: pageSize,
            total: totalItems,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
            onChange: (page, pageSize) => {
              setPage(page);
              setPageSize(pageSize || 10);
            },
            pageSizeOptions: ['10', '25', '50', '100'],
          }}
          loading={isLoading}
          scroll={{ x: 1200 }}
          rowClassName={(record, index) => 
            index % 2 === 0 ? 'table-row-light' : 'table-row-dark'
          }
        />
      </Card>

      {/* Add/Edit Product Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {editingStockItem ? <EditOutlined /> : <PlusOutlined />}
            {editingStockItem ? 'Edit Product' : 'Add New Product'}
          </div>
        }
        open={openModal}
        onCancel={handleCloseModal}
        footer={[
          <Button key="cancel" onClick={handleCloseModal}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={loading}
            onClick={handleSubmit}
            style={{ background: '#3b82f6', borderColor: '#3b82f6' }}
          >
            {editingStockItem ? 'Update Product' : 'Create Product'}
          </Button>,
        ]}
        width={800}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            unit: 'pieces',
            isGstApplicable: false,
            gstRate: 0,
            sellingPrice: 0,
            costPrice: 0,
            currentStock: 0,
            minimumStock: 0,
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                  label="Product Name"
                rules={[{ required: true, message: 'Please enter product name' }]}
              >
                <Input placeholder="Enter product name" size="large" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="sku"
                  label="SKU (Stock Keeping Unit)"
                rules={[{ required: true, message: 'Please enter SKU' }]}
              >
                <Input placeholder="Enter SKU" size="large" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
                  label="Description"
          >
            <TextArea rows={3} placeholder="Enter product description" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="categoryId"
                label="Category"
                rules={[{ required: true, message: 'Please select category' }]}
              >
                  <Select
                  placeholder="Select category"
                  size="large"
                  showSearch
                  optionFilterProp="children"
                >
                  {safeCategories.map((category) => (
                    <Option key={category.id} value={category.id}>
                          {category.name}
                    </Option>
                  ))}
                  </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="unit"
                label="Unit"
                rules={[{ required: true, message: 'Please enter unit' }]}
              >
                <Input placeholder="pieces, kg, liters, etc." size="large" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="sellingPrice"
                  label="Selling Price (₹)"
                rules={[{ required: true, message: 'Please enter selling price' }]}
              >
                <InputNumber
                  placeholder="0.00"
                  size="large"
                  style={{ width: '100%' }}
                  min={0}
                  step={0.01}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="costPrice"
                  label="Cost Price (₹)"
                rules={[{ required: true, message: 'Please enter cost price' }]}
              >
                <InputNumber
                  placeholder="0.00"
                  size="large"
                  style={{ width: '100%' }}
                  min={0}
                  step={0.01}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="currentStock"
                  label="Current Stock"
                rules={[{ required: true, message: 'Please enter current stock' }]}
              >
                <InputNumber
                  placeholder="0"
                  size="large"
                  style={{ width: '100%' }}
                  min={0}
                  step={1}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="minimumStock"
                  label="Minimum Stock Level"
                rules={[{ required: true, message: 'Please enter minimum stock level' }]}
              >
                <InputNumber
                  placeholder="0"
                  size="large"
                  style={{ width: '100%' }}
                  min={0}
                  step={1}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="isGstApplicable"
                  label="GST Applicable"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                noStyle
                shouldUpdate={(prevValues, currentValues) => prevValues.isGstApplicable !== currentValues.isGstApplicable}
              >
                {({ getFieldValue }) =>
                  getFieldValue('isGstApplicable') ? (
                    <Form.Item
                      name="gstRate"
                      label="GST Rate (%)"
                    >
                      <InputNumber
                        placeholder="0.00"
                        size="large"
                        style={{ width: '100%' }}
                        min={0}
                        max={100}
                        step={0.01}
                      />
                    </Form.Item>
                  ) : null
                }
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Floating Action Button for mobile */}
      <Button
        type="primary"
        shape="circle"
        size="large"
        icon={<PlusOutlined />}
        onClick={() => handleOpenModal()}
        style={{
          position: 'fixed', 
          bottom: 24,
          right: 24,
          display: 'none',
          background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
          border: 'none',
          width: 56,
          height: 56,
          boxShadow: '0 4px 12px rgba(245, 158, 11, 0.4)',
        }}
        className="md:hidden"
      />
    </div>
  );
};

export default Products;
