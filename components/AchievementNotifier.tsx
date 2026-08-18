/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useEffect, useState } from 'react';
import { 
  Flame, 
  Trophy, 
  Award, 
  Sparkles, 
  CheckCircle2, 
  X, 
  Layers, 
  Zap, 
  ChevronRight, 
  Star,
  BrainCircuit,
  ArrowRight
} from 'lucide-react';
import { AchievementNotification, ActiveTab } from '../types';

interface AchievementNotifierProps {
  notifications: AchievementNotification[];
  onDismiss: (id: string) => void;
  onNavigateToTab?: (tab: ActiveTab) => void;
}

export const AchievementNotifier: React.FC<AchievementNotifierProps> = ({
  notifications,
  onDismiss,
  onNavigateToTab
}) => {
  if (!notifications || notifications.length === 0) return null;

  return (
    <aside aria-label="Achievement notifications" className="fixed top-20 right-4 sm:right-6 z-50 flex flex-col gap-3 max-w-sm sm:max-w-md w-full pointer-events-none">
      {notifications.map((notif) => (
        <NotificationCard
          key={notif.id}
          notification={notif}
          onDismiss={() => onDismiss(notif.id)}
          onNavigateToTab={onNavigateToTab}
        />
      ))}
    </aside>
  );
};

interface NotificationCardProps {
  notification: AchievementNotification;
  onDismiss: () => void;
  onNavigateToTab?: (tab: ActiveTab) => void;
}

const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onDismiss,
  onNavigateToTab
}) => {
  const [progress, setProgress] = useState(100);

  // Auto-dismiss countdown timer
  useEffect(() => {
    const duration = 6500; // 6.5s
    const step = 50;
    const interval = setInterval(() => {
      setProgress(prev => {
        const next = prev - (step / duration) * 100;
        if (next <= 0) {
          clearInterval(interval);
          onDismiss();
          return 0;
        }
        return next;
      });
    }, step);

    return () => clearInterval(interval);
  }, [onDismiss]);

  const getStyleConfig = () => {
    switch (notification.type) {
      case 'streak':
        return {
          gradient: 'from-amber-500 via-orange-500 to-red-600',
          border: 'border-amber-400/40 dark:border-amber-500/40',
          glow: 'shadow-amber-500/20',
          iconBg: 'bg-gradient-to-tr from-amber-500 to-orange-600 text-white',
          icon: <Flame className="w-6 h-6 animate-pulse" />,
          badgeText: `${notification.streakDays || 1}-Day Streak Milestone`,
          badgeBg: 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-300/60 dark:border-amber-800'
        };
      case 'quiz':
        return {
          gradient: 'from-emerald-500 via-teal-500 to-cyan-600',
          border: 'border-emerald-400/40 dark:border-emerald-500/40',
          glow: 'shadow-emerald-500/20',
          iconBg: 'bg-gradient-to-tr from-emerald-500 to-teal-600 text-white',
          icon: <Trophy className="w-6 h-6" />,
          badgeText: 'Quiz Mastered',
          badgeBg: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-300/60 dark:border-emerald-800'
        };
      case 'flashcard':
        return {
          gradient: 'from-blue-500 via-indigo-500 to-purple-600',
          border: 'border-blue-400/40 dark:border-blue-500/40',
          glow: 'shadow-blue-500/20',
          iconBg: 'bg-gradient-to-tr from-blue-500 to-indigo-600 text-white',
          icon: <Layers className="w-6 h-6" />,
          badgeText: 'Active Recall',
          badgeBg: 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-300/60 dark:border-blue-800'
        };
      case 'badge':
      default:
        return {
          gradient: 'from-purple-500 via-indigo-500 to-blue-600',
          border: 'border-purple-400/40 dark:border-purple-500/40',
          glow: 'shadow-purple-500/20',
          iconBg: 'bg-gradient-to-tr from-purple-500 to-indigo-600 text-white',
          icon: <Award className="w-6 h-6" />,
          badgeText: `${(notification.tier || 'Master').toUpperCase()} BADGE`,
          badgeBg: 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border-purple-300/60 dark:border-purple-800'
        };
    }
  };

  const config = getStyleConfig();

  return (
    <div className={`pointer-events-auto relative overflow-hidden rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border ${config.border} shadow-2xl ${config.glow} transition-all duration-300 transform hover:-translate-y-0.5 animate-in slide-in-from-top-4 fade-in`}>
      
      {/* Top Accent Gradient Bar */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${config.gradient}`} />

      <div className="p-4 sm:p-5 flex items-start gap-3.5">
        {/* Animated Icon Avatar */}
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${config.iconBg}`}>
          {config.icon}
        </div>

        {/* Text Details */}
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${config.badgeBg}`}>
              {config.badgeText}
            </span>
            {notification.xpAwarded && (
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>+{notification.xpAwarded} XP</span>
              </span>
            )}
          </div>

          <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-tight">
            {notification.title}
          </h4>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            {notification.subtitle || notification.description}
          </p>

          {/* Quick Action Link */}
          {onNavigateToTab && (
            <div className="pt-2">
              <button
                onClick={() => {
                  onDismiss();
                  if (notification.type === 'streak' || notification.type === 'badge') {
                    onNavigateToTab('profile');
                  } else if (notification.type === 'quiz') {
                    onNavigateToTab('progress');
                  } else if (notification.type === 'flashcard') {
                    onNavigateToTab('flashcards');
                  }
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 group"
              >
                <span>View in {notification.type === 'quiz' ? 'Analytics' : 'Achievements'}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          )}
        </div>

        {/* Dismiss Button */}
        <button
          onClick={onDismiss}
          className="p-1 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Countdown Progress Line */}
      <div className="w-full h-1 bg-slate-100 dark:bg-slate-800">
        <div 
          className={`h-full bg-gradient-to-r ${config.gradient} transition-all duration-75`}
          style={{ width: `${progress}%` }}
        />
      </div>

    </div>
  );
};
