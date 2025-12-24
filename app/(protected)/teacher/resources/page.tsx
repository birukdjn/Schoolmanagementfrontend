// app/(protected)/teacher/resources/page.tsx

"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

// Mock data
const initialResources = [
  { id: 1, name: 'Syllabus_CS101.pdf', type: 'PDF', size: '2.4 MB', course: 'CS101', date: '2023-09-01' },
  { id: 2, name: 'Lecture_1_Slides.pptx', type: 'PPT', size: '5.1 MB', course: 'CS101', date: '2023-09-03' },
  { id: 3, name: 'Assignment_1.docx', type: 'DOC', size: '1.2 MB', course: 'CS101', date: '2023-09-10' },
  { id: 4, name: 'Calculus_Notes_Ch1.pdf', type: 'PDF', size: '3.8 MB', course: 'MATH201', date: '2023-09-05' },
  { id: 5, name: 'Lab_Manual.pdf', type: 'PDF', size: '8.5 MB', course: 'PHY101', date: '2023-09-02' },
];

export default function TeacherResourcesPage() {
  const [resources, setResources] = useState(initialResources);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('All');

  const filteredResources = resources.filter(res => {
    const matchesSearch = res.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = selectedCourse === 'All' || res.course === selectedCourse;
    return matchesSearch && matchesCourse;
  });

  const uniqueCourses = ['All', ...Array.from(new Set(resources.map(r => r.course)))];

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'PDF': return '📄';
      case 'PPT': return '📊';
      case 'DOC': return '📝';
      default: return '📁';
    }
  };

  return (
    <div className="container mx-auto p-4 sm:p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
            📂 Course Resources
          </h1>
          <p className="text-gray-600">
            Manage and share materials with your students.
          </p>
        </div>
        <Button className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700">
          + Upload New Resource
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <Input 
            placeholder="Search files..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
        <div className="w-full md:w-48">
          <select 
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
          >
            {uniqueCourses.map(course => (
              <option key={course} value={course}>{course === 'All' ? 'All Courses' : course}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Resources List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {/* Upload Placeholder Card */}
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center text-gray-400 hover:border-indigo-400 hover:text-indigo-500 hover:bg-indigo-50 transition-all cursor-pointer min-h-[200px]">
          <div className="text-4xl mb-2">☁️</div>
          <span className="font-medium">Drag & Drop files here</span>
          <span className="text-xs mt-1">or click to browse</span>
        </div>

        {filteredResources.map(resource => (
          <div key={resource.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100 overflow-hidden flex flex-col">
            <div className="p-6 flex-1">
              <div className="flex justify-between items-start mb-4">
                <div className="text-4xl bg-gray-50 w-12 h-12 flex items-center justify-center rounded-lg">
                  {getFileIcon(resource.type)}
                </div>
                <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded">
                  {resource.type}
                </span>
              </div>
              <h3 className="font-bold text-gray-800 mb-1 truncate" title={resource.name}>
                {resource.name}
              </h3>
              <p className="text-sm text-indigo-600 font-medium mb-2">{resource.course}</p>
              <div className="flex justify-between text-xs text-gray-500 mt-4">
                <span>{resource.size}</span>
                <span>{resource.date}</span>
              </div>
            </div>
            <div className="bg-gray-50 px-4 py-3 border-t border-gray-100 flex justify-between">
              <button className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors">
                Download
              </button>
              <button className="text-sm font-medium text-red-600 hover:text-red-800 transition-colors">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredResources.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No resources found matching your filters.
        </div>
      )}
    </div>
  );
}
