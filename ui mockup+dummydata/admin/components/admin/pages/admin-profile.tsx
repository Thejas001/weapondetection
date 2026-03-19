'use client';

import { useState } from 'react';
import { Save, Lock, Mail, Phone } from 'lucide-react';

export function AdminProfile() {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold text-white">Admin Profile</h1>
        <p className="text-slate-400 mt-1">View and manage your account settings</p>
      </div>

      {/* Profile Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <div className="flex items-center gap-6 mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
            <span className="text-3xl font-bold text-white">AD</span>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Admin User</h2>
            <p className="text-slate-400">Administrator</p>
            <p className="text-slate-500 text-sm mt-1">admin@sentinelai.com</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6 pt-6 border-t border-slate-800">
          <div>
            <p className="text-slate-400 text-sm">Account Created</p>
            <p className="text-white font-semibold">2024-01-15</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Last Login</p>
            <p className="text-white font-semibold">2024-02-24 14:35</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Role</p>
            <p className="text-white font-semibold">Administrator</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Status</p>
            <p className="text-green-400 font-semibold">Active</p>
          </div>
        </div>
      </div>

      {/* Edit Profile */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white">Profile Information</h2>
          <button
            onClick={() => setIsEditingProfile(!isEditingProfile)}
            className="text-blue-400 hover:text-blue-300 text-sm font-medium"
          >
            {isEditingProfile ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {isEditingProfile ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Full Name</label>
              <input
                type="text"
                defaultValue="Admin User"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Email</label>
              <input
                type="email"
                defaultValue="admin@sentinelai.com"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Phone</label>
              <input
                type="tel"
                placeholder="+1 (555) 000-0000"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Department</label>
              <input
                type="text"
                placeholder="Security Operations"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <button className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition-colors font-medium">
              <Save className="w-4 h-4" />
              Save Changes
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-slate-400" />
              <span className="text-white">admin@sentinelai.com</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-slate-400" />
              <span className="text-white">+1 (555) 123-4567</span>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Department</p>
              <p className="text-white">Security Operations</p>
            </div>
          </div>
        )}
      </div>

      {/* Change Password */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white">Security Settings</h2>
          <button
            onClick={() => setIsChangingPassword(!isChangingPassword)}
            className="text-blue-400 hover:text-blue-300 text-sm font-medium"
          >
            {isChangingPassword ? 'Cancel' : 'Change Password'}
          </button>
        </div>

        {isChangingPassword ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Current Password</label>
              <input
                type="password"
                placeholder="Enter current password"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">New Password</label>
              <input
                type="password"
                placeholder="Enter new password"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Confirm Password</label>
              <input
                type="password"
                placeholder="Confirm new password"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <button className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition-colors font-medium">
              <Lock className="w-4 h-4" />
              Update Password
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-slate-400 text-sm">
              Last changed: 2024-01-20
            </p>
            <div className="bg-slate-800/50 rounded-lg p-4">
              <p className="text-slate-300 text-sm">
                <strong>Password Security:</strong> Your password is strong. Consider changing it every 90 days for optimal security.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Two-Factor Authentication */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-lg font-bold text-white mb-4">Two-Factor Authentication</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-slate-300">Status</p>
            <p className="text-green-400 font-semibold">Enabled</p>
          </div>
          <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm transition-colors">
            Configure
          </button>
        </div>
      </div>

      {/* Active Sessions */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-lg font-bold text-white mb-4">Active Sessions</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
            <div>
              <p className="text-white font-medium">Current Session</p>
              <p className="text-slate-400 text-sm">Browser on Windows</p>
            </div>
            <span className="text-green-400 text-sm font-semibold">Active</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
            <div>
              <p className="text-white font-medium">Chrome - Windows</p>
              <p className="text-slate-400 text-sm">Last active: 2 hours ago</p>
            </div>
            <button className="text-red-400 hover:text-red-300 text-sm">Revoke</button>
          </div>
        </div>
      </div>
    </div>
  );
}
