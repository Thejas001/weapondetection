'use client';

import { LayoutDashboard, Users, Camera, Bell, FileText, BarChart3, Settings, LogsIcon } from 'lucide-react';

interface AdminSidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

export function AdminSidebar({ currentPage, onPageChange }: AdminSidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Image Detection', icon: Users },
    { id: 'cameras', label: 'Video Detection', icon: Camera },
    { id: 'alerts', label: 'Live Camera', icon: Bell, badge: '3' },
    { id: 'logs', label: 'Alerts', icon: FileText },
    { id: 'reports', label: 'History', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 bg-gray-950 flex flex-col border-r border-gray-700/50 shrink-0">
      {/* Logo & Title */}
      <div className="h-16 flex items-center px-6 border-b border-gray-700/50 shrink-0">
        <div className="bg-blue-600 p-2 rounded-lg mr-3">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        </div>
        <div>
          <h1 className="text-base font-bold text-white">SentinelAI</h1>
          <p className="text-xs text-gray-400">Weapon Detection</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <div className="px-6 mb-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Navigation</div>
        <ul className="space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onPageChange(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    currentPage === item.id
                      ? 'text-blue-500 bg-blue-500/10'
                      : 'text-gray-400 hover:bg-gray-900'
                  }`}
                >
                  <div className="flex items-center">
                    <Icon className="mr-3 h-5 w-5" />
                    {item.label}
                  </div>
                  {item.badge && (
                    <span className="inline-flex items-center justify-center h-4 w-4 text-[10px] font-bold leading-none text-white bg-red-600 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom User Section */}
      <div className="p-4 border-t border-gray-700/50">
        <button className="flex items-center w-full text-left group hover:bg-gray-900 p-2 rounded-lg transition-colors">
          <div className="h-8 w-8 rounded-full bg-gray-800 flex items-center justify-center text-sm font-medium text-white border border-gray-700">
            N
          </div>
        </button>
      </div>
    </aside>
  );
}
