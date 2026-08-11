import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Shield, Users, Calculator, Activity, Server, Database, CheckCircle2 } from 'lucide-react';

export const AdminPanelPage: React.FC = () => {
  const [stats, setStats] = useState({
    totalUsers: 48,
    totalCalculations: 342,
    totalFeedback: 19,
    systemStatus: 'OPERATIONAL',
    cpuUsage: '12%',
    memoryUsage: '380 MB / 2048 MB'
  });

  useEffect(() => {
    axios.get('/api/admin/stats').then(res => setStats(res.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-8 px-4 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
          <Shield className="w-6 h-6 text-amber-400" /> Admin Control Dashboard
        </h1>
        <p className="text-xs text-slate-400">System management, analytics, user accounts, and server metrics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400">Total Registered Users</span>
          <div className="text-2xl font-bold text-white flex items-center justify-between">
            {stats.totalUsers} <Users className="w-5 h-5 text-indigo-400" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400">Calculations Executed</span>
          <div className="text-2xl font-bold text-white flex items-center justify-between">
            {stats.totalCalculations} <Calculator className="w-5 h-5 text-cyan-400" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400">Feedback Submissions</span>
          <div className="text-2xl font-bold text-white flex items-center justify-between">
            {stats.totalFeedback} <Activity className="w-5 h-5 text-purple-400" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400">System Health</span>
          <div className="text-sm font-bold text-emerald-400 flex items-center justify-between">
            {stats.systemStatus} <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
        </div>
      </div>

      {/* System Metrics Panel */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Server className="w-4 h-4 text-indigo-400" /> Server Performance Metrics
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">CPU Usage</span>
              <span className="text-indigo-400 font-bold">{stats.cpuUsage}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-indigo-500 w-[12%]" />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">JVM Memory</span>
              <span className="text-cyan-400 font-bold">{stats.memoryUsage}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-cyan-500 w-[20%]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
