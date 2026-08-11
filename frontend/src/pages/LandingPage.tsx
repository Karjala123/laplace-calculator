import React from 'react';
import { Link } from 'react-router-dom';
import { MathRenderer } from '../components/MathRenderer';
import { Sparkles, Calculator, BookOpen, Trophy, ShieldCheck, CheckCircle2, ArrowRight, Zap, RefreshCw, Cpu } from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="space-y-24 pb-12">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none animate-pulse-glow" />

        <div className="max-w-5xl mx-auto text-center space-y-8 px-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border-indigo-500/30 text-xs font-semibold text-indigo-300">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
            <span>Next-Gen Operational Mathematics & ODE Solver</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Laplace Transform Calculator <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-400">
              For Ordinary Differential Equations
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 font-light leading-relaxed">
            Solve 1st, 2nd, and higher-order ODEs with rigorous step-by-step mathematical proofs, frequency domain analysis, interactive response graphs, and practice modules.
          </p>

          {/* Quick Interactive Formula Teaser */}
          <div className="max-w-xl mx-auto glass-card p-4 rounded-2xl border border-indigo-500/30 shadow-xl">
            <div className="text-xs text-slate-400 mb-2 font-mono uppercase tracking-wider">Operational Transformation Rule</div>
            <div className="text-xl sm:text-2xl font-serif text-indigo-200">
              <MathRenderer latex="\mathcal{L}\{y''\} = s^2 Y(s) - s\,y(0) - y'(0)" block />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/calculator"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl glass-button text-sm font-bold text-white shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 group"
            >
              <span>Solve ODE Equation Now</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/formulas"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-sm font-bold text-slate-200 hover:text-white hover:border-slate-700 transition-colors flex items-center justify-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <span>Explore Formula Library</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center space-y-3 mb-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Complete Mathematical Engine</h2>
          <p className="text-sm text-slate-400">Everything needed to master Laplace transforms and dynamic systems</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-3xl space-y-4 hover:border-indigo-500/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
              <Calculator className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">8-Step Symbolic Solver</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Step-by-step derivation from original ODE to frequency transformation, partial fractions, and inverse Laplace transform.
            </p>
          </div>

          <div className="glass-card p-6 rounded-3xl space-y-4 hover:border-indigo-500/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-cyan-600/20 text-cyan-400 flex items-center justify-center">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Interactive Graph Plotter</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Visualize steady-state and transient dynamics with zoom, pan, multi-curve comparison, and SVG/PNG graph exports.
            </p>
          </div>

          <div className="glass-card p-6 rounded-3xl space-y-4 hover:border-indigo-500/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-purple-600/20 text-purple-400 flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Practice & Quizzes</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Test your knowledge with difficulty-graded practice problems, timed quizzes, certificate badges, and global leaderboards.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-5xl mx-auto px-4 glass-panel p-8 sm:p-12 rounded-3xl space-y-8">
        <h2 className="text-2xl font-bold text-white text-center">8-Step Solving Workflow</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { step: '01', title: 'Original ODE' },
            { step: '02', title: 'Apply Laplace' },
            { step: '03', title: 'Derivatives' },
            { step: '04', title: 'Group Terms' },
            { step: '05', title: 'Solve Y(s)' },
            { step: '06', title: 'Partial Fractions' },
            { step: '07', title: 'Inverse Laplace' },
            { step: '08', title: 'Final y(t)' },
          ].map((s, idx) => (
            <div key={idx} className="glass-card p-4 rounded-2xl border border-slate-800">
              <span className="text-indigo-400 font-bold text-sm block mb-1">{s.step}</span>
              <span className="text-xs font-semibold text-slate-200">{s.title}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
