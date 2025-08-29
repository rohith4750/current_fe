import api from './api';

export interface UserSettings {
  account: {
    email: string;
    phone: string;
    language: string;
    timezone: string;
  };
  security: {
    twoFactorEnabled: boolean;
    sessionTimeout: number;
    passwordExpiryDays: number;
    loginNotifications: boolean;
  };
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
    marketing: boolean;
    updates: boolean;
    security: boolean;
  };
  appearance: {
    theme: 'light' | 'dark' | 'auto';
    primaryColor: string;
    fontSize: number;
    compactMode: boolean;
  };
  privacy: {
    profileVisibility: 'public' | 'private' | 'friends';
    activityStatus: boolean;
    dataSharing: boolean;
    analytics: boolean;
  };
}

export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ProfileUpdateRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
  company?: string;
  position?: string;
  department?: string;
}

export const settingsService = {
  /**
   * Get user settings
   */
  async getUserSettings(userId: string): Promise<UserSettings> {
    try {
      const response = await api.get(`/users/${userId}/settings`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user settings:', error);
      throw new Error('Failed to fetch user settings');
    }
  },

  /**
   * Update user settings
   */
  async updateUserSettings(userId: string, settings: Partial<UserSettings>): Promise<UserSettings> {
    try {
      const response = await api.put(`/users/${userId}/settings`, settings);
      return response.data;
    } catch (error) {
      console.error('Error updating user settings:', error);
      throw new Error('Failed to update user settings');
    }
  },

  /**
   * Change user password
   */
  async changePassword(userId: string, passwordData: PasswordChangeRequest): Promise<void> {
    try {
      await api.post(`/users/${userId}/change-password`, passwordData);
    } catch (error) {
      console.error('Error changing password:', error);
      throw new Error('Failed to change password');
    }
  },

  /**
   * Enable/disable two-factor authentication
   */
  async toggleTwoFactor(userId: string, enabled: boolean): Promise<void> {
    try {
      await api.post(`/users/${userId}/two-factor`, { enabled });
    } catch (error) {
      console.error('Error toggling two-factor authentication:', error);
      throw new Error('Failed to toggle two-factor authentication');
    }
  },

  /**
   * Update notification preferences
   */
  async updateNotificationPreferences(
    userId: string,
    preferences: Partial<UserSettings['notifications']>
  ): Promise<UserSettings['notifications']> {
    try {
      const response = await api.patch(`/users/${userId}/notifications`, preferences);
      return response.data;
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      throw new Error('Failed to update notification preferences');
    }
  },

  /**
   * Update appearance settings
   */
  async updateAppearanceSettings(
    userId: string,
    appearance: Partial<UserSettings['appearance']>
  ): Promise<UserSettings['appearance']> {
    try {
      const response = await api.patch(`/users/${userId}/appearance`, appearance);
      return response.data;
    } catch (error) {
      console.error('Error updating appearance settings:', error);
      throw new Error('Failed to update appearance settings');
    }
  },

  /**
   * Update privacy settings
   */
  async updatePrivacySettings(
    userId: string,
    privacy: Partial<UserSettings['privacy']>
  ): Promise<UserSettings['privacy']> {
    try {
      const response = await api.patch(`/users/${userId}/privacy`, privacy);
      return response.data;
    } catch (error) {
      console.error('Error updating privacy settings:', error);
      throw new Error('Failed to update privacy settings');
    }
  },

  /**
   * Delete user account
   */
  async deleteAccount(userId: string): Promise<void> {
    try {
      await api.delete(`/users/${userId}`);
    } catch (error) {
      console.error('Error deleting account:', error);
      throw new Error('Failed to delete account');
    }
  },

  /**
   * Export user data
   */
  async exportUserData(userId: string): Promise<Blob> {
    try {
      const response = await api.get(`/users/${userId}/export`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting user data:', error);
      throw new Error('Failed to export user data');
    }
  },

  /**
   * Get account activity log
   */
  async getAccountActivity(userId: string, limit: number = 50): Promise<any[]> {
    try {
      const response = await api.get(`/users/${userId}/activity`, {
        params: { limit },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching account activity:', error);
      throw new Error('Failed to fetch account activity');
    }
  },

  /**
   * Update language preference
   */
  async updateLanguage(userId: string, language: string): Promise<void> {
    try {
      await api.patch(`/users/${userId}/language`, { language });
    } catch (error) {
      console.error('Error updating language:', error);
      throw new Error('Failed to update language');
    }
  },

  /**
   * Update timezone preference
   */
  async updateTimezone(userId: string, timezone: string): Promise<void> {
    try {
      await api.patch(`/users/${userId}/timezone`, { timezone });
    } catch (error) {
      console.error('Error updating timezone:', error);
      throw new Error('Failed to update timezone');
    }
  },

  /**
   * Get available languages
   */
  async getAvailableLanguages(): Promise<Array<{ code: string; name: string; nativeName: string }>> {
    try {
      const response = await api.get('/languages');
      return response.data;
    } catch (error) {
      console.error('Error fetching available languages:', error);
      throw new Error('Failed to fetch available languages');
    }
  },

  /**
   * Get available timezones
   */
  async getAvailableTimezones(): Promise<Array<{ value: string; label: string; offset: string }>> {
    try {
      const response = await api.get('/timezones');
      return response.data;
    } catch (error) {
      console.error('Error fetching available timezones:', error);
      throw new Error('Failed to fetch available timezones');
    }
  },

  /**
   * Reset settings to default
   */
  async resetSettingsToDefault(userId: string): Promise<UserSettings> {
    try {
      const response = await api.post(`/users/${userId}/settings/reset`);
      return response.data;
    } catch (error) {
      console.error('Error resetting settings:', error);
      throw new Error('Failed to reset settings');
    }
  },

  /**
   * Backup settings
   */
  async backupSettings(userId: string): Promise<Blob> {
    try {
      const response = await api.get(`/users/${userId}/settings/backup`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error('Error backing up settings:', error);
      throw new Error('Failed to backup settings');
    }
  },

  /**
   * Restore settings from backup
   */
  async restoreSettings(userId: string, backupFile: File): Promise<UserSettings> {
    try {
      const formData = new FormData();
      formData.append('backup', backupFile);
      
      const response = await api.post(`/users/${userId}/settings/restore`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error restoring settings:', error);
      throw new Error('Failed to restore settings');
    }
  },
};

