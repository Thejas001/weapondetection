'use client';

import { useState } from 'react';
import { Search, Plus, Edit2, Trash2, Check, X } from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'User' | 'Police';
  status: 'Active' | 'Inactive' | 'Pending';
  joinDate: string;
}

const mockUsers: User[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active', joinDate: '2024-01-15' },
  { id: '2', name: 'Sarah Smith', email: 'sarah@example.com', role: 'User', status: 'Active', joinDate: '2024-02-20' },
  { id: '3', name: 'Police Department', email: 'police@example.com', role: 'Police', status: 'Pending', joinDate: '2024-02-18' },
  { id: '4', name: 'Mike Johnson', email: 'mike@example.com', role: 'User', status: 'Inactive', joinDate: '2024-01-10' },
];

export function UserManagement() {
  const [users, setUsers] = useState(mockUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Active': return 'bg-green-500/10 text-green-400';
      case 'Inactive': return 'bg-slate-500/10 text-slate-400';
      case 'Pending': return 'bg-orange-500/10 text-orange-400';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  const getRoleColor = (role: string) => {
    switch(role) {
      case 'Admin': return 'bg-blue-500/10 text-blue-400';
      case 'Police': return 'bg-purple-500/10 text-purple-400';
      default: return 'bg-cyan-500/10 text-cyan-400';
    }
  };

  const handleApprove = (id: string) => {
    setUsers(users.map(u => u.id === id ? { ...u, status: 'Active' } : u));
  };

  const handleRemove = (id: string) => {
    setUsers(users.filter(u => u.id !== id));
  };

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">User Management</h1>
          <p className="text-sm text-gray-400">Manage and approve user accounts</p>
        </div>
        <button className="flex items-center gap-2 text-white px-4 py-2 rounded-lg transition-colors" style={{ backgroundColor: '#2563EB' }}>
          <Plus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {/* Filters and Search */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-white placeholder-gray-500 focus:outline-none rounded-lg pl-10 pr-4 py-2"
            style={{ backgroundColor: '#1c1f26', border: '1px solid rgba(107, 114, 128, 0.5)' }}
          />
        </div>
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="text-white focus:outline-none rounded-lg px-4 py-2"
          style={{ backgroundColor: '#1c1f26', border: '1px solid rgba(107, 114, 128, 0.5)' }}
        >
          <option value="all">All Roles</option>
          <option value="Admin">Admin</option>
          <option value="User">User</option>
          <option value="Police">Police</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-lg overflow-hidden rounded-xl border" style={{ backgroundColor: '#0f1115', borderColor: 'rgba(107, 114, 128, 0.5)' }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b" style={{ borderColor: 'rgba(107, 114, 128, 0.5)', backgroundColor: '#1c1f26' }}>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Email</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Role</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Join Date</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b hover:opacity-80 transition-opacity" style={{ borderColor: 'rgba(107, 114, 128, 0.3)' }}>
                  <td className="px-6 py-4 text-white">{user.name}</td>
                  <td className="px-6 py-4 text-gray-400 text-sm">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-semibold px-2 py-1 rounded border`} style={{ color: getRoleColor(user.role).split(' ')[1], backgroundColor: getRoleColor(user.role).split(' ')[0] }}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-semibold px-2 py-1 rounded border`} style={{ color: getStatusColor(user.status).split(' ')[1], backgroundColor: getStatusColor(user.status).split(' ')[0] }}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-sm">{user.joinDate}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      {user.status === 'Pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(user.id)}
                            className="px-3 py-1.5 rounded text-sm font-medium transition-colors bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/30"
                            title="Approve User"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleRemove(user.id)}
                            className="px-3 py-1.5 rounded text-sm font-medium transition-colors bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30"
                            title="Remove User"
                          >
                            Remove
                          </button>
                        </>
                      )}
                      {user.status !== 'Pending' && (
                        <>
                          <button className="p-2 rounded transition-colors text-blue-400 hover:opacity-80" title="Edit">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleRemove(user.id)}
                            className="p-2 rounded transition-colors text-red-400 hover:opacity-80" 
                            title="Remove"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
