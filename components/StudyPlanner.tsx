/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { 
  Calendar, 
  Sparkles, 
  CheckCircle2, 
  Circle, 
  Clock, 
  BookOpen, 
  Flame, 
  Zap, 
  ArrowRight, 
  Timer, 
  Check, 
  Copy,
  Plus
} from 'lucide-react';
import { UserProfile, UserSettings, Subject, StudyPlan, ActiveTab } from '../types';
import { generateStudyPlanWithAI } from '../services/geminiService';
import { MarkdownRenderer } from './MarkdownRenderer';

interface StudyPlannerProps {
  user: UserProfile;
  settings: UserSettings;
  subjects: Subject[];
  studyPlan: StudyPlan | null;
  onSaveStudyPlan: (plan: StudyPlan) => void;
  onStartPomodoroSession?: (minutes: number) => void;
  onSelectTab: (tab: ActiveTab) => void;
}

export const StudyPlanner: React.FC<StudyPlannerProps> = ({
  user,
  settings,
  subjects,
  studyPlan,
  onSaveStudyPlan,
  onStartPomodoroSession,
  onSelectTab
}) => {
  const [examName, setExamName] = useState(studyPlan?.examName || 'Upcoming Term Exams');
  const [daysRemaining, setDaysRemaining] = useState(studyPlan?.daysRemaining || 14);
  const [hoursPerDay, setHoursPerDay] = useState(user.studyGoalHoursPerDay || 4);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(subjects.map(s => s.name).slice(0, 4));
  const [loading, setLoading] = useState(false);
  const [completedTasks, setCompletedTasks] = useState<{ [key: string]: boolean }>({});
  const [copied, setCopied] = useState(false);

  const toggleSubject = (sub: string) => {
    if (selectedSubjects.includes(sub)) {
      if (selectedSubjects.length > 1) {
        setSelectedSubjects(selectedSubjects.filter(s => s !== sub));
      }
    } else {
      setSelectedSubjects([...selectedSubjects, sub]);
    }
  };

  const handleGeneratePlan = async () => {
    if (!examName.trim() || loading) return;
    setLoading(true);

    try {
      const plan = await generateStudyPlanWithAI({
        examName: examName,
        daysRemaining: daysRemaining,
        hoursPerDay: hoursPerDay,
        subjects: selectedSubjects,
        grade: user.grade
      });
      onSaveStudyPlan(plan);
      setCompletedTasks({});
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (taskId: string) => {
    setCompletedTasks(prev => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
  };

  // Calculate task completion progress
  const totalTasks = studyPlan ? studyPlan.schedule.reduce((acc, day) => acc + day.tasks.length, 0) : 0;
  const finishedTasks = Object.values(completedTasks).filter(Boolean).length;
  const progressPercent = totalTasks > 0 ? Math.round((finishedTasks / totalTasks) * 100) : 0;

  const copyPlan = () => {
    if (!studyPlan) return;
    const text = `Study Plan: ${studyPlan.examName} (${studyPlan.daysRemaining} Days)\n` +
      `Strategy: ${studyPlan.strategyOverview}\n\n` +
      studyPlan.schedule.map(d => `Day ${d.dayNumber} (${d.subject}): ${d.topic}\n` + d.tasks.map(t => `- ${t}`).join('\n')).join('\n\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      
      {/* 1. PLANNER GENERATOR CARD */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white">
              AI Intelligent Study & Exam Planner
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Generate a balanced day-by-day timetable tailored to your target exam date and daily focus hours
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          
          {/* Exam Name */}
          <div className="sm:col-span-6">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Exam or Goal Name
            </label>
            <input
              type="text"
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
              placeholder="e.g. CBSE 10th Board Exams, Final Physics Test, JEE Main..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm font-medium border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Days Remaining */}
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Days Left for Prep
            </label>
            <select
              value={daysRemaining}
              onChange={(e) => setDaysRemaining(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value={7}>7 Days (1 Week Sprint)</option>
              <option value={14}>14 Days (2 Weeks Balanced)</option>
              <option value={21}>21 Days (3 Weeks)</option>
              <option value={30}>30 Days (1 Month Complete)</option>
            </select>
          </div>

          {/* Hours per day */}
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Daily Study Hours
            </label>
            <select
              value={hoursPerDay}
              onChange={(e) => setHoursPerDay(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value={2}>2 Hours/day</option>
              <option value={3}>3 Hours/day</option>
              <option value={4}>4 Hours/day (Recommended)</option>
              <option value={6}>6 Hours/day (Intensive)</option>
            </select>
          </div>

          {/* Subject Inclusion Chips */}
          <div className="sm:col-span-12 space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Include Subjects in Timetable:
            </label>
            <div className="flex flex-wrap gap-2">
              {subjects.map((sub) => {
                const isSelected = selectedSubjects.includes(sub.name);
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => toggleSubject(sub.name)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    {sub.name}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={handleGeneratePlan}
            disabled={!examName.trim() || loading}
            className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-500/20 hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>AI is creating timetable...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Generate Study Timetable</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. ACTIVE STUDY PLAN VIEW */}
      {studyPlan && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* Header & Overall Strategy */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-900 via-slate-900 to-slate-950 text-white shadow-xl space-y-4 border border-indigo-800/40">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-400">
                  {studyPlan.daysRemaining} Days Schedule • {studyPlan.hoursPerDay}h / day
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold font-display text-white mt-1">
                  {studyPlan.examName}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={copyPlan}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>

                <button
                  onClick={() => onSelectTab('progress')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-indigo-500 text-white hover:bg-indigo-600 transition-colors shadow"
                >
                  <Timer className="w-3.5 h-3.5" />
                  <span>Start Focus Timer</span>
                </button>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed font-medium">
              <MarkdownRenderer content={studyPlan.strategyOverview} />
            </p>

            {/* Checklist Progress Bar */}
            <div className="space-y-1.5 pt-2 border-t border-white/10">
              <div className="flex justify-between text-xs text-indigo-200">
                <span>Task Checklist Progress</span>
                <span className="font-bold">{finishedTasks} of {totalTasks} Tasks Done ({progressPercent}%)</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-black/40 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-400 to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Daily Schedule Cards */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Daily Action Plan & Topic Checklists
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {studyPlan.schedule.map((day) => (
                <div 
                  key={day.dayNumber}
                  className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                        Day {day.dayNumber}
                      </span>
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        {day.estimatedMinutes} mins ({Math.round(day.estimatedMinutes / 60 * 10) / 10} hrs)
                      </span>
                    </div>

                    <div className="text-xs font-extrabold text-blue-600 dark:text-blue-400">
                      {day.subject}
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {day.topic}
                    </h4>

                    {/* Task checklist */}
                    <div className="mt-3 space-y-2">
                      {day.tasks.map((task, taskIdx) => {
                        const taskId = `day_${day.dayNumber}_task_${taskIdx}`;
                        const isDone = completedTasks[taskId] || false;
                        return (
                          <div
                            key={taskId}
                            onClick={() => toggleTask(taskId)}
                            className={`p-2.5 rounded-xl border text-xs font-medium flex items-start gap-2.5 cursor-pointer transition-all ${
                              isDone
                                ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 line-through opacity-80'
                                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/70 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                            }`}
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                            )}
                            <span className="leading-relaxed">{task}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pomodoro link */}
                  <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-400">
                      Recommended: {Math.ceil(day.estimatedMinutes / 25)} Pomodoro Cycles
                    </span>
                    <button
                      onClick={() => onSelectTab('progress')}
                      className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      <span>Focus Now</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
