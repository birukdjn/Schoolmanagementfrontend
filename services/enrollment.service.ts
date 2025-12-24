// src/services/enrollment.service.ts

import { api } from './api';
import { 
  CreateEnrollmentDto, 
  ReadEnrollmentDto, 
  UpdateEnrollmentDto 
} from '../types/enrollment';

const BASE_URL = '/api/Enrollment';

// --- CRUD Operations ---

export const createEnrollment = (dto: CreateEnrollmentDto) =>
  api.post<ReadEnrollmentDto>(BASE_URL, dto);

export const getAllEnrollments = () =>
  api.get<ReadEnrollmentDto[]>(BASE_URL);

export const getEnrollmentById = (id: number) =>
  api.get<ReadEnrollmentDto>(`${BASE_URL}/${id}`);

export const updateEnrollment = (id: number, dto: UpdateEnrollmentDto) =>
  api.put(`${BASE_URL}/${id}`, dto);

export const deleteEnrollment = (id: number) =>
  api.delete(`${BASE_URL}/${id}`);

// --- Status Management Operations ---

export const withdrawEnrollment = (id: number, withdrawalCode: string = 'W') =>
  api.put(`${BASE_URL}/${id}/withdraw`, null, { 
    params: { withdrawalCode } 
  });

// New: Activate/Restore enrollment (remove withdrawal status)
export const activateEnrollment = (id: number) =>
  api.put(`${BASE_URL}/${id}/activate`, null);

// --- Filtering Operations ---

// Get enrollments by student ID
export const getEnrollmentsByStudent = (studentId: number) =>
  api.get<ReadEnrollmentDto[]>(`${BASE_URL}/student/${studentId}`);

// Get enrollments by course ID
export const getEnrollmentsByCourse = (courseId: number) =>
  api.get<ReadEnrollmentDto[]>(`${BASE_URL}/course/${courseId}`);

// Get enrollments by year
export const getEnrollmentsByYear = (year: number) =>
  api.get<ReadEnrollmentDto[]>(`${BASE_URL}/year/${year}`);

// Get enrollments by semester
export const getEnrollmentsBySemester = (semester: string) =>
  api.get<ReadEnrollmentDto[]>(`${BASE_URL}/semester/${semester}`);

// Get active enrollments (no withdrawal grade)
export const getActiveEnrollments = () =>
  api.get<ReadEnrollmentDto[]>(`${BASE_URL}/active`);

// Get withdrawn enrollments
export const getWithdrawnEnrollments = () =>
  api.get<ReadEnrollmentDto[]>(`${BASE_URL}/withdrawn`);

// --- Combined Filtering (client-side if backend doesn't support) ---
export const filterEnrollments = async (filters: {
  studentId?: number;
  courseId?: number;
  year?: number;
  semester?: string;
  status?: 'all' | 'active' | 'withdrawn';
  grade?: string;
}): Promise<ReadEnrollmentDto[]> => {
  try {
    const response = await getAllEnrollments();
    let enrollments = response.data;

    // Apply filters
    if (filters.studentId) {
      enrollments = enrollments.filter(e => e.studentId === filters.studentId);
    }
    if (filters.courseId) {
      enrollments = enrollments.filter(e => e.courseId === filters.courseId);
    }
    if (filters.year) {
      enrollments = enrollments.filter(e => e.year === filters.year);
    }
    if (filters.semester) {
      enrollments = enrollments.filter(e => e.semester === filters.semester);
    }
    if (filters.grade) {
      enrollments = enrollments.filter(e => e.grade === filters.grade);
    }
    if (filters.status === 'active') {
      enrollments = enrollments.filter(e => e.grade !== 'W');
    } else if (filters.status === 'withdrawn') {
      enrollments = enrollments.filter(e => e.grade === 'W');
    }

    return enrollments;
  } catch (error) {
    console.error("Failed to filter enrollments:", error);
    throw error;
  }
};

// Optional: Create bulk enrollments
export const createBulkEnrollments = async (dtos: CreateEnrollmentDto[]): Promise<ReadEnrollmentDto[]> => {
  try {
    const promises = dtos.map(dto => createEnrollment(dto));
    const results = await Promise.all(promises);
    return results.map(response => response.data);
  } catch (error) {
    console.error("Failed to create bulk enrollments:", error);
    throw error;
  }
};