// app/(protected)/guest/events/page.tsx

"use client";

import React from 'react';
import { Button } from '@/components/ui/Button';

const events = [
  {
    id: 1,
    title: 'Annual Science Fair',
    date: '15',
    month: 'OCT',
    time: '09:00 AM - 04:00 PM',
    location: 'Main Auditorium',
    description: 'Showcasing innovative projects from our talented science students. Open to all parents and guests.',
    category: 'Academic',
    image: '🔬'
  },
  {
    id: 2,
    title: 'Fall Music Concert',
    date: '22',
    month: 'OCT',
    time: '06:00 PM - 08:30 PM',
    location: 'School Theater',
    description: 'An evening of classical and contemporary performances by the school orchestra and choir.',
    category: 'Arts',
    image: '🎵'
  },
  {
    id: 3,
    title: 'Parent-Teacher Conference',
    date: '05',
    month: 'NOV',
    time: '08:00 AM - 05:00 PM',
    location: 'Classrooms 101-120',
    description: 'Meet with faculty members to discuss student progress and academic goals for the semester.',
    category: 'Meeting',
    image: '🤝'
  },
  {
    id: 4,
    title: 'Winter Sports Tryouts',
    date: '10',
    month: 'NOV',
    time: '03:30 PM - 05:30 PM',
    location: 'Sports Complex',
    description: 'Tryouts for basketball, swimming, and indoor soccer teams. All students welcome.',
    category: 'Sports',
    image: '🏀'
  },
  {
    id: 5,
    title: 'Guest Lecture: Future of AI',
    date: '18',
    month: 'NOV',
    time: '02:00 PM - 03:30 PM',
    location: 'Lecture Hall A',
    description: 'Dr. Sarah Connor discusses the impact of artificial intelligence on modern education.',
    category: 'Lecture',
    image: '🤖'
  },
];

export default function GuestEventsPage() {
  return (
    <div className="container mx-auto p-4 sm:p-6">
      <div className="mb-8 text-center max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">
          🎉 Upcoming Events
        </h1>
        <p className="text-lg text-gray-600">
          Stay updated with the latest happenings, activities, and important dates at our institution.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <div key={event.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1 border border-gray-100 flex flex-col">
            <div className="relative h-32 bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center">
              <span className="text-6xl filter drop-shadow-md">{event.image}</span>
              <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-white text-xs font-bold uppercase tracking-wider">
                {event.category}
              </div>
            </div>
            
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex gap-4 mb-4">
                <div className="flex-shrink-0 text-center bg-gray-50 rounded-xl p-2 min-w-[60px] border border-gray-200">
                  <span className="block text-xs font-bold text-red-500 uppercase tracking-wider">{event.month}</span>
                  <span className="block text-2xl font-extrabold text-gray-800 leading-none mt-1">{event.date}</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 leading-tight mb-1">
                    {event.title}
                  </h3>
                  <div className="flex items-center text-sm text-gray-500 mt-1">
                    <span className="mr-2">📍 {event.location}</span>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-600 text-sm mb-6 flex-1 leading-relaxed">
                {event.description}
              </p>
              
              <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
                <span className="text-sm font-semibold text-indigo-600">
                  🕒 {event.time}
                </span>
                <Button size="sm" variant="secondary" className="rounded-full">
                  Details
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
