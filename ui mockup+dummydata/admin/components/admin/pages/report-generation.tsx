'use client';

import { useState } from 'react';
import { Calendar, Download, Send, Plus } from 'lucide-react';

interface Report {
  id: string;
  title: string;
  dateRange: string;
  detections: number;
  generatedDate: string;
  status: 'Generated' | 'Pending' | 'Sent';
}

const mockReports: Report[] = [
  { id: 'R001', title: 'Weekly Security Report', dateRange: '2024-02-18 to 2024-02-24', detections: 12, generatedDate: '2024-02-24', status: 'Generated' },
  { id: 'R002', title: 'Monthly Incident Report', dateRange: '2024-01-01 to 2024-01-31', detections: 47, generatedDate: '2024-02-01', status: 'Sent' },
  { id: 'R003', title: 'Threat Analysis Report', dateRange: '2024-02-01 to 2024-02-24', detections: 35, generatedDate: '2024-02-24', status: 'Generated' },
];

export function ReportGeneration() {
  const [reports, setReports] = useState(mockReports);
  const [showForm, setShowForm] = useState(false);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Generated': return 'bg-green-500/10 text-green-400';
      case 'Pending': return 'bg-orange-500/10 text-orange-400';
      case 'Sent': return 'bg-blue-500/10 text-blue-400';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Report Generation</h1>
          <p className="text-slate-400 mt-1">Generate and manage detection reports</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Generate Report
        </button>
      </div>

      {/* Generate Report Form */}
      {showForm && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h2 className="text-lg font-bold text-white mb-4">Create New Report</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Report Title</label>
              <input
                type="text"
                placeholder="Enter report title..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white mb-2">Start Date</label>
                <input
                  type="date"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">End Date</label>
                <input
                  type="date"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Report Type</label>
              <select className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500">
                <option>Security Report</option>
                <option>Threat Analysis</option>
                <option>Incident Report</option>
                <option>Performance Report</option>
              </select>
            </div>

            <div className="flex gap-2 pt-4 border-t border-slate-700">
              <button className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition-colors font-medium">
                Generate
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-2 rounded-lg transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reports List */}
      <div className="space-y-4">
        {reports.map((report) => (
          <div
            key={report.id}
            className="bg-slate-900 border border-slate-800 rounded-lg p-6 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-bold text-white text-lg">{report.title}</h3>
                <p className="text-slate-400 text-sm mt-1">{report.dateRange}</p>
                <div className="flex items-center gap-4 mt-3">
                  <div>
                    <p className="text-slate-500 text-xs">Detections</p>
                    <p className="text-white font-semibold">{report.detections}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs">Generated</p>
                    <p className="text-white font-semibold">{report.generatedDate}</p>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded ${getStatusColor(report.status)}`}>
                    {report.status}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button className="flex items-center gap-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                  <Download className="w-4 h-4" />
                  Download
                </button>
                <button className="flex items-center gap-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                  <Send className="w-4 h-4" />
                  Share
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
