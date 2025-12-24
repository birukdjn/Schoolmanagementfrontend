import { SemesterEnum } from './enums';

export interface CreateEnrollmentDto {
  studentId: number;
  courseId: number;
  year: number;
  semester: SemesterEnum;
}

export interface ReadEnrollmentDto {
  enrollmentId: number;
  studentId: number;
  studentName: string;
  courseId: number;
  courseTitle: string;
  courseCode: string;
  year: number;
  semester: SemesterEnum;
  grade: string | null;
}

export interface UpdateEnrollmentDto {
  enrollmentId: number;
  year: number;
  semester: SemesterEnum;
  grade?: string;
}

