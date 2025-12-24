// components/layout/Footer.tsx

import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-gray-100 p-4 text-center text-gray-500 border-t mt-auto">
      <p className="text-sm">
        &copy; {new Date().getFullYear()} Student Management System. Built with Next.js & Tailwind CSS.
      </p>
    </footer>
  );
};

export default Footer;