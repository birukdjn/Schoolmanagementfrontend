// src/services/department.service.ts

import { api } from "./api";
import {
  ReadDepartmentDto,
  CreateDepartmentDto,
  UpdateDepartmentDto,
} from "../types/department";

const BASE_URL = "/api/Department";

// --- CRUD Operations ---

export const createDepartment = (dto: CreateDepartmentDto) =>
  api.post<ReadDepartmentDto>(BASE_URL, dto);

// Get all ACTIVE departments
export const getAllActiveDepartments = () => 
  api.get<ReadDepartmentDto[]>(BASE_URL);

// Get all ARCHIVED departments
export const getArchivedDepartments = () => 
  api.get<ReadDepartmentDto[]>(`${BASE_URL}/Archived`);

// Get specific department by ID
export const getDepartmentById = (id: number) =>
  api.get<ReadDepartmentDto>(`${BASE_URL}/${id}`);

// Update department
export const updateDepartment = (id: number, dto: UpdateDepartmentDto) =>
  api.put(`${BASE_URL}/${id}`, dto);

// --- Archive/Restore Operations ---

export const archiveDepartment = (id: number) =>
  api.put(`${BASE_URL}/archive/${id}`, {});

export const restoreDepartment = (id: number) =>
  api.put(`${BASE_URL}/restore/${id}`, {});

// Optional: Get all departments (active + archived)
export const getAllDepartments = async (): Promise<ReadDepartmentDto[]> => {
  try {
    const [activeResponse, archivedResponse] = await Promise.all([
      getAllActiveDepartments(),
      getArchivedDepartments()
    ]);
    return [...activeResponse.data, ...archivedResponse.data];
  } catch (error) {
    console.error("Failed to fetch all departments:", error);
    throw error;
  }
};