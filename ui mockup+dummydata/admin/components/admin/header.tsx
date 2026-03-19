'use client';

import { Bell, LogOut, User } from 'lucide-react';

export function Header() {
  return (
    <header className="h-16 bg-slate-900 border-b border-slate-700 flex items-center justify-between px-6">
      <div>
        <h1 className="text-xl font-bold text-white">Dashboard</h1>
      </div>

      <div className="flex items-center gap-6">
        {/* Notifications */}
        <button className="relative p-2 hover:bg-slate-800 rounded-lg transition-colors">
          <Bell className="w-5 h-5 text-slate-300" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* User Menu */}
        <div className="flex items-center gap-3 pl-6 border-l border-slate-700">
          <div className="text-right">
            <p className="text-sm font-medium text-white">Admin User</p>
            <p className="text-xs text-slate-400">Administrator</p>
          </div>
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center font-bold text-white text-sm">
            AD
          </div>
          <button className="p-2 hover:bg-slate-800 rounded-lg transition-colors">
            <LogOut className="w-4 h-4 text-slate-300" />
          </button>
        </div>
      </div>
    </header>
  );
}
