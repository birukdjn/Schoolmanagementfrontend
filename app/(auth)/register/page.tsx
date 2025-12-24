import React from 'react';
import RegisterForm from '@/components/forms/RegisterForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Register - Student Management',
  description: 'Create a new account for the Student Management System.',
};

export default function RegisterPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      <RegisterForm />
    </div>
  );
}