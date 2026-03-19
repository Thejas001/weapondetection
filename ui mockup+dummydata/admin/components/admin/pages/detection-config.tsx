'use client';

import { useState } from 'react';
import { Save, RotateCcw } from 'lucide-react';

export function DetectionConfig() {
  const [confidenceThreshold, setConfidenceThreshold] = useState(75);
  const [alertSensitivity, setAlertSensitivity] = useState(80);
  const [gunDetection, setGunDetection] = useState(true);
  const [knifeDetection, setKnifeDetection] = useState(true);
  const [realTimeAlerts, setRealTimeAlerts] = useState(true);
  const [policeNotification, setPoliceNotification] = useState(true);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold text-white">Detection Configuration</h1>
        <p className="text-slate-400 mt-1">Adjust detection settings and parameters</p>
      </div>

      {/* Confidence Threshold */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-lg font-bold text-white mb-4">Confidence Threshold</h2>
        <p className="text-slate-400 text-sm mb-4">
          Set the minimum confidence score for detection alerts. Lower values increase sensitivity but may increase false positives.
        </p>
        <div className="space-y-3">
          <input
            type="range"
            min="0"
            max="100"
            value={confidenceThreshold}
            onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Threshold Level</span>
            <div className="text-2xl font-bold text-blue-400">{confidenceThreshold}%</div>
          </div>
        </div>
      </div>

      {/* Alert Sensitivity */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-lg font-bold text-white mb-4">Alert Sensitivity</h2>
        <p className="text-slate-400 text-sm mb-4">
          Adjust how quickly alerts are triggered. Higher sensitivity means faster response times.
        </p>
        <div className="space-y-3">
          <input
            type="range"
            min="0"
            max="100"
            value={alertSensitivity}
            onChange={(e) => setAlertSensitivity(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Sensitivity Level</span>
            <div className="text-2xl font-bold text-cyan-400">{alertSensitivity}%</div>
          </div>
        </div>
      </div>

      {/* Weapon Type Detection */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-lg font-bold text-white mb-4">Weapon Detection Types</h2>
        <p className="text-slate-400 text-sm mb-4">
          Enable or disable detection for specific weapon types.
        </p>
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={gunDetection}
              onChange={(e) => setGunDetection(e.target.checked)}
              className="w-5 h-5 rounded bg-slate-800 border-slate-600 accent-blue-500 cursor-pointer"
            />
            <div>
              <p className="text-white font-medium">Gun Detection</p>
              <p className="text-slate-500 text-sm">Detect pistols, rifles, and firearms</p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={knifeDetection}
              onChange={(e) => setKnifeDetection(e.target.checked)}
              className="w-5 h-5 rounded bg-slate-800 border-slate-600 accent-blue-500 cursor-pointer"
            />
            <div>
              <p className="text-white font-medium">Knife Detection</p>
              <p className="text-slate-500 text-sm">Detect blades and sharp objects</p>
            </div>
          </label>
        </div>
      </div>

      {/* Alert Settings */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-lg font-bold text-white mb-4">Alert Settings</h2>
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={realTimeAlerts}
              onChange={(e) => setRealTimeAlerts(e.target.checked)}
              className="w-5 h-5 rounded bg-slate-800 border-slate-600 accent-blue-500 cursor-pointer"
            />
            <div>
              <p className="text-white font-medium">Real-time Alerts</p>
              <p className="text-slate-500 text-sm">Send alerts immediately upon detection</p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={policeNotification}
              onChange={(e) => setPoliceNotification(e.target.checked)}
              className="w-5 h-5 rounded bg-slate-800 border-slate-600 accent-blue-500 cursor-pointer"
            />
            <div>
              <p className="text-white font-medium">Police Notifications</p>
              <p className="text-slate-500 text-sm">Automatically notify police on high-threat detections</p>
            </div>
          </label>
        </div>
      </div>

      {/* Model Training Settings */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
        <h2 className="text-lg font-bold text-white mb-4">Model Training</h2>
        <p className="text-slate-400 text-sm mb-4">
          Manage and train the detection model with new datasets.
        </p>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-white mb-2">Dataset Upload</label>
            <div className="border-2 border-dashed border-slate-700 rounded-lg p-6 text-center hover:border-slate-600 transition-colors cursor-pointer">
              <p className="text-slate-400">Drag and drop your dataset here or click to browse</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Model Version</label>
              <select className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500">
                <option>v1.0 (Current)</option>
                <option>v0.9</option>
                <option>v0.8</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Training Mode</label>
              <select className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500">
                <option>Fine-tune</option>
                <option>Full Training</option>
                <option>Quick Train</option>
              </select>
            </div>
          </div>

          <button className="w-full bg-purple-500 hover:bg-purple-600 text-white py-2 rounded-lg transition-colors font-medium">
            Start Training
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button className="flex-1 flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg transition-colors font-medium">
          <Save className="w-4 h-4" />
          Save Changes
        </button>
        <button className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-lg transition-colors font-medium">
          <RotateCcw className="w-4 h-4" />
          Reset to Default
        </button>
      </div>
    </div>
  );
}
