import api from './api';
import { 
  Product, 
  CreateProductData, 
  UpdateProductData, 
  ProductQueryParams,
  PaginationResponse,
  Category 
} from '../types';

export const productService = {
  // Get all products with pagination and filters
  getProducts: async (params: ProductQueryParams = {}): Promise<PaginationResponse<Product>> => {
    const response = await api.get('/stock', { params });
    
    // Transform the API response to match PaginationResponse<Product> structure
    // Backend returns { stockItems: [...], pagination: {...} }
    // Frontend expects { data: [...], pagination: {...} }
    if (response.data && response.data.stockItems && response.data.pagination) {
      return {
        data: response.data.stockItems,
        pagination: response.data.pagination
      };
    }
    
    // Fallback to original response structure
    return response.data;
  },

  // Get product by ID
  getProductById: async (id: string): Promise<Product> => {
    const response = await api.get(`/stock/${id}`);
    return response.data;
  },

  // Create new product
  createProduct: async (productData: CreateProductData): Promise<Product> => {
    const response = await api.post('/stock', productData);
    return response.data;
  },

  // Update product
  updateProduct: async (id: string, productData: UpdateProductData): Promise<Product> => {
    const response = await api.put(`/stock/${id}`, productData);
    return response.data;
  },

  // Delete product
  deleteProduct: async (id: string): Promise<void> => {
    await api.delete(`/stock/${id}`);
  },

  // Search products
  searchProducts: async (query: string): Promise<Product[]> => {
    const response = await api.get('/stock/search', { 
      params: { q: query } 
    });
    return response.data;
  },

  // Get products by category
  getProductsByCategory: async (categoryId: string): Promise<Product[]> => {
    const response = await api.get('/stock', { 
      params: { categoryId } 
    });
    return response.data;
  },

  // Get low stock products
  getLowStockProducts: async (): Promise<Product[]> => {
    const response = await api.get('/stock/low-stock');
    return response.data;
  },

  // Update product stock
  updateProductStock: async (id: string, quantity: number): Promise<Product> => {
    const response = await api.patch(`/stock/${id}/stock`, { quantity });
    return response.data;
  },

  // Get product categories
  getCategories: async (): Promise<Category[]> => {
    const response = await api.get('/categories');
    return response.data;
  },

  // Create category
  createCategory: async (categoryData: { name: string; description: string }): Promise<Category> => {
    const response = await api.post('/categories', categoryData);
    return response.data;
  },

  // Update category
  updateCategory: async (id: string, categoryData: { name?: string; description?: string }): Promise<Category> => {
    const response = await api.put(`/categories/${id}`, categoryData);
    return response.data;
  },

  // Delete category
  deleteCategory: async (id: string): Promise<void> => {
    await api.delete(`/categories/${id}`);
  }
};

export default productService;

