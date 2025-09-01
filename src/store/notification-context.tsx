import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { notificationService } from '../services/notification-service';
import { 
  Notification, 
  NotificationStats, 
  AlertRule, 
  NotificationQueryParams,
  AlertRuleQueryParams 
} from '../types';

// State interface
interface NotificationState {
  notifications: Notification[];
  alertRules: AlertRule[];
  stats: NotificationStats | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  unreadCount: number;
}

// Action types
type NotificationAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_NOTIFICATIONS'; payload: { notifications: Notification[]; pagination: any; unreadCount: number } }
  | { type: 'SET_ALERT_RULES'; payload: { rules: AlertRule[]; pagination: any } }
  | { type: 'SET_STATS'; payload: NotificationStats }
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'UPDATE_NOTIFICATION'; payload: { id: string; updates: Partial<Notification> } }
  | { type: 'DELETE_NOTIFICATION'; payload: string }
  | { type: 'ADD_ALERT_RULE'; payload: AlertRule }
  | { type: 'UPDATE_ALERT_RULE'; payload: { id: string; updates: Partial<AlertRule> } }
  | { type: 'DELETE_ALERT_RULE'; payload: string }
  | { type: 'MARK_AS_READ'; payload: string }
  | { type: 'MARK_ALL_AS_READ' };

// Initial state
const initialState: NotificationState = {
  notifications: [],
  alertRules: [],
  stats: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  },
  unreadCount: 0
};

// Reducer function
function notificationReducer(state: NotificationState, action: NotificationAction): NotificationState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_NOTIFICATIONS':
      return {
        ...state,
        notifications: action.payload.notifications,
        pagination: action.payload.pagination,
        unreadCount: action.payload.unreadCount,
        loading: false,
        error: null
      };
    
    case 'SET_ALERT_RULES':
      return {
        ...state,
        alertRules: action.payload.rules,
        pagination: action.payload.pagination,
        loading: false,
        error: null
      };
    
    case 'SET_STATS':
      return { ...state, stats: action.payload };
    
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
        unreadCount: state.unreadCount + 1
      };
    
    case 'UPDATE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.map(notification =>
          notification.id === action.payload.id
            ? { ...notification, ...action.payload.updates }
            : notification
        )
      };
    
    case 'DELETE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload)
      };
    
    case 'ADD_ALERT_RULE':
      return {
        ...state,
        alertRules: [action.payload, ...state.alertRules]
      };
    
    case 'UPDATE_ALERT_RULE':
      return {
        ...state,
        alertRules: state.alertRules.map(rule =>
          rule.id === action.payload.id
            ? { ...rule, ...action.payload.updates }
            : rule
        )
      };
    
    case 'DELETE_ALERT_RULE':
      return {
        ...state,
        alertRules: state.alertRules.filter(r => r.id !== action.payload)
      };
    
    case 'MARK_AS_READ':
      return {
        ...state,
        notifications: state.notifications.map(notification =>
          notification.id === action.payload
            ? { ...notification, status: 'READ' }
            : notification
        ),
        unreadCount: Math.max(0, state.unreadCount - 1)
      };
    
    case 'MARK_ALL_AS_READ':
      return {
        ...state,
        notifications: state.notifications.map(notification => ({
          ...notification,
          status: 'READ'
        })),
        unreadCount: 0
      };
    
    default:
      return state;
  }
}

// Context interface
interface NotificationContextType {
  state: NotificationState;
  fetchNotifications: (params?: NotificationQueryParams) => Promise<void>;
  fetchAlertRules: (params?: AlertRuleQueryParams) => Promise<void>;
  fetchStats: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  createAlertRule: (data: any) => Promise<void>;
  updateAlertRule: (id: string, data: any) => Promise<void>;
  deleteAlertRule: (id: string) => Promise<void>;
  triggerStockAlerts: () => Promise<void>;
  sendTestNotification: (channel: string) => Promise<void>;
}

// Create context
const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Provider component
export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(notificationReducer, initialState);

  // Fetch notifications
  const fetchNotifications = async (params: NotificationQueryParams = {}) => {
    try {
      console.log('🔔 Context: Fetching notifications with params:', params);
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await notificationService.getNotifications(params);
      console.log('🔔 Context: Notifications response:', response);
      dispatch({
        type: 'SET_NOTIFICATIONS',
        payload: {
          notifications: response.notifications,
          pagination: response.pagination,
          unreadCount: response.unreadCount
        }
      });
    } catch (error) {
      console.error('❌ Context: Failed to fetch notifications:', error);
      
      // Fallback to mock data if API is not available
      if (error instanceof Error && error.message.includes('Network Error')) {
        console.log('🔔 Context: Using mock data due to network error');
        const mockNotifications: Notification[] = [
          {
            id: 'mock-1',
            title: 'System Alert',
            message: 'This is a mock notification for testing purposes',
            type: 'SYSTEM_ALERT' as const,
            status: 'PENDING' as const,
            channel: 'EMAIL' as const,
            priority: 'MEDIUM' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ];
        dispatch({
          type: 'SET_NOTIFICATIONS',
          payload: {
            notifications: mockNotifications,
            pagination: { page: 1, limit: 20, total: 1, pages: 1 },
            unreadCount: 1
          }
        });
      } else {
        dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to fetch notifications' });
      }
    }
  };

  // Fetch alert rules
  const fetchAlertRules = async (params: AlertRuleQueryParams = {}) => {
    try {
      console.log('🔔 Context: Fetching alert rules with params:', params);
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await notificationService.getAlertRules(params);
      console.log('🔔 Context: Alert rules response:', response);
      dispatch({
        type: 'SET_ALERT_RULES',
        payload: {
          rules: response.rules,
          pagination: response.pagination
        }
      });
    } catch (error) {
      console.error('❌ Context: Failed to fetch alert rules:', error);
      
      // Fallback to mock data if API is not available
      if (error instanceof Error && error.message.includes('Network Error')) {
        console.log('🔔 Context: Using mock alert rules due to network error');
        const mockAlertRules: AlertRule[] = [
          {
            id: 'mock-rule-1',
            name: 'Stock Low Alert',
            description: 'Mock alert rule for testing',
            type: 'STOCK_LOW' as const,
            status: 'ACTIVE' as const,
            stockThreshold: 10,
            priceThreshold: undefined,
            movementThreshold: undefined,
            expiryDaysWarning: undefined,
            categoryId: undefined,
            sendEmail: true,
            sendSMS: false,
            sendPush: false,
            showDashboard: true,
            frequency: 'IMMEDIATE' as const,
            preferredTime: undefined,
            createdBy: {
              id: 'mock-user-id',
              firstName: 'Mock',
              lastName: 'User',
              email: 'mock@example.com',
              phone: '1234567890',
              role: 'admin' as const,
              isActive: true,
              baseSalary: 0,
              currentSalary: 0,
              joiningDate: new Date().toISOString(),
              address: 'Mock Address',
              emergencyContact: 'Mock Contact',
              fullName: 'Mock User',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ];
        dispatch({
          type: 'SET_ALERT_RULES',
          payload: {
            rules: mockAlertRules,
            pagination: { page: 1, limit: 20, total: 1, pages: 1 }
          }
        });
      } else {
        dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to fetch alert rules' });
      }
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      console.log('🔔 Context: Fetching notification stats');
      const stats = await notificationService.getNotificationStats();
      console.log('🔔 Context: Stats response:', stats);
      dispatch({ type: 'SET_STATS', payload: stats });
    } catch (error) {
      console.error('❌ Context: Failed to fetch notification stats:', error);
      
      // Fallback to mock stats if API is not available
      if (error instanceof Error && error.message.includes('Network Error')) {
        console.log('🔔 Context: Using mock stats due to network error');
        const mockStats: NotificationStats = {
          total: 1,
          unread: 1,
          read: 0,
          pending: 1,
          failed: 0
        };
        dispatch({ type: 'SET_STATS', payload: mockStats });
      }
    }
  };

  // Mark notification as read
  const markAsRead = async (id: string) => {
    try {
      await notificationService.markNotificationAsRead(id);
      dispatch({ type: 'MARK_AS_READ', payload: id });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to mark as read' });
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await notificationService.markAllNotificationsAsRead();
      dispatch({ type: 'MARK_ALL_AS_READ' });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to mark all as read' });
    }
  };

  // Delete notification
  const deleteNotification = async (id: string) => {
    try {
      await notificationService.deleteNotification(id);
      dispatch({ type: 'DELETE_NOTIFICATION', payload: id });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to delete notification' });
    }
  };

  // Create alert rule
  const createAlertRule = async (data: any) => {
    try {
      const response = await notificationService.createAlertRule(data);
      dispatch({ type: 'ADD_ALERT_RULE', payload: response.rule });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to create alert rule' });
    }
  };

  // Update alert rule
  const updateAlertRule = async (id: string, data: any) => {
    try {
      const response = await notificationService.updateAlertRule(id, data);
      dispatch({ type: 'UPDATE_ALERT_RULE', payload: { id, updates: response.rule } });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to update alert rule' });
    }
  };

  // Delete alert rule
  const deleteAlertRule = async (id: string) => {
    try {
      await notificationService.deleteAlertRule(id);
      dispatch({ type: 'DELETE_ALERT_RULE', payload: id });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to delete alert rule' });
    }
  };

  // Trigger stock alerts
  const triggerStockAlerts = async () => {
    try {
      await notificationService.triggerStockAlerts();
      // Refresh notifications after triggering alerts
      await fetchNotifications();
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to trigger stock alerts' });
    }
  };

  // Send test notification
  const sendTestNotification = async (channel: string) => {
    try {
      const response = await notificationService.sendTestNotification(channel);
      dispatch({ type: 'ADD_NOTIFICATION', payload: response.notification });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to send test notification' });
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchNotifications();
    fetchAlertRules();
    fetchStats();
  }, []);

  const value: NotificationContextType = {
    state,
    fetchNotifications,
    fetchAlertRules,
    fetchStats,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    createAlertRule,
    updateAlertRule,
    deleteAlertRule,
    triggerStockAlerts,
    sendTestNotification
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// Custom hook to use notification context
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
