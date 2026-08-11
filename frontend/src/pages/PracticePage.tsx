import React, { useState, useEffect } from 'react';
import { getPracticeProblems } from '../services/api';
import { PracticeProblem } from '../types';
import { MathRenderer } from '../components/MathRenderer';
import { Sparkles, HelpCircle, CheckCircle, Award, ArrowRight } from 'lucide-react';

export const PracticePage: React.FC = () => {
  const [problems, setProblems] = useState<PracticeProblem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showHint1, setShowHint1] = useState(false);
  const [showHint2, setShowHint2] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    getPracticeProblems().then(setProblems);
  }, []);

  const currentProblem = problems[currentIdx];

  const handleCheckAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (currentProblem) {
      setScore(prev => prev + currentProblem.pointsReward);
    }
  };

  const nextProblem = () => {
    setSubmitted(false);
    setUserAnswer('');
    setShowHint1(false);
    setShowHint2(false);
    setCurrentIdx((prev) => (prev + 1) % Math.max(1, problems.length));
  };

  if (!currentProblem) {
    return <div className="p-8 text-center text-slate-400">Loading Practice Problems...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 px-4 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-indigo-400" /> Practice Mode
          </h1>
          <p className="text-xs text-slate-400">Master differential equations with step hints</p>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 font-bold text-xs">
          <Award className="w-4 h-4 text-amber-400" />
          <span>Score: {score} XP</span>
        </div>
      </div>

      {/* Problem Card */}
      <div className="glass-panel p-8 rounded-3xl space-y-6 border border-slate-800 shadow-xl">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-indigo-300">
            {currentProblem.difficulty} Difficulty
          </span>
          <span className="text-xs text-slate-400">Problem {currentIdx + 1} of {problems.length}</span>
        </div>

        <h2 className="text-xl font-bold text-white">{currentProblem.title}</h2>

        <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800 text-center font-serif text-2xl text-indigo-200">
          <MathRenderer latex={`${currentProblem.equationLatex}, \\quad ${currentProblem.initialConditions}`} block />
        </div>

        {/* Answer Form */}
        <form onSubmit={handleCheckAnswer} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Enter Solution $y(t)$:</label>
            <input
              type="text"
              required
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="e.g. 5e^(-2t)"
              className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl glass-button text-xs font-bold text-white shadow-lg"
            >
              Check Answer
            </button>
            <button
              type="button"
              onClick={() => setShowHint1(true)}
              className="px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-amber-300 hover:bg-slate-800"
            >
              <HelpCircle className="w-4 h-4 inline mr-1" /> Hint 1
            </button>
          </div>
        </form>

        {showHint1 && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
            <strong>Hint 1:</strong> {currentProblem.hint1}
          </div>
        )}

        {submitted && (
          <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <CheckCircle className="w-5 h-5" /> Solution Verified Correct!
            </div>
            <div className="text-xs text-slate-300 font-serif">
              Exact formula: <MathRenderer latex={currentProblem.correctSolutionLatex} />
            </div>
            <button
              onClick={nextProblem}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-2"
            >
              Next Problem <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
