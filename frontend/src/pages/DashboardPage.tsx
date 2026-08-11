import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calculator, BookOpen, Trophy, Sparkles, History, User, ArrowRight, Activity, Award } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto space-y-8 px-4 pb-12">
      {/* Welcome Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/40 via-slate-900/60 to-slate-900/40 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Student Dashboard</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Welcome back, {user?.fullName || user?.username || 'Mathematician'}!
            </h1>
            <p className="text-xs text-slate-400">{user?.college || 'University'} • {user?.course || 'Ordinary Differential Equations'}</p>
          </div>

          <Link
            to="/calculator"
            className="px-6 py-3 rounded-2xl glass-button text-xs font-bold text-white shadow-xl flex items-center gap-2"
          >
            <Calculator className="w-4 h-4" /> Open Solver
          </Link>
        </div>
      </div>

      {/* Quick Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Calculations Solved</span>
            <Calculator className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white">24</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Formulas Bookmarked</span>
            <BookOpen className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-white">12</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Practice XP Score</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-white">450 XP</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Quiz Rank</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-300">#4 Top 10%</div>
        </div>
      </div>

      {/* Quick Access Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/calculator" className="glass-card p-6 rounded-3xl space-y-3 hover:border-indigo-500/40 transition-colors group">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
            <Calculator className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition-colors">Laplace ODE Solver</h3>
          <p className="text-xs text-slate-400">Solve 1st and 2nd order ODEs with 8-step proofs.</p>
        </Link>

        <Link to="/practice" className="glass-card p-6 rounded-3xl space-y-3 hover:border-indigo-500/40 transition-colors group">
          <div className="w-10 h-10 rounded-2xl bg-cyan-600/20 text-cyan-400 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white group-hover:text-cyan-400 transition-colors">Practice Problems</h3>
          <p className="text-xs text-slate-400">Test equations across 4 difficulty tiers with hints.</p>
        </Link>

        <Link to="/quiz" className="glass-card p-6 rounded-3xl space-y-3 hover:border-indigo-500/40 transition-colors group">
          <div className="w-10 h-10 rounded-2xl bg-amber-600/20 text-amber-400 flex items-center justify-center">
            <Trophy className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white group-hover:text-amber-400 transition-colors">Interactive Quiz</h3>
          <p className="text-xs text-slate-400">Timed multiple choice challenges and certificates.</p>
        </Link>
      </div>
    </div>
  );
};
