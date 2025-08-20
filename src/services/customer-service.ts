import api from './api';
import { 
  Customer, 
  CreateCustomerData, 
  UpdateCustomerData, 
  CustomerQueryParams,
  PaginationResponse 
} from '../types';

export const customerService = {
  // Get all customers with pagination and filters
  getCustomers: async (params: CustomerQueryParams = {}): Promise<PaginationResponse<Customer>> => {
    const response = await api.get('/customers', { params });
    
    // Handle different API response structures
    if (response.data && response.data.customers && response.data.pagination) {
      // API returned { customers: [...], pagination: {...} }
      return {
        data: response.data.customers,
        pagination: response.data.pagination
      };
    } else if (response.data && response.data.data && response.data.pagination) {
      // API returned { data: [...], pagination: {...} }
      return response.data;
    } else if (Array.isArray(response.data)) {
      // API returned array directly, wrap it in pagination structure
      return {
        data: response.data,
        pagination: {
          page: 1,
          limit: response.data.length,
          total: response.data.length,
          pages: 1
        }
      };
    } else {
      console.warn('Unexpected API response structure:', response.data);
      throw new Error('Invalid API response structure');
    }
  },

  // Get customer by ID
  getCustomerById: async (id: string): Promise<Customer> => {
    const response = await api.get(`/customers/${id}`);
    return response.data;
  },

  // Create new customer
  createCustomer: async (customerData: CreateCustomerData): Promise<Customer> => {
    const response = await api.post('/customers', customerData);
    
    // Handle different response structures
    if (response.data && response.data.customer) {
      // API returned { message: "...", customer: {...} }
      return response.data.customer;
    } else if (response.data && response.data.id) {
      // API returned customer object directly
      return response.data;
    } else {
      console.warn('Unexpected create customer response:', response.data);
      throw new Error('Invalid API response structure');
    }
  },

  // Update customer
  updateCustomer: async (id: string, customerData: UpdateCustomerData): Promise<Customer> => {
    const response = await api.put(`/customers/${id}`, customerData);
    return response.data;
  },

  // Delete customer
  deleteCustomer: async (id: string): Promise<void> => {
    await api.delete(`/customers/${id}`);
  },

  // Search customers
  searchCustomers: async (query: string): Promise<Customer[]> => {
    const response = await api.get('/customers/search', { 
      params: { q: query } 
    });
    return response.data;
  },

  // Get customers by type
  getCustomersByType: async (type: 'cash' | 'credit'): Promise<Customer[]> => {
    const response = await api.get('/customers', { 
      params: { type } 
    });
    return response.data;
  },

  // Update customer balance
  updateCustomerBalance: async (id: string, amount: number): Promise<Customer> => {
    const response = await api.patch(`/customers/${id}/balance`, { amount });
    return response.data;
  }
};

export default customerService;

