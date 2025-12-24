import { api } from "./api";
import {
  ReadCourseDto,
  UpdateCourseDto,
  CreateCourseDto,  
} from "../types/course";

const BASE_URL = "/api/Course";

export const createCourse = (dto: CreateCourseDto) =>
  api.post<ReadCourseDto>(BASE_URL, dto);

export const updateCourse = (id: number, dto: UpdateCourseDto) =>
  api.put<ReadCourseDto>(`${BASE_URL}/${id}`, dto);

export const getCourseById = (id: number) =>
  api.get<ReadCourseDto>(`${BASE_URL}/${id}`);

export const archiveCourse = (id: number) =>
  api.put(`${BASE_URL}/archive/${id}`, {});

export const getAllActiveCourses = () => api.get<ReadCourseDto[]>(BASE_URL);

export const getArchivedCourses = () => 
  api.get<ReadCourseDto[]>(`${BASE_URL}/archived`);

export const restoreCourse = (id: number) =>
  api.put(`${BASE_URL}/restore/${id}`, {});

export const getAllCourses = async () => {
  const [activeCourses, archivedCourses] = await Promise.all([
    getAllActiveCourses(),
    getArchivedCourses()
  ]);
  return [...activeCourses.data, ...archivedCourses.data];
};