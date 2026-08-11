import React, { useState } from 'react';
import { solveOde } from '../services/api';
import { SolveResponse } from '../types';
import { MathRenderer } from '../components/MathRenderer';
import { ScientificPad } from '../components/ScientificPad';
import { InteractiveGraph } from '../components/InteractiveGraph';
import { ExportModal } from '../components/ExportModal';
import { Calculator, Play, Trash2, Share2, Star, Copy, Printer, Download, Sparkles, Check, ChevronDown, ChevronUp, Bot } from 'lucide-react';

export const CalculatorPage: React.FC = () => {
  const [equation, setEquation] = useState("y'' + 4y = 8");
  const [y0, setY0] = useState<string>("0");
  const [dy0, setDy0] = useState<string>("0");
  const [loading, setLoading] = useState(false);
  const [solution, setSolution] = useState<SolveResponse | null>(null);

  const [copied, setCopied] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showPad, setShowPad] = useState(false);
  const [openStep, setOpenStep] = useState<number | null>(null);

  const handleSolve = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const res = await solveOde({
        equation,
        y0: parseFloat(y0) || 0,
        dy0: parseFloat(dy0) || 0,
      });
      setSolution(res);
    } catch (err) {
      console.error('Solve error', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setEquation('');
    setY0('0');
    setDy0('0');
    setSolution(null);
  };

  const handleCopySolution = () => {
    if (!solution) return;
    navigator.clipboard.writeText(`y(t) = ${solution.finalSolutionLatex}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 px-4 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            Laplace ODE Calculator
          </h1>
          <p className="text-xs text-slate-400">Step-by-step differential equation solver in s-domain & time domain</p>
        </div>

        {solution && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className={`p-2.5 rounded-xl border transition-colors ${
                isFavorite ? 'bg-amber-500/20 border-amber-500/50 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
              title="Favorite Problem"
            >
              <Star className="w-4 h-4 fill-current" />
            </button>
            <button
              onClick={handleCopySolution}
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors"
              title="Copy Result"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              onClick={handlePrint}
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors"
              title="Print Solution"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowExportModal(true)}
              className="px-4 py-2 rounded-xl glass-button text-xs font-bold text-white flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        )}
      </div>

      {/* Calculator Input Form */}
      <div className="glass-panel p-6 rounded-3xl space-y-6 border border-slate-800 shadow-xl">
        <form onSubmit={handleSolve} className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200 uppercase tracking-wider">Differential Equation</label>
              <button
                type="button"
                onClick={() => setShowPad(!showPad)}
                className="text-xs text-indigo-400 hover:underline font-semibold flex items-center gap-1"
              >
                {showPad ? 'Hide Math Pad' : 'Show Scientific Keyboard'}
              </button>
            </div>

            <div className="relative">
              <input
                type="text"
                required
                value={equation}
                onChange={(e) => setEquation(e.target.value)}
                placeholder="e.g. y'' + 4y = 8 or y' + 3y = e^(-2t)"
                className="w-full px-5 py-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-base sm:text-lg font-mono text-indigo-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 shadow-inner"
              />
            </div>
          </div>

          {showPad && (
            <ScientificPad
              onInsertSymbol={(sym) => setEquation(prev => prev + sym)}
              onVoiceResult={(txt) => setEquation(txt)}
              onBackspace={() => setEquation(prev => prev.slice(0, -1))}
              onClear={handleClear}
            />
          )}

          {/* Initial Conditions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">Initial State $y(0)$</label>
              <input
                type="number"
                step="any"
                value={y0}
                onChange={(e) => setY0(e.target.value)}
                placeholder="0"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">Initial Velocity $y'(0)$</label>
              <input
                type="number"
                step="any"
                value={dy0}
                onChange={(e) => setDy0(e.target.value)}
                placeholder="0"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-4 rounded-2xl glass-button text-sm font-bold text-white shadow-xl flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Solving Laplace Transforms...</span>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Solve Differential Equation</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="px-5 py-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors text-xs font-bold flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" /> Clear
            </button>
          </div>
        </form>
      </div>

      {/* Solution Section */}
      {solution && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Final Analytical Solution Banner */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-indigo-500/40 bg-gradient-to-r from-indigo-950/40 via-slate-900/60 to-slate-900/40 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> Analytical Solution y(t)
              </span>
              <span className="text-xs px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 font-semibold border border-indigo-500/30">
                Validated
              </span>
            </div>

            <div className="text-2xl sm:text-4xl font-serif text-white py-2 overflow-x-auto">
              <MathRenderer
                latex={solution.finalSolutionLatex.trim().startsWith('y(t)') ? solution.finalSolutionLatex : `y(t) = ${solution.finalSolutionLatex}`}
                block
              />
            </div>

            {solution.aiExplanation && (
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex items-start gap-3 text-xs text-slate-300">
                <Bot className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-200 block mb-0.5">Physical System Meaning</span>
                  {solution.aiExplanation}
                </div>
              </div>
            )}
          </div>

          {/* Interactive Graph */}
          {solution.plotPoints && (
            <InteractiveGraph
              tValues={solution.plotPoints.t}
              yValues={solution.plotPoints.y}
              title={`Trajectory graph for ${solution.originalEquation}`}
            />
          )}

          {/* Step By Step Derivation Breakdown */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center text-xs font-bold">8</span>
              Step-by-Step Mathematical Derivation
            </h3>

            <div className="space-y-3">
              {solution.steps.map((st) => {
                const isOpen = openStep === st.stepNumber || openStep === null;
                return (
                  <div
                    key={st.stepNumber}
                    className="glass-card rounded-2xl border border-slate-800/80 overflow-hidden transition-colors hover:border-slate-700"
                  >
                    <button
                      onClick={() => setOpenStep(openStep === st.stepNumber ? null : st.stepNumber)}
                      className="w-full p-4 flex items-center justify-between text-left bg-slate-900/40 hover:bg-slate-900/70 transition-colors"
                    >
                      <span className="text-sm font-bold text-slate-200">{st.stepTitle}</span>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>

                    {isOpen && (
                      <div className="p-5 border-t border-slate-800/60 space-y-3">
                        <p className="text-xs text-slate-300 leading-relaxed">{st.explanation}</p>
                        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 overflow-x-auto text-indigo-200">
                          <MathRenderer latex={st.latex} block />
                        </div>
                        {st.propertyUsed && (
                          <div className="text-[11px] text-cyan-400 font-medium">
                            Property applied: <MathRenderer latex={st.propertyUsed} />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {solution && (
        <ExportModal
          isOpen={showExportModal}
          onClose={() => setShowExportModal(false)}
          solutionData={solution}
        />
      )}
    </div>
  );
};
