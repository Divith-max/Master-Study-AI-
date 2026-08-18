/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { 
  GraduationCap, 
  Flame, 
  Moon, 
  Sun, 
  Languages, 
  User, 
  Search, 
  Sparkles, 
  Settings, 
  LogOut,
  ChevronDown,
  Menu,
  X,
  Volume2,
  VolumeX,
  BookOpen,
  Focus
} from 'lucide-react';
import { UserProfile, UserSettings, LanguageMode, ActiveTab } from '../types';

interface NavbarProps {
  user: UserProfile;
  settings: UserSettings;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onUpdateSettings: (settings: Partial<UserSettings>) => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onClaimStreak?: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  settings,
  activeTab,
  onSelectTab,
  onUpdateSettings,
  onOpenAuth,
  onOpenSettings,
  onClaimStreak,
  mobileMenuOpen,
  setMobileMenuOpen
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const toggleTheme = () => {
    const newMode = !settings.darkMode;
    onUpdateSettings({ darkMode: newMode });
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const setLanguage = (lang: LanguageMode) => {
    onUpdateSettings({ language: lang });
    setLangMenuOpen(false);
  };

  const getLanguageLabel = (lang: LanguageMode) => {
    return 'English (Standard)';
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        
        {/* Left: Brand & Mobile Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button 
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2.5 group text-left cursor-pointer bg-transparent border-none p-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white">
                  Master Study <span className="text-blue-600 dark:text-blue-400">AI</span>
                </span>
                <span className="hidden sm:inline-flex px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-md border border-blue-500/20">
                  Student Edition
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden sm:block">
                AI Tutor & Exam Prep Assistant
              </p>
            </div>
          </button>
        </div>

        {/* Center: Search / Ask AI trigger */}
        <div className="hidden lg:flex flex-1 max-w-md mx-4">
          <button
            onClick={() => onSelectTab('chat')}
            className="w-full flex items-center justify-between px-3.5 py-2 text-xs sm:text-sm bg-slate-100/90 dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 text-slate-500 dark:text-slate-400 rounded-xl border border-slate-200 dark:border-slate-700/60 transition-all shadow-sm"
          >
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-blue-500" />
              <span>Ask Master Study AI any topic, question or formula...</span>
            </div>
            <kbd className="hidden xl:inline-block px-2 py-0.5 text-[10px] font-semibold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-500">
              AI Chat
            </kbd>
          </button>
        </div>

        {/* Right: Actions & User Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Daily Streak Pill */}
          <button
            onClick={() => {
              if (onClaimStreak) onClaimStreak();
              else onSelectTab('progress');
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold hover:bg-amber-500/20 hover:scale-105 transition-all cursor-pointer shadow-xs"
            title={`${user.streakDays}-Day Study Streak! Click to celebrate milestone.`}
          >
            <Flame className="w-4 h-4 text-amber-500 animate-bounce" />
            <span className="hidden xs:inline">{user.streakDays} Day Streak</span>
            <span className="xs:hidden font-mono">{user.streakDays}d</span>
          </button>

          {/* Language Indicator Badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700">
            <Languages className="w-4 h-4 text-blue-500" />
            <span className="hidden sm:inline">English</span>
          </div>

          {/* Focus Mode Quick Toggle */}
          <button
            onClick={() => {
              const nextState = !settings.focusMode;
              onUpdateSettings({ focusMode: nextState });
              if (nextState) onSelectTab('home');
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              settings.focusMode
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-500/25'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
            title={settings.focusMode ? "Focus Mode Active (Click to switch to standard view)" : "Enter Minimalist Focus Mode"}
          >
            <Focus className={`w-3.5 h-3.5 ${settings.focusMode ? 'animate-pulse' : 'text-indigo-500'}`} />
            <span className="hidden md:inline">{settings.focusMode ? 'Focus On' : 'Focus'}</span>
          </button>

          {/* Dark / Light Mode Switcher */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 transition-colors cursor-pointer"
            title={settings.darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {settings.darkMode ? (
              <Sun className="w-4 h-4 text-amber-400 hover:rotate-45 transition-transform" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600 hover:-rotate-12 transition-transform" />
            )}
          </button>

          {/* Student Profile / Avatar Menu */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <div className="w-7 h-7 rounded-lg overflow-hidden bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  user.name.charAt(0)
                )}
              </div>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 hidden md:inline max-w-[100px] truncate">
                {user.name}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400 hidden sm:inline" />
            </button>

            {userMenuOpen && (
              <div 
                className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50 animate-in fade-in zoom-in-95 duration-100"
                onMouseLeave={() => setUserMenuOpen(false)}
              >
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                  <p className="text-[11px] text-blue-600 dark:text-blue-400 font-medium truncate">{user.grade}</p>
                  <span className="inline-block mt-1 text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full font-semibold">
                    {user.isGuest ? 'Guest Student' : 'Active Account'}
                  </span>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      onSelectTab('profile');
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                  >
                    <User className="w-4 h-4 text-blue-500" />
                    <span>My Student Profile & Goals</span>
                  </button>

                  <button
                    onClick={() => {
                      onOpenSettings();
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                  >
                    <Settings className="w-4 h-4 text-slate-500" />
                    <span>AI & Study Settings</span>
                  </button>

                  <button
                    onClick={() => {
                      onOpenAuth();
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-xl"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{user.isGuest ? 'Sign In / Register' : 'Switch Account'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
