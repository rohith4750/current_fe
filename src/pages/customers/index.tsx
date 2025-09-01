import React, { useState, useMemo } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Select,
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
  Alert,
  Statistic,
  Progress,
  Badge
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  FilterOutlined,
  DownloadOutlined,
  ReloadOutlined,
  UserOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  BankOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { customerService } from '../../services';
import { Customer, CreateCustomerData, UpdateCustomerData } from '../../types';
import Loading from '../../components/common/loading';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface CustomerFormData {
  name: string;
  phone: string;
  email: string;
  address: string;
  type: 'cash' | 'credit' | 'regular';
}

const Customers: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [openModal, setOpenModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Fetch customers with pagination and filters
  const { data: customersData, isLoading, error, refetch } = useQuery(
    ['customers', page, pageSize, searchQuery, filterType],
    async () => {
      console.log('🚀 Fetching customers with params:', {
        page,
        limit: pageSize,
        search: searchQuery || undefined,
        type: filterType === 'all' ? undefined : filterType as 'cash' | 'credit' | 'regular'
      });

      const result = await customerService.getCustomers({
        page,
        limit: pageSize,
        search: searchQuery || undefined,
        type: filterType === 'all' ? undefined : filterType as 'cash' | 'credit' | 'regular'
      });

      console.log('📊 Customers data received:', result);
      return result;
    },
    {
      keepPreviousData: true,
      staleTime: 300000, // 5 minutes
    }
  );

  // Create customer mutation
  const createCustomerMutation = useMutation(
    customerService.createCustomer,
    {
    onSuccess: (newCustomer) => {
        // Invalidate and refetch relevant queries
        queryClient.invalidateQueries(['customers']);
        
        // Proactively update the cache
        queryClient.setQueryData(['customers', page, pageSize, searchQuery, filterType], (oldData: any) => {
          if (oldData && oldData.data) {
            return {
              ...oldData,
              data: [newCustomer, ...oldData.data],
              pagination: {
                ...oldData.pagination,
                total: oldData.pagination.total + 1
              }
            };
          }
          return oldData;
        });

        // Update dashboard customer count
        queryClient.setQueryData(['dashboard-summary'], (oldData: any) => {
          if (oldData) {
            return {
              ...oldData,
              totalCustomers: (oldData.totalCustomers || 0) + 1
            };
          }
          return oldData;
        });

        message.success('Customer created successfully!');
        handleCloseModal();
    },
    onError: (error: any) => {
        message.error(error.message || 'Failed to create customer');
      }
    }
  );

  // Update customer mutation
  const updateCustomerMutation = useMutation(
    ({ id, data }: { id: string; data: UpdateCustomerData }) =>
      customerService.updateCustomer(id, data),
    {
      onSuccess: (updatedCustomer) => {
        // Invalidate and refetch relevant queries
        queryClient.invalidateQueries(['customers']);
        
        // Proactively update the cache
        queryClient.setQueryData(['customers', page, pageSize, searchQuery, filterType], (oldData: any) => {
          if (oldData && oldData.data) {
            return {
              ...oldData,
              data: oldData.data.map((customer: Customer) =>
                customer.id === updatedCustomer.id ? updatedCustomer : customer
              )
            };
          }
          return oldData;
        });

        message.success('Customer updated successfully!');
        handleCloseModal();
      },
      onError: (error: any) => {
        message.error(error.message || 'Failed to update customer');
      }
    }
  );

  // Delete customer mutation
  const deleteCustomerMutation = useMutation(
    customerService.deleteCustomer,
    {
      onSuccess: (_, variables) => {
        // Invalidate and refetch relevant queries
        queryClient.invalidateQueries(['customers']);
        
        // Proactively update the cache
        queryClient.setQueryData(['customers', page, pageSize, searchQuery, filterType], (oldData: any) => {
          if (oldData && oldData.data) {
            return {
              ...oldData,
              data: oldData.data.filter((customer: Customer) => customer.id !== variables),
              pagination: {
                ...oldData.pagination,
                total: Math.max(0, oldData.pagination.total - 1)
              }
            };
          }
          return oldData;
        });

        // Update dashboard customer count
        queryClient.setQueryData(['dashboard-summary'], (oldData: any) => {
          if (oldData) {
            return {
              ...oldData,
              totalCustomers: Math.max(0, (oldData.totalCustomers || 0) - 1)
            };
          }
          return oldData;
        });

        message.success('Customer deleted successfully!');
    },
    onError: (error: any) => {
        message.error(error.message || 'Failed to delete customer');
      }
    }
  );

  const handleOpenModal = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer);
      form.setFieldsValue({
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: customer.address,
        type: customer.type
      });
    } else {
      setEditingCustomer(null);
      form.resetFields();
    }
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setEditingCustomer(null);
    form.resetFields();
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();
      
      if (editingCustomer) {
        await updateCustomerMutation.mutateAsync({
          id: editingCustomer.id,
          data: values
        });
      } else {
        await createCustomerMutation.mutateAsync(values as CreateCustomerData);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (customer: Customer) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this customer?',
      content: `This will permanently delete "${customer.name}" and cannot be undone.`,
      okText: 'Yes, Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
      try {
        await deleteCustomerMutation.mutateAsync(customer.id);
      } catch (error) {
          console.error('Delete error:', error);
        }
      },
    });
  };

  const getCustomerTypeColor = (type: string) => {
    switch (type) {
      case 'cash': return 'green';
      case 'credit': return 'orange';
      case 'regular': return 'blue';
      default: return 'default';
    }
  };

  const getCustomerTypeIcon = (type: string) => {
    switch (type) {
      case 'cash': return <CheckCircleOutlined />;
      case 'credit': return <ExclamationCircleOutlined />;
      case 'regular': return <UserOutlined />;
      default: return <UserOutlined />;
    }
  };

  const filteredCustomers = useMemo(() => {
    let customers: Customer[] = [];
    const data = customersData as any;
    
    if (data?.customers && Array.isArray(data.customers)) {
      customers = data.customers;
    } else if (data?.data && Array.isArray(data.data)) {
      customers = data.data;
    }
    
    if (customers.length === 0) {
      return [];
    }

    return customers;
  }, [customersData]);

  // Table columns
  const columns = [
    {
      title: 'Customer',
      key: 'name',
      render: (customer: Customer) => (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Avatar 
              size={40} 
              icon={<UserOutlined />} 
              style={{ backgroundColor: '#3b82f6' }}
            />
            <div>
              <div style={{ fontWeight: 600, color: '#1f2937', marginBottom: 4 }}>
                {customer.name}
              </div>
              <div style={{ color: '#6b7280', fontSize: '12px' }}>
                ID: {customer.id.slice(0, 8)}...
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Contact',
      key: 'contact',
      render: (customer: Customer) => (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <PhoneOutlined style={{ color: '#6b7280', fontSize: '14px' }} />
            <Text style={{ fontSize: '14px' }}>{customer.phone}</Text>
          </div>
          {customer.email && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MailOutlined style={{ color: '#6b7280', fontSize: '14px' }} />
              <Text style={{ fontSize: '14px', color: '#6b7280' }}>{customer.email}</Text>
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Address',
      key: 'address',
      render: (customer: Customer) => (
        <div style={{ maxWidth: 200 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <EnvironmentOutlined style={{ color: '#6b7280', fontSize: '14px', marginTop: 2 }} />
            <Text style={{ fontSize: '14px', color: '#6b7280' }}>
              {customer.address || 'No address provided'}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: 'Type',
      key: 'type',
      render: (customer: Customer) => (
        <Tag 
          color={getCustomerTypeColor(customer.type)}
          icon={getCustomerTypeIcon(customer.type)}
          style={{ borderRadius: 6, padding: '4px 8px' }}
        >
          {customer.type.charAt(0).toUpperCase() + customer.type.slice(1)}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right' as const,
      render: (customer: Customer) => (
        <Space size="small">
          <Tooltip title="View Details">
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              size="small"
              style={{ color: '#3b82f6' }}
            />
          </Tooltip>
          <Tooltip title="Edit Customer">
            <Button 
              type="text" 
              icon={<EditOutlined />} 
              size="small"
              style={{ color: '#f59e0b' }}
              onClick={() => handleOpenModal(customer)}
            />
          </Tooltip>
          <Tooltip title="Delete Customer">
            <Button 
              type="text" 
              icon={<DeleteOutlined />} 
              size="small"
              danger
              onClick={() => handleDelete(customer)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  if (isLoading) {
    return <Loading text="Loading customers..." size="large" />;
  }

  if (error) {
    return (
      <Card style={{ margin: 16 }}>
        <div style={{ textAlign: 'center', padding: 32 }}>
          <CloseCircleOutlined style={{ fontSize: 48, color: '#ef4444', marginBottom: 16 }} />
          <Title level={4} style={{ color: '#ef4444' }}>
            Failed to load customers
          </Title>
          <Text type="secondary">Please try again later</Text>
        </div>
      </Card>
    );
  }

  const totalCustomers = (customersData as any)?.pagination?.total || 0;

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
                  icon={<TeamOutlined />} 
                  style={{ backgroundColor: '#f59e0b' }}
                />
              </Col>
              <Col>
                <Title level={2} style={{ color: 'white', margin: 0 }}>
                  Customer Management
                </Title>
                <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 16 }}>
                  👥 Manage Your Customer Database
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
          Add Customer
        </Button>
          </Col>
        </Row>
      </Card>

      {/* Stats Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Customers"
              value={totalCustomers}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#3b82f6' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Cash Customers"
              value={filteredCustomers.filter(c => c.type === 'cash').length}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#10b981' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Credit Customers"
              value={filteredCustomers.filter(c => c.type === 'credit').length}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: '#f59e0b' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Regular Customers"
              value={filteredCustomers.filter(c => c.type === 'regular').length}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#8b5cf6' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Search and Filters */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={16} align="middle">
          <Col span={8}>
            <Input
              placeholder="Search customers by name, phone, or email..."
              prefix={<SearchOutlined />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              size="large"
              style={{ borderRadius: 8 }}
            />
          </Col>
          <Col span={6}>
              <Select
              placeholder="Select Type"
                value={filterType}
              onChange={setFilterType}
              size="large"
              style={{ width: '100%', borderRadius: 8 }}
            >
              <Option value="all">All Types</Option>
              <Option value="cash">Cash</Option>
              <Option value="credit">Credit</Option>
              <Option value="regular">Regular</Option>
              </Select>
          </Col>
          <Col span={4}>
            <Button
              icon={<ReloadOutlined />}
              size="large"
              onClick={() => refetch()}
              style={{ width: '100%', borderRadius: 8 }}
            >
              Refresh
            </Button>
          </Col>
          <Col span={6}>
            <Button
              icon={<DownloadOutlined />}
              size="large"
              style={{ width: '100%', borderRadius: 8 }}
            >
              Export
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Customers Table */}
      <Card
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0 }}>
                Customer List
              </Title>
              <Text type="secondary">
                {filteredCustomers.length} customers • {totalCustomers} total
              </Text>
            </Col>
          </Row>
        }
        extra={
          <Space>
            <Text type="secondary">
              Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, totalCustomers)} of {totalCustomers} customers
            </Text>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={filteredCustomers}
          rowKey="id"
          pagination={{
            current: page,
            pageSize: pageSize,
            total: totalCustomers,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} customers`,
            onChange: (page, pageSize) => {
              setPage(page);
              setPageSize(pageSize || 10);
            },
            pageSizeOptions: ['10', '25', '50', '100'],
          }}
          loading={isLoading}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* Add/Edit Customer Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {editingCustomer ? <EditOutlined /> : <PlusOutlined />}
            {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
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
            {editingCustomer ? 'Update Customer' : 'Create Customer'}
          </Button>,
        ]}
        width={600}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            type: 'cash'
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="Customer Name"
                rules={[{ required: true, message: 'Please enter customer name' }]}
              >
                <Input placeholder="Enter customer name" size="large" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="Phone Number"
                rules={[{ required: true, message: 'Please enter phone number' }]}
              >
                <Input placeholder="Enter phone number" size="large" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="email"
                label="Email Address"
                rules={[
                  { type: 'email', message: 'Please enter a valid email' }
                ]}
              >
                <Input placeholder="Enter email address" size="large" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                label="Customer Type"
                rules={[{ required: true, message: 'Please select customer type' }]}
              >
                <Select
                  placeholder="Select customer type"
                  size="large"
                >
                  <Option value="cash">Cash</Option>
                  <Option value="credit">Credit</Option>
                  <Option value="regular">Regular</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="address"
            label="Address"
          >
            <TextArea rows={3} placeholder="Enter customer address" />
          </Form.Item>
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

export default Customers;
