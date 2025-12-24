// app/(protected)/teacher/grading/page.tsx

"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

// Mock data
const courses = ['CS101 - Intro to CS', 'CS102 - Data Structures', 'MATH201 - Calculus II'];

const initialStudents = [
  { id: 1, name: 'Alice Johnson', studentId: 'S1001', grade: 'A', percentage: 95, comments: 'Excellent work' },
  { id: 2, name: 'Bob Smith', studentId: 'S1002', grade: 'B+', percentage: 88, comments: 'Good participation' },
  { id: 3, name: 'Charlie Brown', studentId: 'S1003', grade: 'C', percentage: 75, comments: 'Needs improvement on quizzes' },
  { id: 4, name: 'Diana Prince', studentId: 'S1004', grade: 'A-', percentage: 92, comments: '' },
  { id: 5, name: 'Evan Wright', studentId: 'S1005', grade: 'B', percentage: 85, comments: '' },
];

export default function TeacherGradingPage() {
  const [selectedCourse, setSelectedCourse] = useState(courses[0]);
  const [students, setStudents] = useState(initialStudents);
  const [isEditing, setIsEditing] = useState(true);

  const handleGradeChange = (id: number, field: string, value: string | number) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const calculateAverage = () => {
    const total = students.reduce((acc, curr) => acc + Number(curr.percentage), 0);
    return (total / students.length).toFixed(1);
  };

  return (
    <div className="container mx-auto p-4 sm:p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
            📝 Grade Entry
          </h1>
          <p className="text-gray-600">
            Input and manage grades for your courses.
          </p>
        </div>
        <div className="flex items-center gap-4 bg-white p-2 rounded-lg shadow-sm border border-gray-200">
          <span className="text-sm font-medium text-gray-600 pl-2">Course:</span>
          <select 
            className="border-none bg-transparent font-bold text-indigo-600 focus:ring-0 cursor-pointer outline-none"
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
          >
            {courses.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="text-sm text-gray-500 font-medium">Class Average</div>
          <div className="text-2xl font-bold text-gray-800">{calculateAverage()}%</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="text-sm text-gray-500 font-medium">Students Graded</div>
          <div className="text-2xl font-bold text-gray-800">{students.length} / {students.length}</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="text-sm text-gray-500 font-medium">Status</div>
          <div className="text-2xl font-bold text-green-600">In Progress</div>
        </div>
      </div>

      {/* Grading Table */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">Grade</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">%</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Comments</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{student.name}</div>
                    <div className="text-xs text-gray-500">{student.studentId}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Input 
                      value={student.grade} 
                      onChange={(e) => handleGradeChange(student.id, 'grade', e.target.value)}
                      className="w-16 text-center font-bold uppercase"
                      maxLength={2}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Input 
                      type="number"
                      value={student.percentage} 
                      onChange={(e) => handleGradeChange(student.id, 'percentage', e.target.value)}
                      className="w-20 text-center"
                      min={0}
                      max={100}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Input 
                      value={student.comments} 
                      onChange={(e) => handleGradeChange(student.id, 'comments', e.target.value)}
                      placeholder="Add a comment..."
                      className="w-full min-w-[200px]"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end gap-4">
          <Button variant="secondary">Discard Changes</Button>
          <Button className="bg-indigo-600 hover:bg-indigo-700">Submit Grades</Button>
        </div>
      </div>
    </div>
  );
}
