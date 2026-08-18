/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { 
  UserCheck, 
  Flame, 
  GraduationCap, 
  Target, 
  BookOpen, 
  Save, 
  Check, 
  Sparkles, 
  Award,
  Clock,
  Languages,
  Trophy,
  User
} from 'lucide-react';
import { UserProfile, UserStats, GradeLevel, LanguageMode } from '../types';
import { Achievements } from './Achievements';

interface StudentProfileProps {
  user: UserProfile;
  stats: UserStats;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  onOpenAuth: () => void;
}

export const StudentProfile: React.FC<StudentProfileProps> = ({
  user,
  stats,
  onUpdateProfile,
  onOpenAuth
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'achievements'>('achievements');
  const [name, setName] = useState(user.name);
  const [grade, setGrade] = useState<GradeLevel>(user.grade);
  const [goalHours, setGoalHours] = useState(user.studyGoalHoursPerDay);
  const [targetExam, setTargetExam] = useState(user.targetExam || 'CBSE 10th Board Exams');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const gradeOptions: GradeLevel[] = [
    'Class 6',
    'Class 7',
    'Class 8',
    'Class 9',
    'Class 10',
    'Class 11 (Intermediate 1st Year)',
    'Class 12 (Intermediate 2nd Year)',
    'Undergraduate / College',
    'Competitive Exam (NEET / JEE / UPSC)'
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: name.trim(),
      grade: grade,
      studyGoalHoursPerDay: goalHours,
      targetExam: targetExam.trim()
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      
      {/* 1. PROFILE BANNER CARD */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white shadow-xl flex flex-col sm:flex-row items-center gap-6">
        <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl font-extrabold shadow-md shrink-0 border border-white/30">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover rounded-2xl" />
          ) : (
            user.name.charAt(0)
          )}
        </div>

        <div className="space-y-1 text-center sm:text-left flex-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{user.isGuest ? 'Guest Student' : 'Verified Learner'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold font-display">{user.name}</h2>
          <p className="text-xs sm:text-sm text-blue-100 font-medium">
            {user.grade} • Target: {user.targetExam || 'Academic Excellence'}
          </p>
        </div>

        {user.isGuest && (
          <button
            onClick={onOpenAuth}
            className="px-4 py-2 bg-white text-blue-700 text-xs font-bold rounded-xl shadow hover:bg-blue-50 transition-colors shrink-0"
          >
            Create Permanent Account
          </button>
        )}
      </div>

      {/* 2. SUB-NAVIGATION TABS (Badges & Achievements / Academic Profile) */}
      <div className="flex items-center justify-center sm:justify-start gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 w-fit mx-auto sm:mx-0">
        <button
          id="profile-subtab-achievements"
          onClick={() => setActiveSubTab('achievements')}
          className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'achievements'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/50 dark:border-slate-700/50'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Trophy className="w-4 h-4 text-amber-500" />
          <span>Achievements & Badges</span>
        </button>

        <button
          id="profile-subtab-edit"
          onClick={() => setActiveSubTab('profile')}
          className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'profile'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/50 dark:border-slate-700/50'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <User className="w-4 h-4 text-blue-500" />
          <span>Academic Settings</span>
        </button>
      </div>

      {/* 3. CONDITIONAL SUBTAB VIEW */}
      {activeSubTab === 'achievements' ? (
        <Achievements 
          user={user} 
          stats={stats} 
        />
      ) : (
        /* 4. PROFILE EDIT FORM */
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Target className="w-5 h-5 text-blue-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Academic Profile & Study Preferences
            </h3>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Full Student Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Current Class / Grade Level
                </label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as GradeLevel)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {gradeOptions.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Target Exam / Goal
                </label>
                <input
                  type="text"
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                  placeholder="e.g. CBSE Boards, Telangana SSC, AP Inter, NEET, JEE..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Daily Target Study Hours ({goalHours} hrs/day)
              </label>
              <input
                type="range"
                min={1}
                max={10}
                step={0.5}
                value={goalHours}
                onChange={(e) => setGoalHours(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>1 Hour</span>
                <span>4 Hours (Recommended)</span>
                <span>10 Hours</span>
              </div>
            </div>

            <div className="pt-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
              {savedSuccess ? (
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  <span>Profile Updated Successfully!</span>
                </span>
              ) : <div />}

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Academic Profile</span>
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
