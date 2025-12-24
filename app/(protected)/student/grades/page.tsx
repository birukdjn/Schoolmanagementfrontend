// app/(protected)/student/grades/page.tsx

"use client";

import React from 'react';
import { useAuth } from '@/hooks/useAuth';

// Mock data
const semesters = [
  {
    id: 1,
    name: 'Fall 2023',
    gpa: 3.8,
    courses: [
      { code: 'CS101', title: 'Intro to Computer Science', credits: 4, grade: 'A', percentage: 95 },
      { code: 'MATH201', title: 'Calculus II', credits: 4, grade: 'A-', percentage: 91 },
      { code: 'ENG102', title: 'English Literature', credits: 3, grade: 'B+', percentage: 88 },
      { code: 'PHY101', title: 'Physics I', credits: 4, grade: 'A', percentage: 94 },
    ]
  },
  {
    id: 2,
    name: 'Spring 2023',
    gpa: 3.6,
    courses: [
      { code: 'CS102', title: 'Data Structures', credits: 4, grade: 'B+', percentage: 89 },
      { code: 'MATH202', title: 'Linear Algebra', credits: 3, grade: 'A', percentage: 96 },
      { code: 'HIST101', title: 'World History', credits: 3, grade: 'A-', percentage: 92 },
      { code: 'ART101', title: 'Art Appreciation', credits: 2, grade: 'A', percentage: 98 },
    ]
  }
];

export default function StudentGradesPage() {
  const { user } = useAuth();
  const cumulativeGPA = 3.7;

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'text-green-600 bg-green-100';
    if (grade.startsWith('B')) return 'text-blue-600 bg-blue-100';
    if (grade.startsWith('C')) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getProgressBarColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-green-500';
    if (percentage >= 80) return 'bg-blue-500';
    if (percentage >= 70) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="container mx-auto p-4 sm:p-6">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
          🎓 Academic Performance
        </h1>
        <p className="text-gray-600">
          Grade report for <span className="font-semibold">{user?.firstName} {user?.lastName}</span>
        </p>
      </div>

      {/* GPA Summary Card */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-lg p-6 sm:p-10 text-white mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
          <div>
            <h2 className="text-3xl font-bold mb-2">Cumulative GPA</h2>
            <p className="text-indigo-100">Keep up the great work!</p>
          </div>
          <div className="flex items-center justify-center w-32 h-32 rounded-full border-4 border-white/30 bg-white/10 backdrop-blur-sm">
            <span className="text-4xl font-extrabold">{cumulativeGPA}</span>
          </div>
        </div>
      </div>

      {/* Semesters List */}
      <div className="space-y-8">
        {semesters.map(semester => (
          <div key={semester.id} className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800">{semester.name}</h3>
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold">
                GPA: {semester.gpa}
              </span>
            </div>
            
            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100">
                      <th className="pb-3 pl-2">Course</th>
                      <th className="pb-3">Credits</th>
                      <th className="pb-3">Percentage</th>
                      <th className="pb-3 pr-2 text-right">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {semester.courses.map((course, idx) => (
                      <tr key={idx} className="hover:bg-gray-50 transition-colors">
                        <td className="py-4 pl-2">
                          <div className="font-bold text-gray-900">{course.code}</div>
                          <div className="text-sm text-gray-500">{course.title}</div>
                        </td>
                        <td className="py-4 text-gray-600">{course.credits}</td>
                        <td className="py-4 w-1/3 sm:w-1/2">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-gray-700 w-8">{course.percentage}%</span>
                            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${getProgressBarColor(course.percentage)}`} 
                                style={{ width: `${course.percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 pr-2 text-right">
                          <span className={`inline-block w-10 text-center py-1 rounded-md text-sm font-bold ${getGradeColor(course.grade)}`}>
                            {course.grade}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
