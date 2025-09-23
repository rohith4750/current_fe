import React, { useState } from 'react';
import { Badge, Dropdown, Button, List, Typography, Space, Tag, Tooltip } from 'antd';
import { BellOutlined, CheckOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useNotifications } from '../../store/notification-context';
import { Notification } from '../../types';

const { Text } = Typography;

const NotificationBell: React.FC = () => {
  const { state, markAsRead, deleteNotification, markAllAsRead } = useNotifications();
  const [visible, setVisible] = useState(false);

  const handleMarkAsRead = async (id: string) => {
    await markAsRead(id);
  };

  const handleDelete = async (id: string) => {
    await deleteNotification(id);
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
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
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
  };

  const notificationItems = state.notifications.slice(0, 10).map((notification: Notification) => ({
    key: notification.id,
    label: (
      <List.Item
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #f0f0f0',
          backgroundColor: notification.status === 'read' ? '#fafafa' : '#fff',
          cursor: 'pointer'
        }}
        actions={[
          <Tooltip title="Mark as read">
            <Button
              type="text"
              size="small"
              icon={<CheckOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handleMarkAsRead(notification.id);
              }}
              disabled={notification.status === 'read'}
            />
          </Tooltip>,
          <Tooltip title="Delete">
            <Button
              type="text"
              size="small"
              icon={<DeleteOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(notification.id);
              }}
              danger
            />
          </Tooltip>
        ]}
      >
        <List.Item.Meta
          avatar={
            <div style={{ fontSize: '20px' }}>
              {getTypeIcon(notification.type)}
            </div>
          }
          title={
            <Space>
              <Text strong style={{ fontSize: '14px' }}>
                {notification.title}
              </Text>
              <Tag color={getPriorityColor(notification.priority)}>
                {notification.priority}
              </Tag>
              {notification.status === 'read' && (
                <Tag color="default">Read</Tag>
              )}
            </Space>
          }
          description={
            <div>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {notification.message}
              </Text>
              <br />
              <Text type="secondary" style={{ fontSize: '11px' }}>
                {formatTime(notification.createdAt)}
              </Text>
            </div>
          }
        />
      </List.Item>
    )
  }));

  const dropdownMenu = {
    items: [
      {
        key: 'header',
        label: (
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0' }}>
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              <Text strong>Notifications ({state.unreadCount} unread)</Text>
              {state.unreadCount > 0 && (
                <Button
                  type="link"
                  size="small"
                  onClick={handleMarkAllAsRead}
                  style={{ padding: 0 }}
                >
                  Mark all as read
                </Button>
              )}
            </Space>
          </div>
        )
      },
      ...notificationItems,
      {
        key: 'footer',
        label: (
          <div style={{ padding: '12px 16px', textAlign: 'center' }}>
            <Button type="link" size="small">
              View all notifications
            </Button>
          </div>
        )
      }
    ]
  };

  return (
    <Dropdown
      menu={dropdownMenu}
      placement="bottomRight"
      trigger={['click']}
      open={visible}
      onOpenChange={setVisible}
      overlayStyle={{ width: 400, maxHeight: 500, overflow: 'auto' }}
    >
      <Badge count={state.unreadCount} size="small" offset={[-5, 5]}>
        <Button
          type="text"
          icon={<BellOutlined style={{ fontSize: '18px' }} />}
          style={{
            height: '40px',
            width: '40px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        />
      </Badge>
    </Dropdown>
  );
};

export default NotificationBell;
