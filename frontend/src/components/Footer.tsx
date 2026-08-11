import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Twitter, Mail, Heart, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="glass-panel border-t border-slate-800/80 mt-20 pt-12 pb-8 px-4 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-serif font-bold text-white">
              L
            </div>
            <span className="font-bold text-lg text-white">LaplaceODE</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Advanced educational platform for solving ordinary differential equations using Laplace transform operational mathematics with step-by-step clarity.
          </p>
          <div className="flex items-center gap-3 pt-2 text-slate-400">
            <a href="#" className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:text-indigo-400 transition-colors">
              <Github className="w-4 h-4" />
            </a>
            <a href="#" className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:text-indigo-400 transition-colors">
              <Twitter className="w-4 h-4" />
            </a>
            <a href="#" className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:text-indigo-400 transition-colors">
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4">Modules</h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li><Link to="/calculator" className="hover:text-indigo-400">Laplace Calculator</Link></li>
            <li><Link to="/formulas" className="hover:text-indigo-400">Formula Library</Link></li>
            <li><Link to="/practice" className="hover:text-indigo-400">Practice Mode</Link></li>
            <li><Link to="/quiz" className="hover:text-indigo-400">Interactive Quiz</Link></li>
            <li><Link to="/history" className="hover:text-indigo-400">Calculation History</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4">Mathematics</h4>
          <ul className="space-y-2 text-xs text-slate-400">
            <li><span>First Order ODEs</span></li>
            <li><span>Second Order Damped Oscillators</span></li>
            <li><span>Initial & Final Value Theorems</span></li>
            <li><span>Partial Fraction Expansions</span></li>
            <li><span>Dirac Delta & Heaviside Steps</span></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4">Mobile & Platform</h4>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Available on Web, PWA Offline mode, and native Android APK bundle via Capacitor runtime.
          </p>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-semibold text-slate-200">Production Ready v1.0</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold">Online</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-slate-800/80 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <p>&copy; 2026 LaplaceODE Platform. All rights reserved.</p>
        <p className="flex items-center gap-1">
          Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" /> for Engineers & Mathematicians
        </p>
      </div>
    </footer>
  );
};
