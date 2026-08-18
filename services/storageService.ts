/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { 
  UserProfile, 
  UserSettings, 
  Subject, 
  ChatSession, 
  QuizResult, 
  GeneratedNotes, 
  StudyPlan, 
  UserStats, 
  LanguageMode, 
  AIResponseStyle,
  GradeLevel,
  FlashcardDeck,
  Flashcard,
  CardConfidenceLevel
} from '../types';

const STORAGE_KEYS = {
  USER_PROFILE: 'master_study_user_profile',
  USER_SETTINGS: 'master_study_user_settings',
  SUBJECTS: 'master_study_subjects',
  CHAT_SESSIONS: 'master_study_chat_sessions',
  ACTIVE_SESSION_ID: 'master_study_active_session_id',
  QUIZ_RESULTS: 'master_study_quiz_results',
  SAVED_NOTES: 'master_study_saved_notes',
  STUDY_PLANS: 'master_study_study_plans',
  USER_STATS: 'master_study_user_stats',
  FLASHCARD_DECKS: 'master_study_flashcard_decks',
};

// Default Subjects with modern color themes
export const DEFAULT_SUBJECTS: Subject[] = [
  {
    id: 'math',
    name: 'Mathematics',
    code: 'MATH',
    icon: 'Calculator',
    color: 'from-blue-600 to-indigo-600',
    bgColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    borderColor: 'border-blue-500/30',
    description: 'Algebra, Geometry, Trigonometry, Calculus & Arithmetic',
    topicsCount: 24,
    completedTopics: 8,
  },
  {
    id: 'physics',
    name: 'Physics',
    code: 'PHY',
    icon: 'Atom',
    color: 'from-cyan-500 to-blue-600',
    bgColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    borderColor: 'border-cyan-500/30',
    description: 'Mechanics, Optics, Thermodynamics, Electricity & Magnetism',
    topicsCount: 20,
    completedTopics: 6,
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    code: 'CHEM',
    icon: 'FlaskConical',
    color: 'from-purple-600 to-pink-600',
    bgColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    borderColor: 'border-purple-500/30',
    description: 'Organic, Inorganic, Physical Chemistry & Periodic Table',
    topicsCount: 18,
    completedTopics: 5,
  },
  {
    id: 'biology',
    name: 'Biology',
    code: 'BIO',
    icon: 'Dna',
    color: 'from-emerald-500 to-teal-600',
    bgColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    borderColor: 'border-emerald-500/30',
    description: 'Botany, Zoology, Human Physiology, Genetics & Ecology',
    topicsCount: 22,
    completedTopics: 9,
  },
  {
    id: 'english',
    name: 'English',
    code: 'ENG',
    icon: 'BookOpen',
    color: 'from-amber-500 to-orange-600',
    bgColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    borderColor: 'border-amber-500/30',
    description: 'Grammar, Reading Comprehension, Essays, Vocabulary & Literature',
    topicsCount: 18,
    completedTopics: 8,
  },
  {
    id: 'social',
    name: 'Social Studies & History',
    code: 'SOC',
    icon: 'Globe2',
    color: 'from-rose-500 to-red-600',
    bgColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    borderColor: 'border-rose-500/30',
    description: 'World History, Geography, Civics, Political Systems & Economics',
    topicsCount: 20,
    completedTopics: 6,
  },
  {
    id: 'cs',
    name: 'Computer Science',
    code: 'CS',
    icon: 'Code2',
    color: 'from-violet-600 to-indigo-700',
    bgColor: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    borderColor: 'border-violet-500/30',
    description: 'Python, Java, Web Development, Data Structures & Algorithms',
    topicsCount: 26,
    completedTopics: 12,
  },
  {
    id: 'gk',
    name: 'General Knowledge',
    code: 'GK',
    icon: 'FileText',
    color: 'from-teal-500 to-emerald-600',
    bgColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    borderColor: 'border-teal-500/30',
    description: 'Current Affairs, World Geography, Science Discoveries & Governance',
    topicsCount: 30,
    completedTopics: 10,
  }
];

export const DEFAULT_USER: UserProfile = {
  id: 'usr_student_1',
  name: 'Gopi Krishna',
  email: 'student@masterstudy.ai',
  grade: 'Class 10 (SSC / CBSE / ICSE)',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  targetExam: 'Board Exams 2025 & Olympiad',
  studyGoalHoursPerDay: 3,
  streakDays: 5,
  lastActiveDate: new Date().toISOString().split('T')[0],
  joinedDate: 'January 2025',
  preferredLanguage: 'en',
  responseStyle: 'simple',
  isGuest: false,
};

export const DEFAULT_SETTINGS: UserSettings = {
  darkMode: true,
  language: 'en',
  responseStyle: 'simple',
  soundEffects: true,
  studyReminders: true,
  autoSaveNotes: true,
  highContrast: false,
  focusMode: false,
};

export const DEFAULT_QUIZ_RESULTS: QuizResult[] = [
  {
    id: 'quiz_res_1',
    quizId: 'quiz_phy_laws',
    title: 'Newtonian Mechanics & Force Laws',
    subject: 'Physics',
    score: 4,
    totalQuestions: 5,
    percentage: 80,
    timeSpentSeconds: 140,
    userAnswers: [1, 2, 0, 3, 2],
    date: new Date(Date.now() - 1 * 86400000).toISOString(),
    weakTopics: ['Limiting Friction']
  },
  {
    id: 'quiz_res_2',
    quizId: 'quiz_math_quad',
    title: 'Quadratic Equations & Roots',
    subject: 'Mathematics',
    score: 5,
    totalQuestions: 5,
    percentage: 100,
    timeSpentSeconds: 125,
    userAnswers: [0, 1, 2, 3, 0],
    date: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: 'quiz_res_3',
    quizId: 'quiz_chem_periodic',
    title: 'Periodic Table & Chemical Bonding',
    subject: 'Chemistry',
    score: 3,
    totalQuestions: 5,
    percentage: 60,
    timeSpentSeconds: 180,
    userAnswers: [2, 1, 0, 0, 1],
    date: new Date(Date.now() - 3 * 86400000).toISOString(),
    weakTopics: ['Electronegativity Trends', 'Hybridization']
  },
  {
    id: 'quiz_res_4',
    quizId: 'quiz_bio_cell',
    title: 'Cellular Respiration & Photosynthesis',
    subject: 'Biology',
    score: 4,
    totalQuestions: 5,
    percentage: 80,
    timeSpentSeconds: 110,
    userAnswers: [1, 0, 3, 2, 2],
    date: new Date(Date.now() - 3 * 86400000).toISOString(),
    weakTopics: ['Calvin Cycle Stroma Steps']
  },
  {
    id: 'quiz_res_5',
    quizId: 'quiz_cs_algo',
    title: 'Data Structures & Algorithms',
    subject: 'Computer Science',
    score: 5,
    totalQuestions: 5,
    percentage: 100,
    timeSpentSeconds: 95,
    userAnswers: [0, 2, 1, 3, 1],
    date: new Date(Date.now() - 4 * 86400000).toISOString()
  },
  {
    id: 'quiz_res_6',
    quizId: 'quiz_eng_grammar',
    title: 'Active/Passive Voice & Tenses',
    subject: 'English',
    score: 4,
    totalQuestions: 5,
    percentage: 80,
    timeSpentSeconds: 90,
    userAnswers: [1, 1, 2, 0, 3],
    date: new Date(Date.now() - 5 * 86400000).toISOString()
  },
  {
    id: 'quiz_res_7',
    quizId: 'quiz_eng_lit',
    title: 'Literary Devices, Figurative Language & Poetry',
    subject: 'English',
    score: 5,
    totalQuestions: 5,
    percentage: 100,
    timeSpentSeconds: 110,
    userAnswers: [0, 1, 3, 2, 1],
    date: new Date(Date.now() - 6 * 86400000).toISOString()
  },
  {
    id: 'quiz_res_8',
    quizId: 'quiz_gk_history',
    title: 'World History, Civics & Constitution',
    subject: 'General Knowledge',
    score: 4,
    totalQuestions: 5,
    percentage: 80,
    timeSpentSeconds: 85,
    userAnswers: [0, 3, 1, 2, 0],
    date: new Date(Date.now() - 7 * 86400000).toISOString()
  }
];

export const DEFAULT_STATS: UserStats = {
  totalQuestionsAsked: 42,
  totalQuizzesTaken: 14,
  totalQuizScoreSum: 118,
  totalStudyMinutes: 385,
  topicsMastered: 18,
  notesGenerated: 9,
  problemsSolved: 24,
  streakDays: 5,
  lastActiveDate: new Date().toISOString().split('T')[0],
  dailyActivity: {
    [new Date(Date.now() - 4 * 86400000).toISOString().split('T')[0]]: { questions: 8, minutes: 60, quizzes: 2 },
    [new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0]]: { questions: 12, minutes: 75, quizzes: 3 },
    [new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0]]: { questions: 6, minutes: 45, quizzes: 1 },
    [new Date(Date.now() - 1 * 86400000).toISOString().split('T')[0]]: { questions: 9, minutes: 90, quizzes: 4 },
    [new Date().toISOString().split('T')[0]]: { questions: 7, minutes: 115, quizzes: 4 },
  }
};

// STORAGE SERVICE FUNCTIONS
export const StorageService = {
  getUserProfile(): UserProfile {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      return data ? JSON.parse(data) : DEFAULT_USER;
    } catch {
      return DEFAULT_USER;
    }
  },

  saveUserProfile(profile: UserProfile): void {
    try {
      localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
    } catch (e) {
      console.error('Failed to save profile', e);
    }
  },

  getUserSettings(): UserSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER_SETTINGS);
      return data ? JSON.parse(data) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveUserSettings(settings: UserSettings): void {
    try {
      localStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  },

  getSubjects(): Subject[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
      return data ? JSON.parse(data) : DEFAULT_SUBJECTS;
    } catch {
      return DEFAULT_SUBJECTS;
    }
  },

  saveSubjects(subjects: Subject[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
    } catch (e) {
      console.error('Failed to save subjects', e);
    }
  },

  addCustomSubject(subject: Partial<Subject>): Subject[] {
    const subjects = this.getSubjects();
    const newSub: Subject = {
      id: 'sub_' + Date.now(),
      name: subject.name || 'New Subject',
      code: (subject.name || 'SUB').substring(0, 4).toUpperCase(),
      icon: subject.icon || 'BookOpen',
      color: subject.color || 'from-indigo-500 to-purple-600',
      bgColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
      borderColor: 'border-indigo-500/30',
      description: subject.description || 'Custom Subject',
      topicsCount: subject.topicsCount || 10,
      completedTopics: 0,
      isCustom: true,
    };
    const updated = [...subjects, newSub];
    this.saveSubjects(updated);
    return updated;
  },

  getChatSessions(): ChatSession[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CHAT_SESSIONS);
      if (data) return JSON.parse(data);
      // Return initial welcoming session
      const initialSession: ChatSession = {
        id: 'session_welcome',
        title: 'Welcome to Master Study AI 👋',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [
          {
            id: 'msg_welcome',
            role: 'model',
            text: `### 🎓 Welcome to Master Study AI!

I am your dedicated **AI Study Assistant & Personalized Tutor**. I'm here to help you:
- 💡 **Understand difficult concepts** in Mathematics, Physics, Chemistry, Biology, Computer Science, English & Social Studies
- 📖 **Study with clear, intuitive, step-by-step explanations**
- 📝 **Generate high-scoring revision notes, formula cheat sheets, and flashcards**
- 🎯 **Create interactive quizzes** to test your exam readiness
- ⚡ **Solve complex numerical problems** with step-by-step mathematical derivations

What would you like to learn or practice today? Feel free to ask any question or pick a quick topic below!`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            followUps: [
              "Explain Newton's Laws of Motion with real-world examples",
              "How to solve Quadratic Equations step-by-step?",
              "What is Photosynthesis and the Calvin Cycle?",
              "Give me a 5-question science quiz"
            ]
          }
        ]
      };
      return [initialSession];
    } catch {
      return [];
    }
  },

  saveChatSessions(sessions: ChatSession[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CHAT_SESSIONS, JSON.stringify(sessions));
    } catch (e) {
      console.error('Failed to save chat sessions', e);
    }
  },

  getQuizResults(): QuizResult[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.QUIZ_RESULTS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.QUIZ_RESULTS, JSON.stringify(DEFAULT_QUIZ_RESULTS));
        return DEFAULT_QUIZ_RESULTS;
      }
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_QUIZ_RESULTS;
    } catch {
      return DEFAULT_QUIZ_RESULTS;
    }
  },

  saveQuizResult(result: QuizResult): QuizResult[] {
    try {
      const existing = this.getQuizResults();
      const updated = [result, ...existing];
      localStorage.setItem(STORAGE_KEYS.QUIZ_RESULTS, JSON.stringify(updated));
      
      // Update stats
      const stats = this.getUserStats();
      stats.totalQuizzesTaken += 1;
      stats.totalQuizScoreSum += result.score;
      this.saveUserStats(stats);
      return updated;
    } catch (e) {
      console.error('Failed to save quiz result', e);
      return this.getQuizResults();
    }
  },

  getSavedNotes(): GeneratedNotes[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SAVED_NOTES);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveNote(note: GeneratedNotes): GeneratedNotes[] {
    try {
      const existing = this.getSavedNotes();
      const filtered = existing.filter(n => n.id !== note.id);
      const updated = [note, ...filtered];
      localStorage.setItem(STORAGE_KEYS.SAVED_NOTES, JSON.stringify(updated));
      
      const stats = this.getUserStats();
      stats.notesGenerated += 1;
      this.saveUserStats(stats);
      return updated;
    } catch (e) {
      console.error('Failed to save note', e);
      return this.getSavedNotes();
    }
  },

  deleteNote(noteId: string): GeneratedNotes[] {
    try {
      const existing = this.getSavedNotes();
      const updated = existing.filter(n => n.id !== noteId);
      localStorage.setItem(STORAGE_KEYS.SAVED_NOTES, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Failed to delete note', e);
      return this.getSavedNotes();
    }
  },

  getStudyPlans(): StudyPlan[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.STUDY_PLANS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveStudyPlan(plan: StudyPlan): StudyPlan[] {
    try {
      const existing = this.getStudyPlans();
      const filtered = existing.filter(p => p.id !== plan.id);
      const updated = [plan, ...filtered];
      localStorage.setItem(STORAGE_KEYS.STUDY_PLANS, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Failed to save study plan', e);
      return this.getStudyPlans();
    }
  },

  getUserStats(): UserStats {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER_STATS);
      if (!data) return { ...DEFAULT_STATS, dailyActivity: { ...DEFAULT_STATS.dailyActivity } };
      const parsed = JSON.parse(data);
      return {
        ...DEFAULT_STATS,
        ...(parsed || {}),
        dailyActivity: {
          ...DEFAULT_STATS.dailyActivity,
          ...(parsed?.dailyActivity || {})
        }
      };
    } catch {
      return { ...DEFAULT_STATS, dailyActivity: { ...DEFAULT_STATS.dailyActivity } };
    }
  },

  saveUserStats(stats: UserStats): void {
    try {
      localStorage.setItem(STORAGE_KEYS.USER_STATS, JSON.stringify(stats));
    } catch (e) {
      console.error('Failed to save user stats', e);
    }
  },

  recordStudyTime(minutes: number): UserStats {
    const stats = this.getUserStats();
    stats.totalStudyMinutes = (stats.totalStudyMinutes || 0) + minutes;
    const today = new Date().toISOString().split('T')[0];
    if (!stats.dailyActivity) {
      stats.dailyActivity = {};
    }
    if (!stats.dailyActivity[today]) {
      stats.dailyActivity[today] = { questions: 0, minutes: 0, quizzes: 0 };
    }
    stats.dailyActivity[today].minutes = (stats.dailyActivity[today].minutes || 0) + minutes;
    this.saveUserStats(stats);
    return stats;
  },

  recordQuestionAsked(): UserStats {
    const stats = this.getUserStats();
    stats.totalQuestionsAsked = (stats.totalQuestionsAsked || 0) + 1;
    const today = new Date().toISOString().split('T')[0];
    if (!stats.dailyActivity) {
      stats.dailyActivity = {};
    }
    if (!stats.dailyActivity[today]) {
      stats.dailyActivity[today] = { questions: 0, minutes: 0, quizzes: 0 };
    }
    stats.dailyActivity[today].questions = (stats.dailyActivity[today].questions || 0) + 1;
    this.saveUserStats(stats);
    return stats;
  },

  clearAllData(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.CHAT_SESSIONS);
      localStorage.removeItem(STORAGE_KEYS.QUIZ_RESULTS);
      localStorage.removeItem(STORAGE_KEYS.SAVED_NOTES);
      localStorage.removeItem(STORAGE_KEYS.STUDY_PLANS);
      localStorage.removeItem(STORAGE_KEYS.FLASHCARD_DECKS);
      localStorage.removeItem(STORAGE_KEYS.USER_STATS);
      localStorage.setItem(STORAGE_KEYS.USER_STATS, JSON.stringify(DEFAULT_STATS));
    } catch (e) {
      console.error('Failed to clear data', e);
    }
  }
};

// Default Pre-built Flashcard Decks for Immediate Active Recall Practice
export const DEFAULT_FLASHCARD_DECKS: FlashcardDeck[] = [
  {
    id: 'deck_physics_laws',
    title: "Newton's Laws & Force Mechanics",
    subject: "Physics",
    topic: "Laws of Motion & Inertia",
    description: "High-yield active recall flashcards on Newton's 3 laws, momentum, and friction equations.",
    focusType: "formulas",
    language: "en",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    color: "from-cyan-500 to-blue-600",
    cards: [
      {
        id: "fc_phy_1",
        front: "State Newton's First Law of Motion and what property of matter it defines.",
        back: "Newton's 1st Law states that an object continues in its state of rest or uniform motion in a straight line unless acted upon by an external net force.\n\nKey Property: It defines **Inertia** (mass is the measure of inertia).",
        hint: "Also known as the Law of Inertia.",
        conceptTag: "Inertia",
        confidence: "good",
        reviewCount: 1
      },
      {
        id: "fc_phy_2",
        front: "What is the formula for Newton's Second Law and what does it relate?",
        back: "$$\\vec{F} = m \\cdot \\vec{a} = \\frac{d\\vec{p}}{dt}$$\n\nForce equals mass multiplied by acceleration, which is the time rate of change of linear momentum ($p = mv$).\n\nSI Unit of Force: Newton ($1\\text{ N} = 1\\text{ kg}\\cdot\\text{m/s}^2$).",
        hint: "Relates Force, Mass, and Acceleration.",
        conceptTag: "Force & Momentum",
        confidence: "good",
        reviewCount: 1
      },
      {
        id: "fc_phy_3",
        front: "Why do action and reaction forces in Newton's Third Law NOT cancel each other out?",
        back: "Action and reaction forces act on **two different bodies**, never on the same body.\n\nExample: When you push the wall, you exert force on the wall, and the wall exerts an equal and opposite force on your hand.",
        hint: "Think about which object experiences each force.",
        conceptTag: "Action-Reaction",
        confidence: "hard",
        reviewCount: 1
      },
      {
        id: "fc_phy_4",
        front: "What is the relationship between Static Friction ($f_s$), Kinetic Friction ($f_k$), and Limiting Friction ($f_L$)?",
        back: "$$f_s \\le f_L = \\mu_s N$$\n$$f_k = \\mu_k N$$\n\nLimiting friction is the maximum static friction before motion begins. Kinetic friction is slightly less than limiting friction ($\\mu_k < \\mu_s$).",
        hint: "Static friction is self-adjusting up to limiting friction.",
        conceptTag: "Friction",
        confidence: "again",
        reviewCount: 1
      },
      {
        id: "fc_phy_5",
        front: "State the Law of Conservation of Linear Momentum and its key condition.",
        back: "The total linear momentum of an isolated system remains constant if the **net external force** acting on the system is zero ($F_{\\text{ext}} = 0$).\n\n$$m_1 u_1 + m_2 u_2 = m_1 v_1 + m_2 v_2$$",
        hint: "Condition: Zero net external force.",
        conceptTag: "Conservation Laws",
        confidence: "easy",
        reviewCount: 1
      }
    ]
  },
  {
    id: 'deck_math_quadratic',
    title: "Quadratic Equations & Trigonometric Identities",
    subject: "Mathematics",
    topic: "Quadratic Formula & Trig Basics",
    description: "Core formulas, nature of roots, and Pythagorean trig identities.",
    focusType: "formulas",
    language: "en",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    color: "from-blue-600 to-indigo-600",
    cards: [
      {
        id: "fc_math_1",
        front: "Write the Quadratic Formula for roots of $ax^2 + bx + c = 0$ ($a \\neq 0$).",
        back: "$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$\n\nDiscriminant: $D = b^2 - 4ac$.",
        hint: "Starts with -b plus or minus square root.",
        conceptTag: "Roots Formula",
        confidence: "easy",
        reviewCount: 1
      },
      {
        id: "fc_math_2",
        front: "Explain the Nature of Roots based on the Discriminant $D = b^2 - 4ac$.",
        back: "1. **$D > 0$**: Two distinct real roots.\n2. **$D = 0$**: Two equal and real roots ($x = -b/2a$).\n3. **$D < 0$**: No real roots (two complex conjugate roots).",
        hint: "Check if D is positive, zero, or negative.",
        conceptTag: "Discriminant",
        confidence: "good",
        reviewCount: 1
      },
      {
        id: "fc_math_3",
        front: "What are the relationships for Sum of Roots ($\\alpha + \\beta$) and Product of Roots ($\\alpha \\cdot \\beta$)?",
        back: "$$\\alpha + \\beta = -\\frac{b}{a}$$\n$$\\alpha \\cdot \\beta = \\frac{c}{a}$$\n\nQuadratic equation from roots: $x^2 - (\\alpha + \\beta)x + (\\alpha \\beta) = 0$.",
        hint: "Sum is -b/a, Product is c/a.",
        conceptTag: "Vieta's Formulas",
        confidence: "good",
        reviewCount: 1
      },
      {
        id: "fc_math_4",
        front: "List the 3 fundamental Pythagorean Trigonometric Identities.",
        back: "1. $$\\sin^2\\theta + \\cos^2\\theta = 1$$\n2. $$1 + \\tan^2\\theta = \\sec^2\\theta \\iff \\sec^2\\theta - \\tan^2\\theta = 1$$\n3. $$1 + \\cot^2\\theta = \\csc^2\\theta \\iff \\csc^2\\theta - \\cot^2\\theta = 1$$",
        hint: "Involves sin/cos, sec/tan, and csc/cot squared.",
        conceptTag: "Trigonometry",
        confidence: "good",
        reviewCount: 1
      }
    ]
  },
  {
    id: 'deck_bio_cell',
    title: "Cell Organelles & Photosynthesis",
    subject: "Biology",
    topic: "Cell Structure & Bioenergetics",
    description: "Active recall for ATP generation, thylakoid reactions, and organelle roles.",
    focusType: "concepts",
    language: "en",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    color: "from-emerald-500 to-teal-600",
    cards: [
      {
        id: "fc_bio_1",
        front: "Why is Mitochondria known as the 'Powerhouse of the Cell'?",
        back: "Mitochondria performs cellular respiration and produces **ATP (Adenosine Triphosphate)**, the universal cellular energy currency.\n\nIts inner folded membrane (**Cristae**) significantly increases surface area for ATP synthase enzymes.",
        hint: "Synthesizes cellular energy currency ATP.",
        conceptTag: "Organelles",
        confidence: "easy",
        reviewCount: 1
      },
      {
        id: "fc_bio_2",
        front: "Where do Light-dependent and Light-independent (Calvin Cycle) reactions occur in a Chloroplast?",
        back: "1. **Light Reactions**: Occur in the **Thylakoid membranes / Grana** (generates ATP & NADPH using absorbed sunlight).\n2. **Dark / Calvin Cycle**: Occurs in the fluid **Stroma** (fixes $CO_2$ into Glucose).",
        hint: "Grana vs Stroma.",
        conceptTag: "Photosynthesis",
        confidence: "hard",
        reviewCount: 1
      },
      {
        id: "fc_bio_3",
        front: "What is the overall balanced chemical equation for Photosynthesis?",
        back: "$$6\\text{CO}_2 + 12\\text{H}_2\\text{O} \\xrightarrow[\\text{Chlorophyll}]{\\text{Sunlight}} \\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 + 6\\text{H}_2\\text{O}$$\n\nOxygen ($O_2$) released originates from the photolysis (splitting) of water ($H_2O$), not from carbon dioxide!",
        hint: "Carbon dioxide + Water -> Glucose + Oxygen + Water.",
        conceptTag: "Bioenergetics",
        confidence: "good",
        reviewCount: 1
      }
    ]
  },
  {
    id: 'deck_eng_grammar',
    title: "Grammar, Figures of Speech & Literary Devices",
    subject: "English",
    topic: "Metaphors, Active/Passive Voice & Clauses",
    description: "Master essential grammatical structures, literary analysis, and vocabulary.",
    focusType: "definitions",
    language: "en",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    color: "from-amber-500 to-orange-600",
    cards: [
      {
        id: "fc_eng_1",
        front: "What is the difference between a Simile and a Metaphor?",
        back: "1. **Simile**: Directly compares two different things using connective words like *'like'* or *'as'* (e.g., *'He is as brave as a lion'*).\n2. **Metaphor**: States that one thing is another without using 'like' or 'as' (e.g., *'Time is a thief'*).",
        hint: "One uses 'like/as', the other makes a direct equation.",
        conceptTag: "Figures of Speech",
        confidence: "good",
        reviewCount: 1
      },
      {
        id: "fc_eng_2",
        front: "How do you convert an Active Voice sentence to Passive Voice?",
        back: "1. The **object** of the active sentence becomes the **subject** in the passive sentence.\n2. Use the appropriate form of the auxiliary verb **'to be'** + the **past participle (V3)** of the main verb.\n3. The original subject is placed after the preposition **'by'**.\n\n*Active:* 'Alexander Fleming discovered penicillin.'\n*Passive:* 'Penicillin was discovered by Alexander Fleming.'",
        hint: "Object becomes subject + auxiliary 'be' + past participle (V3).",
        conceptTag: "Grammar",
        confidence: "good",
        reviewCount: 1
      },
      {
        id: "fc_eng_3",
        front: "What is an Oxford Comma and why is it used?",
        back: "The **Oxford Comma** (or serial comma) is placed immediately before the coordinating conjunction (usually *'and'* or *'or'*) in a list of three or more items.\n\n*Example:* 'I love my parents, Lady Gaga, and Humpty Dumpty.' (Prevents ambiguity and misinterpretation).",
        hint: "The comma before the final conjunction in a series.",
        conceptTag: "Punctuation",
        confidence: "easy",
        reviewCount: 1
      }
    ]
  }
];

// Named Exports for Direct Component Import
export const getUserProfile = (): UserProfile => StorageService.getUserProfile();
export const saveUserProfile = (profile: UserProfile): void => StorageService.saveUserProfile(profile);
export const getUserSettings = (): UserSettings => StorageService.getUserSettings();
export const saveUserSettings = (settings: UserSettings): void => StorageService.saveUserSettings(settings);
export const getSubjects = (): Subject[] => StorageService.getSubjects();
export const saveSubjects = (subjects: Subject[]): void => StorageService.saveSubjects(subjects);
export const getUserStats = (): UserStats => StorageService.getUserStats();
export const saveUserStats = (stats: UserStats): void => StorageService.saveUserStats(stats);
export const getChatSessions = (): ChatSession[] => StorageService.getChatSessions();
export const saveChatSessions = (sessions: ChatSession[]): void => StorageService.saveChatSessions(sessions);
export const getQuizResults = (): QuizResult[] => StorageService.getQuizResults();
export const saveQuizResult = (result: QuizResult): QuizResult[] => StorageService.saveQuizResult(result);
export const getSavedNotes = (): GeneratedNotes[] => StorageService.getSavedNotes();
export const saveNotesList = (notes: GeneratedNotes[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.SAVED_NOTES, JSON.stringify(notes));
  } catch (e) {
    console.error('Failed to save notes list', e);
  }
};
export const deleteSavedNote = (id: string): GeneratedNotes[] => StorageService.deleteNote(id);
export const getStudyPlan = (): StudyPlan | null => {
  const plans = StorageService.getStudyPlans();
  return plans.length > 0 ? plans[0] : null;
};
export const saveStudyPlan = (plan: StudyPlan): StudyPlan[] => StorageService.saveStudyPlan(plan);
export const recordQuestionAsked = (): UserStats => StorageService.recordQuestionAsked();
export const recordQuizCompleted = (score: number, total: number): UserStats => {
  const stats = StorageService.getUserStats();
  stats.totalQuizzesTaken = (stats.totalQuizzesTaken || 0) + 1;
  stats.totalQuizScoreSum = (stats.totalQuizScoreSum || 0) + score;
  const today = new Date().toISOString().split('T')[0];
  if (!stats.dailyActivity) {
    stats.dailyActivity = {};
  }
  if (!stats.dailyActivity[today]) {
    stats.dailyActivity[today] = { questions: 0, minutes: 0, quizzes: 0 };
  }
  stats.dailyActivity[today].quizzes = (stats.dailyActivity[today].quizzes || 0) + 1;
  StorageService.saveUserStats(stats);
  return stats;
};
export const recordStudyMinutes = (minutes: number): UserStats => StorageService.recordStudyTime(minutes);
export const resetAllData = (): void => StorageService.clearAllData();

// Flashcards Deck Storage Methods
export const getFlashcardDecks = (): FlashcardDeck[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FLASHCARD_DECKS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.FLASHCARD_DECKS, JSON.stringify(DEFAULT_FLASHCARD_DECKS));
      return DEFAULT_FLASHCARD_DECKS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_FLASHCARD_DECKS;
  } catch (e) {
    console.error('Failed to load flashcard decks', e);
    return DEFAULT_FLASHCARD_DECKS;
  }
};

export const saveFlashcardDecks = (decks: FlashcardDeck[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.FLASHCARD_DECKS, JSON.stringify(decks));
  } catch (e) {
    console.error('Failed to save flashcard decks', e);
  }
};

export const saveSingleFlashcardDeck = (deck: FlashcardDeck): FlashcardDeck[] => {
  const currentDecks = getFlashcardDecks();
  const existingIdx = currentDecks.findIndex(d => d.id === deck.id);
  let updatedDecks: FlashcardDeck[];
  if (existingIdx >= 0) {
    updatedDecks = currentDecks.map(d => d.id === deck.id ? { ...deck, updatedAt: new Date().toISOString() } : d);
  } else {
    updatedDecks = [deck, ...currentDecks];
  }
  saveFlashcardDecks(updatedDecks);
  return updatedDecks;
};

export const deleteSingleFlashcardDeck = (deckId: string): FlashcardDeck[] => {
  const currentDecks = getFlashcardDecks();
  const updatedDecks = currentDecks.filter(d => d.id !== deckId);
  saveFlashcardDecks(updatedDecks);
  return updatedDecks;
};

export const updateFlashcardConfidence = (
  deckId: string,
  cardId: string,
  confidence: CardConfidenceLevel
): FlashcardDeck[] => {
  const currentDecks = getFlashcardDecks();
  const updatedDecks = currentDecks.map(deck => {
    if (deck.id !== deckId) return deck;
    const updatedCards = deck.cards.map(card => {
      if (card.id !== cardId) return card;
      return {
        ...card,
        confidence,
        reviewCount: (card.reviewCount || 0) + 1,
        lastReviewed: new Date().toISOString()
      };
    });

    // Calculate deck mastery percentage
    const goodOrEasyCount = updatedCards.filter(c => c.confidence === 'good' || c.confidence === 'easy').length;
    const masteryPercentage = Math.round((goodOrEasyCount / updatedCards.length) * 100);

    return {
      ...deck,
      cards: updatedCards,
      masteryPercentage,
      updatedAt: new Date().toISOString()
    };
  });

  saveFlashcardDecks(updatedDecks);
  return updatedDecks;
};


