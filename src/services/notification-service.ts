import api from './api';
import {
  Notification,
  CreateNotificationData,
  NotificationQueryParams,
  NotificationResponse,
  NotificationStats,
  AlertRule,
  CreateAlertRuleData,
  UpdateAlertRuleData,
  AlertRuleQueryParams,
  AlertRuleResponse,
  AlertRuleTypesResponse
} from '../types';

// Helper function to log API calls and responses
const logApiCall = (method: string, url: string, data?: any, response?: any, error?: any) => {
  console.log(`🔔 Notification API ${method}:`, url);
  if (data) console.log('📤 Request Data:', data);
  if (response) console.log('📥 Response:', response);
  if (error) console.error('❌ API Error:', error);
};

export const notificationService = {
  // Notification Management
  getNotifications: async (params: NotificationQueryParams = {}): Promise<NotificationResponse> => {
    try {
      console.log('🔔 Fetching notifications with params:', params);
      const response = await api.get('/notifications', { params });
      logApiCall('GET', '/notifications', params, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to fetch notifications:', error);
      logApiCall('GET', '/notifications', params, undefined, error);
      throw error;
    }
  },

  createNotification: async (data: CreateNotificationData): Promise<{ message: string; notification: Notification }> => {
    try {
      console.log('🔔 Creating notification:', data);
      const response = await api.post('/notifications', data);
      logApiCall('POST', '/notifications', data, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to create notification:', error);
      logApiCall('POST', '/notifications', data, undefined, error);
      throw error;
    }
  },

  getNotificationStats: async (): Promise<NotificationStats> => {
    try {
      console.log('🔔 Fetching notification stats');
      const response = await api.get('/notifications/stats');
      logApiCall('GET', '/notifications/stats', undefined, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to fetch notification stats:', error);
      logApiCall('GET', '/notifications/stats', undefined, undefined, error);
      throw error;
    }
  },

  markNotificationAsRead: async (id: string): Promise<{ message: string }> => {
    try {
      console.log('🔔 Marking notification as read:', id);
      const response = await api.put(`/notifications/${id}/read`);
      logApiCall('PUT', `/notifications/${id}/read`, undefined, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to mark notification as read:', error);
      logApiCall('PUT', `/notifications/${id}/read`, undefined, undefined, error);
      throw error;
    }
  },

  markAllNotificationsAsRead: async (): Promise<{ message: string }> => {
    try {
      console.log('🔔 Marking all notifications as read');
      const response = await api.put('/notifications/read-all');
      logApiCall('PUT', '/notifications/read-all', undefined, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to mark all notifications as read:', error);
      logApiCall('PUT', '/notifications/read-all', undefined, undefined, error);
      throw error;
    }
  },

  deleteNotification: async (id: string): Promise<{ message: string }> => {
    try {
      console.log('🔔 Deleting notification:', id);
      const response = await api.delete(`/notifications/${id}`);
      logApiCall('DELETE', `/notifications/${id}`, undefined, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to delete notification:', error);
      logApiCall('DELETE', `/notifications/${id}`, undefined, undefined, error);
      throw error;
    }
  },

  // Alert Rules Management
  getAlertRules: async (params: AlertRuleQueryParams = {}): Promise<AlertRuleResponse> => {
    try {
      console.log('🔔 Fetching alert rules with params:', params);
      const response = await api.get('/notifications/alert-rules', { params });
      logApiCall('GET', '/notifications/alert-rules', params, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to fetch alert rules:', error);
      logApiCall('GET', '/notifications/alert-rules', params, undefined, error);
      throw error;
    }
  },

  getAlertRuleById: async (id: string): Promise<{ rule: AlertRule }> => {
    try {
      console.log('🔔 Fetching alert rule by ID:', id);
      const response = await api.get(`/notifications/alert-rules/${id}`);
      logApiCall('GET', `/notifications/alert-rules/${id}`, undefined, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to fetch alert rule by ID:', error);
      logApiCall('GET', `/notifications/alert-rules/${id}`, undefined, undefined, error);
      throw error;
    }
  },

  createAlertRule: async (data: CreateAlertRuleData): Promise<{ message: string; rule: AlertRule }> => {
    try {
      console.log('🔔 Creating alert rule:', data);
      const response = await api.post('/notifications/alert-rules', data);
      logApiCall('POST', '/notifications/alert-rules', data, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to create alert rule:', error);
      logApiCall('POST', '/notifications/alert-rules', data, undefined, error);
      throw error;
    }
  },

  updateAlertRule: async (id: string, data: UpdateAlertRuleData): Promise<{ message: string; rule: AlertRule }> => {
    try {
      console.log('🔔 Updating alert rule:', id, data);
      const response = await api.put(`/notifications/alert-rules/${id}`, data);
      logApiCall('PUT', `/notifications/alert-rules/${id}`, data, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to update alert rule:', error);
      logApiCall('PUT', `/notifications/alert-rules/${id}`, data, undefined, error);
      throw error;
    }
  },

  deleteAlertRule: async (id: string): Promise<{ message: string }> => {
    try {
      console.log('🔔 Deleting alert rule:', id);
      const response = await api.delete(`/notifications/alert-rules/${id}`);
      logApiCall('DELETE', `/notifications/alert-rules/${id}`, undefined, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to delete alert rule:', error);
      logApiCall('DELETE', `/notifications/alert-rules/${id}`, undefined, undefined, error);
      throw error;
    }
  },

  getAlertRuleTypes: async (): Promise<AlertRuleTypesResponse> => {
    try {
      console.log('🔔 Fetching alert rule types');
      const response = await api.get('/notifications/alert-rules/types');
      logApiCall('GET', '/notifications/alert-rules/types', undefined, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to fetch alert rule types:', error);
      logApiCall('GET', '/notifications/alert-rules/types', undefined, undefined, error);
      throw error;
    }
  },

  // Manual Alert Triggers
  triggerStockAlerts: async (): Promise<{ message: string }> => {
    try {
      console.log('🔔 Triggering stock alerts');
      const response = await api.post('/notifications/trigger-stock-alerts');
      logApiCall('POST', '/notifications/trigger-stock-alerts', undefined, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to trigger stock alerts:', error);
      logApiCall('POST', '/notifications/trigger-stock-alerts', undefined, undefined, error);
      throw error;
    }
  },

  sendTestNotification: async (channel: string): Promise<{ message: string; notification: Notification }> => {
    try {
      console.log('🔔 Sending test notification to channel:', channel);
      const response = await api.post('/notifications/test', { channel });
      logApiCall('POST', '/notifications/test', { channel }, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to send test notification:', error);
      logApiCall('POST', '/notifications/test', { channel }, undefined, error);
      throw error;
    }
  }
};

export default notificationService;
