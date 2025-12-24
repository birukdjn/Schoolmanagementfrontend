// components/forms/ChangePasswordForm.tsx

'use client';

import React, { useState } from 'react';
import { UpdatePasswordDto } from '@/types/user';
import { updatePassword } from '@/services/user.service';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface ChangePasswordFormProps {
  userId: number;
  isSelfService: boolean; // True if the user is changing their own password
}

const ChangePasswordForm: React.FC<ChangePasswordFormProps> = ({ userId, isSelfService }) => {
  const [newPassword, setNewPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState(''); // Only used for self-service
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    // Validation (simple check)
    if (!newPassword || (isSelfService && !currentPassword)) {
      setMessage({ text: 'Please fill in all required fields.', type: 'error' });
      setIsSubmitting(false);
      return;
    }

    const dto: UpdatePasswordDto = { newPassword };
    // Only include currentPassword if it's a self-service update
    if (isSelfService) {
      dto.currentPassword = currentPassword;
    }

    try {
      // API call to PUT /api/User/{id}/password
      await updatePassword(userId, dto); 
      
      setMessage({ text: 'Password updated successfully!', type: 'success' });
      setNewPassword('');
      setCurrentPassword('');

    } catch (err: any) {
      // Check for 400 Bad Request which often indicates invalid current password
      const errorMsg = err.response?.data?.title || 'Failed to update password. Check current password or requirements.';
      setMessage({ text: errorMsg, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-4 bg-gray-50 p-6 rounded-lg shadow" onSubmit={handleSubmit}>
      {message && (
        <div className={`p-3 text-sm rounded-lg ${message.type === 'success' ? 'text-green-700 bg-green-100' : 'text-red-700 bg-red-100'}`}>
          {message.text}
        </div>
      )}

      {/* Current Password Field (Only shown for self-service) */}
      {isSelfService && (
        <div>
          <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">Current Password</label>
          <Input 
            id="currentPassword" 
            type="password" 
            value={currentPassword} 
            onChange={(e) => setCurrentPassword(e.target.value)} 
            required 
            placeholder="Required for verification"
          />
        </div>
      )}

      {/* New Password Field */}
      <div>
        <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">New Password</label>
        <Input 
          id="newPassword" 
          type="password" 
          value={newPassword} 
          onChange={(e) => setNewPassword(e.target.value)} 
          required 
          placeholder="Enter new password"
        />
      </div>
      
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Changing...' : 'Change Password'}
      </Button>
      
      {!isSelfService && (
          <p className="text-sm text-yellow-600">Note: You are resetting this user's password as an Admin.</p>
      )}
    </form>
  );
};

export default ChangePasswordForm;