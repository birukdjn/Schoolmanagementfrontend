// app/unauthorized/page.tsx

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 text-center">
      <div className="bg-white p-8 md:p-12 rounded-2xl shadow-xl max-w-lg w-full border border-gray-100">
        <div className="text-6xl mb-6 animate-bounce">
          🚫
        </div>
        
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">
          Access Denied
        </h1>
        
        <p className="text-lg text-gray-600 mb-8 leading-relaxed">
          Oops! It looks like you don't have permission to view this page. 
          If you believe this is a mistake, please contact your administrator.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/dashboard" className="w-full sm:w-auto">
            <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-lg py-6">
              Return to Dashboard
            </Button>
          </Link>
          <Link href="/" className="w-full sm:w-auto">
            <Button variant="secondary" className="w-full text-lg py-6">
              Go Home
            </Button>
          </Link>
        </div>
      </div>
      
      <div className="mt-8 text-gray-400 text-sm">
        Error Code: 403 Forbidden
      </div>
    </div>
  );
}
