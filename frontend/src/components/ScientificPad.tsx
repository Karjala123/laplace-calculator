import React, { useState } from 'react';
import { MathRenderer } from './MathRenderer';
import { Mic, MicOff, Keyboard, Delete, RefreshCw, Calculator } from 'lucide-react';

interface ScientificPadProps {
  onInsertSymbol: (symbol: string) => void;
  onVoiceResult?: (text: string) => void;
  onBackspace?: () => void;
  onClear?: () => void;
}

export const ScientificPad: React.FC<ScientificPadProps> = ({
  onInsertSymbol,
  onVoiceResult,
  onBackspace,
  onClear,
}) => {
  const [activeTab, setActiveTab] = useState<'standard' | 'derivatives' | 'elementary' | 'trig' | 'hyperbolic' | 'special' | 'operators'>('standard');
  const [isListening, setIsListening] = useState(false);
  const [memory, setMemory] = useState<number>(0);

  const categories = [
    { id: 'standard', label: 'Standard Mobile Keypad' },
    { id: 'derivatives', label: 'Derivatives & States' },
    { id: 'elementary', label: 'Algebraic & Powers' },
    { id: 'trig', label: 'Trigonometric' },
    { id: 'hyperbolic', label: 'Hyperbolic' },
    { id: 'special', label: 'Step & Impulse' },
    { id: 'operators', label: 'Operators & Symbols' },
  ] as const;

  const keySets: Record<Exclude<typeof activeTab, 'standard'>, { label: string; value: string; latex: string }[]> = {
    derivatives: [
      { label: "y''", value: "y''", latex: "y''" },
      { label: "y'", value: "y'", latex: "y'" },
      { label: "y", value: "y", latex: "y" },
      { label: "y'''", value: "y'''", latex: "y'''" },
      { label: "y(0)", value: "y(0)", latex: "y(0)" },
      { label: "y'(0)", value: "y'(0)", latex: "y'(0)" },
      { label: "y''(0)", value: "y''(0)", latex: "y''(0)" },
      { label: "x''", value: "x''", latex: "x''" },
      { label: "x'", value: "x'", latex: "x'" },
      { label: "x", value: "x", latex: "x" },
      { label: "t", value: "t", latex: "t" },
      { label: "s", value: "s", latex: "s" },
      { label: "dy/dt", value: "dy/dt", latex: "\\frac{dy}{dt}" },
      { label: "d^2y/dt^2", value: "d2y/dt2", latex: "\\frac{d^2y}{dt^2}" },
    ],
    elementary: [
      { label: "e^t", value: "e^t", latex: "e^t" },
      { label: "e^-t", value: "e^(-t)", latex: "e^{-t}" },
      { label: "e^(at)", value: "e^(at)", latex: "e^{at}" },
      { label: "e^(-at)", value: "e^(-at)", latex: "e^{-at}" },
      { label: "e^(-2t)", value: "e^(-2t)", latex: "e^{-2t}" },
      { label: "e^(3t)", value: "e^(3t)", latex: "e^{3t}" },
      { label: "t^2", value: "t^2", latex: "t^2" },
      { label: "t^3", value: "t^3", latex: "t^3" },
      { label: "t^n", value: "t^n", latex: "t^n" },
      { label: "sqrt(t)", value: "sqrt(t)", latex: "\\sqrt{t}" },
      { label: "1/t", value: "1/t", latex: "\\frac{1}{t}" },
      { label: "ln(t)", value: "ln(t)", latex: "\\ln(t)" },
    ],
    trig: [
      { label: "sin(t)", value: "sin(t)", latex: "\\sin(t)" },
      { label: "cos(t)", value: "cos(t)", latex: "\\cos(t)" },
      { label: "tan(t)", value: "tan(t)", latex: "\\tan(t)" },
      { label: "sin(2t)", value: "sin(2t)", latex: "\\sin(2t)" },
      { label: "cos(2t)", value: "cos(2t)", latex: "\\cos(2t)" },
      { label: "sin(3t)", value: "sin(3t)", latex: "\\sin(3t)" },
      { label: "cos(3t)", value: "cos(3t)", latex: "\\cos(3t)" },
      { label: "sin(wt)", value: "sin(w*t)", latex: "\\sin(\\omega t)" },
      { label: "cos(wt)", value: "cos(w*t)", latex: "\\cos(\\omega t)" },
      { label: "sin^2(t)", value: "sin(t)^2", latex: "\\sin^2(t)" },
      { label: "cos^2(t)", value: "cos(t)^2", latex: "\\cos^2(t)" },
    ],
    hyperbolic: [
      { label: "sinh(t)", value: "sinh(t)", latex: "\\sinh(t)" },
      { label: "cosh(t)", value: "cosh(t)", latex: "\\cosh(t)" },
      { label: "tanh(t)", value: "tanh(t)", latex: "\\tanh(t)" },
      { label: "sinh(at)", value: "sinh(at)", latex: "\\sinh(at)" },
      { label: "cosh(at)", value: "cosh(at)", latex: "\\cosh(at)" },
      { label: "sinh(2t)", value: "sinh(2t)", latex: "\\sinh(2t)" },
      { label: "cosh(2t)", value: "cosh(2t)", latex: "\\cosh(2t)" },
    ],
    special: [
      { label: "u(t)", value: "u(t)", latex: "u(t)" },
      { label: "u(t-1)", value: "u(t-1)", latex: "u(t-1)" },
      { label: "u(t-a)", value: "u(t-a)", latex: "u(t-a)" },
      { label: "delta(t)", value: "delta(t)", latex: "\\delta(t)" },
      { label: "delta(t-1)", value: "delta(t-1)", latex: "\\delta(t-1)" },
      { label: "delta(t-a)", value: "delta(t-a)", latex: "\\delta(t-a)" },
      { label: "J0(t)", value: "J0(t)", latex: "J_0(t)" },
      { label: "erf(t)", value: "erf(t)", latex: "\\text{erf}(t)" },
    ],
    operators: [
      { label: "+", value: " + ", latex: "+" },
      { label: "-", value: " - ", latex: "-" },
      { label: "*", value: " * ", latex: "\\cdot" },
      { label: "/", value: "/", latex: "/" },
      { label: "=", value: " = ", latex: "=" },
      { label: "(", value: "(", latex: "(" },
      { label: ")", value: ")", latex: ")" },
      { label: "[", value: "[", latex: "[" },
      { label: "]", value: "]", latex: "]" },
      { label: "int", value: "int", latex: "\\int" },
      { label: "L{}", value: "L{}", latex: "\\mathcal{L}" },
      { label: "w", value: "w", latex: "\\omega" },
      { label: "pi", value: "pi", latex: "\\pi" },
      { label: "infinity", value: "infinity", latex: "\\infty" },
    ]
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Voice Speech Recognition is not supported in this browser environment.');
      return;
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (onVoiceResult) onVoiceResult(transcript);
      };

      recognition.start();
    } catch (e) {
      setIsListening(false);
    }
  };

  return (
    <div className="glass-card p-4 rounded-3xl border border-indigo-500/30 space-y-4 shadow-xl">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
          <Calculator className="w-4 h-4 text-cyan-400" />
          <span>Full Mobile & Scientific Math Keypad</span>
        </div>

        <button
          type="button"
          onClick={handleVoiceInput}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
            isListening
              ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300 animate-pulse'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-indigo-500/40'
          }`}
        >
          {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-indigo-400" />}
          {isListening ? 'Listening...' : 'Voice Dictate'}
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveTab(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === cat.id
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                : 'bg-slate-900/80 border border-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Standard Mobile Keypad Grid */}
      {activeTab === 'standard' ? (
        <div className="space-y-2">
          {/* Memory Row */}
          <div className="grid grid-cols-4 gap-2">
            {['MC', 'MR', 'M+', 'M-'].map((memKey) => (
              <button
                key={memKey}
                type="button"
                onClick={() => {
                  if (memKey === 'MC') setMemory(0);
                  if (memKey === 'MR') onInsertSymbol(memory.toString());
                }}
                className="py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] font-bold text-indigo-300 hover:bg-indigo-600/20"
              >
                {memKey}
              </button>
            ))}
          </div>

          {/* Mobile Calculator Grid */}
          <div className="grid grid-cols-4 gap-2 font-bold text-sm">
            {/* Row 1 */}
            <button
              type="button"
              onClick={() => onClear && onClear()}
              className="py-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 hover:bg-rose-500/30"
            >
              AC
            </button>
            <button
              type="button"
              onClick={() => onBackspace && onBackspace()}
              className="py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center"
            >
              <Delete className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onInsertSymbol("%")}
              className="py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
            >
              %
            </button>
            <button
              type="button"
              onClick={() => onInsertSymbol("/")}
              className="py-3 rounded-xl bg-indigo-600/30 border border-indigo-500/40 text-cyan-300 hover:bg-indigo-600/50"
            >
              ÷
            </button>

            {/* Row 2 */}
            <button type="button" onClick={() => onInsertSymbol("7")} className="py-3 rounded-xl bg-slate-950 border border-slate-800 text-white hover:bg-slate-900">7</button>
            <button type="button" onClick={() => onInsertSymbol("8")} className="py-3 rounded-xl bg-slate-950 border border-slate-800 text-white hover:bg-slate-900">8</button>
            <button type="button" onClick={() => onInsertSymbol("9")} className="py-3 rounded-xl bg-slate-950 border border-slate-800 text-white hover:bg-slate-900">9</button>
            <button type="button" onClick={() => onInsertSymbol(" * ")} className="py-3 rounded-xl bg-indigo-600/30 border border-indigo-500/40 text-cyan-300 hover:bg-indigo-600/50">×</button>

            {/* Row 3 */}
            <button type="button" onClick={() => onInsertSymbol("4")} className="py-3 rounded-xl bg-slate-950 border border-slate-800 text-white hover:bg-slate-900">4</button>
            <button type="button" onClick={() => onInsertSymbol("5")} className="py-3 rounded-xl bg-slate-950 border border-slate-800 text-white hover:bg-slate-900">5</button>
            <button type="button" onClick={() => onInsertSymbol("6")} className="py-3 rounded-xl bg-slate-950 border border-slate-800 text-white hover:bg-slate-900">6</button>
            <button type="button" onClick={() => onInsertSymbol(" - ")} className="py-3 rounded-xl bg-indigo-600/30 border border-indigo-500/40 text-cyan-300 hover:bg-indigo-600/50">-</button>

            {/* Row 4 */}
            <button type="button" onClick={() => onInsertSymbol("1")} className="py-3 rounded-xl bg-slate-950 border border-slate-800 text-white hover:bg-slate-900">1</button>
            <button type="button" onClick={() => onInsertSymbol("2")} className="py-3 rounded-xl bg-slate-950 border border-slate-800 text-white hover:bg-slate-900">2</button>
            <button type="button" onClick={() => onInsertSymbol("3")} className="py-3 rounded-xl bg-slate-950 border border-slate-800 text-white hover:bg-slate-900">3</button>
            <button type="button" onClick={() => onInsertSymbol(" + ")} className="py-3 rounded-xl bg-indigo-600/30 border border-indigo-500/40 text-cyan-300 hover:bg-indigo-600/50">+</button>

            {/* Row 5 */}
            <button type="button" onClick={() => onInsertSymbol("-")} className="py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-900">±</button>
            <button type="button" onClick={() => onInsertSymbol("0")} className="py-3 rounded-xl bg-slate-950 border border-slate-800 text-white hover:bg-slate-900">0</button>
            <button type="button" onClick={() => onInsertSymbol(".")} className="py-3 rounded-xl bg-slate-950 border border-slate-800 text-white hover:bg-slate-900">.</button>
            <button type="button" onClick={() => onInsertSymbol(" = ")} className="py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white hover:opacity-90">=</button>
          </div>
        </div>
      ) : (
        /* Scientific Notation Tabs Grid */
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {keySets[activeTab].map((keyItem, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onInsertSymbol(keyItem.value)}
              className="py-2.5 px-2 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-indigo-500 hover:bg-indigo-600/20 text-indigo-200 font-mono text-xs transition-all active:scale-95 flex items-center justify-center min-h-[42px]"
            >
              <MathRenderer latex={keyItem.latex} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
