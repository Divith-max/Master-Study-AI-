/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { 
  Home, 
  Sparkles, 
  MessageSquare, 
  HelpCircle, 
  Layers,
  FileText, 
  Calculator, 
  AlignLeft, 
  Calendar, 
  BookMarked, 
  BarChart3, 
  UserCheck, 
  Settings,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { ActiveTab, UserStats } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  stats: UserStats;
}

interface NavItem {
  id: ActiveTab;
  label: string;
  subLabel?: string;
  icon: React.ElementType;
  badge?: string;
  color?: string;
  category: 'primary' | 'tools' | 'management';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Dashboard', icon: Home, category: 'primary' },
  { id: 'tutor', label: 'AI Tutor', subLabel: 'Deep topic explanation', icon: Sparkles, badge: 'Smart', color: 'text-amber-500', category: 'primary' },
  { id: 'chat', label: 'Ask AI Chat', subLabel: 'ChatGPT-style teacher', icon: MessageSquare, badge: 'Live', color: 'text-blue-500', category: 'primary' },
  { id: 'flashcards', label: 'Flashcards', subLabel: 'Active recall & flip decks', icon: Layers, badge: 'New', color: 'text-amber-500', category: 'tools' },
  { id: 'quiz', label: 'Quiz Generator', subLabel: 'MCQ practice & scores', icon: HelpCircle, color: 'text-emerald-500', category: 'tools' },
  { id: 'notes', label: 'Notes Maker', subLabel: 'Exam revision & formulas', icon: FileText, color: 'text-purple-500', category: 'tools' },
  { id: 'solver', label: 'Problem Solver', subLabel: 'Math & Science steps', icon: Calculator, color: 'text-rose-500', category: 'tools' },
  { id: 'summarizer', label: 'Summarizer', subLabel: 'Extract key points', icon: AlignLeft, color: 'text-teal-500', category: 'tools' },
  { id: 'planner', label: 'Study Planner', subLabel: 'Exam schedule & tasks', icon: Calendar, color: 'text-indigo-500', category: 'tools' },
  { id: 'subjects', label: 'Subjects', subLabel: 'All classes & custom', icon: BookMarked, category: 'management' },
  { id: 'progress', label: 'My Progress', subLabel: 'Analytics & Focus Timer', icon: BarChart3, category: 'management' },
  { id: 'profile', label: 'Profile', subLabel: 'Goals & Badges', icon: UserCheck, category: 'management' },
  { id: 'settings', label: 'Settings', subLabel: 'Preferences & Language', icon: Settings, category: 'management' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  mobileMenuOpen,
  setMobileMenuOpen,
  stats
}) => {
  const handleItemClick = (tab: ActiveTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const primaryItems = NAV_ITEMS.filter(item => item.category === 'primary');
  const toolItems = NAV_ITEMS.filter(item => item.category === 'tools');
  const managementItems = NAV_ITEMS.filter(item => item.category === 'management');

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-[calc(100vh-4rem)] sticky top-16 select-none shrink-0 overflow-y-auto p-4 transition-colors">
        
        {/* Primary Sections */}
        <div className="space-y-1 mb-5">
          <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Study Hub
          </div>
          {primaryItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-2xl text-left transition-all group ${
                  isActive
                    ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-500/25'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`p-1.5 rounded-xl transition-colors ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 group-hover:text-blue-500'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <div className="text-sm font-semibold truncate leading-tight">{item.label}</div>
                    {item.subLabel && (
                      <div className={`text-[11px] truncate leading-tight ${isActive ? 'text-blue-100' : 'text-slate-400'}`}>
                        {item.subLabel}
                      </div>
                    )}
                  </div>
                </div>
                {item.badge && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase ${
                    isActive ? 'bg-white text-blue-600' : 'bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-400'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Study Tools Section */}
        <div className="space-y-1 mb-5">
          <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            AI Study Tools
          </div>
          {toolItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all group ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold border border-blue-200/80 dark:border-blue-800/80'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-600 dark:text-blue-400' : item.color || 'text-slate-400'}`} />
                  <span className="text-xs font-semibold truncate">{item.label}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Management & Profile */}
        <div className="space-y-1 mt-auto pt-4 border-t border-slate-200/70 dark:border-slate-800/70">
          <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            My Workspace
          </div>
          {managementItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 text-slate-400" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* Quick study motivation widget */}
          <div className="mt-4 p-3 rounded-2xl bg-gradient-to-br from-blue-600/10 via-indigo-600/10 to-purple-600/10 border border-blue-500/20 text-xs">
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold mb-1">
              <Zap className="w-3.5 h-3.5" />
              <span>Today's Effort</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400 text-[11px]">
              <span>Questions Solved</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">{stats.totalQuestionsAsked}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400 text-[11px] mt-1">
              <span>Study Time</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">{stats.totalStudyMinutes} mins</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden animate-in fade-in"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div 
            className="fixed top-16 left-0 bottom-16 w-72 bg-white dark:bg-slate-900 p-4 overflow-y-auto border-r border-slate-200 dark:border-slate-800 animate-in slide-in-from-left duration-200"
            onClick={e => e.stopPropagation()}
          >
            <div className="space-y-4">
              <div>
                <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  Study Navigation
                </div>
                <div className="space-y-1">
                  {NAV_ITEMS.map(item => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleItemClick(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm ${
                          isActive
                            ? 'bg-blue-600 text-white font-bold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/20 text-white font-bold">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Quick Bottom Navigation Bar (App-like feel) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-around">
        {[
          { id: 'home', label: 'Home', icon: Home },
          { id: 'chat', label: 'Ask AI', icon: MessageSquare },
          { id: 'tutor', label: 'Tutor', icon: Sparkles },
          { id: 'quiz', label: 'Quiz', icon: HelpCircle },
          { id: 'notes', label: 'Notes', icon: FileText },
          { id: 'progress', label: 'Stats', icon: BarChart3 },
        ].map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item.id as ActiveTab)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-colors cursor-pointer ${
                isActive 
                  ? 'text-blue-600 dark:text-blue-400 font-bold' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''} transition-transform`} />
              <span className="text-[10px] mt-0.5 font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
