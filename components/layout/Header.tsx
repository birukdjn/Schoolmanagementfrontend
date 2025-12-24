// components/layout/Header.tsx

'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onMenuToggle?: () => void;
  isSidebarOpen?: boolean;
}

const Header: React.FC<HeaderProps> = ({ onMenuToggle, isSidebarOpen }) => {
  const { user, logout } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 z-20 h-16 bg-indigo-700 shadow-md flex items-center justify-between px-4 sm:px-6">
      {/* Mobile menu button */}
      {onMenuToggle && (
        <button
          onClick={onMenuToggle}
          className="lg:hidden text-white p-2 hover:bg-indigo-600 rounded-md transition-colors"
          aria-label="Toggle menu"
        >
          {isSidebarOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      )}

      {/* Logo/Brand */}
      <Link href="/dashboard" className="flex items-center space-x-2 sm:space-x-3">
        <span className="text-xl sm:text-2xl font-extrabold text-white">
          🎓 <span className="hidden xs:inline">StudentManager</span>
          <span className="xs:hidden">SM</span>
        </span>
      </Link>

      {/* User section */}
      <div className="flex items-center space-x-2 sm:space-x-4">
        {user ? (
          <>
            <span className="text-white text-xs sm:text-sm hidden md:inline">
              Welcome, {user.username}
            </span>
            <button
              onClick={logout}
              className="bg-red-500 hover:bg-red-600 text-white font-medium py-1.5 px-2.5 sm:py-2 sm:px-4 rounded text-xs sm:text-sm transition duration-150"
            >
              Logout
            </button>
          </>
        ) : (
          <Link href="/login" className="text-white hover:underline text-xs sm:text-sm">
            Login
          </Link>
        )}
      </div>
    </header>
  );
};

export default Header;