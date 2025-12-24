// app/(protected)/student/schedule/page.tsx

"use client";

import React from 'react';
import { useAuth } from '@/hooks/useAuth';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const timeSlots = [
  '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', 
  '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'
];

// Mock schedule data
const scheduleItems = [
  { day: 'Monday', time: '09:00 AM', duration: 2, course: 'CS101', title: 'Intro to CS', room: 'Room 301', color: 'bg-blue-100 border-blue-300 text-blue-800' },
  { day: 'Monday', time: '01:00 PM', duration: 1, course: 'MATH201', title: 'Calculus II', room: 'Room 105', color: 'bg-purple-100 border-purple-300 text-purple-800' },
  { day: 'Tuesday', time: '10:00 AM', duration: 1.5, course: 'ENG102', title: 'Literature', room: 'Room 204', color: 'bg-green-100 border-green-300 text-green-800' },
  { day: 'Wednesday', time: '09:00 AM', duration: 2, course: 'CS101', title: 'Intro to CS', room: 'Room 301', color: 'bg-blue-100 border-blue-300 text-blue-800' },
  { day: 'Thursday', time: '02:00 PM', duration: 2, course: 'PHY101', title: 'Physics I', room: 'Lab 2', color: 'bg-orange-100 border-orange-300 text-orange-800' },
  { day: 'Friday', time: '11:00 AM', duration: 1, course: 'HIST101', title: 'World History', room: 'Room 402', color: 'bg-pink-100 border-pink-300 text-pink-800' },
];

export default function StudentSchedulePage() {
  const { user } = useAuth();

  return (
    <div className="container mx-auto p-4 sm:p-6">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
          📅 Class Schedule
        </h1>
        <p className="text-gray-600">
          Weekly timetable for <span className="font-semibold">{user?.firstName} {user?.lastName}</span>
        </p>
      </div>

      {/* Mobile Agenda View (< md) */}
      <div className="md:hidden space-y-6">
        {days.map(day => {
          const dayItems = scheduleItems.filter(item => item.day === day).sort((a, b) => a.time.localeCompare(b.time));
          if (dayItems.length === 0) return null;

          return (
            <div key={day} className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 font-bold text-gray-700">
                {day}
              </div>
              <div className="divide-y divide-gray-100">
                {dayItems.map((item, idx) => (
                  <div key={idx} className="p-4 flex gap-4">
                    <div className="flex-shrink-0 w-20 text-sm text-gray-500 font-medium pt-1">
                      {item.time}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{item.course}</h4>
                      <p className="text-sm text-gray-600">{item.title}</p>
                      <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        📍 {item.room}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Grid View (>= md) */}
      <div className="hidden md:block bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
        <div className="grid grid-cols-6 border-b border-gray-200">
          <div className="p-4 bg-gray-50 font-semibold text-gray-500 text-center border-r border-gray-200">
            Time
          </div>
          {days.map(day => (
            <div key={day} className="p-4 bg-gray-50 font-bold text-gray-700 text-center border-r border-gray-200 last:border-r-0">
              {day}
            </div>
          ))}
        </div>

        <div className="relative grid grid-cols-6">
          {/* Time Column */}
          <div className="border-r border-gray-200 bg-white">
            {timeSlots.map((time, i) => (
              <div key={i} className="h-24 border-b border-gray-100 p-2 text-xs text-gray-400 font-medium text-center">
                {time}
              </div>
            ))}
          </div>

          {/* Days Columns */}
          {days.map((day, dayIndex) => (
            <div key={day} className="relative border-r border-gray-200 last:border-r-0 bg-white">
              {/* Grid Lines */}
              {timeSlots.map((_, i) => (
                <div key={i} className="h-24 border-b border-gray-100"></div>
              ))}

              {/* Course Blocks */}
              {scheduleItems
                .filter(item => item.day === day)
                .map((item, idx) => {
                  // Simple calculation for top position based on time index
                  const startIndex = timeSlots.findIndex(t => t === item.time);
                  if (startIndex === -1) return null;
                  
                  const top = startIndex * 6; // 6rem = 24 * 0.25rem (h-24)
                  const height = item.duration * 6;

                  return (
                    <div
                      key={idx}
                      className={`absolute left-1 right-1 p-2 rounded-lg border-l-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer ${item.color}`}
                      style={{ 
                        top: `${top}rem`, 
                        height: `${height}rem`,
                        zIndex: 10
                      }}
                    >
                      <div className="font-bold text-sm truncate">{item.course}</div>
                      <div className="text-xs truncate opacity-90">{item.title}</div>
                      <div className="absolute bottom-2 right-2 text-xs font-semibold opacity-75">
                        {item.room}
                      </div>
                    </div>
                  );
                })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
