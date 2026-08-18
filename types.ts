/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export type LanguageMode = 'en' | 'te' | 'bilingual';

export type AIResponseStyle = 'simple' | 'in-depth' | 'exam' | 'socratic';

export type GradeLevel = 
  | 'Class 6'
  | 'Class 7'
  | 'Class 8'
  | 'Class 9'
  | 'Class 10 (SSC / CBSE / ICSE)'
  | 'Class 11 (Intermediate / +1)'
  | 'Class 12 (Intermediate / +2)'
  | 'Undergraduate / College'
  | 'Competitive Exams (JEE / NEET / EAMCET / UPSC)';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  grade: GradeLevel;
  avatarUrl?: string;
  targetExam?: string;
  studyGoalHoursPerDay: number;
  streakDays: number;
  lastActiveDate: string;
  joinedDate: string;
  preferredLanguage: LanguageMode;
  responseStyle: AIResponseStyle;
  isGuest: boolean;
}

export interface UserSettings {
  darkMode: boolean;
  language: LanguageMode;
  responseStyle: AIResponseStyle;
  soundEffects: boolean;
  studyReminders: boolean;
  autoSaveNotes: boolean;
  highContrast: boolean;
  focusMode?: boolean;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  icon: string;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
  topicsCount: number;
  completedTopics: number;
  gradeLevel?: string;
  isCustom?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  subject?: string;
  language?: LanguageMode;
  followUps?: string[];
  isError?: boolean;
  category?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  subjectId?: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export type ActiveTab = 
  | 'home'
  | 'tutor'
  | 'chat'
  | 'quiz'
  | 'flashcards'
  | 'notes'
  | 'summarizer'
  | 'solver'
  | 'planner'
  | 'subjects'
  | 'progress'
  | 'profile'
  | 'settings';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  conceptHint?: string;
}

export interface QuizData {
  id: string;
  title: string;
  subject: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Exam-Level';
  language: LanguageMode;
  questions: QuizQuestion[];
  createdAt: string;
}

export interface QuizResult {
  id: string;
  quizId: string;
  title: string;
  subject: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  timeSpentSeconds: number;
  userAnswers: (number | null)[];
  date: string;
  weakTopics?: string[];
}

export interface GeneratedNotes {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  style: 'revision' | 'detailed' | 'formulas' | 'definitions' | 'top_questions';
  language: LanguageMode;
  createdAt: string;
  content: {
    summary: string;
    coreConcepts: { heading: string; details: string }[];
    definitions?: { term: string; meaning: string }[];
    formulas?: { name: string; formula: string; explanation: string }[];
    keyPoints: string[];
    commonMistakes?: string[];
    examQuestions?: { question: string; answerHint: string; marks?: string }[];
  };
}

export interface SummaryResult {
  id: string;
  title: string;
  originalWordCount: number;
  summaryWordCount: number;
  overview: string;
  keyPoints: string[];
  keyBulletPoints?: string[];
  importantTerms: { term: string; definition?: string; meaning?: string }[];
  oneMinuteTakeaway: string;
  expectedExamQuestions?: string[];
  language: LanguageMode;
  createdAt: string;
}

export interface ProblemStep {
  stepNumber: number;
  title: string;
  explanation: string;
  mathExpression?: string;
}

export interface ProblemSolution {
  id: string;
  problem: string;
  subject: string;
  topic?: string;
  language: LanguageMode;
  givenData: string[];
  conceptApplied: string;
  steps: ProblemStep[];
  finalAnswer: string;
  verificationTip: string;
  pitfallsToAvoid: string[];
  createdAt: string;
}

export interface PlanTask {
  id: string;
  title: string;
  subject: string;
  durationMinutes: number;
  completed: boolean;
  type: 'concept' | 'practice' | 'revision' | 'quiz';
}

export interface StudyDaySchedule {
  dayNumber: number;
  dateStr: string;
  dayName: string;
  focusSubject: string;
  dailyGoal: string;
  tasks: PlanTask[];
}

export interface StudyPlan {
  id: string;
  title: string;
  examName: string;
  examDate: string;
  dailyHours: number;
  subjects: string[];
  totalDays: number;
  schedules: StudyDaySchedule[];
  createdAt: string;
}

export interface TutorExplanation {
  topic: string;
  subject: string;
  gradeLevel: string;
  language: LanguageMode;
  simpleOverview: string;
  coreConcepts: { title: string; explanation: string; example?: string }[];
  realWorldExamples: string[];
  keyPointsToRemember: string[];
  commonMistakes: { mistake: string; correction: string }[];
  practiceQuestions: { question: string; hint: string; answer: string }[];
}

export interface UserStats {
  totalQuestionsAsked: number;
  totalQuizzesTaken: number;
  totalQuizScoreSum: number;
  totalStudyMinutes: number;
  topicsMastered: number;
  notesGenerated: number;
  problemsSolved: number;
  streakDays: number;
  lastActiveDate: string;
  dailyActivity: { [dateStr: string]: { questions: number; minutes: number; quizzes: number } };
}

export type BadgeCategory = 'streak' | 'questions' | 'quiz' | 'focus' | 'mastery' | 'notes' | 'solver';
export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'diamond';

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: BadgeCategory;
  tier: BadgeTier;
  targetValue: number;
  currentValue: number;
  isUnlocked: boolean;
  unlockedAt?: string;
  xpReward: number;
  unit: string;
}

export type CardConfidenceLevel = 'again' | 'hard' | 'good' | 'easy';

export interface Flashcard {
  id: string;
  front: string; // Question, Term, or Challenge prompt
  back: string; // Answer, Explanation, or Formula breakdown
  hint?: string;
  conceptTag?: string;
  confidence?: CardConfidenceLevel;
  lastReviewed?: string;
  reviewCount: number;
  isStarred?: boolean;
}

export interface FlashcardDeck {
  id: string;
  title: string;
  subject: string;
  topic: string;
  description?: string;
  focusType?: 'concepts' | 'definitions' | 'formulas' | 'exam_qa' | 'rapid_recall';
  language: LanguageMode;
  cards: Flashcard[];
  createdAt: string;
  updatedAt: string;
  color?: string;
  masteryPercentage?: number;
}

export interface AchievementNotification {
  id: string;
  type: 'streak' | 'quiz' | 'badge' | 'flashcard' | 'level';
  title: string;
  subtitle: string;
  description?: string;
  icon?: string;
  xpAwarded?: number;
  streakDays?: number;
  tier?: BadgeTier;
  createdAt: number;
}

export type LearningScienceCategory = 
  | 'Memory & Retention'
  | 'Focus & Time'
  | 'Active Learning'
  | 'Exam Strategy'
  | 'Deep Comprehension'
  | 'Cognitive Science';

export interface DailyStudyTip {
  id: string;
  techniqueName: string;
  englishName?: string;
  category: LearningScienceCategory;
  didYouKnowHook: string; // The eye-opening fact / "Did you know?" insight
  scientificBasis: string; // Evidence-based research/psychological explanation
  actionSteps: string[]; // 2-3 step actionable guide
  concreteExample: string; // Clear subject-based example
  keyTakeaway: string; // Short 1-sentence punchy summary
  suggestedTab: ActiveTab; // 'tutor' | 'flashcards' | 'quiz' | 'notes' | 'planner' | 'summarizer' | 'solver'
  suggestedPrompt?: string; // Pre-filled prompt to try with AI
  date?: string; // YYYY-MM-DD
  isSaved?: boolean;
}



