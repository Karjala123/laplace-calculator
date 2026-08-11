import React from 'react';
import { Link } from 'react-router-dom';
import { MathRenderer } from '../components/MathRenderer';
import { Home, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="max-w-md mx-auto py-20 text-center px-4 space-y-6">
      <div className="glass-panel p-8 rounded-3xl space-y-6 border border-slate-800">
        <div className="text-6xl font-extrabold text-indigo-400 font-mono">404</div>
        <h1 className="text-2xl font-bold text-white">Equation Not Found</h1>
        <p className="text-xs text-slate-400">
          The requested page domain does not exist in our s-domain frequency spectrum.
        </p>

        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-indigo-200 font-serif text-sm">
          <MathRenderer latex="\mathcal{L}^{-1}\{ \emptyset \} = \text{Undefined}" block />
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl glass-button text-xs font-bold text-white shadow-lg"
        >
          <Home className="w-4 h-4" /> Return to Home
        </Link>
      </div>
    </div>
  );
};
