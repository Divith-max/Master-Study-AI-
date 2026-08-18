/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useMemo } from 'react';
import { 
  Award, 
  Flame, 
  MessageSquare, 
  HelpCircle, 
  Clock, 
  BookOpen, 
  Sparkles, 
  Zap, 
  CheckCircle2, 
  Lock, 
  Unlock, 
  Target, 
  GraduationCap, 
  Star, 
  Trophy, 
  Search, 
  FileText, 
  Filter, 
  Check,
  X,
  Share2,
  ChevronRight
} from 'lucide-react';
import { UserProfile, UserStats, AchievementBadge, BadgeCategory, BadgeTier } from '../types';
import { fireCelebrationConfetti, playRewardSound } from '../services/gamificationService';

interface AchievementsProps {
  user: UserProfile;
  stats: UserStats;
  compact?: boolean;
}

export const Achievements: React.FC<AchievementsProps> = ({
  user,
  stats,
  compact = false
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBadge, setSelectedBadge] = useState<AchievementBadge | null>(null);

  // Compute the comprehensive list of badges dynamically based on user and stats
  const allBadges: AchievementBadge[] = useMemo(() => {
    const streak = user?.streakDays || 0;
    const questions = stats?.totalQuestionsAsked || 0;
    const quizzes = stats?.totalQuizzesTaken || 0;
    const minutes = stats?.totalStudyMinutes || 0;
    const topics = stats?.topicsMastered || 0;
    const notes = stats?.notesGenerated || 0;
    const problems = stats?.problemsSolved || 0;

    const list: AchievementBadge[] = [
      // 1. STREAK BADGES
      {
        id: 'streak_1',
        title: 'First Step',
        description: 'Complete your first day of active study on Master Study AI.',
        icon: 'Flame',
        category: 'streak',
        tier: 'bronze',
        targetValue: 1,
        currentValue: streak,
        isUnlocked: streak >= 1,
        xpReward: 50,
        unit: 'days'
      },
      {
        id: 'streak_3',
        title: 'Consistent Learner',
        description: 'Maintain a 3-day continuous daily study streak.',
        icon: 'Flame',
        category: 'streak',
        tier: 'bronze',
        targetValue: 3,
        currentValue: streak,
        isUnlocked: streak >= 3,
        xpReward: 100,
        unit: 'days'
      },
      {
        id: 'streak_7',
        title: '7-Day Study Streak',
        description: 'Unlock 1 full uninterrupted week of focused daily learning.',
        icon: 'Flame',
        category: 'streak',
        tier: 'silver',
        targetValue: 7,
        currentValue: streak,
        isUnlocked: streak >= 7,
        xpReward: 250,
        unit: 'days'
      },
      {
        id: 'streak_14',
        title: 'Fortnight Champion',
        description: 'Achieve a 14-day dedicated study streak across subjects.',
        icon: 'Flame',
        category: 'streak',
        tier: 'gold',
        targetValue: 14,
        currentValue: streak,
        isUnlocked: streak >= 14,
        xpReward: 500,
        unit: 'days'
      },
      {
        id: 'streak_30',
        title: 'Monthly Master',
        description: 'Unstoppable! Maintain a remarkable 30-day continuous study habit.',
        icon: 'Flame',
        category: 'streak',
        tier: 'diamond',
        targetValue: 30,
        currentValue: streak,
        isUnlocked: streak >= 30,
        xpReward: 1000,
        unit: 'days'
      },

      // 2. DOUBTS & QUESTIONS BADGES
      {
        id: 'q_1',
        title: 'First Inquiry',
        description: 'Ask your first academic question to the AI Teacher.',
        icon: 'MessageSquare',
        category: 'questions',
        tier: 'bronze',
        targetValue: 1,
        currentValue: questions,
        isUnlocked: questions >= 1,
        xpReward: 25,
        unit: 'questions'
      },
      {
        id: 'q_10',
        title: 'Curious Mind',
        description: 'Ask and clarify 10 academic doubts across your syllabus.',
        icon: 'MessageSquare',
        category: 'questions',
        tier: 'bronze',
        targetValue: 10,
        currentValue: questions,
        isUnlocked: questions >= 10,
        xpReward: 100,
        unit: 'questions'
      },
      {
        id: 'q_25',
        title: 'Knowledge Explorer',
        description: 'Solve 25 concept questions with deep AI explanations.',
        icon: 'MessageSquare',
        category: 'questions',
        tier: 'silver',
        targetValue: 25,
        currentValue: questions,
        isUnlocked: questions >= 25,
        xpReward: 250,
        unit: 'questions'
      },
      {
        id: 'q_100',
        title: '100 Questions Answered',
        description: 'Master 100 questions and doubts with detailed step-by-step guidance.',
        icon: 'MessageSquare',
        category: 'questions',
        tier: 'gold',
        targetValue: 100,
        currentValue: questions,
        isUnlocked: questions >= 100,
        xpReward: 600,
        unit: 'questions'
      },
      {
        id: 'q_250',
        title: 'Scholar Inquirer Supreme',
        description: 'Ask 250 in-depth academic questions with high curiosity.',
        icon: 'MessageSquare',
        category: 'questions',
        tier: 'diamond',
        targetValue: 250,
        currentValue: questions,
        isUnlocked: questions >= 250,
        xpReward: 1500,
        unit: 'questions'
      },

      // 3. QUIZZES & PRACTICE BADGES
      {
        id: 'quiz_1',
        title: 'Quiz Novice',
        description: 'Complete your first practice MCQ quiz test.',
        icon: 'HelpCircle',
        category: 'quiz',
        tier: 'bronze',
        targetValue: 1,
        currentValue: quizzes,
        isUnlocked: quizzes >= 1,
        xpReward: 50,
        unit: 'quizzes'
      },
      {
        id: 'quiz_5',
        title: 'Test Tackler',
        description: 'Complete 5 subject practice test sessions.',
        icon: 'HelpCircle',
        category: 'quiz',
        tier: 'silver',
        targetValue: 5,
        currentValue: quizzes,
        isUnlocked: quizzes >= 5,
        xpReward: 150,
        unit: 'quizzes'
      },
      {
        id: 'quiz_15',
        title: 'Exam Contender',
        description: 'Complete 15 quizzes to test exam readiness.',
        icon: 'HelpCircle',
        category: 'quiz',
        tier: 'gold',
        targetValue: 15,
        currentValue: quizzes,
        isUnlocked: quizzes >= 15,
        xpReward: 450,
        unit: 'quizzes'
      },
      {
        id: 'quiz_30',
        title: 'Quiz Grandmaster',
        description: 'Complete 30 practice exams to achieve flawless retention.',
        icon: 'HelpCircle',
        category: 'quiz',
        tier: 'diamond',
        targetValue: 30,
        currentValue: quizzes,
        isUnlocked: quizzes >= 30,
        xpReward: 1000,
        unit: 'quizzes'
      },

      // 4. FOCUS & TIME BADGES
      {
        id: 'focus_25',
        title: 'Focus Initiate',
        description: 'Complete at least 25 minutes of uninterrupted study timer session.',
        icon: 'Clock',
        category: 'focus',
        tier: 'bronze',
        targetValue: 25,
        currentValue: minutes,
        isUnlocked: minutes >= 25,
        xpReward: 50,
        unit: 'mins'
      },
      {
        id: 'focus_60',
        title: 'Hour of Power',
        description: 'Accumulate 60 minutes (1 Hour) of active study time.',
        icon: 'Clock',
        category: 'focus',
        tier: 'silver',
        targetValue: 60,
        currentValue: minutes,
        isUnlocked: minutes >= 60,
        xpReward: 150,
        unit: 'mins'
      },
      {
        id: 'focus_300',
        title: 'Deep Work Devotee',
        description: 'Log 300 minutes (5 Hours) of productive study focus.',
        icon: 'Clock',
        category: 'focus',
        tier: 'gold',
        targetValue: 300,
        currentValue: minutes,
        isUnlocked: minutes >= 300,
        xpReward: 450,
        unit: 'mins'
      },
      {
        id: 'focus_600',
        title: 'Centurion Scholar',
        description: 'Log 600 minutes (10 Hours) of total focused study time.',
        icon: 'Clock',
        category: 'focus',
        tier: 'diamond',
        targetValue: 600,
        currentValue: minutes,
        isUnlocked: minutes >= 600,
        xpReward: 1000,
        unit: 'mins'
      },

      // 5. MASTERY & NOTES BADGES
      {
        id: 'mastery_1',
        title: 'Topic Master',
        description: 'Master all concepts in at least 1 syllabus topic chapter.',
        icon: 'BookOpen',
        category: 'mastery',
        tier: 'bronze',
        targetValue: 1,
        currentValue: topics,
        isUnlocked: topics >= 1,
        xpReward: 75,
        unit: 'topics'
      },
      {
        id: 'mastery_5',
        title: 'Syllabus Conqueror',
        description: 'Master 5 complete syllabus chapters with distinction.',
        icon: 'BookOpen',
        category: 'mastery',
        tier: 'gold',
        targetValue: 5,
        currentValue: topics,
        isUnlocked: topics >= 5,
        xpReward: 300,
        unit: 'topics'
      },
      {
        id: 'notes_3',
        title: 'Revision Architect',
        description: 'Generate 3 high-yield formula & revision study sheets.',
        icon: 'FileText',
        category: 'notes',
        tier: 'silver',
        targetValue: 3,
        currentValue: notes,
        isUnlocked: notes >= 3,
        xpReward: 120,
        unit: 'notes'
      },
      {
        id: 'solver_3',
        title: 'Problem Buster',
        description: 'Solve 3 complex numerical or theoretical problems step-by-step.',
        icon: 'Zap',
        category: 'solver',
        tier: 'gold',
        targetValue: 3,
        currentValue: problems,
        isUnlocked: problems >= 3,
        xpReward: 150,
        unit: 'problems'
      }
    ];

    return list;
  }, [user, stats]);

  // Calculate user XP and Level
  const unlockedBadges = useMemo(() => allBadges.filter(b => b.isUnlocked), [allBadges]);
  const totalEarnedXP = useMemo(() => {
    const baseXP = unlockedBadges.reduce((acc, b) => acc + b.xpReward, 0);
    // Add bonus XP for minutes and questions
    const activityBonus = (stats.totalStudyMinutes * 2) + (stats.totalQuestionsAsked * 5);
    return baseXP + activityBonus;
  }, [unlockedBadges, stats]);

  // Level computation: 1 Level per 400 XP
  const scholarLevel = Math.max(1, Math.floor(totalEarnedXP / 400) + 1);
  const xpIntoCurrentLevel = totalEarnedXP % 400;
  const levelProgressPercent = Math.min(100, Math.round((xpIntoCurrentLevel / 400) * 100));

  const levelTitles: { [lvl: number]: string } = {
    1: 'Novice Learner',
    2: 'Curious Scholar',
    3: 'Academic Explorer',
    4: 'Focused Polymath',
    5: 'Master Scholar',
    6: 'Distinguished Fellow',
    7: 'Grand Laureate'
  };

  const currentLevelTitle = levelTitles[scholarLevel] || `Level ${scholarLevel} Master`;

  // Filtering badges
  const filteredBadges = useMemo(() => {
    return allBadges.filter(b => {
      // Category filter
      if (selectedCategory !== 'all' && b.category !== selectedCategory) {
        return false;
      }
      // Status filter
      if (statusFilter === 'unlocked' && !b.isUnlocked) return false;
      if (statusFilter === 'locked' && b.isUnlocked) return false;
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = b.title.toLowerCase().includes(q);
        const matchDesc = b.description.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc) return false;
      }
      return true;
    });
  }, [allBadges, selectedCategory, statusFilter, searchQuery]);

  const handleBadgeClick = (badge: AchievementBadge) => {
    setSelectedBadge(badge);
    if (badge.isUnlocked) {
      fireCelebrationConfetti('badge');
      playRewardSound('achievement');
    }
  };

  const getTierStyles = (tier: BadgeTier) => {
    switch (tier) {
      case 'diamond':
        return {
          pill: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
          badgeGradient: 'from-cyan-500 via-indigo-500 to-purple-600',
          cardGlow: 'hover:border-cyan-400 dark:hover:border-cyan-500',
          label: 'Diamond Tier'
        };
      case 'gold':
        return {
          pill: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
          badgeGradient: 'from-amber-500 to-yellow-600',
          cardGlow: 'hover:border-amber-400 dark:hover:border-amber-500',
          label: 'Gold Tier'
        };
      case 'silver':
        return {
          pill: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-400/30',
          badgeGradient: 'from-slate-400 to-slate-600',
          cardGlow: 'hover:border-slate-400 dark:hover:border-slate-500',
          label: 'Silver Tier'
        };
      case 'bronze':
      default:
        return {
          pill: 'bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/30',
          badgeGradient: 'from-orange-500 to-amber-700',
          cardGlow: 'hover:border-orange-400 dark:hover:border-orange-500',
          label: 'Bronze Tier'
        };
    }
  };

  const renderBadgeIcon = (iconName: string, isUnlocked: boolean) => {
    const props = { className: 'w-5 h-5 text-white' };
    switch (iconName) {
      case 'Flame':
        return <Flame {...props} />;
      case 'MessageSquare':
        return <MessageSquare {...props} />;
      case 'HelpCircle':
        return <HelpCircle {...props} />;
      case 'Clock':
        return <Clock {...props} />;
      case 'BookOpen':
        return <BookOpen {...props} />;
      case 'FileText':
        return <FileText {...props} />;
      case 'Zap':
        return <Zap {...props} />;
      default:
        return <Award {...props} />;
    }
  };

  return (
    <div id="achievements-section" className="space-y-6">
      
      {/* 1. SCHOLAR LEVEL & XP HERO BANNER */}
      <div 
        id="scholar-level-card" 
        className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-900 border border-indigo-800/40 text-white shadow-xl relative overflow-hidden"
      >
        {/* Subtle background ambient lights */}
        <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-56 h-56 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            {/* Level & Rank Title */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center text-slate-950 font-black text-2xl shadow-lg shadow-amber-500/20 border-2 border-white/20">
                  {scholarLevel}
                </div>
                <div className="absolute -bottom-1.5 -right-1.5 px-2 py-0.5 rounded-full bg-slate-950 border border-amber-400/50 text-[10px] font-extrabold text-amber-300">
                  LVL
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Scholar Progression
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/10 text-[11px] font-semibold text-slate-300">
                    {user.grade}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold font-display text-white mt-0.5 flex items-center gap-2">
                  <span>{currentLevelTitle}</span>
                  <Trophy className="w-5 h-5 text-amber-400 inline" />
                </h3>
              </div>
            </div>

            {/* Quick Badges Summary Badges */}
            <div className="flex items-center gap-3">
              <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 text-center">
                <div className="text-xl font-black text-amber-400">
                  {unlockedBadges.length} / {allBadges.length}
                </div>
                <div className="text-[11px] text-slate-300 font-medium">Badges Unlocked</div>
              </div>

              <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 text-center">
                <div className="text-xl font-black text-cyan-400">
                  {totalEarnedXP}
                </div>
                <div className="text-[11px] text-slate-300 font-medium">Total Scholar XP</div>
              </div>
            </div>

          </div>

          {/* Progress Bar to next Level */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="flex justify-between text-xs text-slate-300">
              <span className="font-medium">Progress to Level {scholarLevel + 1}</span>
              <span className="font-bold text-amber-300">{xpIntoCurrentLevel} / 400 XP ({levelProgressPercent}%)</span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-950/60 p-0.5 border border-white/10 overflow-hidden">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 transition-all duration-700 shadow-sm"
                style={{ width: `${levelProgressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. FILTER & SEARCH CONTROLS */}
      <div className="space-y-3">
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 self-start sm:self-auto">
            <button
              id="filter-all-badges"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                statusFilter === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              All Badges ({allBadges.length})
            </button>

            <button
              id="filter-unlocked-badges"
              onClick={() => setStatusFilter('unlocked')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                statusFilter === 'unlocked'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Unlocked ({unlockedBadges.length})</span>
            </button>

            <button
              id="filter-locked-badges"
              onClick={() => setStatusFilter('locked')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                statusFilter === 'locked'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>In Progress ({allBadges.length - unlockedBadges.length})</span>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search badges by name..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-medium border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400"
            />
          </div>

        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'all', label: 'All Categories' },
            { id: 'streak', label: '🔥 Streaks' },
            { id: 'questions', label: '💡 Doubts & Questions' },
            { id: 'quiz', label: '🏆 Quizzes' },
            { id: 'focus', label: '⏳ Focus Time' },
            { id: 'mastery', label: '📚 Chapter Mastery' },
            { id: 'notes', label: '📝 Notes' },
            { id: 'solver', label: '⚡ Problem Solver' }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800/80'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

      </div>

      {/* 3. BADGES GRID */}
      {filteredBadges.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 text-slate-400">
          <Award className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
          <p className="text-sm font-semibold">No badges match the selected filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBadges.map((badge) => {
            const tierStyle = getTierStyles(badge.tier);
            const progress = Math.min(badge.targetValue, badge.currentValue);
            const percent = Math.min(100, Math.round((progress / badge.targetValue) * 100));

            return (
              <div
                key={badge.id}
                id={`badge-card-${badge.id}`}
                onClick={() => handleBadgeClick(badge)}
                className={`p-5 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden group ${
                  badge.isUnlocked
                    ? 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800/90 shadow-sm hover:shadow-md ' + tierStyle.cardGlow
                    : 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/50 opacity-80 hover:opacity-100'
                }`}
              >
                <div>
                  
                  {/* Top Bar: Icon, Tier Pill, XP */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      
                      {/* Badge Icon Circle */}
                      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-md relative shrink-0 ${
                        badge.isUnlocked
                          ? `bg-gradient-to-tr ${tierStyle.badgeGradient} shadow-${badge.tier}-500/20`
                          : 'bg-slate-300 dark:bg-slate-800'
                      }`}>
                        {renderBadgeIcon(badge.icon, badge.isUnlocked)}
                        {!badge.isUnlocked && (
                          <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-slate-900 text-slate-400 border border-slate-700">
                            <Lock className="w-2.5 h-2.5" />
                          </div>
                        )}
                      </div>

                      <div>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider border ${tierStyle.pill}`}>
                          {tierStyle.label}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {badge.title}
                        </h4>
                      </div>
                    </div>

                    <span className="px-2 py-1 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[11px] font-extrabold shrink-0 border border-amber-500/20">
                      +{badge.xpReward} XP
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium mb-4">
                    {badge.description}
                  </p>

                </div>

                {/* Progress Bar & Status */}
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-500 dark:text-slate-400">
                      {progress} / {badge.targetValue} {badge.unit}
                    </span>
                    {badge.isUnlocked ? (
                      <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Unlocked</span>
                      </span>
                    ) : (
                      <span className="text-slate-400 font-semibold">
                        {percent}%
                      </span>
                    )}
                  </div>

                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        badge.isUnlocked
                          ? `bg-gradient-to-r ${tierStyle.badgeGradient}`
                          : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* 4. BADGE INSPECTION & CELEBRATION MODAL */}
      {selectedBadge && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setSelectedBadge(null)}
        >
          <div 
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 text-center"
            onClick={e => e.stopPropagation()}
          >
            {/* Close Button */}
            <div className="flex justify-end">
              <button
                onClick={() => setSelectedBadge(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Badge Large Display */}
            <div className="flex justify-center">
              <div className={`w-20 h-20 rounded-3xl flex items-center justify-center shadow-xl relative ${
                selectedBadge.isUnlocked
                  ? `bg-gradient-to-tr ${getTierStyles(selectedBadge.tier).badgeGradient} ring-4 ring-amber-400/30`
                  : 'bg-slate-200 dark:bg-slate-800'
              }`}>
                {renderBadgeIcon(selectedBadge.icon, selectedBadge.isUnlocked)}
              </div>
            </div>

            <div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider border ${getTierStyles(selectedBadge.tier).pill}`}>
                {getTierStyles(selectedBadge.tier).label}
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-2">
                {selectedBadge.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-2 font-medium">
                {selectedBadge.description}
              </p>
            </div>

            {/* Reward & Progress Box */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Badge XP Reward</span>
                <span className="font-extrabold text-amber-600 dark:text-amber-400">+{selectedBadge.xpReward} XP</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Completion Target</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {selectedBadge.targetValue} {selectedBadge.unit}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Current Progress</span>
                <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                  {Math.min(selectedBadge.targetValue, selectedBadge.currentValue)} {selectedBadge.unit} ({Math.min(100, Math.round((selectedBadge.currentValue / selectedBadge.targetValue) * 100))}%)
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div 
                  className={`h-full rounded-full ${
                    selectedBadge.isUnlocked 
                      ? 'bg-gradient-to-r from-amber-400 to-emerald-400' 
                      : 'bg-indigo-500'
                  }`}
                  style={{ width: `${Math.min(100, (selectedBadge.currentValue / selectedBadge.targetValue) * 100)}%` }}
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div>
              {selectedBadge.isUnlocked ? (
                <button
                  onClick={() => {
                    confetti({ particleCount: 70, spread: 60 });
                  }}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:opacity-95 text-slate-950 font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Celebrate Badge Unlock 🎉</span>
                </button>
              ) : (
                <button
                  onClick={() => setSelectedBadge(null)}
                  className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md cursor-pointer"
                >
                  Continue Studying to Unlock
                </button>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
