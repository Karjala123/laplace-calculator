import React, { useState, useEffect } from 'react';
import { getFormulas } from '../services/api';
import { Formula } from '../types';
import { MathRenderer } from '../components/MathRenderer';
import { BookOpen, Search, Star, Filter } from 'lucide-react';

export const FormulaLibraryPage: React.FC = () => {
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');

  useEffect(() => {
    getFormulas().then(setFormulas);
  }, []);

  const categories = ['All', 'Direct Transform', 'Property', 'Inverse Transform', 'Special Functions'];

  const filteredFormulas = formulas.filter(f => {
    const matchesCategory = category === 'All' || f.category === category;
    const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase()) ||
                          f.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 px-4 pb-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          Formula Library & Theorem Cards
        </h1>
        <p className="text-xs text-slate-400">Essential Laplace transform tables, operational properties, and transform pairs</p>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search formulas..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                category === cat ? 'bg-indigo-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Formulas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredFormulas.map((form) => (
          <div
            key={form.id}
            className="glass-card p-6 rounded-3xl space-y-4 border border-slate-800 hover:border-indigo-500/40 transition-colors relative"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">{form.category}</span>
              <button
                onClick={() => {
                  setFormulas(formulas.map(f => f.id === form.id ? { ...f, isFavorite: !f.isFavorite } : f));
                }}
                className="text-slate-500 hover:text-amber-400"
              >
                <Star className={`w-4 h-4 ${form.isFavorite ? 'text-amber-400 fill-amber-400' : ''}`} />
              </button>
            </div>

            <h3 className="text-lg font-bold text-white">{form.name}</h3>

            {(() => {
              const tDom = form.timeDomainLatex || '';
              const sDom = form.sDomainLatex || form.sdomainLatex || '';
              return (
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-center font-serif text-indigo-200 text-lg">
                  <MathRenderer latex={`${tDom} \\quad \\Longleftrightarrow \\quad ${sDom}`} block />
                </div>
              );
            })()}

            <p className="text-xs text-slate-400 leading-relaxed">{form.description}</p>

            {form.exampleLatex && (
              <div className="pt-2 border-t border-slate-800/60 text-xs text-slate-300">
                <span className="font-semibold text-slate-400 block mb-1">Example:</span>
                <div className="font-mono text-cyan-300">
                  <MathRenderer latex={form.exampleLatex} />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
