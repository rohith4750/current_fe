import { useState, useEffect, useMemo, useCallback } from 'react';
import { gstService } from '../services/gst-service';
import { GstConfig, CreateGstConfigData, UpdateGstConfigData } from '../types';

export const useGSTConfigs = () => {
  const [configs, setConfigs] = useState<GstConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch GST configurations
  const fetchConfigs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await gstService.getGSTConfigs();
      setConfigs(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch GST configurations';
      setError(errorMessage);
      console.error('Error fetching GST configs:', err);
    } finally {
      setLoading(false);
    }
  };

  // Create new GST configuration
  const createConfig = async (data: CreateGstConfigData): Promise<GstConfig | null> => {
    try {
      setIsCreating(true);
      setError(null);
      const newConfig = await gstService.createGSTConfig(data);
      setConfigs(prev => [...prev, newConfig]);
      return newConfig;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create GST configuration';
      setError(errorMessage);
      console.error('Error creating GST config:', err);
      return null;
    } finally {
      setIsCreating(false);
    }
  };

  // Update existing GST configuration
  const updateConfig = async (id: string, data: UpdateGstConfigData): Promise<GstConfig | null> => {
    try {
      setIsUpdating(true);
      setError(null);
      const updatedConfig = await gstService.updateGSTConfig(id, data);
      setConfigs(prev => prev.map(config => 
        config.id === id ? updatedConfig : config
      ));
      return updatedConfig;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update GST configuration';
      setError(errorMessage);
      console.error('Error updating GST config:', err);
      return null;
    } finally {
      setIsUpdating(false);
    }
  };

  // Delete GST configuration
  const deleteConfig = async (id: string): Promise<boolean> => {
    try {
      setIsDeleting(true);
      setError(null);
      await gstService.deleteGSTConfig(id);
      setConfigs(prev => prev.filter(config => config.id !== id));
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete GST configuration';
      setError(errorMessage);
      console.error('Error deleting GST config:', err);
      return false;
    } finally {
      setIsDeleting(false);
    }
  };

  // Get GST configuration by ID
  const getConfigById = useCallback((id: string): GstConfig | undefined => {
    return configs.find(config => config.id === id);
  }, [configs]);

  // Get default configurations
  const defaultConfigs = useMemo(() => 
    configs.filter(config => config.isDefault), 
    [configs]
  );

  // Get configurations by category
  const configsByCategory = useMemo(() => 
    configs.reduce((acc, config) => {
      if (!acc[config.category]) acc[config.category] = [];
      acc[config.category].push(config);
      return acc;
    }, {} as Record<string, GstConfig[]>), 
    [configs]
  );

  // Get configurations by GST type
  const configsByType = useMemo(() => 
    configs.reduce((acc, config) => {
      if (!acc[config.gstType]) acc[config.gstType] = [];
      acc[config.gstType].push(config);
      return acc;
    }, {} as Record<string, GstConfig[]>), 
    [configs]
  );

  // Get active configurations
  const activeConfigs = useMemo(() => 
    configs.filter(config => config.isActive), 
    [configs]
  );

  // Get configurations by rate range
  const getConfigsByRateRange = useCallback((minRate: number, maxRate: number): GstConfig[] => {
    return configs.filter(config => {
      let totalRate = 0;
      if (config.gstType === 'cgst_sgst') {
        totalRate = config.cgstRate + config.sgstRate;
      } else if (config.gstType === 'igst') {
        totalRate = config.igstRate;
      }
      return totalRate >= minRate && totalRate <= maxRate;
    });
  }, [configs]);

  // Search configurations
  const searchConfigs = useCallback((query: string): GstConfig[] => {
    const lowerQuery = query.toLowerCase();
    return configs.filter(config => 
      config.name.toLowerCase().includes(lowerQuery) ||
      config.description.toLowerCase().includes(lowerQuery) ||
      (config.hsnCode && config.hsnCode.toLowerCase().includes(lowerQuery)) ||
      (config.sacCode && config.sacCode.toLowerCase().includes(lowerQuery))
    );
  }, [configs]);

  // Get configurations for specific item category
  const getConfigsForItem = useCallback((itemCategory: 'goods' | 'services' | 'both'): GstConfig[] => {
    return configs.filter(config => 
      config.category === itemCategory || config.category === 'both'
    );
  }, [configs]);

  // Get recommended configuration for item
  const getRecommendedConfig = useCallback((itemCategory: 'goods' | 'services' | 'both', preferredRate?: number): GstConfig | null => {
    const suitableConfigs = getConfigsForItem(itemCategory);
    
    if (suitableConfigs.length === 0) return null;
    
    // If preferred rate is specified, find closest match
    if (preferredRate !== undefined) {
      let bestMatch = suitableConfigs[0];
      let minDifference = Infinity;
      
      suitableConfigs.forEach(config => {
        let configRate = 0;
        if (config.gstType === 'cgst_sgst') {
          configRate = config.cgstRate + config.sgstRate;
        } else if (config.gstType === 'igst') {
          configRate = config.igstRate;
        }
        
        const difference = Math.abs(configRate - preferredRate);
        if (difference < minDifference) {
          minDifference = difference;
          bestMatch = config;
        }
      });
      
      return bestMatch;
    }
    
    // Return default configuration if available
    const defaultConfig = suitableConfigs.find(config => config.isDefault);
    if (defaultConfig) return defaultConfig;
    
    // Return first suitable configuration
    return suitableConfigs[0];
  }, [configs, getConfigsForItem]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Refresh configurations
  const refresh = useCallback(() => {
    fetchConfigs();
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchConfigs();
  }, []);

  return {
    // State
    configs,
    loading,
    error,
    isCreating,
    isUpdating,
    isDeleting,
    
    // Actions
    createConfig,
    updateConfig,
    deleteConfig,
    getConfigById,
    clearError,
    refresh,
    
    // Computed values
    defaultConfigs,
    configsByCategory,
    configsByType,
    activeConfigs,
    
    // Utility methods
    getConfigsByRateRange,
    searchConfigs,
    getConfigsForItem,
    getRecommendedConfig
  };
};
