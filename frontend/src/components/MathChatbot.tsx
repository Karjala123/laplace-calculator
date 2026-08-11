import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { MathRenderer } from './MathRenderer';
import { Bot, X, Send, Sparkles, BookOpen, Layers } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  title?: string;
  text: string;
  derivationSteps?: string[];
  latex?: string;
  timestamp: string;
}

export const MathChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'bot',
      title: 'Welcome to AI Laplace & ODE Math Assistant!',
      text: 'Ask me any question about Laplace transforms or ODEs and I will provide the complete step-by-step mathematical derivation!',
      latex: '\\mathcal{L}\\{f(t)\\} = \\int_0^\\infty e^{-st} f(t) dt',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  const quickPrompts = [
    'Derive L{cos(wt)}',
    'Derive L{sin(wt)}',
    'Derive L{e^{at}}',
    'Derive L{f\'(t)}',
    'Derive Convolution Theorem',
  ];

  const handleSendMessage = async (queryText?: string) => {
    const q = queryText || inputQuery;
    if (!q.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInputQuery('');
    setLoading(true);

    try {
      const res = await axios.post('/api/chatbot/ask', { query: q });
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        title: res.data.title,
        text: res.data.explanation,
        derivationSteps: res.data.derivationSteps,
        latex: res.data.latex,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const fallback = generateClientFallbackDerivation(q);
      setMessages((prev) => [...prev, fallback]);
    } finally {
      setLoading(false);
    }
  };

  const generateClientFallbackDerivation = (query: string): ChatMessage => {
    const q = query.toLowerCase();
    let title = "Derivation of Formula";
    let text = "Evaluation using integration definition:";
    let steps: string[] = [];
    let latex = "\\mathcal{L}\\{f(t)\\} = F(s)";

    if (q.includes('cos') || q.includes('cosine')) {
      title = "Derivation of L{cos(wt)}";
      text = "Using Euler's complex identity cos(wt) = (e^(iwt) + e^(-iwt)) / 2:";
      steps = [
        "Step 1: Write cos(wt) = (e^(iwt) + e^(-iwt)) / 2.",
        "Step 2: Apply transform: L{cos(wt)} = 1/2 [ L{e^(iwt)} + L{e^(-iwt)} ]",
        "Step 3: Evaluate exponential transforms: 1/2 [ 1/(s - iw) + 1/(s + iw) ]",
        "Step 4: Combine fractions: 1/2 [ (s + iw + s - iw) / (s^2 + w^2) ] = s / (s^2 + w^2)"
      ];
      latex = "\\mathcal{L}\\{\\cos(\\omega t)\\} = \\frac{s}{s^2 + \\omega^2}";
    } else if (q.includes('sin') || q.includes('sine')) {
      title = "Derivation of L{sin(wt)}";
      text = "Using Euler's identity sin(wt) = (e^(iwt) - e^(-iwt)) / (2i):";
      steps = [
        "Step 1: Write sin(wt) = (e^(iwt) - e^(-iwt)) / (2i).",
        "Step 2: Apply transform: L{sin(wt)} = 1/(2i) [ 1/(s - iw) - 1/(s + iw) ]",
        "Step 3: Combine fractions: 1/(2i) [ (s + iw - (s - iw)) / (s^2 + w^2) ]",
        "Step 4: Simplify numerator: 1/(2i) [ 2iw / (s^2 + w^2) ] = w / (s^2 + w^2)"
      ];
      latex = "\\mathcal{L}\\{\\sin(\\omega t)\\} = \\frac{\\omega}{s^2 + \\omega^2}";
    } else if (q.includes('exp') || q.includes('e^')) {
      title = "Derivation of L{e^{at}}";
      text = "Evaluating improper integral from t=0 to infinity:";
      steps = [
        "Step 1: L{e^{at}} = integral_0^inf e^{-st} e^{at} dt = integral_0^inf e^{-(s-a)t} dt",
        "Step 2: Antiderivative = [ -1/(s-a) e^{-(s-a)t} ]_0^inf",
        "Step 3: Evaluate bounds: For s > a, 0 - (-1/(s-a)) = 1/(s-a)"
      ];
      latex = "\\mathcal{L}\\{e^{at}\\} = \\frac{1}{s - a}";
    } else if (q.includes('derivative') || q.includes('y\'')) {
      title = "Derivation of Derivative Property L{f'(t)}";
      text = "Applying Integration by Parts int u dv = uv - int v du:";
      steps = [
        "Step 1: L{f'(t)} = integral_0^inf e^{-st} f'(t) dt",
        "Step 2: Set u = e^{-st} (du = -s e^{-st} dt) and dv = f'(t)dt (v = f(t)).",
        "Step 3: [ e^{-st} f(t) ]_0^inf - integral_0^inf f(t) (-s e^{-st}) dt",
        "Step 4: Boundary gives 0 - f(0) + s L{f(t)} = s F(s) - f(0)"
      ];
      latex = "\\mathcal{L}\\{f'(t)\\} = s F(s) - f(0)";
    } else {
      title = "Fundamental Definition of Laplace Transform";
      text = "Integrated across non-negative time domain t >= 0:";
      steps = [
        "Step 1: Definition F(s) = integral_0^inf e^{-st} f(t) dt",
        "Step 2: Linear transformation maps differential equation to algebraic equation.",
        "Step 3: Inverse transformation recovers time response y(t)."
      ];
      latex = "\\mathcal{L}\\{f(t)\\} = \\int_0^\\infty e^{-st} f(t) dt";
    }

    return {
      id: Date.now().toString(),
      sender: 'bot',
      title,
      text,
      derivationSteps: steps,
      latex,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Action Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="px-4 py-3 rounded-2xl glass-button text-white font-bold text-xs flex items-center gap-2.5 shadow-2xl shadow-indigo-600/40 hover:scale-105 transition-all group"
        >
          <div className="w-7 h-7 rounded-xl bg-white/20 flex items-center justify-center">
            <Bot className="w-4 h-4 text-cyan-300 group-hover:rotate-12 transition-transform" />
          </div>
          <span>AI Derivation Assistant</span>
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
        </button>
      )}

      {/* Expandable Chat Window */}
      {isOpen && (
        <div className="glass-panel w-[90vw] sm:w-[460px] h-[580px] rounded-3xl border border-indigo-500/40 shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-indigo-900/80 via-slate-900 to-slate-900 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  AI Derivation Assistant
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                </h3>
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Step-by-Step Derivation Engine
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} space-y-1`}
              >
                <div
                  className={`max-w-[90%] p-4 rounded-2xl space-y-3 ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-br-none shadow-md shadow-indigo-500/20'
                      : 'glass-card border border-slate-800/80 text-slate-200 rounded-bl-none'
                  }`}
                >
                  {msg.title && (
                    <div className="font-bold text-sm text-indigo-300 flex items-center gap-1.5 border-b border-slate-800 pb-2">
                      <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
                      {msg.title}
                    </div>
                  )}

                  <p className="leading-relaxed text-slate-300">{msg.text}</p>

                  {/* Derivation Steps List */}
                  {msg.derivationSteps && msg.derivationSteps.length > 0 && (
                    <div className="space-y-2 pt-1 border-t border-slate-800/60">
                      <span className="font-bold text-[11px] uppercase tracking-wider text-cyan-400 block">Derivation Steps:</span>
                      <div className="space-y-1.5">
                        {msg.derivationSteps.map((st, idx) => (
                          <div key={idx} className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-300 leading-normal">
                            {st}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Final LaTeX Result */}
                  {msg.latex && (
                    <div className="p-3 rounded-xl bg-slate-950/90 border border-indigo-500/30 text-center font-serif text-indigo-200 text-sm overflow-x-auto">
                      <MathRenderer latex={msg.latex} block />
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-500 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold p-2">
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>Computing step-by-step calculus derivation...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Pills */}
          <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-900 flex items-center gap-1.5 overflow-x-auto">
            {quickPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p)}
                className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-medium text-indigo-300 whitespace-nowrap hover:bg-indigo-600 hover:text-white transition-colors"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Chat Input Form */}
          <form
            onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
            className="p-3 bg-slate-950/90 border-t border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Ask for derivation of any formula or property..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={!inputQuery.trim() || loading}
              className="p-2.5 rounded-xl glass-button text-white shadow-lg disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
