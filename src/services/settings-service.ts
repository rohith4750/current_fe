import api from './api';

export interface AppSettings {
  company: {
    name: string;
    address: string;
    phone: string;
    email: string;
    website: string;
    logo?: string;
    gstNumber: string;
    panNumber: string;
  };
  billing: {
    defaultPaymentMode: 'cash' | 'debit';
    enableGST: boolean;
    defaultGSTRate: number;
    billPrefix: string;
    autoGenerateBillNumber: boolean;
    enableDiscounts: boolean;
    maxDiscountPercentage: number;
  };
  inventory: {
    enableLowStockAlerts: boolean;
    lowStockThreshold: number;
    enableAutoReorder: boolean;
    reorderThreshold: number;
    enableBarcodeScanning: boolean;
  };
  notifications: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    lowStockAlerts: boolean;
    paymentReminders: boolean;
    attendanceReminders: boolean;
  };
  security: {
    sessionTimeout: number;
    passwordPolicy: {
      minLength: number;
      requireUppercase: boolean;
      requireLowercase: boolean;
      requireNumbers: boolean;
      requireSpecialChars: boolean;
    };
    twoFactorAuth: boolean;
    loginAttempts: number;
  };
}

export const settingsService = {
  // Get all application settings
  getSettings: async (): Promise<AppSettings> => {
    const response = await api.get('/settings');
    return response.data;
  },

  // Update company settings
  updateCompanySettings: async (settings: Partial<AppSettings['company']>): Promise<AppSettings['company']> => {
    const response = await api.put('/settings/company', settings);
    return response.data;
  },

  // Update billing settings
  updateBillingSettings: async (settings: Partial<AppSettings['billing']>): Promise<AppSettings['billing']> => {
    const response = await api.put('/settings/billing', settings);
    return response.data;
  },

  // Update inventory settings
  updateInventorySettings: async (settings: Partial<AppSettings['inventory']>): Promise<AppSettings['inventory']> => {
    const response = await api.put('/settings/inventory', settings);
    return response.data;
  },

  // Update notification settings
  updateNotificationSettings: async (settings: Partial<AppSettings['notifications']>): Promise<AppSettings['notifications']> => {
    const response = await api.put('/settings/notifications', settings);
    return response.data;
  },

  // Update security settings
  updateSecuritySettings: async (settings: Partial<AppSettings['security']>): Promise<AppSettings['security']> => {
    const response = await api.put('/settings/security', settings);
    return response.data;
  },

  // Update logo
  updateLogo: async (logoFile: File): Promise<{ logoUrl: string }> => {
    const formData = new FormData();
    formData.append('logo', logoFile);
    
    const response = await api.post('/settings/logo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get system information
  getSystemInfo: async (): Promise<{
    version: string;
    lastUpdate: string;
    databaseSize: string;
    uptime: number;
    memoryUsage: string;
    diskUsage: string;
  }> => {
    const response = await api.get('/settings/system-info');
    return response.data;
  },

  // Backup database
  backupDatabase: async (): Promise<{ downloadUrl: string; expiresAt: string }> => {
    const response = await api.post('/settings/backup');
    return response.data;
  },

  // Restore database
  restoreDatabase: async (backupFile: File): Promise<{ message: string }> => {
    const formData = new FormData();
    formData.append('backup', backupFile);
    
    const response = await api.post('/settings/restore', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Export settings
  exportSettings: async (format: 'json' | 'yaml' = 'json'): Promise<Blob> => {
    const response = await api.get('/settings/export', {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  },

  // Import settings
  importSettings: async (settingsFile: File): Promise<{ message: string; importedSettings: Partial<AppSettings> }> => {
    const formData = new FormData();
    formData.append('settings', settingsFile);
    
    const response = await api.post('/settings/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Reset settings to default
  resetSettings: async (): Promise<{ message: string }> => {
    const response = await api.post('/settings/reset');
    return response.data;
  }
};

export default settingsService;

