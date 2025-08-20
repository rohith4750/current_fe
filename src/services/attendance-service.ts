import api from './api';
import { 
  Attendance, 
  CreateAttendanceData, 
  AttendanceQueryParams,
  PaginationResponse 
} from '../types';

// Helper function to compute fullName from API response
const processAttendanceResponse = (attendance: any): Attendance => {
  return {
    ...attendance,
    user: {
      ...attendance.user,
      fullName: `${attendance.user.firstName} ${attendance.user.lastName}`
    }
  };
};

export const attendanceService = {
  // Get attendance records with pagination and filters
  // GET /api/attendance
  getAttendanceRecords: async (params: AttendanceQueryParams = {}): Promise<PaginationResponse<Attendance>> => {
    const response = await api.get('/attendance', { params });
    
    // Process the response to add computed fields
    // Handle both 'data' and 'attendances' response structures
    const dataKey = response.data.data ? 'data' : 'attendances';
    const processedData = {
      ...response.data,
      data: response.data[dataKey].map(processAttendanceResponse)
    };
    
    return processedData;
  },

  // Get attendance by ID
  getAttendanceById: async (id: string): Promise<Attendance> => {
    const response = await api.get(`/attendance/${id}`);
    return processAttendanceResponse(response.data);
  },

  // Create new attendance record
  // POST /api/attendance
  createAttendance: async (attendanceData: CreateAttendanceData): Promise<Attendance> => {
    const response = await api.post('/attendance', attendanceData);
    return processAttendanceResponse(response.data);
  },

  // Update attendance record
  updateAttendance: async (id: string, attendanceData: Partial<CreateAttendanceData>): Promise<Attendance> => {
    const response = await api.put(`/attendance/${id}`, attendanceData);
    return processAttendanceResponse(response.data);
  },

  // Delete attendance record
  deleteAttendance: async (id: string): Promise<void> => {
    await api.delete(`/attendance/${id}`);
  },

  // Search attendance records
  searchAttendance: async (query: string): Promise<Attendance[]> => {
    const response = await api.get('/attendance', { 
      params: { q: query } 
    });
    return response.data.map(processAttendanceResponse);
  },

  // Get attendance by user
  getAttendanceByUser: async (userId: string): Promise<Attendance[]> => {
    const response = await api.get('/attendance', { 
      params: { userId } 
    });
    return response.data.map(processAttendanceResponse);
  },

  // Get attendance by date range
  getAttendanceByDateRange: async (startDate: string, endDate: string): Promise<Attendance[]> => {
    const response = await api.get('/attendance', { 
      params: { startDate, endDate } 
    });
    return response.data.map(processAttendanceResponse);
  },

  // Get attendance by status
  getAttendanceByStatus: async (status: 'present' | 'absent' | 'half_day' | 'leave'): Promise<Attendance[]> => {
    const response = await api.get('/attendance', { 
      params: { status } 
    });
    return response.data.map(processAttendanceResponse);
  },

  // Check in - using the main attendance endpoint
  checkIn: async (userId: string, date: string, checkInTime?: string): Promise<Attendance> => {
    const attendanceData: CreateAttendanceData = {
      userId, 
      date, 
      status: 'present'
    };
    
    // If time is provided, use it; otherwise use current time
    if (checkInTime) {
      attendanceData.checkInTime = checkInTime; // API will combine with date
    } else {
      attendanceData.checkInTime = new Date().toISOString();
    }
    
    const response = await api.post('/attendance', attendanceData);
    return processAttendanceResponse(response.data);
  },

  // Check out - update existing attendance record with check-out time
  checkOut: async (id: string, checkOutTime: string): Promise<Attendance> => {
    const response = await api.put(`/attendance/${id}`, { 
      checkOutTime 
    });
    return processAttendanceResponse(response.data);
  },

  // Mark attendance - using the main attendance endpoint
  // POST /api/attendance
  markAttendance: async (userId: string, date: string, status: 'present' | 'absent' | 'half_day' | 'leave', notes?: string, checkInTime?: string): Promise<Attendance> => {
    const attendanceData: CreateAttendanceData = {
      userId, 
      date, 
      status, 
      notes: notes || ''
    };

    // Only include checkInTime for present status
    if (status === 'present') {
      if (checkInTime) {
        attendanceData.checkInTime = checkInTime; // API will combine with date
      } else {
        attendanceData.checkInTime = new Date().toISOString();
      }
    }

    const response = await api.post('/attendance', attendanceData);
    return processAttendanceResponse(response.data);
  },

  // Get attendance statistics
  // GET /api/attendance/statistics
  getAttendanceStatistics: async (params: { startDate?: string; endDate?: string; userId?: string } = {}): Promise<{
    totalDays: number;
    presentDays: number;
    absentDays: number;
    halfDays: number;
    leaveDays: number;
    attendancePercentage: number;
  }> => {
    const response = await api.get('/attendance/statistics', { params });
    return response.data;
  },

  // Get monthly attendance report
  getMonthlyAttendanceReport: async (month: number, year: number): Promise<{
    date: string;
    status: 'present' | 'absent' | 'half_day' | 'leave';
    checkInTime?: string;
    checkOutTime?: string;
    notes?: string;
  }[]> => {
    const response = await api.get('/attendance', { 
      params: { month, year } 
    });
    return response.data.map(processAttendanceResponse);
  },

  // Export attendance report
  exportAttendanceReport: async (format: 'csv' | 'excel' = 'csv', params: AttendanceQueryParams = {}): Promise<Blob> => {
    const response = await api.get('/attendance/export', {
      params: { format, ...params },
      responseType: 'blob'
    });
    return response.data;
  },

  // Bulk attendance update
  bulkAttendanceUpdate: async (updates: Array<{
    userId: string;
    date: string;
    status: 'present' | 'absent' | 'half_day' | 'leave';
    notes?: string;
  }>): Promise<Attendance[]> => {
    const response = await api.post('/attendance/bulk', { updates });
    return response.data.map(processAttendanceResponse);
  }
};

export default attendanceService;

