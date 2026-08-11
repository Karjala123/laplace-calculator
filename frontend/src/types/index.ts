export interface User {
  username: string;
  email: string;
  role: 'ROLE_USER' | 'ROLE_ADMIN';
  fullName?: string;
  college?: string;
  course?: string;
  token?: string;
}

export interface LoginRequest {
  username: string;
  password?: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password?: string;
  fullName?: string;
  college?: string;
  course?: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  email: string;
  role: string;
  fullName?: string;
}

export interface StepDetail {
  stepNumber: number;
  stepTitle: string;
  latex: string;
  explanation: string;
  propertyUsed?: string;
}

export interface SolveResponse {
  originalEquation: string;
  initialConditionsLatex: string;
  finalSolutionLatex: string;
  yAlgebraicLatex: string;
  initialValueTheoremResult?: string;
  finalValueTheoremResult?: string;
  steps: StepDetail[];
  plotPoints?: {
    t: number[];
    y: number[];
  };
  aiExplanation?: string;
}

export interface SolveRequest {
  equation: string;
  y0?: number;
  dy0?: number;
  d2y0?: number;
  variable?: string;
}

export interface Formula {
  id: number;
  name: string;
  category: string;
  timeDomainLatex: string;
  sDomainLatex?: string;
  sdomainLatex?: string;
  description: string;
  exampleLatex: string;
  isFavorite: boolean;
}

export interface PracticeProblem {
  id: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  equationLatex: string;
  initialConditions: string;
  correctSolutionLatex: string;
  hint1: string;
  hint2: string;
  fullExplanation: string;
  pointsReward: number;
}

export interface QuizQuestion {
  id: number;
  questionText: string;
  equationLatex?: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: string;
  explanation?: string;
  category?: string;
}

export interface QuizResult {
  id?: number;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  timeSpentSeconds: number;
  category?: string;
  user?: User;
  completedAt?: string;
}

export interface CalculationHistoryItem {
  id: number;
  equation: string;
  initialConditions: string;
  latexSolution: string;
  orderOfOde: number;
  favorite: boolean;
  createdAt: string;
}
