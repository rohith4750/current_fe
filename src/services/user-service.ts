import api from './api';
import { 
  User, 
  CreateUserData, 
  UpdateUserData, 
  UserQueryParams,
  PaginationResponse 
} from '@/types';

export const userService = {  
  // Get all users with pagination
  getUsers: async (params: UserQueryParams): Promise<PaginationResponse<User>> => {
    const response = await api.get('/users', { params });
    return response.data;
  },

  // Get user by ID
  getUser: async (id: string): Promise<{ user: User }> => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  // Create new user (Admin only)
  createUser: async (userData: CreateUserData): Promise<{ message: string; user: User }> => {
    const response = await api.post('/users', userData);
    return response.data;
  },

  // Update user profile
  updateUser: async (id: string, userData: UpdateUserData): Promise<{ message: string; user: User }> => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  // Update user salary (Admin only)
  updateUserSalary: async (id: string, salaryData: { baseSalary: number; currentSalary: number }): Promise<{ message: string }> => {
    const response = await api.patch(`/users/${id}/salary`, salaryData);
    return response.data;
  },

  // Deactivate user (Admin only)
  deactivateUser: async (id: string): Promise<{ message: string }> => {
    const response = await api.patch(`/users/${id}/deactivate`);
    return response.data;
  },

  // Delete user (Admin only)
  deleteUser: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  }
};

export default userService;
