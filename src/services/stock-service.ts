import api from './api';
import { 
  StockItem,
  CreateStockItemData,
  UpdateStockItemData,
  StockItemQueryParams,
  StockMovement, 
  CreateStockMovementData, 
  StockMovementQueryParams,
  PaginationResponse 
} from '../types';

export const stockService = {
  // Get all stock items (products) with pagination and filters
  getStockItems: async (params: StockItemQueryParams = {}): Promise<PaginationResponse<StockItem>> => {
    try {
      console.log('🔍 Fetching stock items with params:', params);
      const response = await api.get('/stock', { params });
      console.log('📥 Raw API response for stock items:', response.data);
      
      // Handle different API response structures
      if (response.data && response.data.stockItems && response.data.pagination) {
        // API returned { stockItems: [...], pagination: {...} }
        console.log('✅ Found stockItems structure:', response.data.stockItems);
        return {
          data: response.data.stockItems,
          pagination: response.data.pagination
        };
      } else if (response.data && response.data.data && response.data.pagination) {
        // API returned { data: [...], pagination: {...} }
        console.log('✅ Found data structure:', response.data.data);
        return response.data;
      } else if (Array.isArray(response.data)) {
        // API returned array directly, wrap it in pagination structure
        console.log('✅ Found direct array:', response.data);
        return {
          data: response.data,
          pagination: {
            page: 1,
            limit: response.data.length,
            total: response.data.length,
            pages: 1
          }
        };
      } else if (response.data && response.data.products) {
        // API returned { products: [...] }
        console.log('✅ Found products structure:', response.data.products);
        return {
          data: response.data.products,
          pagination: {
            page: 1,
            limit: response.data.products.length,
            total: response.data.products.length,
            pages: 1
          }
        };
      } else {
        console.warn('❌ Unexpected API response structure for stock items:', response.data);
        // Return empty structure instead of throwing error
        return {
          data: [],
          pagination: {
            page: 1,
            limit: 10,
            total: 0,
            pages: 1
          }
        };
      }
    } catch (error: any) {
      console.error('❌ Failed to fetch stock items:', error);
      
      // Return empty data structure when API fails
      return {
        data: [],
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          pages: 1
        }
      };
    }
  },

  // Get stock item by ID
  getStockItemById: async (id: string): Promise<StockItem> => {
    const response = await api.get(`/stock/${id}`);
    return response.data;
  },

  // Create new stock item
  createStockItem: async (stockItemData: CreateStockItemData): Promise<StockItem> => {
    const response = await api.post('/stock', stockItemData);
    return response.data;
  },

  // Update stock item
  updateStockItem: async (id: string, stockItemData: UpdateStockItemData): Promise<StockItem> => {
    const response = await api.put(`/stock/${id}`, stockItemData);
    return response.data;
  },

  // Delete stock item
  deleteStockItem: async (id: string): Promise<void> => {
    await api.delete(`/stock/${id}`);
  },

  // Get stock movements with pagination and filters
  getStockMovements: async (params: StockMovementQueryParams = {}): Promise<PaginationResponse<StockMovement>> => {
    try {
      const response = await api.get('/stock/movements', { params });
      return response.data;
    } catch (error: any) {
      console.error('Failed to fetch stock movements:', error);
      
      // Return empty data structure when API fails
      return {
        data: [],
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          pages: 1
        }
      };
    }
  },

  // Create stock movement
  createStockMovement: async (movementData: CreateStockMovementData): Promise<StockMovement> => {
    const response = await api.post('/stock/movements', movementData);
    return response.data;
  },

  // Update stock movement
  updateStockMovement: async (id: string, movementData: Partial<CreateStockMovementData>): Promise<StockMovement> => {
    const response = await api.put(`/stock/movements/${id}`, movementData);
    return response.data;
  },

  // Delete stock movement
  deleteStockMovement: async (id: string): Promise<void> => {
    await api.delete(`/stock/movements/${id}`);
  },

  // Get current stock levels
  getCurrentStockLevels: async (): Promise<{
    stockItemId: string;
    stockItemName: string;
    currentStock: number;
    minimumStock: number;
    status: 'normal' | 'low' | 'out_of_stock';
  }[]> => {
    try {
      console.log('🔍 Fetching stock levels...');
      // First try to get from dedicated endpoint
      const response = await api.get('/stock/levels');
      console.log('📥 Stock levels response:', response.data);
      
      // Handle the actual response structure from the API
      let stockItems = [];
      if (response.data?.stockItems && Array.isArray(response.data.stockItems)) {
        stockItems = response.data.stockItems;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        stockItems = response.data.data;
      } else if (Array.isArray(response.data)) {
        stockItems = response.data;
      }
      
      if (stockItems.length > 0) {
        console.log('✅ Found stock items in levels response:', stockItems.length);
        return stockItems.map((item: any) => {
          const currentStock = Number(item.currentStock) || 0;
          const minimumStock = Number(item.minimumStock) || 0;
          
          let status: 'normal' | 'low' | 'out_of_stock' = 'normal';
          if (currentStock === 0) {
            status = 'out_of_stock';
          } else if (currentStock <= minimumStock) {
            status = 'low';
          }
          
          return {
            stockItemId: item.id,
            stockItemName: item.name,
            currentStock,
            minimumStock,
            status
          };
        });
      }
      
      // If no stock items found in levels response, throw error to trigger fallback
      throw new Error('No stock items found in levels response');
      
    } catch (error: any) {
      console.log('⚠️ Stock levels endpoint not available or empty, falling back to stock items...');
      
      try {
        // Fallback: Get stock items and transform them into stock levels
        const stockItemsResponse = await api.get('/stock');
        console.log('📥 Fallback stock items response:', stockItemsResponse.data);
        
        let stockItems = [];
        if (stockItemsResponse.data?.stockItems) {
          stockItems = stockItemsResponse.data.stockItems;
        } else if (stockItemsResponse.data?.data) {
          stockItems = stockItemsResponse.data.data;
        } else if (stockItemsResponse.data?.products) {
          stockItems = stockItemsResponse.data.products;
        } else if (Array.isArray(stockItemsResponse.data)) {
          stockItems = stockItemsResponse.data;
        }
        
        console.log('🔍 Processing stock items for levels:', stockItems);
        
        return stockItems.map((item: any) => {
          const currentStock = Number(item.currentStock) || 0;
          const minimumStock = Number(item.minimumStock) || 0;
          
          let status: 'normal' | 'low' | 'out_of_stock' = 'normal';
          if (currentStock === 0) {
            status = 'out_of_stock';
          } else if (currentStock <= minimumStock) {
            status = 'low';
          }
          
          return {
            stockItemId: item.id,
            stockItemName: item.name,
            currentStock,
            minimumStock,
            status
          };
        });
      } catch (fallbackError: any) {
        console.error('❌ Failed to fetch stock levels from fallback:', fallbackError);
        return [];
      }
    }
  },

  // Get low stock alerts
  getLowStockAlerts: async (): Promise<{
    stockItemId: string;
    stockItemName: string;
    currentStock: number;
    minimumStock: number;
  }[]> => {
    try {
      // First try to get from dedicated endpoint
      const response = await api.get('/stock/alerts/low');
      return response.data;
    } catch (error: any) {
      console.log('Low stock alerts endpoint not available, falling back to stock items...');
      
      try {
        // Fallback: Get stock items and filter for low stock
        const stockItemsResponse = await api.get('/stock');
        const stockItems = stockItemsResponse.data?.stockItems || stockItemsResponse.data?.data || [];
        
        return stockItems
          .filter((item: any) => {
            const currentStock = Number(item.currentStock) || 0;
            const minimumStock = Number(item.minimumStock) || 0;
            return currentStock <= minimumStock && currentStock > 0; // Low stock but not out of stock
          })
          .map((item: any) => ({
            stockItemId: item.id,
            stockItemName: item.name,
            currentStock: Number(item.currentStock) || 0,
            minimumStock: Number(item.minimumStock) || 0
          }));
      } catch (fallbackError: any) {
        console.error('Failed to fetch low stock alerts from fallback:', fallbackError);
        return [];
      }
    }
  },

  // Get stock statistics
  getStockStatistics: async (): Promise<{
    totalProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    totalStockValue: number;
  }> => {
    try {
      const response = await api.get('/stock/statistics');
      
      // Handle different response formats
      if (response.data.totalItems !== undefined) {
        // New format: {totalItems, lowStockItems, outOfStockItems, totalValue}
        return {
          totalProducts: response.data.totalItems || 0,
          lowStockProducts: response.data.lowStockItems || 0,
          outOfStockProducts: response.data.outOfStockItems || 0,
          totalStockValue: response.data.totalValue || 0
        };
      } else {
        // Old format: {totalProducts, lowStockProducts, outOfStockProducts, totalStockValue}
        return response.data;
      }
    } catch (error: any) {
      console.log('Stock statistics endpoint not available, calculating from stock items...');
      
      try {
        // Fallback: Calculate statistics from stock items
        const stockItemsResponse = await api.get('/stock');
        let stockItems = [];
        
        if (stockItemsResponse.data?.stockItems) {
          stockItems = stockItemsResponse.data.stockItems;
        } else if (stockItemsResponse.data?.data) {
          stockItems = stockItemsResponse.data.data;
        } else if (stockItemsResponse.data?.products) {
          stockItems = stockItemsResponse.data.products;
        } else if (Array.isArray(stockItemsResponse.data)) {
          stockItems = stockItemsResponse.data;
        }
        
        console.log('🔍 Calculating statistics from stock items:', stockItems.length);
        
        let lowStockCount = 0;
        let outOfStockCount = 0;
        let totalValue = 0;
        
        stockItems.forEach((item: any) => {
          const currentStock = Number(item.currentStock) || 0;
          const minimumStock = Number(item.minimumStock) || 0;
          const costPrice = Number(item.costPrice) || 0;
          
          if (currentStock === 0) {
            outOfStockCount++;
          } else if (currentStock <= minimumStock) {
            lowStockCount++;
          }
          
          totalValue += currentStock * costPrice;
        });
        
        return {
          totalProducts: stockItems.length,
          lowStockProducts: lowStockCount,
          outOfStockProducts: outOfStockCount,
          totalStockValue: totalValue
        };
      } catch (fallbackError: any) {
        console.error('Failed to calculate stock statistics from fallback:', fallbackError);
        return {
          totalProducts: 0,
          lowStockProducts: 0,
          outOfStockProducts: 0,
          totalStockValue: 0
        };
      }
    }
  },

  // Export stock report
  exportStockReport: async (format: 'csv' | 'excel' = 'csv'): Promise<Blob> => {
    const response = await api.get('/stock/export', {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  }
};

export default stockService;

