import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Button,
  Space,
  Table,
  Tag,
  Select,
  Input,
  Pagination,
  Statistic,
  Tooltip,
  Popconfirm,
  message,
  Empty,
  Modal,
  Form,
  InputNumber,
  Switch,
  Divider,
  Alert
} from 'antd';
import {
  SettingOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  BellOutlined,
  CheckOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { useNotifications } from '../../store/notification-context';
import { AlertRule, AlertRuleType, AlertRuleStatus } from '../../types';
import Loading from '../../components/common/loading';
import notificationService from '../../services/notification-service';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;
const { TextArea } = Input;

const AlertRulesManager: React.FC = () => {
  const { state, fetchAlertRules, createAlertRule, updateAlertRule, deleteAlertRule, triggerStockAlerts } = useNotifications();
  const [filters, setFilters] = useState({
    type: '',
    status: '',
    search: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRule, setEditingRule] = useState<AlertRule | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadAlertRules();
  }, [currentPage, pageSize, filters]);

  const loadAlertRules = async () => {
    const params = {
      page: currentPage,
      limit: pageSize,
      type: (filters.type as AlertRuleType) || undefined,
      status: (filters.status as AlertRuleStatus) || undefined
    };
    await fetchAlertRules(params);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleSearch = (value: string) => {
    setFilters(prev => ({ ...prev, search: value }));
    setCurrentPage(1);
  };

  const showCreateModal = () => {
    setEditingRule(null);
    form.resetFields();
    setModalVisible(true);
  };

  const showEditModal = (rule: AlertRule) => {
    setEditingRule(rule);
    form.setFieldsValue({
      name: rule.name,
      description: rule.description,
      type: rule.type,
      stockThreshold: rule.stockThreshold,
      priceThreshold: rule.priceThreshold,
      movementThreshold: rule.movementThreshold,
      expiryDaysWarning: rule.expiryDaysWarning,
      categoryId: rule.categoryId,
      sendEmail: rule.sendEmail,
      sendSMS: rule.sendSMS,
      sendPush: rule.sendPush,
      showDashboard: rule.showDashboard,
      frequency: rule.frequency,
      preferredTime: rule.preferredTime
    });
    setModalVisible(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingRule) {
        await updateAlertRule(editingRule.id, values);
        message.success('Alert rule updated successfully');
      } else {
        await createAlertRule(values);
        message.success('Alert rule created successfully');
      }
      setModalVisible(false);
      form.resetFields();
      loadAlertRules();
    } catch (error) {
      message.error('Failed to save alert rule');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAlertRule(id);
      message.success('Alert rule deleted successfully');
      loadAlertRules();
    } catch (error) {
      message.error('Failed to delete alert rule');
    }
  };

  const handleTriggerAlerts = async () => {
    try {
      await triggerStockAlerts();
      message.success('Stock alerts triggered successfully');
    } catch (error) {
      message.error('Failed to trigger stock alerts');
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'STOCK_LOW': return 'orange';
      case 'STOCK_OUT': return 'red';
      case 'PRICE_INCREASE': return 'green';
      case 'PRICE_DECREASE': return 'blue';
      case 'STOCK_MOVEMENT_LARGE': return 'purple';
      case 'EXPIRY_WARNING': return 'gold';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'success';
      case 'INACTIVE': return 'default';
      case 'SUSPENDED': return 'error';
      default: return 'default';
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: AlertRule) => (
        <div>
          <Text strong>{name}</Text>
          {record.description && (
            <>
              <br />
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {record.description}
              </Text>
            </>
          )}
        </div>
      )
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => (
        <Tag color={getTypeColor(type)}>
          {type.replace('_', ' ')}
        </Tag>
      )
    },
    {
      title: 'Thresholds',
      key: 'thresholds',
      width: 150,
      render: (_: any, record: AlertRule) => (
        <div style={{ fontSize: '12px' }}>
          {record.stockThreshold && (
            <div>Stock: {record.stockThreshold}</div>
          )}
          {record.priceThreshold && (
            <div>Price: ₹{record.priceThreshold}</div>
          )}
          {record.movementThreshold && (
            <div>Movement: {record.movementThreshold}</div>
          )}
          {record.expiryDaysWarning && (
            <div>Expiry: {record.expiryDaysWarning} days</div>
          )}
        </div>
      )
    },
    {
      title: 'Channels',
      key: 'channels',
      width: 120,
      render: (_: any, record: AlertRule) => (
        <div>
          {record.sendEmail && <Tag color="blue">Email</Tag>}
          {record.sendSMS && <Tag color="green">SMS</Tag>}
          {record.sendPush && <Tag color="purple">Push</Tag>}
          {record.showDashboard && <Tag color="orange">Dashboard</Tag>}
        </div>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {status}
        </Tag>
      )
    },
    {
      title: 'Frequency',
      dataIndex: 'frequency',
      key: 'frequency',
      width: 100,
      render: (frequency: string) => (
        <Tag color="cyan">
          {frequency}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_: any, record: AlertRule) => (
        <Space>
          <Tooltip title="Edit">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => showEditModal(record)}
            />
          </Tooltip>
          <Tooltip title="Delete">
            <Popconfirm
              title="Are you sure you want to delete this alert rule?"
              onConfirm={() => handleDelete(record.id)}
              okText="Yes"
              cancelText="No"
            >
              <Button
                type="text"
                size="small"
                icon={<DeleteOutlined />}
                danger
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      )
    }
  ];

  const filteredRules = state.alertRules.filter(rule => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      if (!rule.name.toLowerCase().includes(searchLower) &&
          !(rule.description && rule.description.toLowerCase().includes(searchLower))) {
        return false;
      }
    }
    return true;
  });

  if (state.loading && state.alertRules.length === 0) {
    return <Loading text="Loading alert rules..." size="large" />;
  }

  return (
    <div style={{ padding: 24, background: '#f5f5f5', minHeight: '100vh' }}>
      {/* Debug Panel */}
      <Card style={{ marginBottom: 24, border: '2px solid #ff4d4f' }}>
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Typography.Title level={4} style={{ color: '#ff4d4f', margin: 0 }}>
              🐛 Debug Panel - Alert System Troubleshooting
            </Typography.Title>
            <Typography.Text type="secondary">
              Use this panel to test and debug the alert system
            </Typography.Text>
          </Col>
          <Col span={24}>
            <Space wrap>
              <Button 
                type="primary" 
                danger 
                onClick={() => {
                  console.log('🔔 Debug: Current state:', state);
                  console.log('🔔 Debug: API base URL:', process.env.REACT_APP_API_URL || 'http://localhost:3000/api');
                }}
              >
                Log Current State
              </Button>
              <Button 
                type="primary" 
                onClick={async () => {
                  try {
                    console.log('🔔 Debug: Testing API connection...');
                    const response = await fetch(process.env.REACT_APP_API_URL || 'http://localhost:3000/api/health');
                    console.log('🔔 Debug: Health check response:', response);
                  } catch (error) {
                    console.error('🔔 Debug: Health check failed:', error);
                  }
                }}
              >
                Test API Connection
              </Button>
              <Button 
                type="primary" 
                onClick={async () => {
                  try {
                    console.log('🔔 Debug: Testing notification service...');
                    const stats = await notificationService.getNotificationStats();
                    console.log('🔔 Debug: Stats service response:', stats);
                  } catch (error) {
                    console.error('🔔 Debug: Stats service failed:', error);
                  }
                }}
              >
                Test Notification Service
              </Button>
              <Button 
                type="primary" 
                onClick={async () => {
                  try {
                    console.log('🔔 Debug: Testing alert rules service...');
                    const rules = await notificationService.getAlertRules();
                    console.log('🔔 Debug: Alert rules service response:', rules);
                  } catch (error) {
                    console.error('🔔 Debug: Alert rules service failed:', error);
                  }
                }}
              >
                Test Alert Rules Service
              </Button>
              <Button 
                type="primary" 
                onClick={async () => {
                  try {
                    console.log('🔔 Debug: Sending test notification...');
                    const result = await notificationService.sendTestNotification('EMAIL');
                    console.log('🔔 Debug: Test notification result:', result);
                    message.success('Test notification sent successfully!');
                  } catch (error) {
                    console.error('🔔 Debug: Test notification failed:', error);
                    message.error('Test notification failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
                  }
                }}
              >
                Send Test Notification
              </Button>
            </Space>
          </Col>
          <Col span={24}>
            <Typography.Text strong>Current State:</Typography.Text>
            <pre style={{ 
              background: '#f0f0f0', 
              padding: '8px', 
              borderRadius: '4px', 
              fontSize: '12px',
              maxHeight: '200px',
              overflow: 'auto'
            }}>
              {JSON.stringify({
                loading: state.loading,
                error: state.error,
                notificationsCount: state.notifications.length,
                alertRulesCount: state.alertRules.length,
                stats: state.stats,
                unreadCount: state.unreadCount
              }, null, 2)}
            </pre>
          </Col>
          <Col span={24}>
            <Typography.Title level={5}>🔧 Troubleshooting Steps:</Typography.Title>
            <ol style={{ margin: 0, paddingLeft: '20px' }}>
              <li>Check browser console for error messages</li>
              <li>Verify backend API is running at: <code>{process.env.REACT_APP_API_URL || 'http://localhost:3000/api'}</code></li>
              <li>Check if authentication token is valid</li>
              <li>Test API endpoints manually using the buttons above</li>
              <li>Verify environment variables are set correctly</li>
            </ol>
          </Col>
        </Row>
      </Card>

      {/* Header */}
      <Card
        style={{
          marginBottom: 24,
          background: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)',
          border: 'none',
          borderRadius: 12,
          color: 'white'
        }}
        bodyStyle={{ padding: 24 }}
      >
        <Row justify="space-between" align="middle">
          <Col>
            <Row align="middle" gutter={16}>
              <Col>
                <SettingOutlined style={{ fontSize: '32px', color: 'white' }} />
              </Col>
              <Col>
                <Title level={2} style={{ color: 'white', margin: 0 }}>
                  Alert Rules Management
                </Title>
                <Text style={{ color: 'rgba(255,255,255,0.9)' }}>
                  Configure automated alerts and notifications
                </Text>
              </Col>
            </Row>
          </Col>
          <Col>
            <Space>
              <Button
                type="primary"
                icon={<BellOutlined />}
                onClick={handleTriggerAlerts}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: 'white'
                }}
              >
                Trigger Alerts
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={showCreateModal}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: 'white'
                }}
              >
                Create Rule
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Rules"
              value={state.alertRules.length}
              prefix={<SettingOutlined />}
              valueStyle={{ color: '#8b5cf6' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Active Rules"
              value={state.alertRules.filter(r => r.status === 'ACTIVE').length}
              prefix={<CheckOutlined />}
              valueStyle={{ color: '#10b981' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Inactive Rules"
              value={state.alertRules.filter(r => r.status === 'INACTIVE').length}
              prefix={<CloseOutlined />}
              valueStyle={{ color: '#6b7280' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Suspended Rules"
              value={state.alertRules.filter(r => r.status === 'SUSPENDED').length}
              prefix={<CloseOutlined />}
              valueStyle={{ color: '#ef4444' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="Filter by type"
              style={{ width: '100%' }}
              value={filters.type}
              onChange={(value) => handleFilterChange('type', value)}
              allowClear
            >
              <Option value="STOCK_LOW">Stock Low</Option>
              <Option value="STOCK_OUT">Stock Out</Option>
              <Option value="PRICE_INCREASE">Price Increase</Option>
              <Option value="PRICE_DECREASE">Price Decrease</Option>
              <Option value="STOCK_MOVEMENT_LARGE">Stock Movement</Option>
              <Option value="EXPIRY_WARNING">Expiry Warning</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="Filter by status"
              style={{ width: '100%' }}
              value={filters.status}
              onChange={(value) => handleFilterChange('status', value)}
              allowClear
            >
              <Option value="ACTIVE">Active</Option>
              <Option value="INACTIVE">Inactive</Option>
              <Option value="SUSPENDED">Suspended</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Search
              placeholder="Search rules..."
              onSearch={handleSearch}
              style={{ width: '100%' }}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Button
              icon={<ReloadOutlined />}
              onClick={loadAlertRules}
              loading={state.loading}
            >
              Refresh
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Rules Table */}
      <Card>
        {state.error && (
          <Alert
            message="Error"
            description={state.error}
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        {filteredRules.length === 0 ? (
          <Empty
            description="No alert rules found"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <>
            <Table
              columns={columns}
              dataSource={filteredRules}
              rowKey="id"
              pagination={false}
              loading={state.loading}
              size="middle"
            />
            
            <Row justify="center" style={{ marginTop: 16 }}>
              <Col>
                <Pagination
                  current={currentPage}
                  pageSize={pageSize}
                  total={state.pagination.total}
                  onChange={(page, size) => {
                    setCurrentPage(page);
                    setPageSize(size || 20);
                  }}
                  showSizeChanger
                  showQuickJumper
                  showTotal={(total, range) =>
                    `${range[0]}-${range[1]} of ${total} rules`
                  }
                />
              </Col>
            </Row>
          </>
        )}
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={editingRule ? 'Edit Alert Rule' : 'Create Alert Rule'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            sendEmail: true,
            sendSMS: false,
            sendPush: false,
            showDashboard: true,
            frequency: 'IMMEDIATE'
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="Rule Name"
                rules={[{ required: true, message: 'Please enter rule name' }]}
              >
                <Input placeholder="Enter rule name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                label="Rule Type"
                rules={[{ required: true, message: 'Please select rule type' }]}
              >
                <Select placeholder="Select rule type">
                  <Option value="STOCK_LOW">Stock Low</Option>
                  <Option value="STOCK_OUT">Stock Out</Option>
                  <Option value="PRICE_INCREASE">Price Increase</Option>
                  <Option value="PRICE_DECREASE">Price Decrease</Option>
                  <Option value="STOCK_MOVEMENT_LARGE">Stock Movement</Option>
                  <Option value="EXPIRY_WARNING">Expiry Warning</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="Description"
          >
            <TextArea rows={3} placeholder="Enter rule description" />
          </Form.Item>

          <Divider>Thresholds</Divider>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="stockThreshold"
                label="Stock Threshold"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Enter stock threshold"
                  min={0}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="priceThreshold"
                label="Price Threshold"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Enter price threshold"
                  min={0}
                  formatter={value => `₹ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value: string | undefined): number => {
                    if (!value) return 0;
                    const num = Number(value.replace(/₹\s?|(,*)/g, ''));
                    return isNaN(num) ? 0 : num;
                  }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="movementThreshold"
                label="Movement Threshold"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Enter movement threshold"
                  min={0}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="expiryDaysWarning"
                label="Expiry Warning (Days)"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Enter days before expiry"
                  min={0}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider>Notification Channels</Divider>

          <Row gutter={16}>
            <Col span={6}>
              <Form.Item
                name="sendEmail"
                label="Email"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="sendSMS"
                label="SMS"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="sendPush"
                label="Push"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="showDashboard"
                label="Dashboard"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="frequency"
                label="Frequency"
              >
                <Select>
                  <Option value="IMMEDIATE">Immediate</Option>
                  <Option value="DAILY">Daily</Option>
                  <Option value="WEEKLY">Weekly</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="preferredTime"
                label="Preferred Time"
              >
                <Input placeholder="HH:MM (e.g., 09:00)" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ marginTop: 24, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit">
                {editingRule ? 'Update Rule' : 'Create Rule'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AlertRulesManager;
