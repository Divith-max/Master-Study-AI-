/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { 
  Sparkles, 
  Search, 
  MessageSquare, 
  HelpCircle, 
  Layers,
  FileText, 
  Calculator, 
  AlignLeft, 
  Calendar, 
  Flame, 
  TrendingUp, 
  CheckCircle2, 
  BookOpen, 
  ArrowRight, 
  Clock, 
  Award, 
  Zap,
  Play,
  Languages,
  ChevronRight
} from 'lucide-react';
import { 
  UserProfile, 
  UserSettings, 
  Subject, 
  ActiveTab, 
  UserStats, 
  ChatSession, 
  QuizResult, 
  GeneratedNotes 
} from '../types';
import { DailyStudyTipCard } from './DailyStudyTipCard';

interface HomeDashboardProps {
  user: UserProfile;
  settings: UserSettings;
  subjects: Subject[];
  stats: UserStats;
  recentSessions: ChatSession[];
  recentQuizzes: QuizResult[];
  recentNotes: GeneratedNotes[];
  onSelectTab: (tab: ActiveTab) => void;
  onQuickAsk: (prompt: string, subject?: string) => void;
  onSelectSubject: (subject: Subject) => void;
  onClaimStreak?: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  user,
  settings,
  subjects,
  stats,
  recentSessions,
  recentQuizzes,
  recentNotes,
  onSelectTab,
  onQuickAsk,
  onSelectSubject,
  onClaimStreak,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const safeStats = {
    totalQuestionsAsked: stats?.totalQuestionsAsked ?? 0,
    totalQuizzesTaken: stats?.totalQuizzesTaken ?? 0,
    totalStudyMinutes: stats?.totalStudyMinutes ?? 0,
    topicsMastered: stats?.topicsMastered ?? 0,
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    onQuickAsk(searchQuery);
    setSearchQuery('');
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const quickPrompts = [
    { label: "Explain Newton's Laws with examples", subject: "Physics" },
    { label: "How to balance Chemical Equations?", subject: "Chemistry" },
    { label: "Solve Quadratic Formula with step-by-step example", subject: "Mathematics" },
    { label: "Difference between Mitosis and Meiosis", subject: "Biology" },
    { label: "Electromagnetic Spectrum and Waves", subject: "Physics" },
  ];

  const quickTools = [
    {
      id: 'chat' as ActiveTab,
      title: 'Ask a Question',
      desc: 'ChatGPT-style teacher for step-by-step doubt clearing',
      icon: MessageSquare,
      color: 'from-blue-600 to-indigo-600',
      iconColor: 'text-blue-500',
      bgLight: 'bg-blue-50 dark:bg-blue-950/40',
      tag: 'Interactive'
    },
    {
      id: 'tutor' as ActiveTab,
      title: 'Explain a Topic',
      desc: 'Deep AI Tutor with concepts, real-life examples & pitfalls',
      icon: Sparkles,
      color: 'from-amber-500 to-orange-600',
      iconColor: 'text-amber-500',
      bgLight: 'bg-amber-50 dark:bg-amber-950/40',
      tag: 'Comprehensive'
    },
    {
      id: 'flashcards' as ActiveTab,
      title: 'Active Recall Cards',
      desc: 'Flip 3D flashcards, rate confidence & master definitions/formulas',
      icon: Layers,
      color: 'from-amber-500 to-orange-600',
      iconColor: 'text-amber-500',
      bgLight: 'bg-amber-50 dark:bg-amber-950/40',
      tag: 'Spaced Recall'
    },
    {
      id: 'quiz' as ActiveTab,
      title: 'Generate Quiz',
      desc: 'Custom MCQ test with instant score & explanations',
      icon: HelpCircle,
      color: 'from-emerald-500 to-teal-600',
      iconColor: 'text-emerald-500',
      bgLight: 'bg-emerald-50 dark:bg-emerald-950/40',
      tag: 'Active Recall'
    },
    {
      id: 'notes' as ActiveTab,
      title: 'Make Notes',
      desc: 'Exam revision sheets, definitions, formulas & expected Qs',
      icon: FileText,
      color: 'from-purple-600 to-pink-600',
      iconColor: 'text-purple-500',
      bgLight: 'bg-purple-50 dark:bg-purple-950/40',
      tag: 'High Yield'
    },
    {
      id: 'solver' as ActiveTab,
      title: 'Solve a Problem',
      desc: 'Step-by-step Math & Science calculations & proofs',
      icon: Calculator,
      color: 'from-rose-500 to-red-600',
      iconColor: 'text-rose-500',
      bgLight: 'bg-rose-50 dark:bg-rose-950/40',
      tag: 'Step-by-Step'
    },
    {
      id: 'summarizer' as ActiveTab,
      title: 'Summarize Text',
      desc: 'Turn textbook chapters into key points & 1-min takeaways',
      icon: AlignLeft,
      color: 'from-teal-500 to-emerald-600',
      iconColor: 'text-teal-500',
      bgLight: 'bg-teal-50 dark:bg-teal-950/40',
      tag: 'Fast Recall'
    },
    {
      id: 'planner' as ActiveTab,
      title: 'Study Plan',
      desc: 'Personalized exam schedule with Pomodoro intervals',
      icon: Calendar,
      color: 'from-indigo-600 to-violet-700',
      iconColor: 'text-indigo-500',
      bgLight: 'bg-indigo-50 dark:bg-indigo-950/40',
      tag: 'Time Table'
    }
  ];

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      
      {/* 1. HERO WELCOME BANNER & STREAK */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white p-6 sm:p-8 shadow-xl shadow-blue-500/10">
        
        {/* Background decorative glowing circles */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-1/3 -top-12 w-48 h-48 bg-purple-400/20 rounded-full blur-xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold tracking-wide border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Smart AI Learning Assistant • {user.grade}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight font-display">
              {getGreeting()}, {user.name.split(' ')[0]}! 🚀
            </h1>

            <p className="text-sm sm:text-base text-blue-100/90 max-w-2xl leading-relaxed">
              What are we mastering today? Ask questions, explore step-by-step solutions, generate practice quizzes, or create structured revision notes.
            </p>

            {/* Quick Ask Form */}
            <form onSubmit={handleSearchSubmit} className="pt-2">
              <div className="relative flex items-center max-w-2xl">
                <Search className="absolute left-4 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ask any question, topic, or paste a problem..."
                  className="w-full pl-12 pr-28 py-3.5 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-400/50 transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold rounded-xl hover:opacity-90 transition-opacity flex items-center gap-1 shadow cursor-pointer"
                >
                  <span>Ask AI</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>

            {/* Quick Prompt Chips */}
            <div className="flex items-center gap-2 pt-1 overflow-x-auto pb-1 no-scrollbar">
              <span className="text-[11px] font-semibold text-blue-200 uppercase tracking-wider shrink-0">
                Trending:
              </span>
              {quickPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => onQuickAsk(p.label, p.subject)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-blue-50 text-xs font-medium backdrop-blur-sm border border-white/10 transition-colors shrink-0 whitespace-nowrap"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Streak & Daily Goal Card */}
          <div className="lg:col-span-4 bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-400/20 text-amber-300">
                  <Flame className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold leading-none">{user.streakDays} Days</div>
                  <div className="text-xs text-blue-100 font-medium">Daily Study Streak</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {onClaimStreak && (
                  <button
                    onClick={onClaimStreak}
                    className="text-xs font-extrabold text-amber-900 bg-amber-300 hover:bg-amber-200 px-3 py-1.5 rounded-xl transition-all shadow-md flex items-center gap-1 hover:scale-105"
                    title="Claim Streak Milestone & Fire Confetti"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Claim Streak</span>
                  </button>
                )}
                <button
                  onClick={() => onSelectTab('progress')}
                  className="text-xs font-bold text-white bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-xl transition-colors"
                >
                  Goals
                </button>
              </div>
            </div>

            <div className="space-y-1.5 pt-1 border-t border-white/10">
              <div className="flex justify-between text-xs text-blue-100">
                <span>Today's Study Target</span>
                <span className="font-bold">{Math.round((safeStats.totalStudyMinutes / 60) * 10) / 10} / {user?.studyGoalHoursPerDay || 2} hrs</span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/20 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-amber-300 to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (safeStats.totalStudyMinutes / ((user?.studyGoalHoursPerDay || 2) * 60)) * 100)}%` }}
                />
              </div>
            </div>

            <div className="text-[11px] text-blue-200/90 italic flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>"Consistency is the secret to scoring top ranks in exams."</span>
            </div>
          </div>

        </div>
      </div>

      {/* 2. DID YOU KNOW? DAILY STUDY TIP (EVIDENCE-BASED LEARNING SCIENCE) */}
      <DailyStudyTipCard 
        user={user}
        onSelectTab={onSelectTab}
        onQuickAsk={onQuickAsk}
      />

      {/* 3. QUICK ACTIONS (7 CORE AI STUDY TOOLS) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white">
              AI Study Tools
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select a specialized assistant tool for your study task
            </p>
          </div>
          <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 hidden sm:inline">
            7 Specialized Modules
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {quickTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                onClick={() => onSelectTab(tool.id)}
                className="relative text-left p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-blue-500/50 dark:hover:border-blue-500/50 hover:shadow-lg transition-all duration-200 group cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`p-2.5 rounded-xl ${tool.bgLight} ${tool.iconColor} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                    {tool.tag}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center justify-between">
                  <span>{tool.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-blue-500" />
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed line-clamp-2">
                  {tool.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. TODAY'S STUDY METRICS BAR */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {safeStats.totalQuestionsAsked}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Questions Solved</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {safeStats.totalQuizzesTaken}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Quizzes Completed</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {safeStats.totalStudyMinutes} <span className="text-xs font-normal">min</span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Time Studied</div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {safeStats.topicsMastered}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Topics Mastered</div>
          </div>
        </div>
      </div>

      {/* 4. SUBJECTS OVERVIEW */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white">
              My Subjects
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select a subject for targeted questions, revision notes and topic quizzes
            </p>
          </div>
          <button
            onClick={() => onSelectTab('subjects')}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            <span>View All Subjects</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
          {subjects.slice(0, 6).map((sub) => {
            const percent = Math.round((sub.completedTopics / sub.topicsCount) * 100);
            return (
              <div
                key={sub.id}
                onClick={() => onSelectSubject(sub)}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-blue-500/40 hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`px-2.5 py-1 rounded-xl font-extrabold text-xs bg-gradient-to-r ${sub.color} text-white shadow-sm`}>
                      {sub.code}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {sub.name}
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {percent}%
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mb-3">
                  {sub.description}
                </p>

                {/* Progress bar */}
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-2">
                  <div 
                    className={`h-full rounded-full bg-gradient-to-r ${sub.color}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{sub.completedTopics} of {sub.topicsCount} chapters completed</span>
                  <span className="font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform flex items-center">
                    Study <ChevronRight className="w-3 h-3 ml-0.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. RECENT STUDY ACTIVITY & REVISION CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* Recent Chat / Questions Asked */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Questions & Discussions</h3>
            </div>
            <button
              onClick={() => onSelectTab('chat')}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Open Chat
            </button>
          </div>

          <div className="space-y-2">
            {recentSessions.length > 0 ? (
              recentSessions.slice(0, 3).map((s) => {
                const lastMsg = s.messages[s.messages.length - 1];
                return (
                  <div
                    key={s.id}
                    onClick={() => onSelectTab('chat')}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 border border-slate-100 dark:border-slate-800 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white mb-1">
                      <span className="truncate max-w-[220px]">{s.title}</span>
                      <span className="text-[10px] text-slate-400 font-normal">{new Date(s.updatedAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {lastMsg ? lastMsg.text.replace(/###|##|#|\*\*|\*/g, '').slice(0, 80) + '...' : 'Open to continue studying'}
                    </p>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-6 text-xs text-slate-400">
                No questions asked yet. Try asking your first question!
              </div>
            )}
          </div>
        </div>

        {/* Recent Quizzes / High Scores */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Quiz Results</h3>
            </div>
            <button
              onClick={() => onSelectTab('quiz')}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Take New Quiz
            </button>
          </div>

          <div className="space-y-2">
            {recentQuizzes.length > 0 ? (
              recentQuizzes.slice(0, 3).map((q) => (
                <div
                  key={q.id}
                  onClick={() => onSelectTab('quiz')}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 border border-slate-100 dark:border-slate-800 transition-colors cursor-pointer flex items-center justify-between"
                >
                  <div className="min-w-0 pr-3">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{q.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {q.subject} • {q.score}/{q.totalQuestions} Correct
                    </div>
                  </div>
                  <div className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                    q.percentage >= 80 
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : q.percentage >= 50
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  }`}>
                    {q.percentage}%
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-center space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ready to test your knowledge? Generate an AI quiz on any topic!
                </p>
                <button
                  onClick={() => onSelectTab('quiz')}
                  className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors"
                >
                  Start Quick Quiz
                </button>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
