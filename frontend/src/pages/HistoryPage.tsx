import React, { useState, useEffect } from 'react';
import { getHistory } from '../services/api';
import { CalculationHistoryItem } from '../types';
import { MathRenderer } from '../components/MathRenderer';
import { History, Search, Trash2, Star, Calendar } from 'lucide-react';

export const HistoryPage: React.FC = () => {
  const [history, setHistory] = useState<CalculationHistoryItem[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getHistory().then(setHistory);
  }, []);

  const filteredHistory = history.filter(h =>
    h.equation.toLowerCase().includes(search.toLowerCase()) ||
    h.latexSolution.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 px-4 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <History className="w-6 h-6 text-indigo-400" /> Calculation History
          </h1>
          <p className="text-xs text-slate-400">All solved differential equations and saved step solutions</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search history..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {filteredHistory.length > 0 ? (
        <div className="space-y-4">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="glass-card p-6 rounded-3xl space-y-3 border border-slate-800 hover:border-indigo-500/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-indigo-400 font-bold">{item.equation}</span>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-indigo-200 font-serif text-sm">
                <MathRenderer latex={`y(t) = ${item.latexSolution}`} block />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-panel p-12 rounded-3xl text-center text-slate-400 border border-slate-800">
          No saved calculation history found. Try solving a differential equation in the Calculator module!
        </div>
      )}
    </div>
  );
};
