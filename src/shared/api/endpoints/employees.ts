import apiClient from '../axios';
import type { Employee, AttendanceRecord, PaginatedResponse } from '@shared/types';

interface EmployeeFilters {
  search?: string;
  department?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export const employeesApi = {
  getEmployees: async (filters?: EmployeeFilters): Promise<PaginatedResponse<Employee>> => {
    const response = await apiClient.get('/employees', { params: filters });
    return response.data;
  },

  getEmployee: async (id: string): Promise<Employee> => {
    const response = await apiClient.get(`/employees/${id}`);
    return response.data;
  },

  createEmployee: async (data: Omit<Employee, 'id'>): Promise<Employee> => {
    const response = await apiClient.post('/employees', data);
    return response.data;
  },

  updateEmployee: async (id: string, data: Partial<Employee>): Promise<Employee> => {
    const response = await apiClient.put(`/employees/${id}`, data);
    return response.data;
  },

  deleteEmployee: async (id: string): Promise<void> => {
    await apiClient.delete(`/employees/${id}`);
  },

  getAttendance: async (employeeId: string, month: string): Promise<AttendanceRecord[]> => {
    const response = await apiClient.get(`/employees/${employeeId}/attendance`, { params: { month } });
    return response.data;
  },

  markAttendance: async (
    data: Omit<AttendanceRecord, 'id' | 'employee'>,
  ): Promise<AttendanceRecord> => {
    const response = await apiClient.post('/employees/attendance', data);
    return response.data;
  },
};
