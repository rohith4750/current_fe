import { useState, useEffect, useCallback } from 'react';
import { userService } from '../services/user-service';
import { User, UpdateUserData } from '../types';
import { useAuth } from '../store/auth-context';

interface UseUserSettingsReturn {
  user: User | null;
  loading: boolean;
  error: string | null;
  updateSettings: (data: UpdateUserData) => Promise<{ message: string; user: User }>;
  refreshSettings: () => Promise<void>;
}

export const useUserSettings = (): UseUserSettingsReturn => {
  const { user: authUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUserSettings = useCallback(async () => {
    if (!authUser?.id) return;

    try {
      setLoading(true);
      setError(null);
      const userData = await userService.getUserSettings(authUser.id);
      setUser(userData);
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to fetch user settings';
      setError(errorMessage);
      console.error('Error fetching user settings:', err);
    } finally {
      setLoading(false);
    }
  }, [authUser?.id]);

  const updateSettings = useCallback(async (data: UpdateUserData) => {
    if (!authUser?.id) {
      throw new Error('User not authenticated');
    }

    try {
      setLoading(true);
      setError(null);
      const response = await userService.updateUserSettings(authUser.id, data);
      setUser(response.user);
      return response;
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to update user settings';
      setError(errorMessage);
      console.error('Error updating user settings:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [authUser?.id]);

  const refreshSettings = useCallback(async () => {
    await fetchUserSettings();
  }, [fetchUserSettings]);

  useEffect(() => {
    fetchUserSettings();
  }, [fetchUserSettings]);

  return {
    user,
    loading,
    error,
    updateSettings,
    refreshSettings,
  };
};
