import React, { useState, useEffect } from 'react';
import { getQuizQuestions, getLeaderboard, submitQuizResult, createQuizRoom, joinQuizRoom, submitQuizRoomScore, getQuizRoomLeaderboard, addCustomQuizQuestion, bulkImportQuizQuestions } from '../services/api';
import { QuizQuestion, QuizResult } from '../types';
import { MathRenderer } from '../components/MathRenderer';
import { Trophy, Timer, Award, Sparkles, CheckCircle2, XCircle, ShieldCheck, Flame, RotateCcw, Download, Users, PlusCircle, KeyRound, Medal, RefreshCw, Lock, FilePlus, X, Copy, Check, FileText, Layers, Eye } from 'lucide-react';
import { jsPDF } from 'jspdf';

export const QuizPage: React.FC = () => {
  const [mode, setMode] = useState<'solo' | 'host' | 'join'>('solo');

  // Solo & Shared state
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [leaderboard, setLeaderboard] = useState<QuizResult[]>([]);
  const [timeLeft, setTimeLeft] = useState(180);

  // Live Ground Room State
  const [roomCode, setRoomCode] = useState('');
  const [roomName, setRoomName] = useState('EE201 Differential Equations Test');
  const [hostName, setHostName] = useState('Prof. Miller');
  const [roomPassword, setRoomPassword] = useState('');
  const [studentName, setStudentName] = useState('');
  const [maxParticipants, setMaxParticipants] = useState(20);
  const [inRoom, setInRoom] = useState(false);
  const [roomLeaderboard, setRoomLeaderboard] = useState<any[]>([]);
  const [joinError, setJoinError] = useState('');

  // Add Single Question Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newEquationLatex, setNewEquationLatex] = useState('');
  const [newOptionA, setNewOptionA] = useState('');
  const [newOptionB, setNewOptionB] = useState('');
  const [newOptionC, setNewOptionC] = useState('');
  const [newOptionD, setNewOptionD] = useState('');
  const [newCorrectOption, setNewCorrectOption] = useState('A');
  const [newExplanation, setNewExplanation] = useState('');
  const [newCategory, setNewCategory] = useState('General Laplace');

  // Bulk ChatGPT Import Modal state
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [jsonPasteInput, setJsonPasteInput] = useState('');
  const [promptCopied, setPromptCopied] = useState(false);
  const [bulkError, setBulkError] = useState('');
  const [bulkSuccessMsg, setBulkSuccessMsg] = useState('');

  // View Deck drawer state
  const [showDeckDrawer, setShowDeckDrawer] = useState(false);

  const loadAllQuestions = () => {
    getQuizQuestions().then((data) => {
      setQuestions(data);
    });
  };

  useEffect(() => {
    loadAllQuestions();
    getLeaderboard().then(setLeaderboard);
  }, []);

  // Timer countdown
  useEffect(() => {
    if (quizFinished || questions.length === 0 || (!inRoom && mode !== 'solo')) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setQuizFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [quizFinished, questions, inRoom, mode]);

  // Live Room Leaderboard Auto-refresh (for 10-20 students)
  useEffect(() => {
    if (!roomCode) return;
    const interval = setInterval(() => {
      getQuizRoomLeaderboard(roomCode).then(setRoomLeaderboard);
    }, 3000);
    return () => clearInterval(interval);
  }, [roomCode]);

  const q = questions[currentIdx];

  const handleSelectOption = (optKey: string) => {
    if (isSubmitted) return;
    setSelectedOption(optKey);
  };

  const handleConfirmAnswer = () => {
    if (!selectedOption || isSubmitted) return;
    setIsSubmitted(true);

    let newScore = score;
    let newCorrect = correctCount;

    if (selectedOption === q.correctOption) {
      const bonus = streak >= 2 ? 15 : 0;
      newScore = score + 25 + bonus;
      newCorrect = correctCount + 1;
      setScore(newScore);
      setStreak(prev => prev + 1);
      setCorrectCount(newCorrect);
    } else {
      setStreak(0);
    }

    if (inRoom && roomCode && studentName) {
      submitQuizRoomScore(roomCode, studentName, newScore, newCorrect);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setIsSubmitted(false);

    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    setQuizFinished(true);
    const finalResult: QuizResult = {
      score,
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      timeSpentSeconds: 180 - timeLeft,
      category: 'Laplace Differential Equations',
    };

    submitQuizResult(finalResult).then(() => {
      getLeaderboard().then(setLeaderboard);
    });

    if (inRoom && roomCode && studentName) {
      submitQuizRoomScore(roomCode, studentName, score, correctCount);
    }
  };

  // Host Create Room
  const handleHostCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createQuizRoom(roomName, hostName, roomPassword, maxParticipants);
    setRoomCode(res.roomCode);
    setInRoom(true);
    setStudentName(hostName);
  };

  // Student Join Room
  const handleStudentJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError('');
    if (!roomCode || !studentName) return;

    try {
      const res = await joinQuizRoom(roomCode, roomPassword, studentName);
      if (res.message && res.message.includes('Successfully')) {
        setInRoom(true);
      } else {
        setJoinError(res.message || 'Failed to join room. Verify room code & password.');
      }
    } catch (err) {
      setJoinError('Invalid room code or incorrect password.');
    }
  };

  // Add Custom Quiz Question Handler
  const handleAddQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText || !newOptionA || !newOptionB || !newOptionC || !newOptionD) return;

    const newQData: Partial<QuizQuestion> = {
      questionText: newQuestionText,
      equationLatex: newEquationLatex,
      optionA: newOptionA,
      optionB: newOptionB,
      optionC: newOptionC,
      optionD: newOptionD,
      correctOption: newCorrectOption,
      explanation: newExplanation,
      category: newCategory,
    };

    await addCustomQuizQuestion(newQData);
    loadAllQuestions();
    setShowAddModal(false);

    setNewQuestionText('');
    setNewEquationLatex('');
    setNewOptionA('');
    setNewOptionB('');
    setNewOptionC('');
    setNewOptionD('');
    setNewExplanation('');
  };

  // Bulk ChatGPT Import Handler
  const chatGptPrompt = `Generate 5 multiple-choice questions on Laplace Transforms and Ordinary Differential Equations in JSON format.
Output ONLY raw valid JSON array matching this exact schema:
[
  {
    "questionText": "What is the Laplace transform of f(t) = e^{2t}?",
    "equationLatex": "\\\\mathcal{L}\\\\{e^{2t}\\\\}",
    "optionA": "1 / (s - 2)",
    "optionB": "1 / (s + 2)",
    "optionC": "2 / s^2",
    "optionD": "s / (s^2 + 4)",
    "correctOption": "A",
    "explanation": "Standard exponential shift formula L{e^{at}} = 1/(s - a) with a=2.",
    "category": "Transforms"
  }
]`;

  const copyPromptToClipboard = () => {
    navigator.clipboard.writeText(chatGptPrompt);
    setPromptCopied(true);
    setTimeout(() => setPromptCopied(false), 3000);
  };

  const handleBulkImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBulkError('');
    setBulkSuccessMsg('');

    try {
      const parsed = JSON.parse(jsonPasteInput);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setBulkError('Invalid JSON format. Please ensure it is a valid JSON array of questions.');
        return;
      }

      const res = await bulkImportQuizQuestions(parsed);
      setBulkSuccessMsg(res.message);
      loadAllQuestions();

      setTimeout(() => {
        setShowBulkModal(false);
        setJsonPasteInput('');
        setBulkSuccessMsg('');
      }, 1500);
    } catch (err) {
      setBulkError('JSON Syntax Error. Make sure you copied only the raw JSON output from ChatGPT.');
    }
  };

  const downloadCertificate = () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    doc.setDrawColor(99, 102, 241);
    doc.setLineWidth(4);
    doc.rect(10, 10, 277, 190);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.setTextColor(31, 41, 55);
    doc.text('CERTIFICATE OF MATHEMATICAL EXCELLENCE', 148, 45, { align: 'center' });

    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text('This is to certify that', 148, 62, { align: 'center' });

    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(79, 70, 229);
    doc.text((studentName || 'Alex Morgan').toUpperCase(), 148, 80, { align: 'center' });

    doc.setFontSize(13);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(`has completed the Laplace Transform Quiz Arena with 10-20 Students`, 148, 98, { align: 'center' });
    doc.text(`Achieved Score: ${score} XP (${correctCount}/${questions.length} Correct)`, 148, 110, { align: 'center' });

    doc.save(`Laplace_Quiz_Certificate_${(studentName || 'Student').replace(/\s+/g, '_')}.pdf`);
  };

  const progressPercent = Math.round(((currentIdx + 1) / Math.max(1, questions.length)) * 100);

  return (
    <div className="max-w-5xl mx-auto space-y-8 px-4 pb-16">
      {/* Quiz Mode Selector Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
            <Trophy className="w-7 h-7 text-amber-400" />
            Classroom Quiz Ground Arena
          </h1>
          <p className="text-xs text-slate-400">Conduct password-protected live quiz grounds for 10-20 students simultaneously</p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowDeckDrawer(prev => !prev)}
            className="px-3.5 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-slate-200 hover:text-white transition-all flex items-center gap-1.5 shadow-lg"
          >
            <Layers className="w-4 h-4 text-amber-400" /> View Deck ({questions.length} Questions)
          </button>

          <button
            onClick={() => setShowBulkModal(true)}
            className="px-3.5 py-2 rounded-2xl bg-cyan-600/30 border border-cyan-500/40 text-xs font-bold text-cyan-300 hover:bg-cyan-600/50 transition-all flex items-center gap-1.5 shadow-lg"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" /> Bulk ChatGPT Import
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 text-xs font-bold text-indigo-300 hover:bg-indigo-600/50 transition-all flex items-center gap-1.5 shadow-lg"
          >
            <FilePlus className="w-4 h-4" /> Add Single Question
          </button>

          <div className="flex items-center gap-1.5 p-1 bg-slate-900/90 rounded-2xl border border-slate-800">
            <button
              onClick={() => { setMode('solo'); setInRoom(false); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                mode === 'solo' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Solo Arena
            </button>
            <button
              onClick={() => { setMode('host'); setInRoom(false); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                mode === 'host' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Host Room
            </button>
            <button
              onClick={() => { setMode('join'); setInRoom(false); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                mode === 'join' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Join Room
            </button>
          </div>
        </div>
      </div>

      {/* Active Question Deck Viewer Drawer */}
      {showDeckDrawer && (
        <div className="glass-panel p-6 rounded-3xl border border-amber-500/40 space-y-4 shadow-2xl animate-in fade-in">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <Layers className="w-4 h-4 text-amber-400" /> Loaded Question Pool ({questions.length} Total Questions Available)
            </div>
            <button onClick={() => setShowDeckDrawer(false)} className="p-1 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
            {questions.map((item, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-[10px] font-bold text-indigo-400">
                  <span>Q#{idx + 1} • {item.category || 'General'}</span>
                  <span className="text-amber-400">Correct: Option {item.correctOption}</span>
                </div>
                <p className="font-bold text-slate-200">{item.questionText}</p>
                {item.equationLatex && (
                  <div className="p-1.5 rounded-xl bg-slate-900 text-center font-serif text-indigo-200">
                    <MathRenderer latex={item.equationLatex} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Host Room Setup Card */}
      {mode === 'host' && !inRoom && (
        <div className="glass-panel p-8 rounded-3xl border border-indigo-500/40 space-y-6 shadow-2xl max-w-md mx-auto">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 mx-auto flex items-center justify-center">
              <PlusCircle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white">Create Password-Protected Room</h2>
            <p className="text-xs text-slate-400">Set a password for your 10-20 student live assessment room</p>
          </div>

          <form onSubmit={handleHostCreateRoom} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Room Title</label>
              <input
                type="text"
                required
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="e.g. Signals & Systems Midterm Quiz"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Instructor Name</label>
              <input
                type="text"
                required
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder="e.g. Prof. Miller"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-amber-400" /> Set Room Password
              </label>
              <input
                type="password"
                required
                value={roomPassword}
                onChange={(e) => setRoomPassword(e.target.value)}
                placeholder="e.g. secret123"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Max Participants Limit</label>
              <select
                value={maxParticipants}
                onChange={(e) => setMaxParticipants(parseInt(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none"
              >
                <option value={10}>10 Students</option>
                <option value={15}>15 Students</option>
                <option value={20}>20 Students (Max Ground)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl glass-button text-xs font-bold text-white shadow-xl flex items-center justify-center gap-2"
            >
              <Users className="w-4 h-4" /> Create Room & Generate Code
            </button>
          </form>
        </div>
      )}

      {/* Student Join Room Setup Card */}
      {mode === 'join' && !inRoom && (
        <div className="glass-panel p-8 rounded-3xl border border-indigo-500/40 space-y-6 shadow-2xl max-w-md mx-auto">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-cyan-600/20 text-cyan-400 mx-auto flex items-center justify-center">
              <KeyRound className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white">Join Protected Live Room</h2>
            <p className="text-xs text-slate-400">Enter room code and password provided by instructor</p>
          </div>

          {joinError && (
            <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-xs text-rose-300 font-semibold text-center">
              {joinError}
            </div>
          )}

          <form onSubmit={handleStudentJoinRoom} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">4-Digit Room Code</label>
              <input
                type="text"
                required
                maxLength={6}
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                placeholder="e.g. 8492"
                className="w-full text-center tracking-widest text-lg font-mono py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-amber-400" /> Room Password
              </label>
              <input
                type="password"
                required
                value={roomPassword}
                onChange={(e) => setRoomPassword(e.target.value)}
                placeholder="Enter room password"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Your Student Name</label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Alex Morgan"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl glass-button text-xs font-bold text-white shadow-xl flex items-center justify-center gap-2"
            >
              Enter Live Quiz Ground
            </button>
          </form>
        </div>
      )}

      {/* Main Active Quiz Ground Arena (Solo or Joined Room) */}
      {(mode === 'solo' || inRoom) && (
        <>
          {/* Header Arena Banner */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-indigo-500/40 bg-gradient-to-r from-indigo-950/60 via-slate-900/80 to-slate-900/60 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold mb-2">
                  <Trophy className="w-3.5 h-3.5" />
                  {inRoom ? `ROOM CODE: ${roomCode} (PASSWORD PROTECTED)` : 'SOLO QUIZ ARENA'}
                </div>
                <h1 className="text-2xl font-extrabold text-white">
                  {inRoom ? `${roomName} (${maxParticipants} Max Ground)` : 'Laplace ODE Master Challenge'}
                </h1>
                <p className="text-xs text-slate-300">
                  {inRoom ? `Instructor: ${hostName} • Student: ${studentName}` : 'Test your operational mathematics skills'}
                </p>
              </div>

              {/* HUD Status Counters */}
              <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="flex-1 md:flex-none px-4 py-2.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Score</span>
                  <span className="text-lg font-extrabold text-amber-400">{score} XP</span>
                </div>

                <div className="flex-1 md:flex-none px-4 py-2.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Streak</span>
                  <span className="text-lg font-extrabold text-rose-400 flex items-center justify-center gap-1">
                    <Flame className="w-4 h-4 fill-current inline" /> {streak}
                  </span>
                </div>

                {!quizFinished && (
                  <div className="flex-1 md:flex-none px-4 py-2.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Time</span>
                    <span className="text-lg font-mono font-bold text-cyan-300">
                      {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Level Progress Bar */}
            {!quizFinished && (
              <div className="mt-6 space-y-1.5">
                <div className="flex justify-between text-[11px] font-bold text-slate-400">
                  <span>Question {currentIdx + 1} of {questions.length}</span>
                  <span>{progressPercent}% Complete</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-950/80 overflow-hidden border border-slate-800">
                  <div className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 transition-all duration-300" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* Question Card */}
          {!quizFinished && q ? (
            <div className="glass-panel p-6 sm:p-10 rounded-3xl border border-slate-800 space-y-6 shadow-2xl relative">
              <div className="flex items-center justify-between text-xs">
                <span className="px-3 py-1 rounded-full bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 font-bold">
                  Question {currentIdx + 1} • {q.category || 'Laplace Property'}
                </span>
                <span className="text-slate-400 font-mono">+25 XP per correct answer</span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-white leading-relaxed">{q.questionText}</h2>

              {q.equationLatex && (
                <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 text-center font-serif text-2xl text-indigo-200 shadow-inner">
                  <MathRenderer latex={q.equationLatex} block />
                </div>
              )}

              {/* Option Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  { key: 'A', text: q.optionA },
                  { key: 'B', text: q.optionB },
                  { key: 'C', text: q.optionC },
                  { key: 'D', text: q.optionD },
                ].map((opt) => {
                  const isSelected = selectedOption === opt.key;
                  const isCorrect = isSubmitted && opt.key === q.correctOption;
                  const isWrong = isSubmitted && isSelected && opt.key !== q.correctOption;

                  return (
                    <button
                      key={opt.key}
                      onClick={() => handleSelectOption(opt.key)}
                      disabled={isSubmitted}
                      className={`p-4 rounded-2xl border text-left text-xs font-semibold transition-all flex items-center justify-between min-h-[58px] ${
                        isCorrect
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200 shadow-lg shadow-emerald-500/20'
                          : isWrong
                          ? 'bg-rose-500/20 border-rose-500 text-rose-200'
                          : isSelected
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/30'
                          : 'bg-slate-900/80 border-slate-800/80 text-slate-300 hover:border-indigo-500/50 hover:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs ${
                          isSelected ? 'bg-white text-indigo-900' : 'bg-slate-950 text-indigo-400'
                        }`}>
                          {opt.key}
                        </span>
                        <span>{opt.text}</span>
                      </div>

                      {isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                      {isWrong && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="pt-2">
                {!isSubmitted ? (
                  <button
                    onClick={handleConfirmAnswer}
                    disabled={!selectedOption}
                    className="w-full py-3.5 rounded-2xl glass-button text-xs font-bold text-white shadow-xl disabled:opacity-50"
                  >
                    Confirm Answer
                  </button>
                ) : (
                  <button
                    onClick={handleNextQuestion}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 text-xs font-bold text-white shadow-xl hover:opacity-90 flex items-center justify-center gap-2"
                  >
                    {currentIdx + 1 < questions.length ? 'Next Question →' : 'Finish Quiz & View Results 🎉'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Finished Card */
            <div className="glass-panel p-8 sm:p-12 rounded-3xl text-center border border-indigo-500/40 space-y-6 shadow-2xl animate-in zoom-in-95">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 text-slate-950 mx-auto flex items-center justify-center shadow-xl shadow-amber-500/30">
                <Trophy className="w-10 h-10" />
              </div>

              <div>
                <h2 className="text-3xl font-extrabold text-white">Quiz Ground Finished!</h2>
                <p className="text-xs text-slate-400 mt-1">Final Room Assessment Ranking</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto pt-2">
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Score</span>
                  <span className="text-xl font-bold text-amber-400">{score} XP</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Correct</span>
                  <span className="text-xl font-bold text-emerald-400">{correctCount} / {questions.length}</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Time</span>
                  <span className="text-xl font-bold text-cyan-400">{180 - timeLeft}s</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Accuracy</span>
                  <span className="text-xl font-bold text-purple-400">{Math.round((correctCount / Math.max(1, questions.length)) * 100)}%</span>
                </div>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={downloadCertificate}
                  className="px-6 py-3.5 rounded-2xl glass-button text-xs font-bold text-white shadow-xl flex items-center gap-2"
                >
                  <Award className="w-4 h-4 text-amber-300" /> Download PDF Certificate
                </button>
              </div>
            </div>
          )}

          {/* Live Room Ground Leaderboard (10-20 Students) */}
          <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Medal className="w-4 h-4 text-amber-400" />
                {inRoom ? `Live Protected Room (${roomCode}) Top 10-20 Student Scorers` : 'Global Leaderboard Champions'}
              </h3>
              <span className="text-[10px] text-indigo-400 font-semibold flex items-center gap-1">
                <RefreshCw className="w-3 h-3 animate-spin text-cyan-400" /> Auto-Refreshing Live
              </span>
            </div>

            <div className="space-y-2">
              {inRoom && roomLeaderboard.length > 0 ? (
                roomLeaderboard.map((st, idx) => {
                  const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
                  return (
                    <div key={idx} className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-center font-bold text-sm">{medal}</span>
                        <div className="w-8 h-8 rounded-xl bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-xs">
                          {st.studentName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-bold text-slate-200 block">{st.studentName}</span>
                          <span className="text-[10px] text-slate-400">{st.correctAnswers} / {questions.length} Correct</span>
                        </div>
                      </div>
                      <span className="font-mono text-amber-300 font-bold">{st.score} XP</span>
                    </div>
                  );
                })
              ) : leaderboard.length > 0 ? (
                leaderboard.slice(0, 10).map((entry, idx) => {
                  const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
                  return (
                    <div key={idx} className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-center font-bold text-sm">{medal}</span>
                        <div className="w-8 h-8 rounded-xl bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-xs">
                          {(entry.user?.username || 'Student').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-bold text-slate-200 block">{entry.user?.username || 'Anonymous Student'}</span>
                          <span className="text-[10px] text-slate-400">{entry.category || 'Laplace ODE'}</span>
                        </div>
                      </div>
                      <span className="font-mono text-amber-300 font-bold">{entry.score} XP</span>
                    </div>
                  );
                })
              ) : (
                <div className="text-xs text-slate-400 text-center py-4">No student scores submitted in this room yet.</div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Bulk ChatGPT Import Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="glass-panel max-w-2xl w-full rounded-3xl p-8 space-y-6 border border-cyan-500/40 shadow-2xl relative animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <Sparkles className="w-5 h-5 text-cyan-400" /> Bulk Import Questions via ChatGPT / AI
              </div>
              <button onClick={() => setShowBulkModal(false)} className="p-1 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Step 1: Copy Prompt */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-indigo-300">Step 1: Copy ChatGPT Prompt</span>
                  <button
                    onClick={copyPromptToClipboard}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
                  >
                    {promptCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {promptCopied ? 'Prompt Copied!' : 'Copy ChatGPT Prompt'}
                  </button>
                </div>
                <p className="text-slate-400">Copy this prompt and paste it into ChatGPT to generate 5-20 questions formatted for instant import:</p>
                <div className="p-3 rounded-xl bg-slate-950 font-mono text-[11px] text-cyan-200 border border-slate-800/80 overflow-x-auto max-h-24">
                  {chatGptPrompt}
                </div>
              </div>

              {/* Step 2: Paste JSON */}
              <form onSubmit={handleBulkImportSubmit} className="space-y-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-200">Step 2: Paste Raw JSON Output from ChatGPT Here</label>
                  <textarea
                    rows={6}
                    required
                    value={jsonPasteInput}
                    onChange={(e) => setJsonPasteInput(e.target.value)}
                    placeholder="Paste the JSON array output from ChatGPT here..."
                    className="w-full p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>

                {bulkError && (
                  <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-xs text-rose-300 font-semibold">
                    {bulkError}
                  </div>
                )}

                {bulkSuccessMsg && (
                  <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-xs text-emerald-300 font-semibold">
                    {bulkSuccessMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!jsonPasteInput.trim()}
                  className="w-full py-3.5 rounded-2xl glass-button text-xs font-bold text-white shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4 text-cyan-400" /> Validate & Bulk Save Questions to Database
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Single Question Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="glass-panel max-w-xl w-full rounded-3xl p-8 space-y-6 border border-indigo-500/40 shadow-2xl relative animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <FilePlus className="w-5 h-5 text-cyan-400" /> Add Custom Quiz Question
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddQuestionSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Question Text</label>
                <input
                  type="text"
                  required
                  value={newQuestionText}
                  onChange={(e) => setNewQuestionText(e.target.value)}
                  placeholder="e.g. What is the Laplace transform of t^2 e^{3t}?"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">LaTeX Formula (Optional)</label>
                <input
                  type="text"
                  value={newEquationLatex}
                  onChange={(e) => setNewEquationLatex(e.target.value)}
                  placeholder="e.g. \mathcal{L}\{t^2 e^{3t}\}"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 font-mono text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Option A</label>
                  <input
                    type="text"
                    required
                    value={newOptionA}
                    onChange={(e) => setNewOptionA(e.target.value)}
                    placeholder="Option A"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Option B</label>
                  <input
                    type="text"
                    required
                    value={newOptionB}
                    onChange={(e) => setNewOptionB(e.target.value)}
                    placeholder="Option B"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Option C</label>
                  <input
                    type="text"
                    required
                    value={newOptionC}
                    onChange={(e) => setNewOptionC(e.target.value)}
                    placeholder="Option C"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Option D</label>
                  <input
                    type="text"
                    required
                    value={newOptionD}
                    onChange={(e) => setNewOptionD(e.target.value)}
                    placeholder="Option D"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Correct Option</label>
                  <select
                    value={newCorrectOption}
                    onChange={(e) => setNewCorrectOption(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none"
                  >
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Category</label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="e.g. Shifting Theorems"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Explanation</label>
                <textarea
                  rows={2}
                  value={newExplanation}
                  onChange={(e) => setNewExplanation(e.target.value)}
                  placeholder="Explain step-by-step why the correct option is right..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl glass-button text-xs font-bold text-white shadow-xl flex items-center justify-center gap-2"
              >
                Save & Add Question to Database
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
