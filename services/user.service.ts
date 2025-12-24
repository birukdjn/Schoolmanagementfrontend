// src/services/user.service.ts

import { api } from './api';
import {
  ReadUserDto, AuthResult, LoginUserDto, RegisterUserDto,
  UpdateUserDto, UpdatePasswordDto, UpdateUserRoleDto, UpdateUserStatusDto
} from '../types/user';

const BASE_URL = '/api/User';

// --- Authentication (No Auth Required) ---

export const registerUser = (dto: RegisterUserDto) =>
  api.post<ReadUserDto>(`${BASE_URL}/register`, dto);

export const loginUser = (dto: LoginUserDto) =>
  api.post<AuthResult>(`${BASE_URL}/login`, dto);

export const refreshToken = (refreshToken: string) =>
  api.post<AuthResult>(`${BASE_URL}/refresh`, { refreshToken });

// --- General Read (Requires Auth) ---

export const getAllUsers = () =>
  api.get<ReadUserDto[]>(BASE_URL);

export const getUserById = (id: number) =>
  api.get<ReadUserDto>(`${BASE_URL}/${id}`);

// --- Self-Service/Admin Update (Requires Auth) ---

export const updateProfile = (id: number, dto: UpdateUserDto) =>
  api.put(`${BASE_URL}/${id}/profile`, dto);

export const updatePassword = (id: number, dto: UpdatePasswordDto) =>
  api.put(`${BASE_URL}/${id}/password`, dto);

// --- Administrative/Deactivation (Requires Auth) ---

export const deactivateUser = (id: number) =>
  api.delete(`${BASE_URL}/${id}`);

export const updateUserRole = (id: number, dto: UpdateUserRoleDto) =>
  api.put(`${BASE_URL}/${id}/role`, dto);

export const updateUserStatus = (id: number, dto: UpdateUserStatusDto) =>
  api.put(`${BASE_URL}/${id}/status`, dto);