// components/layout/Sidebar.tsx

'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { UserRoleEnum } from '@/types/enums';

interface NavItem {
  name: string;
  href: string;
  roles: UserRoleEnum[];
}

const navItems: NavItem[] = [
  // Common
  { name: 'My Profile', href: '/profile', roles: ['Student', 'Teacher', 'Admin', 'Guest'] },
  { name: 'Settings', href: '/profile/settings', roles: ['Student', 'Teacher', 'Admin', 'Guest'] },
  
  // Student
  { name: 'Class Schedule', href: '/student/schedule', roles: ['Student'] },
  { name: 'My Grades', href: '/student/grades', roles: ['Student'] },
  { name: 'Enrollment', href: '/enrollment', roles: ['Student'] },

  // Teacher
  { name: 'My Courses', href: '/courses/my', roles: ['Teacher'] },
  { name: 'Course Resources', href: '/teacher/resources', roles: ['Teacher'] },
  { name: 'Grade Entry', href: '/teacher/grading', roles: ['Teacher'] },

  // Admin
  { name: 'User Management', href: '/admin/users', roles: ['Admin'] },
  { name: 'Course Management', href: '/admin/courses', roles: ['Admin'] },
  { name: 'Department Mgmt', href: '/admin/departments', roles: ['Admin'] },
  { name: 'Enrollment Mgmt', href: '/admin/enrollments', roles: ['Admin'] },
  { name: 'System Settings', href: '/admin/settings', roles: ['Admin'] },

  // Guest
  { name: 'Upcoming Events', href: '/guest/events', roles: ['Guest'] },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const { user } = useAuth();
  
  if (!user) return null;

  const userRole = user.role;
  
  const dashboardPath = {
    Admin: '/admin/dashboard',
    Teacher: '/teacher/dashboard',
    Student: '/student/dashboard',
    Guest: '/guest/dashboard',
  }[userRole] || '/dashboard';
  
  const filteredItems = navItems.filter(item => item.roles.includes(userRole));

  const handleLinkClick = () => {
    // Close sidebar on mobile when link is clicked
    if (onClose) {
      onClose();
    }
  };

  return (
    <>
      {/* Backdrop overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <nav
        className={`
          fixed top-16 left-0 h-[calc(100vh-4rem)] bg-gray-800 text-white p-4 space-y-2 shadow-lg z-40
          w-64 lg:w-56
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <Link
          href={dashboardPath}
          onClick={handleLinkClick}
          className="flex items-center px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-600 transition duration-150"
        >
          Dashboard
        </Link>
        
        {filteredItems.map((item) => {
          const href = item.name === 'My Profile' ? `/profile/${user.userId}` : item.href;
          
          return (
            <Link
              key={item.name}
              href={href}
              onClick={handleLinkClick}
              className="flex items-center px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-600 transition duration-150"
            >
              {item.name}
            </Link>
          );
        })}
      </nav>
    </>
  );
};

export default Sidebar;