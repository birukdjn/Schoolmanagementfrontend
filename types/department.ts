// src/types/department.ts

export interface ReadDepartmentDto {
  departmentId: number;
  name: string;
  isActive: boolean;
  description: string;
}

export interface CreateDepartmentDto {
  name: string;
  description: string;
}

export interface UpdateDepartmentDto {
  departmentId: number;
  name: string;
  isActive: boolean;
  description: string;
}
