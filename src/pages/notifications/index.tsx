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
  Spin,
  Alert
} from 'antd';
import {
  BellOutlined,
  CheckOutlined,
  DeleteOutlined,
  EyeOutlined,
  FilterOutlined,
  ReloadOutlined,
  PlusOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { useNotifications } from '../../store/notification-context';
import { Notification, NotificationType, NotificationStatus, NotificationPriority } from '../../types';
import Loading from '../../components/common/loading';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

const NotificationCenter: React.FC = () => {
  const { state, fetchNotifications, markAsRead, deleteNotification, markAllAsRead } = useNotifications();
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    priority: '',
    search: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  useEffect(() => {
    loadNotifications();
  }, [currentPage, pageSize, filters]);

  const loadNotifications = async () => {
    const params = {
      page: currentPage,
      limit: pageSize,
      status: (filters.status as NotificationStatus) || undefined,
      type: (filters.type as NotificationType) || undefined,
      unreadOnly: filters.status === 'PENDING' || filters.status === 'SENT'
    };
    await fetchNotifications(params);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleSearch = (value: string) => {
    setFilters(prev => ({ ...prev, search: value }));
    setCurrentPage(1);
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsRead(id);
      message.success('Notification marked as read');
    } catch (error) {
      message.error('Failed to mark notification as read');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNotification(id);
      message.success('Notification deleted');
    } catch (error) {
      message.error('Failed to delete notification');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      message.success('All notifications marked as read');
    } catch (error) {
      message.error('Failed to mark all notifications as read');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'red';
      case 'HIGH': return 'orange';
      case 'MEDIUM': return 'blue';
      case 'LOW': return 'green';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'processing';
      case 'SENT': return 'success';
      case 'READ': return 'default';
      case 'FAILED': return 'error';
      default: return 'default';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'STOCK_LOW': return '📦';
      case 'STOCK_OUT': return '🚨';
      case 'PRICE_CHANGE': return '💰';
      case 'STOCK_MOVEMENT': return '📊';
      case 'EXPIRY_WARNING': return '⏰';
      case 'SYSTEM_ALERT': return '⚙️';
      default: return '🔔';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const columns = [
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 80,
      render: (type: string) => (
        <Tooltip title={type}>
          <div style={{ fontSize: '20px', textAlign: 'center' }}>
            {getTypeIcon(type)}
          </div>
        </Tooltip>
      )
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: Notification) => (
        <div>
          <Text strong>{title}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.message}
          </Text>
        </div>
      )
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      render: (priority: string) => (
        <Tag color={getPriorityColor(priority)}>
          {priority}
        </Tag>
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
      title: 'Channel',
      dataIndex: 'channel',
      key: 'channel',
      width: 100,
      render: (channel: string) => (
        <Tag color="blue">
          {channel}
        </Tag>
      )
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      render: (date: string) => (
        <Text type="secondary" style={{ fontSize: '12px' }}>
          {formatTime(date)}
        </Text>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_: any, record: Notification) => (
        <Space>
          {record.status !== 'read' && (
            <Tooltip title="Mark as read">
              <Button
                type="text"
                size="small"
                icon={<CheckOutlined />}
                onClick={() => handleMarkAsRead(record.id)}
              />
            </Tooltip>
          )}
          <Tooltip title="Delete">
            <Popconfirm
              title="Are you sure you want to delete this notification?"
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

  const filteredNotifications = state.notifications.filter(notification => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      if (!notification.title.toLowerCase().includes(searchLower) &&
          !notification.message.toLowerCase().includes(searchLower)) {
        return false;
      }
    }
    return true;
  });

  if (state.loading && state.notifications.length === 0) {
    return <Loading text="Loading notifications..." size="large" />;
  }

  return (
    <div style={{ padding: 24, background: '#f5f5f5', minHeight: '100vh' }}>
      {/* Header */}
      <Card
        style={{
          marginBottom: 24,
          background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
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
                <BellOutlined style={{ fontSize: '32px', color: 'white' }} />
              </Col>
              <Col>
                <Title level={2} style={{ color: 'white', margin: 0 }}>
                  Notification Center
                </Title>
                <Text style={{ color: 'rgba(255,255,255,0.9)' }}>
                  Manage your notifications and alerts
                </Text>
              </Col>
            </Row>
          </Col>
          <Col>
            <Space>
              <Button
                type="primary"
                icon={<SettingOutlined />}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: 'white'
                }}
              >
                Alert Rules
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: 'white'
                }}
              >
                Create Notification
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
              title="Total Notifications"
              value={state.stats?.total || 0}
              prefix={<BellOutlined />}
              valueStyle={{ color: '#1e40af' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Unread"
              value={state.stats?.unread || 0}
              prefix={<EyeOutlined />}
              valueStyle={{ color: '#f59e0b' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Read"
              value={state.stats ? state.stats.total - state.stats.unread : 0}
              prefix={<CheckOutlined />}
              valueStyle={{ color: '#10b981' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Pending"
              value={state.stats?.unread || 0}
              prefix={<BellOutlined />}
              valueStyle={{ color: '#8b5cf6' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters and Actions */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="Filter by status"
              style={{ width: '100%' }}
              value={filters.status}
              onChange={(value) => handleFilterChange('status', value)}
              allowClear
            >
              <Option value="PENDING">Pending</Option>
              <Option value="SENT">Sent</Option>
              <Option value="READ">Read</Option>
              <Option value="FAILED">Failed</Option>
            </Select>
          </Col>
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
              <Option value="PRICE_CHANGE">Price Change</Option>
              <Option value="STOCK_MOVEMENT">Stock Movement</Option>
              <Option value="EXPIRY_WARNING">Expiry Warning</Option>
              <Option value="SYSTEM_ALERT">System Alert</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="Filter by priority"
              style={{ width: '100%' }}
              value={filters.priority}
              onChange={(value) => handleFilterChange('priority', value)}
              allowClear
            >
              <Option value="LOW">Low</Option>
              <Option value="MEDIUM">Medium</Option>
              <Option value="HIGH">High</Option>
              <Option value="URGENT">Urgent</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Search
              placeholder="Search notifications..."
              onSearch={handleSearch}
              style={{ width: '100%' }}
            />
          </Col>
        </Row>
        
        <Row style={{ marginTop: 16 }}>
          <Col>
            <Space>
              <Button
                icon={<ReloadOutlined />}
                onClick={loadNotifications}
                loading={state.loading}
              >
                Refresh
              </Button>
              {state.unreadCount > 0 && (
                <Button
                  type="primary"
                  icon={<CheckOutlined />}
                  onClick={handleMarkAllAsRead}
                >
                  Mark All as Read
                </Button>
              )}
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Notifications Table */}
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

        {filteredNotifications.length === 0 ? (
          <Empty
            description="No notifications found"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <>
            <Table
              columns={columns}
              dataSource={filteredNotifications}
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
                    `${range[0]}-${range[1]} of ${total} notifications`
                  }
                />
              </Col>
            </Row>
          </>
        )}
      </Card>
    </div>
  );
};

export default NotificationCenter;
