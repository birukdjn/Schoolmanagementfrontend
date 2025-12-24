// types/user.ts

import { GenderEnum, UserRoleEnum } from "./enums";

// --- Authentication & Core ---

export interface AuthResult {
  token: string;
  refreshToken: string;
  expiration: string;
}

export interface LoginUserDto {
  emailOrUsername: string;
  password: string;
}

export interface RegisterUserDto {
  phone: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username: string;
  confirmPassword: string;
  gender: GenderEnum;
  dateOfBirth: string;
}

// --- Read & Update ---

export interface ReadUserDto {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  username: string;
  role: UserRoleEnum;
  gender: GenderEnum;
  dateOfBirth: string; // ISO 8601 date string
  isActive: boolean;
  createdAt: string;
  studentId: number;
  teacherId: number;
}

export interface UpdateUserDto {
  fullName?: string;
  gender?: GenderEnum;
  dateOfBirth?: string; // ISO 8601 date string
}

export interface UpdatePasswordDto {
  currentPassword?: string; // Required for self-service
  newPassword: string;
}

// --- Admin Only ---

export interface UpdateUserRoleDto {
  userId: number;
  newRole: UserRoleEnum;
}

export interface UpdateUserStatusDto {
  userId: number;
  isActive: boolean;
}
