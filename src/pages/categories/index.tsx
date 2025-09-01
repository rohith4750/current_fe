import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import {
  Card,
  Table,
  Button,
  Input,
  Space,
  Modal,
  Form,
  Switch,
  Tag,
  Tooltip,
  message,
  Row,
  Col,
  Typography,
  Avatar,
  Divider,
  Popconfirm,
  Badge,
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
  FolderOutlined,
  SettingOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined
} from '@ant-design/icons';
import { productService } from '../../services';
import { Category, CreateCategoryData, UpdateCategoryData } from '../../types';
import Loading from '../../components/common/loading';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const Categories: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [openModal, setOpenModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Fetch categories
  const { data: categories, isLoading, error } = useQuery(
    ['categories'],
    productService.getCategories,
    {
      staleTime: 300000, // 5 minutes
      retry: 3,
      refetchOnWindowFocus: false,
    }
  );

  // Ensure categories is always an array
  const safeCategories: Category[] = useMemo(() => {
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

  // Create category mutation
  const createCategoryMutation = useMutation(
    productService.createCategory,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['categories']);
        message.success('Category created successfully!');
        handleCloseModal();
      },
      onError: (error: any) => {
        message.error(error.message || 'Failed to create category');
      }
    }
  );

  // Update category mutation
  const updateCategoryMutation = useMutation(
    ({ id, data }: { id: string; data: UpdateCategoryData }) =>
      productService.updateCategory(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['categories']);
        message.success('Category updated successfully!');
        handleCloseModal();
      },
      onError: (error: any) => {
        message.error(error.message || 'Failed to update category');
      }
    }
  );

  // Delete category mutation
  const deleteCategoryMutation = useMutation(
    productService.deleteCategory,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['categories']);
        message.success('Category deleted successfully!');
      },
      onError: (error: any) => {
        message.error(error.message || 'Failed to delete category');
      }
    }
  );

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      form.setFieldsValue({
        name: category.name,
        description: category.description,
        isActive: category.isActive
      });
    } else {
      setEditingCategory(null);
      form.resetFields();
    }
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setEditingCategory(null);
    form.resetFields();
  };

  const handleSubmit = async (values: any) => {
    try {
      setLoading(true);
      
      if (editingCategory) {
        await updateCategoryMutation.mutateAsync({
          id: editingCategory.id,
          data: {
            name: values.name,
            description: values.description,
            isActive: values.isActive
          }
        });
      } else {
        await createCategoryMutation.mutateAsync({
          name: values.name,
          description: values.description
        });
      }
    } catch (error) {
      console.error('Category submission error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (category: Category) => {
    try {
      await deleteCategoryMutation.mutateAsync(category.id);
    } catch (error) {
      console.error('Delete category error:', error);
    }
  };

  // Filtered categories
  const filteredCategories = useMemo(() => {
    let filtered = safeCategories;
    
    if (searchQuery) {
      filtered = filtered.filter(category => 
        category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        category.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(category => 
        filterStatus === 'active' ? category.isActive : !category.isActive
      );
    }
    
    return filtered;
  }, [safeCategories, searchQuery, filterStatus]);

  const columns = [
    {
      title: 'Category',
      key: 'category',
      render: (_: any, record: Category) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar 
            icon={<FolderOutlined />} 
            style={{ 
              backgroundColor: record.isActive ? '#52c41a' : '#d9d9d9',
              color: record.isActive ? '#fff' : '#666'
            }} 
          />
          <div>
            <div style={{ fontWeight: 500 }}>{record.name}</div>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {record.description}
            </Text>
          </div>
        </div>
      )
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'success' : 'default'}>
          {isActive ? (
            <span>
              <CheckCircleOutlined style={{ marginRight: 4 }} />
              Active
            </span>
          ) : (
            <span>
              <CloseCircleOutlined style={{ marginRight: 4 }} />
              Inactive
            </span>
          )}
        </Tag>
      )
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => (
        <Text type="secondary">
          {new Date(date).toLocaleDateString()}
        </Text>
      )
    },
    {
      title: 'Updated',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (date: string) => (
        <Text type="secondary">
          {new Date(date).toLocaleDateString()}
        </Text>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Category) => (
        <Space>
          <Tooltip title="Edit Category">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleOpenModal(record)}
            />
          </Tooltip>
          <Tooltip title="View Details">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleOpenModal(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Delete Category"
            description="Are you sure you want to delete this category? This action cannot be undone."
            onConfirm={() => handleDelete(record)}
            okText="Yes, Delete"
            cancelText="Cancel"
            placement="topRight"
          >
            <Tooltip title="Delete Category">
              <Button
                type="text"
                size="small"
                icon={<DeleteOutlined />}
                danger
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  // Statistics
  const stats = useMemo(() => {
    const total = safeCategories.length;
    const active = safeCategories.filter(c => c.isActive).length;
    const inactive = total - active;
    
    return { total, active, inactive };
  }, [safeCategories]);

  if (error) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <ExclamationCircleOutlined style={{ fontSize: 48, color: '#ff4d4f', marginBottom: 16 }} />
        <Title level={3} style={{ color: '#ff4d4f' }}>Failed to Load Categories</Title>
        <Text type="secondary">
          {error instanceof Error ? error.message : 'An unexpected error occurred'}
        </Text>
        <br />
        <Button 
          type="primary" 
          icon={<ReloadOutlined />} 
          onClick={() => window.location.reload()}
          style={{ marginTop: 16 }}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <FolderOutlined style={{ fontSize: 24, color: '#1890ff' }} />
            <span>Category Management</span>
          </div>
        }
        extra={
          <Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => handleOpenModal()}
            >
              Add Category
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => queryClient.invalidateQueries(['categories'])}
              loading={isLoading}
            >
              Refresh
            </Button>
          </Space>
        }
        style={{ marginBottom: 24 }}
      >
        {/* Statistics */}
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={8}>
            <Card size="small">
              <Statistic
                title="Total Categories"
                value={stats.total}
                prefix={<FolderOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small">
              <Statistic
                title="Active Categories"
                value={stats.active}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small">
              <Statistic
                title="Inactive Categories"
                value={stats.inactive}
                prefix={<CloseCircleOutlined />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Filters */}
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={12}>
            <Input
              placeholder="Search categories..."
              prefix={<SearchOutlined />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              allowClear
            />
          </Col>
          <Col span={8}>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'all' | 'active' | 'inactive')}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #d9d9d9',
                borderRadius: '6px',
                fontSize: '14px'
              }}
            >
              <option value="all">All Categories</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </Col>
          <Col span={4}>
            <Button
              icon={<FilterOutlined />}
              onClick={() => {
                setSearchQuery('');
                setFilterStatus('all');
              }}
            >
              Reset
            </Button>
          </Col>
        </Row>

        {/* Categories Table */}
        <Table
          dataSource={filteredCategories}
          columns={columns}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: page,
            pageSize: pageSize,
            total: filteredCategories.length,
            onChange: (page, pageSize) => {
              setPage(page);
              setPageSize(pageSize || 10);
            },
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} categories`
          }}
        />
      </Card>

      {/* Category Modal */}
      <Modal
        title={editingCategory ? 'Edit Category' : 'Add New Category'}
        open={openModal}
        onCancel={handleCloseModal}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            isActive: true
          }}
        >
          <Form.Item
            name="name"
            label="Category Name"
            rules={[
              { required: true, message: 'Please enter category name' },
              { min: 2, message: 'Category name must be at least 2 characters' },
              { max: 50, message: 'Category name cannot exceed 50 characters' }
            ]}
          >
            <Input 
              placeholder="Enter category name" 
              maxLength={50}
              showCount
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[
              { required: true, message: 'Please enter category description' },
              { min: 10, message: 'Description must be at least 10 characters' },
              { max: 200, message: 'Description cannot exceed 200 characters' }
            ]}
          >
            <TextArea
              placeholder="Enter category description"
              rows={4}
              maxLength={200}
              showCount
            />
          </Form.Item>

          {editingCategory && (
            <Form.Item
              name="isActive"
              label="Status"
              valuePropName="checked"
            >
              <Switch
                checkedChildren="Active"
                unCheckedChildren="Inactive"
              />
            </Form.Item>
          )}

          <Form.Item>
            <Space>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading}
                icon={editingCategory ? <EditOutlined /> : <PlusOutlined />}
              >
                {editingCategory ? 'Update Category' : 'Create Category'}
              </Button>
              <Button onClick={handleCloseModal}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Categories;
