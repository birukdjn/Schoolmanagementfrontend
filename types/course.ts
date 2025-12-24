// src/types/course.ts


// The DTO used for displaying a course in a list or viewing details
export interface ReadCourseDto {
  courseId: number;
  title: string;
  code: string;
  credits: number;
  departmentName: string;
  isActive: boolean;
}

export interface CreateCourseDto {
  title: string;
  code: string;
  credits: number;
  departmentId: number;
}

export interface UpdateCourseDto {
  courseId: number;
  title: string;
  code: string;
  credits: number;
  isActive: boolean;
  departmentId: number;
}
