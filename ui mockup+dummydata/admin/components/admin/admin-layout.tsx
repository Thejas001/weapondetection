'use client';

import { useState } from 'react';
import { AdminSidebar } from './admin-sidebar';
import { AdminHeader } from './admin-header';

interface AdminLayoutProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  children: React.ReactNode;
}

export function AdminLayout({ currentPage, onPageChange, children }: AdminLayoutProps) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-gray-950 text-gray-100" style={{ fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif' }}>
      {/* Sidebar */}
      <AdminSidebar currentPage={currentPage} onPageChange={onPageChange} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-gray-950">
        {/* Header */}
        <AdminHeader profileOpen={profileOpen} setProfileOpen={setProfileOpen} />

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="max-w-[1400px] mx-auto">
            {children}
          </div>
        </div>
      </main>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
