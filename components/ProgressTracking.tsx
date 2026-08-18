/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Legend
} from 'recharts';
import { 
  BarChart3, 
  Flame, 
  Award, 
  Clock, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  HelpCircle, 
  MessageSquare, 
  TrendingUp, 
  Zap, 
  Target, 
  Sparkles,
  Volume2,
  VolumeX,
  Calendar,
  Activity,
  Compass,
  AlertTriangle,
  Layers,
  BookOpen,
  ChevronRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import { UserProfile, UserStats, Subject, QuizResult, AchievementNotification } from '../types';

interface ProgressTrackingProps {
  user: UserProfile;
  stats: UserStats;
  subjects: Subject[];
  recentQuizzes: QuizResult[];
  onAddStudyMinutes: (minutes: number) => void;
  onClaimStreak?: () => void;
}

export const ProgressTracking: React.FC<ProgressTrackingProps> = ({
  user,
  stats,
  subjects,
  recentQuizzes,
  onAddStudyMinutes,
  onClaimStreak
}) => {
  const safeStats = {
    totalQuestionsAsked: stats?.totalQuestionsAsked ?? 0,
    totalQuizzesTaken: stats?.totalQuizzesTaken ?? 0,
    totalStudyMinutes: stats?.totalStudyMinutes ?? 0,
    topicsMastered: stats?.topicsMastered ?? 0,
    dailyActivity: stats?.dailyActivity ?? {},
  };

  // Pomodoro Focus Timer State
  const [timerMode, setTimerMode] = useState<'pomodoro' | 'shortBreak' | 'longBreak'>('pomodoro');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(0);

  const initialTime = timerMode === 'pomodoro' ? 25 * 60 : timerMode === 'shortBreak' ? 5 * 60 : 15 * 60;

  useEffect(() => {
    let interval: any;
    if (timerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerRunning) {
      setTimerRunning(false);
      if (timerMode === 'pomodoro') {
        onAddStudyMinutes(25);
        setSessionCompleted(prev => prev + 1);
        confetti({ particleCount: 80, spread: 60 });
      }
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft, timerMode]);

  const switchMode = (mode: 'pomodoro' | 'shortBreak' | 'longBreak') => {
    setTimerRunning(false);
    setTimerMode(mode);
    setTimeLeft(mode === 'pomodoro' ? 25 * 60 : mode === 'shortBreak' ? 5 * 60 : 15 * 60);
  };

  const toggleTimer = () => {
    setTimerRunning(!timerRunning);
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setTimeLeft(initialTime);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  // Compute 7-day study activity for the Recharts Bar Chart
  const last7DaysData = useMemo(() => {
    const data = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const isToday = i === 0;
      
      const dayName = d.toLocaleDateString(undefined, { weekday: 'short' });
      const monthDay = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      
      const dayStats = safeStats.dailyActivity?.[dateStr] || { minutes: 0, questions: 0, quizzes: 0 };
      
      data.push({
        dateStr,
        dayLabel: isToday ? 'Today' : dayName,
        dayName,
        monthDay,
        fullDateLabel: monthDay,
        minutes: dayStats.minutes || 0,
        questions: dayStats.questions || 0,
        quizzes: dayStats.quizzes || 0,
        isToday
      });
    }
    return data;
  }, [safeStats.dailyActivity]);

  const totalWeeklyMinutes = useMemo(() => {
    return last7DaysData.reduce((sum, item) => sum + item.minutes, 0);
  }, [last7DaysData]);

  const averageDailyMinutes = Math.round(totalWeeklyMinutes / 7);
  const dailyGoalMinutes = Math.round(((user?.studyGoalHoursPerDay) || 2) * 60);
  const maxStudyDay = useMemo(() => {
    return [...last7DaysData].sort((a, b) => b.minutes - a.minutes)[0];
  }, [last7DaysData]);

  // Badges calculation
  const achievements = [
    {
      id: 'streak_3',
      name: '🔥 Consistent Learner',
      desc: 'Achieve a 3-day study streak',
      achieved: (user?.streakDays || 0) >= 3
    },
    {
      id: 'questions_10',
      name: '💡 Curious Mind',
      desc: 'Ask at least 10 doubts with AI Teacher',
      achieved: safeStats.totalQuestionsAsked >= 10
    },
    {
      id: 'quiz_master',
      name: '🏆 Quiz Champion',
      desc: 'Score 80%+ in a practice quiz',
      achieved: recentQuizzes.some(q => q.percentage >= 80)
    },
    {
      id: 'focus_hero',
      name: '⏳ Focus Master',
      desc: 'Complete at least 50 minutes of study focus',
      achieved: safeStats.totalStudyMinutes >= 50
    },
    {
      id: 'scholar',
      name: '🎓 Master Scholar',
      desc: 'Master 5+ topics across syllabus',
      achieved: safeStats.topicsMastered >= 5
    }
  ];

  // Subject Proficiency & Knowledge Radar Calculation
  const [radarViewMode, setRadarViewMode] = useState<'proficiencyVsTarget' | 'quizVsSyllabus' | 'combined'>('proficiencyVsTarget');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);

  const subjectProficiencyData = useMemo(() => {
    if (!subjects || subjects.length === 0) return [];

    return subjects.map((sub) => {
      // Find quizzes matching this subject
      const matchedQuizzes = (recentQuizzes || []).filter(q => {
        const qSub = (q.subject || '').toLowerCase().trim();
        const sName = (sub.name || '').toLowerCase().trim();
        const sCode = (sub.code || '').toLowerCase().trim();
        return qSub.includes(sName) || sName.includes(qSub) || (sCode && qSub.includes(sCode));
      });

      const quizCount = matchedQuizzes.length;
      const totalScoreSum = matchedQuizzes.reduce((acc, q) => acc + (q.percentage || 0), 0);
      const avgQuizScore = quizCount > 0 ? Math.round(totalScoreSum / quizCount) : null;
      
      const syllabusMastery = sub.topicsCount > 0 
        ? Math.min(100, Math.round((sub.completedTopics / sub.topicsCount) * 100))
        : 0;

      // Weighted Composite Proficiency (0-100%):
      // If student has taken quizzes, 75% quiz accuracy + 25% syllabus completion.
      // If no quiz taken yet, base proficiency combines completed topics + baseline.
      const calculatedProficiency = avgQuizScore !== null 
        ? Math.round(avgQuizScore * 0.75 + syllabusMastery * 0.25)
        : Math.min(100, Math.max(35, Math.round(syllabusMastery * 0.8 + 20)));

      // Collect all weak topics identified from quizzes
      const weakTopics = Array.from(new Set(
        matchedQuizzes.flatMap(q => q.weakTopics || [])
      ));

      // Calculate recent quiz score
      const recentScore = matchedQuizzes[0]?.percentage ?? avgQuizScore;

      // Short display label for PolarAngleAxis (e.g. "Mathematics" -> "Math", "Computer Science" -> "CS")
      let shortLabel = sub.name;
      if (sub.name.includes('Mathematics')) shortLabel = 'Math';
      else if (sub.name.includes('Physics')) shortLabel = 'Physics';
      else if (sub.name.includes('Chemistry')) shortLabel = 'Chemistry';
      else if (sub.name.includes('Biology')) shortLabel = 'Biology';
      else if (sub.name.includes('Computer Science')) shortLabel = 'Comp Sci';
      else if (sub.name.includes('Telugu')) shortLabel = 'Telugu';
      else if (sub.name.includes('Hindi')) shortLabel = 'Hindi';
      else if (sub.name.includes('English')) shortLabel = 'English';
      else if (sub.name.includes('General Knowledge')) shortLabel = 'GK';
      else if (sub.name.length > 10) shortLabel = sub.code || sub.name.substring(0, 8) + '..';

      return {
        id: sub.id,
        name: sub.name,
        shortLabel,
        code: sub.code,
        icon: sub.icon,
        color: sub.color,
        proficiency: calculatedProficiency,
        quizScore: avgQuizScore ?? 0,
        hasQuizData: quizCount > 0,
        quizCount,
        syllabusMastery,
        benchmark: 85, // Standard Mastery Benchmark (85%)
        weakTopics,
        recentScore,
        completedTopics: sub.completedTopics,
        topicsCount: sub.topicsCount,
        matchedQuizzes
      };
    });
  }, [subjects, recentQuizzes]);

  // Overall Diagnostic Insights from Radar Data
  const radarInsights = useMemo(() => {
    if (subjectProficiencyData.length === 0) return null;

    const sortedByProficiency = [...subjectProficiencyData].sort((a, b) => b.proficiency - a.proficiency);
    const strongest = sortedByProficiency[0];
    const needsFocus = [...subjectProficiencyData].sort((a, b) => a.proficiency - b.proficiency)[0];
    const totalProficiency = subjectProficiencyData.reduce((sum, s) => sum + s.proficiency, 0);
    const avgProficiency = Math.round(totalProficiency / subjectProficiencyData.length);
    const subjectsAboveTarget = subjectProficiencyData.filter(s => s.proficiency >= 85).length;
    const totalQuizzesEvaluated = subjectProficiencyData.reduce((sum, s) => sum + s.quizCount, 0);

    return {
      strongest,
      needsFocus,
      avgProficiency,
      subjectsAboveTarget,
      totalQuizzesEvaluated,
      totalSubjects: subjectProficiencyData.length
    };
  }, [subjectProficiencyData]);

  const activeSelectedSubject = useMemo(() => {
    if (!selectedSubjectId) return subjectProficiencyData[0] || null;
    return subjectProficiencyData.find(s => s.id === selectedSubjectId) || subjectProficiencyData[0] || null;
  }, [selectedSubjectId, subjectProficiencyData]);

  // Custom Radar Tooltip
  const CustomRadarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3.5 rounded-2xl bg-slate-900/95 backdrop-blur-md text-white border border-slate-700 shadow-2xl text-xs space-y-2 min-w-52">
          <div className="flex items-center justify-between gap-2 border-b border-slate-700/80 pb-1.5">
            <span className="font-bold text-slate-100 text-sm">{data.name}</span>
            <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-extrabold text-[10px] border border-indigo-500/30">
              {data.code}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-indigo-300 font-bold">
              <span>Overall Proficiency:</span>
              <span className="text-white text-sm font-black">{data.proficiency}%</span>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <span>Quiz Performance Avg:</span>
              <span className="font-bold text-amber-400">
                {data.hasQuizData ? `${data.quizScore}% (${data.quizCount} tests)` : 'No quizzes yet'}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <span>Syllabus Completed:</span>
              <span className="font-bold text-emerald-400">
                {data.syllabusMastery}% ({data.completedTopics}/{data.topicsCount})
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-400 text-[11px] pt-1 border-t border-slate-800">
              <span>Mastery Benchmark:</span>
              <span className="font-semibold text-slate-200">85%</span>
            </div>
          </div>

          {data.weakTopics && data.weakTopics.length > 0 && (
            <div className="pt-1 border-t border-slate-800 text-[11px]">
              <span className="text-rose-400 font-semibold">⚠️ Weak Area: </span>
              <span className="text-slate-300">{data.weakTopics.slice(0, 2).join(', ')}</span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  // Custom Chart Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3.5 rounded-2xl bg-slate-900/95 backdrop-blur-md text-white border border-slate-700 shadow-2xl text-xs space-y-1.5 min-w-36">
          <div className="flex items-center justify-between gap-2 border-b border-slate-700/80 pb-1.5">
            <span className="font-bold text-slate-200">{data.fullDateLabel}</span>
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${data.isToday ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
              {data.dayName}
            </span>
          </div>

          <div className="flex items-center justify-between text-indigo-300 font-black text-sm pt-0.5">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              <span>Study Time:</span>
            </span>
            <span className="text-white">{data.minutes} mins</span>
          </div>

          <div className="text-[11px] text-slate-400 space-y-0.5 pt-1 border-t border-slate-800">
            <div>💡 Doubts Asked: <span className="text-slate-200 font-semibold">{data.questions}</span></div>
            <div>🏆 Quizzes Completed: <span className="text-slate-200 font-semibold">{data.quizzes}</span></div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      
      {/* 1. INTERACTIVE POMODORO STUDY TIMER */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white shadow-xl border border-indigo-800/40 relative overflow-hidden">
        
        <div className="relative z-10 max-w-xl mx-auto text-center space-y-5">
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold">
            <Clock className="w-3.5 h-3.5" />
            <span>Interactive Focus Session • Pomodoro Technique</span>
          </div>

          {/* Mode Switchers */}
          <div className="flex items-center justify-center gap-2">
            {[
              { id: 'pomodoro', label: 'Study Focus (25m)' },
              { id: 'shortBreak', label: 'Short Break (5m)' },
              { id: 'longBreak', label: 'Long Break (15m)' }
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => switchMode(m.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  timerMode === m.id
                    ? 'bg-indigo-500 text-white shadow-md'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Large Countdown Display */}
          <div className="py-4">
            <div className="text-6xl sm:text-7xl font-mono font-black tracking-tight text-white drop-shadow-md">
              {formatTime(timeLeft)}
            </div>
            <p className="text-xs text-indigo-200 mt-2">
              {timerMode === 'pomodoro' ? 'Stay focused on your current subject chapter!' : 'Relax your eyes and hydrate!'}
            </p>
          </div>

          {/* Timer Controls */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={toggleTimer}
              className={`px-8 py-3.5 rounded-2xl font-extrabold text-sm flex items-center gap-2 shadow-lg transition-transform active:scale-95 cursor-pointer ${
                timerRunning
                  ? 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                  : 'bg-indigo-500 hover:bg-indigo-600 text-white'
              }`}
            >
              {timerRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              <span>{timerRunning ? 'Pause Session' : 'Start Focus Timer'}</span>
            </button>

            <button
              onClick={resetTimer}
              className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-slate-300 transition-colors"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>

          {sessionCompleted > 0 && (
            <div className="text-xs text-emerald-300 font-semibold animate-in fade-in">
              🎉 Completed {sessionCompleted} Focus sessions today (+{sessionCompleted * 25} mins logged)!
            </div>
          )}

        </div>
      </div>

      {/* 2. STUDY ANALYTICS DASHBOARD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center justify-between gap-2">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-500">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">{user.streakDays} Days</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Daily Streak</div>
            </div>
          </div>
          {onClaimStreak && (
            <button
              onClick={onClaimStreak}
              className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold transition-all flex items-center gap-1 border border-amber-500/30"
              title="Claim Streak Milestone & Fire Confetti"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Claim</span>
            </button>
          )}
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-500">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{safeStats.totalQuestionsAsked}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Doubts Solved</div>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{safeStats.totalQuizzesTaken}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Quizzes Taken</div>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-500">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{safeStats.totalStudyMinutes}m</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Study Time</div>
          </div>
        </div>

      </div>

      {/* 3. RECHARTS: DAILY STUDY ACTIVITY BAR CHART (LAST 7 DAYS) */}
      <div 
        id="daily-study-activity-chart-card" 
        className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Daily Study Activity</span>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400">
                  Last 7 Days
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Visualizing minutes of active study, revision, and practice tests.
              </p>
            </div>
          </div>

          {/* Quick Metrics Badge Group */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="px-3.5 py-1.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 text-right">
              <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">7-Day Total</div>
              <div className="text-sm font-black text-indigo-600 dark:text-indigo-400">{totalWeeklyMinutes} mins</div>
            </div>

            <div className="px-3.5 py-1.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 text-right">
              <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Daily Avg</div>
              <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">{averageDailyMinutes} mins</div>
            </div>
          </div>
        </div>

        {/* Recharts Bar Chart Container */}
        <div className="w-full h-72 sm:h-80 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={last7DaysData} 
              margin={{ top: 15, right: 10, left: -20, bottom: 5 }}
            >
              <defs>
                <linearGradient id="barGradientActive" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={1} />
                  <stop offset="100%" stopColor="#4338ca" stopOpacity={0.85} />
                </linearGradient>
                <linearGradient id="barGradientToday" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity={1} />
                  <stop offset="100%" stopColor="#d97706" stopOpacity={0.85} />
                </linearGradient>
                <linearGradient id="barGradientRegular" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#818cf8" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0.7} />
                </linearGradient>
              </defs>

              <CartesianGrid 
                strokeDasharray="3 3" 
                vertical={false} 
                stroke="currentColor" 
                className="text-slate-200 dark:text-slate-800" 
              />

              <XAxis 
                dataKey="dayLabel" 
                tickLine={false} 
                axisLine={{ stroke: '#94a3b8', strokeOpacity: 0.3 }}
                tick={{ fontSize: 12, fontWeight: 600, fill: '#64748b' }}
              />

              <YAxis 
                tickLine={false} 
                axisLine={false}
                unit="m"
                tick={{ fontSize: 11, fontWeight: 600, fill: '#94a3b8' }}
              />

              <Tooltip 
                content={<CustomTooltip />} 
                cursor={{ fill: 'rgba(99, 102, 241, 0.08)', radius: 12 }} 
              />

              {dailyGoalMinutes > 0 && (
                <ReferenceLine 
                  y={dailyGoalMinutes} 
                  stroke="#10b981" 
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={{
                    value: `Daily Goal (${dailyGoalMinutes}m)`,
                    position: 'top',
                    fill: '#10b981',
                    fontSize: 11,
                    fontWeight: 700
                  }} 
                />
              )}

              <Bar 
                dataKey="minutes" 
                radius={[10, 10, 0, 0]} 
                maxBarSize={48}
              >
                {last7DaysData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={
                      entry.isToday 
                        ? 'url(#barGradientToday)' 
                        : entry.minutes > 0 
                          ? 'url(#barGradientActive)' 
                          : '#e2e8f0'
                    }
                    className="transition-all duration-300 hover:opacity-85"
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Bottom Chart Legend & Insights */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-md bg-amber-500" />
              <span className="font-medium text-slate-700 dark:text-slate-300">Today</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-md bg-indigo-500" />
              <span className="font-medium text-slate-700 dark:text-slate-300">Past Study Days</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-0.5 border-t-2 border-dashed border-emerald-500" />
              <span className="font-medium text-emerald-600 dark:text-emerald-400">Daily Target ({user.studyGoalHoursPerDay} hrs)</span>
            </div>
          </div>

          <div className="text-[11px] font-medium text-slate-500">
            {maxStudyDay && maxStudyDay.minutes > 0 ? (
              <span>🌟 Peak day: <strong className="text-slate-700 dark:text-slate-200">{maxStudyDay.dayName} ({maxStudyDay.minutes} mins)</strong></span>
            ) : (
              <span>Start the Pomodoro timer above to log study minutes!</span>
            )}
          </div>
        </div>
      </div>

      {/* 4. RECHARTS: SUBJECT PROFICIENCY & KNOWLEDGE RADAR CHART */}
      <div 
        id="subject-proficiency-radar-card"
        className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-6"
      >
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-5">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500/15 to-purple-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 shrink-0">
              <Compass className="w-6 h-6 animate-spin-slow" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  Subject Proficiency & Knowledge Radar
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-[11px] font-extrabold text-purple-600 dark:text-purple-400">
                  Quiz Performance Analytics
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                Multi-dimensional evaluation comparing quiz accuracy, syllabus coverage, and benchmark targets across all enrolled subjects.
              </p>
            </div>
          </div>

          {/* Mode Switcher Buttons */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/70 rounded-2xl self-start lg:self-auto border border-slate-200/60 dark:border-slate-700/60">
            <button
              onClick={() => setRadarViewMode('proficiencyVsTarget')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                radarViewMode === 'proficiencyVsTarget'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Proficiency vs Goal (85%)
            </button>
            <button
              onClick={() => setRadarViewMode('quizVsSyllabus')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                radarViewMode === 'quizVsSyllabus'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Quiz Score vs Syllabus
            </button>
            <button
              onClick={() => setRadarViewMode('combined')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                radarViewMode === 'combined'
                  ? 'bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              All Metrics
            </button>
          </div>
        </div>

        {/* Quick Diagnostic Performance Stat Pills */}
        {radarInsights && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Top Mastery Subject
              </div>
              <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate mt-0.5">
                {radarInsights.strongest?.name || 'N/A'}
              </div>
              <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">
                {radarInsights.strongest?.proficiency}% Proficiency ({radarInsights.strongest?.quizScore}% avg)
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Needs Attention
              </div>
              <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate mt-0.5">
                {radarInsights.needsFocus?.name || 'N/A'}
              </div>
              <div className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                {radarInsights.needsFocus?.proficiency}% Proficiency ({radarInsights.needsFocus?.weakTopics.length || 0} weak spots)
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Average Proficiency
              </div>
              <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5">
                {radarInsights.avgProficiency}%
              </div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                {radarInsights.subjectsAboveTarget} of {radarInsights.totalSubjects} above 85% goal
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                Quizzes Evaluated
              </div>
              <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5">
                {radarInsights.totalQuizzesEvaluated} Tests
              </div>
              <div className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold">
                Across {radarInsights.totalSubjects} Subjects
              </div>
            </div>
          </div>
        )}

        {/* Main Radar Layout: Chart on Left, Subject Interactive Breakdown on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Radar Chart Visualizer (7 Cols) */}
          <div className="lg:col-span-7 w-full h-[360px] sm:h-[400px] flex items-center justify-center relative bg-slate-50/60 dark:bg-slate-950/40 rounded-3xl border border-slate-100 dark:border-slate-800/60 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart 
                cx="50%" 
                cy="50%" 
                outerRadius="72%" 
                data={subjectProficiencyData}
                margin={{ top: 10, right: 20, bottom: 10, left: 20 }}
              >
                <PolarGrid 
                  stroke="#94a3b8" 
                  strokeOpacity={0.25} 
                  gridType="polygon" 
                />
                
                <PolarAngleAxis 
                  dataKey="shortLabel" 
                  tick={{ 
                    fill: '#64748b', 
                    fontSize: 11, 
                    fontWeight: 700 
                  }} 
                />
                
                <PolarRadiusAxis 
                  angle={30} 
                  domain={[0, 100]} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }} 
                  tickCount={5} 
                  stroke="#94a3b8" 
                  strokeOpacity={0.2}
                  unit="%"
                />
                
                <Tooltip 
                  content={<CustomRadarTooltip />} 
                />

                {/* Radar Layer: Student Overall Proficiency */}
                {(radarViewMode === 'proficiencyVsTarget' || radarViewMode === 'combined') && (
                  <Radar
                    name="Student Proficiency"
                    dataKey="proficiency"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    fill="#6366f1"
                    fillOpacity={0.35}
                    dot={{ r: 4, fill: '#4f46e5', strokeWidth: 1.5, stroke: '#ffffff' }}
                    activeDot={{ r: 6, fill: '#4338ca' }}
                  />
                )}

                {/* Radar Layer: 85% Target Benchmark */}
                {(radarViewMode === 'proficiencyVsTarget' || radarViewMode === 'combined') && (
                  <Radar
                    name="Mastery Goal (85%)"
                    dataKey="benchmark"
                    stroke="#10b981"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    fill="#10b981"
                    fillOpacity={0.08}
                  />
                )}

                {/* Radar Layer: Quiz Performance Accuracy */}
                {(radarViewMode === 'quizVsSyllabus' || radarViewMode === 'combined') && (
                  <Radar
                    name="Quiz Score Accuracy"
                    dataKey="quizScore"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    fill="#f59e0b"
                    fillOpacity={0.35}
                    dot={{ r: 4, fill: '#d97706', strokeWidth: 1.5, stroke: '#ffffff' }}
                    activeDot={{ r: 6, fill: '#b45309' }}
                  />
                )}

                {/* Radar Layer: Syllabus Completion Progress */}
                {(radarViewMode === 'quizVsSyllabus' || radarViewMode === 'combined') && (
                  <Radar
                    name="Syllabus Mastery"
                    dataKey="syllabusMastery"
                    stroke="#06b6d4"
                    strokeWidth={2}
                    fill="#06b6d4"
                    fillOpacity={0.2}
                    dot={{ r: 3, fill: '#0891b2' }}
                  />
                )}

                <Legend 
                  wrapperStyle={{ paddingTop: 10, fontSize: 11, fontWeight: 600 }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Interactive Subject Diagnosis & Weak Topics Shelf (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-500" />
                <span>Subject Performance Deep-Dive</span>
              </span>
              <span className="text-[11px] text-slate-400 font-medium">Click to inspect</span>
            </div>

            {/* Scrollable Subject Pills */}
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {subjectProficiencyData.map((sub) => {
                const isSelected = (activeSelectedSubject?.id === sub.id);
                return (
                  <button
                    key={sub.id}
                    onClick={() => setSelectedSubjectId(sub.id)}
                    className={`w-full p-2.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-400 dark:border-indigo-700 shadow-xs'
                        : 'bg-white dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        sub.proficiency >= 85 ? 'bg-emerald-500' : sub.proficiency >= 70 ? 'bg-indigo-500' : 'bg-amber-500'
                      }`} />
                      <div className="truncate">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {sub.name}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {sub.quizCount > 0 ? `${sub.quizCount} tests • ${sub.quizScore}% avg` : 'No quiz history'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div className={`text-xs font-black ${
                          sub.proficiency >= 85 ? 'text-emerald-600 dark:text-emerald-400' : sub.proficiency >= 70 ? 'text-indigo-600 dark:text-indigo-400' : 'text-amber-600 dark:text-amber-400'
                        }`}>
                          {sub.proficiency}%
                        </div>
                      </div>
                      <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'rotate-90 text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Subject Spotlight Card */}
            {activeSelectedSubject && (
              <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/30 dark:from-slate-800/60 dark:to-indigo-950/20 border border-indigo-200/60 dark:border-indigo-900/60 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-500" />
                    <span className="text-xs font-black text-slate-900 dark:text-white">
                      {activeSelectedSubject.name} Diagnostic
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                    activeSelectedSubject.proficiency >= 85
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                      : activeSelectedSubject.proficiency >= 70
                        ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                  }`}>
                    {activeSelectedSubject.proficiency >= 85 ? 'Mastered' : activeSelectedSubject.proficiency >= 70 ? 'Proficient' : 'Needs Practice'}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300 font-semibold">
                    <span>Proficiency Index</span>
                    <span>{activeSelectedSubject.proficiency}% / 100%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        activeSelectedSubject.proficiency >= 85 
                          ? 'bg-emerald-500' 
                          : activeSelectedSubject.proficiency >= 70 
                            ? 'bg-indigo-500' 
                            : 'bg-amber-500'
                      }`}
                      style={{ width: `${activeSelectedSubject.proficiency}%` }}
                    />
                  </div>
                </div>

                {/* Weak Topics / Areas to Focus */}
                {activeSelectedSubject.weakTopics && activeSelectedSubject.weakTopics.length > 0 ? (
                  <div className="space-y-1.5 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                    <div className="text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>Identified Weak Concepts:</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeSelectedSubject.weakTopics.map((topic, i) => (
                        <span 
                          key={i} 
                          className="px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-[10px] font-semibold text-rose-700 dark:text-rose-300"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>No critical weak concepts flagged in recent quizzes!</span>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

      </div>

      {/* 5. SUBJECT MASTERY & PERFORMANCE REPORT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* Subject Progress Breakdown */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Subject Mastery Breakdown
            </h3>
          </div>

          <div className="space-y-3.5">
            {subjects.map((sub) => {
              const percent = Math.round((sub.completedTopics / sub.topicsCount) * 100);
              return (
                <div key={sub.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-800 dark:text-slate-200">{sub.name}</span>
                    <span className="text-blue-600 dark:text-blue-400">{percent}% ({sub.completedTopics}/{sub.topicsCount})</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div 
                      className={`h-full rounded-full bg-gradient-to-r ${sub.color}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Achievement Badges */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Student Badges & Milestones
            </h3>
          </div>

          <div className="space-y-2.5">
            {achievements.map((a) => (
              <div 
                key={a.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                  a.achieved
                    ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/60'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800 opacity-60'
                }`}
              >
                <div>
                  <div className={`text-xs font-bold ${a.achieved ? 'text-amber-900 dark:text-amber-200' : 'text-slate-700 dark:text-slate-300'}`}>
                    {a.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {a.desc}
                  </div>
                </div>

                <div className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold uppercase tracking-wider ${
                  a.achieved
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                }`}>
                  {a.achieved ? 'Unlocked' : 'Locked'}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

