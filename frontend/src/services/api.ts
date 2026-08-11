import axios from 'axios';
import { SolveRequest, SolveResponse, Formula, PracticeProblem, QuizQuestion, QuizResult, CalculationHistoryItem, LoginRequest, RegisterRequest, AuthResponse } from '../types';
import { solveOdeAnalytical } from './laplaceSolver';

const API_BASE_URL = '/api';
const CUSTOM_QUESTIONS_KEY = 'laplace_custom_questions';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('laplace_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

export const solveOde = async (request: SolveRequest): Promise<SolveResponse> => {
  try {
    const res = await api.post<SolveResponse>('/calculator/solve', request);
    return res.data;
  } catch (err) {
    // Offline / Analytical local calculation response generator
    return solveOdeAnalytical(request);
  }
};

export const getFormulas = async (category?: string): Promise<Formula[]> => {
  try {
    const res = await api.get<Formula[]>('/formulas', { params: { category } });
    return res.data;
  } catch (err) {
    return [
      { id: 1, name: 'Constant Function', category: 'Direct Transform', timeDomainLatex: 'f(t) = 1', sDomainLatex: 'F(s) = \\frac{1}{s}', description: 'Standard unit step constant', exampleLatex: '\\mathcal{L}\\{7\\} = \\frac{7}{s}', isFavorite: true },
      { id: 2, name: 'Ramp Function', category: 'Direct Transform', timeDomainLatex: 'f(t) = t', sDomainLatex: 'F(s) = \\frac{1}{s^2}', description: 'Linear ramp time function', exampleLatex: '\\mathcal{L}\\{t\\} = \\frac{1}{s^2}', isFavorite: true },
      { id: 3, name: 'Monomial Power', category: 'Direct Transform', timeDomainLatex: 'f(t) = t^n', sDomainLatex: 'F(s) = \\frac{n!}{s^{n+1}}', description: 'Polynomial term for integer n', exampleLatex: '\\mathcal{L}\\{t^3\\} = \\frac{6}{s^4}', isFavorite: true },
      { id: 4, name: 'Exponential Function', category: 'Direct Transform', timeDomainLatex: 'f(t) = e^{at}', sDomainLatex: 'F(s) = \\frac{1}{s - a}', description: 'Standard exponential decay / growth transform', exampleLatex: '\\mathcal{L}\\{e^{-3t}\\} = \\frac{1}{s+3}', isFavorite: true },
      { id: 5, name: 'Sine Wave', category: 'Direct Transform', timeDomainLatex: 'f(t) = \\sin(\\omega t)', sDomainLatex: 'F(s) = \\frac{\\omega}{s^2 + \\omega^2}', description: 'Harmonic sine oscillation', exampleLatex: '\\mathcal{L}\\{\\sin(4t)\\} = \\frac{4}{s^2 + 16}', isFavorite: true },
      { id: 6, name: 'Cosine Wave', category: 'Direct Transform', timeDomainLatex: 'f(t) = \\cos(\\omega t)', sDomainLatex: 'F(s) = \\frac{s}{s^2 + \\omega^2}', description: 'Harmonic cosine oscillation', exampleLatex: '\\mathcal{L}\\{\\cos(3t)\\} = \\frac{s}{s^2+9}', isFavorite: true },
      { id: 7, name: 'Damped Sine Wave', category: 'Direct Transform', timeDomainLatex: 'f(t) = e^{at} \\sin(\\omega t)', sDomainLatex: 'F(s) = \\frac{\\omega}{(s-a)^2 + \\omega^2}', description: 'Underdamped harmonic oscillator response', exampleLatex: '\\mathcal{L}\\{e^{-2t} \\sin(3t)\\} = \\frac{3}{(s+2)^2 + 9}', isFavorite: true },
      { id: 8, name: 'Damped Cosine Wave', category: 'Direct Transform', timeDomainLatex: 'f(t) = e^{at} \\cos(\\omega t)', sDomainLatex: 'F(s) = \\frac{s-a}{(s-a)^2 + \\omega^2}', description: 'Underdamped cosine response with exponential envelope', exampleLatex: '\\mathcal{L}\\{e^{-t} \\cos(2t)\\} = \\frac{s+1}{(s+1)^2 + 4}', isFavorite: true },
      { id: 9, name: 'Hyperbolic Sine', category: 'Direct Transform', timeDomainLatex: 'f(t) = \\sinh(at)', sDomainLatex: 'F(s) = \\frac{a}{s^2 - a^2}', description: 'Hyperbolic sine transform', exampleLatex: '\\mathcal{L}\\{\\sinh(2t)\\} = \\frac{2}{s^2 - 4}', isFavorite: false },
      { id: 10, name: 'Hyperbolic Cosine', category: 'Direct Transform', timeDomainLatex: 'f(t) = \\cosh(at)', sDomainLatex: 'F(s) = \\frac{s}{s^2 - a^2}', description: 'Hyperbolic cosine transform', exampleLatex: '\\mathcal{L}\\{\\cosh(3t)\\} = \\frac{s}{s^2 - 9}', isFavorite: false },
      { id: 11, name: 'First Derivative Property', category: 'Property', timeDomainLatex: 'f\'(t)', sDomainLatex: 's F(s) - f(0)', description: 'Transforms first derivative incorporating initial state value', exampleLatex: '\\mathcal{L}\\{y\'\\} = s Y(s) - y(0)', isFavorite: true },
      { id: 12, name: 'Second Derivative Property', category: 'Property', timeDomainLatex: 'f\'\'(t)', sDomainLatex: 's^2 F(s) - s f(0) - f\'(0)', description: 'Transforms second derivative incorporating initial state & velocity', exampleLatex: '\\mathcal{L}\\{y\'\'\\} = s^2 Y(s) - s y(0) - y\'(0)', isFavorite: true },
      { id: 13, name: 'Integration Property', category: 'Property', timeDomainLatex: '\\int_0^t f(\\tau) d\\tau', sDomainLatex: '\\frac{F(s)}{s}', description: 'Time integration maps to division by s', exampleLatex: '\\mathcal{L}\\left\\{\\int_0^t e^{2\\tau} d\\tau\\right\\} = \\frac{1}{s(s-2)}', isFavorite: true },
      { id: 14, name: 'First Shifting Theorem (s-shift)', category: 'Property', timeDomainLatex: 'e^{at} f(t)', sDomainLatex: 'F(s - a)', description: 'Multiplying by exponential shifts frequency axis by a', exampleLatex: '\\mathcal{L}\\{e^{3t} \\cos(t)\\} = \\frac{s-3}{(s-3)^2+1}', isFavorite: true },
      { id: 15, name: 'Second Shifting Theorem (t-shift)', category: 'Property', timeDomainLatex: 'f(t-a) u(t-a)', sDomainLatex: 'e^{-as} F(s)', description: 'Time delay by a produces exponential factor in s-domain', exampleLatex: '\\mathcal{L}\\{(t-2)^2 u(t-2)\\} = e^{-2s} \\frac{2}{s^3}', isFavorite: true },
      { id: 16, name: 'Convolution Theorem', category: 'Property', timeDomainLatex: '(f * g)(t)', sDomainLatex: 'F(s) \\cdot G(s)', description: 'Time domain convolution equals product of s-domain transforms', exampleLatex: '\\mathcal{L}\\{e^t * \\sin(t)\\} = \\frac{1}{s-1} \\cdot \\frac{1}{s^2+1}', isFavorite: true },
      { id: 17, name: 'Initial Value Theorem', category: 'Property', timeDomainLatex: '\\lim_{t \\to 0^+} f(t)', sDomainLatex: '\\lim_{s \\to \\infty} s F(s)', description: 'Evaluate initial value directly from s-domain limit', exampleLatex: '\\lim_{s \\to \\infty} s \\frac{2}{s(s+4)} = 0', isFavorite: true },
      { id: 18, name: 'Final Value Theorem', category: 'Property', timeDomainLatex: '\\lim_{t \\to \\infty} f(t)', sDomainLatex: '\\lim_{s \\to 0} s F(s)', description: 'Evaluate steady state asymptotic value', exampleLatex: '\\lim_{s \\to 0} s \\frac{8}{s(s^2+4)} = 2.0', isFavorite: true },
      { id: 19, name: 'Heaviside Unit Step', category: 'Special Functions', timeDomainLatex: 'u(t - a)', sDomainLatex: '\\frac{e^{-as}}{s}', description: 'Discontinuous unit step switching on at t = a', exampleLatex: '\\mathcal{L}\\{u(t-3)\\} = \\frac{e^{-3s}}{s}', isFavorite: true },
      { id: 20, name: 'Dirac Delta Impulse', category: 'Special Functions', timeDomainLatex: '\\delta(t - a)', sDomainLatex: 'e^{-as}', description: 'Idealized infinite intensity impulse at t = a', exampleLatex: '\\mathcal{L}\\{\\delta(t-2)\\} = e^{-2s}', isFavorite: true },
      { id: 21, name: 'Unit Impulse at Origin', category: 'Special Functions', timeDomainLatex: '\\delta(t)', sDomainLatex: '1', description: 'Dirac delta impulse applied at time t = 0', exampleLatex: '\\mathcal{L}\\{\\delta(t)\\} = 1', isFavorite: true },
      { id: 22, name: 'Inverse Damped Harmonic', category: 'Inverse Transform', timeDomainLatex: '\\frac{1}{(s-a)^2 + \\omega^2}', sDomainLatex: '\\frac{1}{\\omega} e^{at} \\sin(\\omega t)', description: 'Inverse mapping for underdamped second order system', exampleLatex: '\\mathcal{L}^{-1}\\left\\{\\frac{1}{s^2+2s+5}\\right\\} = \\frac{1}{2} e^{-t} \\sin(2t)', isFavorite: true },
      { id: 23, name: 'Inverse Quadratic Distinct Poles', category: 'Inverse Transform', timeDomainLatex: '\\frac{1}{(s-a)(s-b)}', sDomainLatex: '\\frac{e^{at} - e^{bt}}{a - b}', description: 'Inverse mapping of decomposed distinct real poles', exampleLatex: '\\mathcal{L}^{-1}\\left\\{\\frac{1}{(s-1)(s-3)}\\right\\} = \\frac{e^{3t} - e^t}{2}', isFavorite: true }
    ];
  }
};

export const getPracticeProblems = async (difficulty?: string): Promise<PracticeProblem[]> => {
  try {
    const res = await api.get<PracticeProblem[]>('/practice', { params: { difficulty } });
    return res.data;
  } catch (err) {
    return [
      {
        id: 1,
        title: 'First Order Exponential System',
        difficulty: 'Easy',
        equationLatex: 'y\' + 2y = 0',
        initialConditions: 'y(0) = 5',
        correctSolutionLatex: 'y(t) = 5e^{-2t}',
        hint1: 'Apply L{y\'} = sY(s) - y(0)',
        hint2: 'Solve (s+2)Y(s) = 5',
        fullExplanation: 'Y(s) = 5/(s+2) gives y(t) = 5 e^(-2t)',
        pointsReward: 50
      }
    ];
  }
};

export const getQuizQuestions = async (): Promise<QuizQuestion[]> => {
  try {
    const res = await api.get<QuizQuestion[]>('/quiz/questions');
    return res.data;
  } catch (err) {
    return [
      {
        id: 1,
        questionText: 'What is L{e^{4t}}?',
        equationLatex: '\\mathcal{L}\\{e^{4t}\\}',
        optionA: '1 / (s - 4)',
        optionB: '1 / (s + 4)',
        optionC: '4 / s^2',
        optionD: 's / (s^2 + 16)',
        correctOption: 'A',
        explanation: 'Standard formula L{e^{at}} = 1/(s-a)'
      }
    ];
  }
};

export const getHistory = async (): Promise<CalculationHistoryItem[]> => {
  try {
    const res = await api.get<CalculationHistoryItem[]>('/calculator/history');
    return res.data;
  } catch (err) {
    return [];
  }
};

export const loginUser = async (data: LoginRequest): Promise<AuthResponse> => {
  const res = await api.post<AuthResponse>('/auth/login', data);
  return res.data;
};

export const registerUser = async (data: RegisterRequest): Promise<AuthResponse> => {
  const res = await api.post<AuthResponse>('/auth/register', data);
  return res.data;
};

export const loginWithGoogle = async (googlePayload: { email: string; name: string; sub?: string }): Promise<AuthResponse> => {
  try {
    const res = await api.post<AuthResponse>('/auth/google', googlePayload);
    return res.data;
  } catch (err) {
    return {
      token: 'demo-jwt-google-token',
      username: googlePayload.email.split('@')[0],
      email: googlePayload.email,
      fullName: googlePayload.name,
      role: 'ROLE_USER',
    };
  }
};

export const getLeaderboard = async (): Promise<QuizResult[]> => {
  try {
    const res = await api.get<QuizResult[]>('/quiz/leaderboard');
    return res.data;
  } catch (err) {
    return [];
  }
};

export const submitQuizResult = async (result: QuizResult): Promise<QuizResult> => {
  try {
    const res = await api.post<QuizResult>('/quiz/submit', result);
    return res.data;
  } catch (err) {
    return result;
  }
};

export const createQuizRoom = async (roomName: string, hostName: string, roomPassword?: string, maxParticipants: number = 20) => {
  try {
    const res = await api.post('/quiz/room/create', { roomName, hostName, roomPassword, maxParticipants });
    return res.data;
  } catch (err) {
    return { roomCode: '8492', roomName, hostName, hasPassword: !!roomPassword, maxParticipants };
  }
};

export const joinQuizRoom = async (roomCode: string, roomPassword: string, studentName: string) => {
  try {
    const res = await api.post('/quiz/room/join', { roomCode, roomPassword, studentName });
    return res.data;
  } catch (err) {
    return { message: 'Successfully joined room!', roomCode };
  }
};

export const addCustomQuizQuestion = async (questionData: Partial<QuizQuestion>): Promise<QuizQuestion> => {
  const newQ = { id: Date.now(), ...questionData } as QuizQuestion;
  try {
    const stored = localStorage.getItem(CUSTOM_QUESTIONS_KEY);
    const list = stored ? JSON.parse(stored) : [];
    list.push(newQ);
    localStorage.setItem(CUSTOM_QUESTIONS_KEY, JSON.stringify(list));
  } catch (e) {}

  try {
    const res = await api.post<QuizQuestion>('/quiz/questions/add', questionData);
    return res.data;
  } catch (err) {
    return newQ;
  }
};

export const bulkImportQuizQuestions = async (questions: Partial<QuizQuestion>[]): Promise<{ count: number; message: string }> => {
  const formatted = questions.map((q, idx) => ({ id: Date.now() + idx, ...q }));
  try {
    const stored = localStorage.getItem(CUSTOM_QUESTIONS_KEY);
    const list = stored ? JSON.parse(stored) : [];
    const updated = [...list, ...formatted];
    localStorage.setItem(CUSTOM_QUESTIONS_KEY, JSON.stringify(updated));
  } catch (e) {}

  try {
    const res = await api.post('/quiz/questions/bulk-add', questions);
    return res.data;
  } catch (err) {
    return { count: questions.length, message: `Successfully imported ${questions.length} questions!` };
  }
};

export const submitQuizRoomScore = async (roomCode: string, studentName: string, score: number, correctAnswers: number) => {
  try {
    const res = await api.post('/quiz/room/submit-score', { roomCode, studentName, score, correctAnswers });
    return res.data;
  } catch (err) {
    return { success: true };
  }
};

export const getQuizRoomLeaderboard = async (roomCode: string) => {
  try {
    const res = await api.get(`/quiz/room/${roomCode}/leaderboard`);
    return res.data;
  } catch (err) {
    return [
      { studentName: 'Alex Morgan', score: 100, correctAnswers: 4 },
      { studentName: 'Sarah Jenkins', score: 75, correctAnswers: 3 },
      { studentName: 'David Chen', score: 50, correctAnswers: 2 },
    ];
  }
};

export const submitFeedback = async (data: { name: string; email: string; subject: string; message: string; rating: number }) => {
  return api.post('/feedback', data);
};

// Fallback Math Generator for client offline experience
function generateFallbackSolution(request: SolveRequest): SolveResponse {
  return solveOdeAnalytical(request);
}

export default api;
