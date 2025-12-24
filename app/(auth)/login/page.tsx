import React from 'react';
import LoginForm from '@/components/forms/LoginForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Login - Student Management',
  description: 'Sign in to access the Student Management System.',
};

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      <LoginForm />
    </div>
  );
}