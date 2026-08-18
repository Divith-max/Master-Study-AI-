/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { 
  Settings, 
  X, 
  Moon, 
  Sun, 
  Languages, 
  Sparkles, 
  Volume2, 
  RotateCcw, 
  ShieldCheck,
  GraduationCap,
  Focus,
  Check
} from 'lucide-react';
import { UserSettings, LanguageMode } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onUpdateSettings: (settings: Partial<UserSettings>) => void;
  onResetData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetData
}) => {
  if (!isOpen) return null;

  const handleLanguageChange = (lang: LanguageMode) => {
    onUpdateSettings({ language: lang });
  };

  const handleStyleChange = (style: 'simple' | 'detailed' | 'exam-oriented') => {
    onUpdateSettings({ responseStyle: style });
  };

  const handleThemeChange = (dark: boolean) => {
    onUpdateSettings({ darkMode: dark });
    if (dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleFocusModeToggle = (enabled: boolean) => {
    onUpdateSettings({ focusMode: enabled });
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Study & AI Assistant Settings
              </h3>
              <p className="text-xs text-slate-400">Customize your learning environment</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. Focus Mode Toggle (Minimalist Dashboard) */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50/80 to-blue-50/80 dark:from-indigo-950/30 dark:to-blue-950/30 border border-indigo-200/80 dark:border-indigo-800/60 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className={`p-2.5 rounded-xl shrink-0 ${
                settings.focusMode
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                  : 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50'
              }`}>
                <Focus className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Minimalist Focus Mode
                  </span>
                  {settings.focusMode && (
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                  Replaces the standard dashboard with a streamlined interface showing only your current study task, focus timer, and AI tutor chat to eliminate distractions and reduce cognitive load.
                </p>
              </div>
            </div>

            {/* Toggle Switch */}
            <button
              onClick={() => handleFocusModeToggle(!settings.focusMode)}
              role="switch"
              aria-checked={!!settings.focusMode}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                settings.focusMode ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  settings.focusMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 2. Appearance / Theme */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Interface Theme
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleThemeChange(false)}
              className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                !settings.darkMode
                  ? 'bg-blue-50 border-blue-500 text-blue-600 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sun className="w-4 h-4 text-amber-500" />
              <span>Light Mode</span>
            </button>

            <button
              onClick={() => handleThemeChange(true)}
              className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                settings.darkMode
                  ? 'bg-blue-950/40 border-blue-500 text-blue-400 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Moon className="w-4 h-4 text-indigo-400" />
              <span>Dark Mode</span>
            </button>
          </div>
        </div>

        {/* 3. AI Teaching Language */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Language
          </label>
          <div className="p-3 rounded-2xl border bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-900 dark:text-blue-200">
            <div className="text-xs font-bold flex items-center justify-between">
              <span>English (Standard)</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-600 dark:text-blue-400 font-bold">Active</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Standard clear English responses across all tutor and exam tools
            </div>
          </div>
        </div>

        {/* 3. AI Teaching Style */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
            AI Teaching & Explanation Style
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'simple', label: 'Intuitive & Simple' },
              { id: 'detailed', label: 'Deep Concept' },
              { id: 'exam-oriented', label: 'Exam High-Yield' }
            ].map((style) => (
              <button
                key={style.id}
                onClick={() => handleStyleChange(style.id as any)}
                className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all ${
                  settings.responseStyle === style.id
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {style.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4. Safety & Guidelines */}
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Age-Appropriate & Safe Learning</span>
          </div>
          <p className="text-[11px] text-emerald-900/80 dark:text-emerald-200/80 leading-relaxed">
            Master Study AI adheres to strict educational safety standards. All explanations, quizzes, and problem solutions are curated for academic accuracy.
          </p>
        </div>

        {/* 5. Reset Data Action */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Reset Study Data</div>
            <div className="text-[11px] text-slate-400">Clear chat history, quizzes, and notes cache</div>
          </div>
          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to reset all study stats and saved notes?")) {
                onResetData();
                onClose();
              }
            }}
            className="px-3 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 rounded-xl hover:bg-rose-100 transition-colors"
          >
            Reset All
          </button>
        </div>

      </div>
    </div>
  );
};
