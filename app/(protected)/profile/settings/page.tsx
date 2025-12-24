// app/(protected)/profile/settings/page.tsx

"use client";

import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function ProfileSettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'account' | 'security' | 'preferences'>('account');

  return (
    <div className="container mx-auto p-4 sm:p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
          👤 Account Settings
        </h1>
        <p className="text-gray-600">
          Manage your personal information and account security.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Navigation */}
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <nav className="flex flex-col">
              <button
                onClick={() => setActiveTab('account')}
                className={`px-6 py-4 text-left font-medium transition-colors ${activeTab === 'account' ? 'bg-indigo-50 text-indigo-600 border-l-4 border-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                Personal Info
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`px-6 py-4 text-left font-medium transition-colors ${activeTab === 'security' ? 'bg-indigo-50 text-indigo-600 border-l-4 border-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                Security
              </button>
              <button
                onClick={() => setActiveTab('preferences')}
                className={`px-6 py-4 text-left font-medium transition-colors ${activeTab === 'preferences' ? 'bg-indigo-50 text-indigo-600 border-l-4 border-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                Preferences
              </button>
            </nav>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
            {activeTab === 'account' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-800 border-b pb-4">Personal Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                    <Input defaultValue={user?.firstName} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                    <Input defaultValue={user?.lastName} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                    <Input defaultValue={user?.email} type="email" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                    <textarea 
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={4}
                      placeholder="Tell us a little about yourself..."
                    />
                  </div>
                </div>
                <div className="flex justify-end pt-4">
                  <Button className="bg-indigo-600 hover:bg-indigo-700">Save Changes</Button>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-800 border-b pb-4">Security Settings</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                    <Input type="password" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                    <Input type="password" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                    <Input type="password" />
                  </div>
                </div>
                <div className="flex justify-end pt-4">
                  <Button className="bg-indigo-600 hover:bg-indigo-700">Update Password</Button>
                </div>
              </div>
            )}

            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-800 border-b pb-4">App Preferences</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <h3 className="font-medium text-gray-900">Email Notifications</h3>
                      <p className="text-sm text-gray-500">Receive emails about course updates.</p>
                    </div>
                    <input type="checkbox" className="h-5 w-5 text-indigo-600 rounded" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <h3 className="font-medium text-gray-900">Dark Mode</h3>
                      <p className="text-sm text-gray-500">Use dark theme across the application.</p>
                    </div>
                    <input type="checkbox" className="h-5 w-5 text-indigo-600 rounded" />
                  </div>
                </div>
                <div className="flex justify-end pt-4">
                  <Button className="bg-indigo-600 hover:bg-indigo-700">Save Preferences</Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
