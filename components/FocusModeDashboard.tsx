/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Focus, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  Circle, 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Plus, 
  Trash2, 
  Volume2, 
  VolumeX, 
  Copy, 
  Check, 
  BookOpen, 
  Settings2, 
  Flame, 
  ArrowRight,
  Languages,
  Coffee,
  Brain,
  ListTodo,
  Timer as TimerIcon,
  MessageSquare,
  X,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { 
  UserProfile, 
  UserSettings, 
  Subject, 
  ChatMessage, 
  LanguageMode, 
  ActiveTab,
  AchievementNotification
} from '../types';
import { sendChatMessage } from '../services/geminiService';
import { MarkdownRenderer } from './MarkdownRenderer';
import { fireCelebrationConfetti, playRewardSound } from '../services/gamificationService';
import { AmbientSoundPlayer } from './AmbientSoundPlayer';

interface FocusModeDashboardProps {
  user: UserProfile;
  settings: UserSettings;
  subjects: Subject[];
  onUpdateSettings: (settings: Partial<UserSettings>) => void;
  onAddStudyMinutes: (minutes: number) => void;
  onSelectTab: (tab: ActiveTab) => void;
  onTriggerNotification?: (notif: Omit<AchievementNotification, 'id' | 'createdAt'>) => void;
  onOpenSettings: () => void;
}

interface FocusTask {
  id: string;
  title: string;
  subject: string;
  isCompleted: boolean;
  subtasks: { id: string; text: string; completed: boolean }[];
}

export const FocusModeDashboard: React.FC<FocusModeDashboardProps> = ({
  user,
  settings,
  subjects,
  onUpdateSettings,
  onAddStudyMinutes,
  onSelectTab,
  onTriggerNotification,
  onOpenSettings
}) => {
  // -------------------------------------------------------------
  // 1. FOCUS TASK STATE
  // -------------------------------------------------------------
  const [activeTask, setActiveTask] = useState<FocusTask>(() => {
    try {
      const saved = localStorage.getItem('masterstudy_focus_active_task');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    const defaultSubject = subjects[0]?.name || 'Mathematics';
    return {
      id: 'task_default',
      title: 'Master Quadratic Equations & Solve Practice Problems',
      subject: defaultSubject,
      isCompleted: false,
      subtasks: [
        { id: 'sub_1', text: 'Review standard form & discriminant formula', completed: true },
        { id: 'sub_2', text: 'Solve 5 practice factorization problems', completed: false },
        { id: 'sub_3', text: 'Ask AI tutor to explain tricky test questions', completed: false }
      ]
    };
  });

  const [isEditingTask, setIsEditingTask] = useState(false);
  const [taskInput, setTaskInput] = useState(activeTask.title);
  const [taskSubject, setTaskSubject] = useState(activeTask.subject);
  const [newSubtaskInput, setNewSubtaskInput] = useState('');

  // Persist focus task
  useEffect(() => {
    try {
      localStorage.setItem('masterstudy_focus_active_task', JSON.stringify(activeTask));
    } catch (e) {
      console.error(e);
    }
  }, [activeTask]);

  // -------------------------------------------------------------
  // 2. FOCUS TIMER STATE (POMODORO & DEEP WORK)
  // -------------------------------------------------------------
  const [timerMode, setTimerMode] = useState<'pomodoro' | 'deep' | 'break'>('pomodoro');
  const getInitialSeconds = (mode: 'pomodoro' | 'deep' | 'break') => {
    if (mode === 'pomodoro') return 25 * 60;
    if (mode === 'deep') return 50 * 60;
    return 5 * 60;
  };

  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);

  // Timer Tick Interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isRunning) {
      setIsRunning(false);
      setSessionCompleted(true);
      
      const studyMinutes = Math.round(totalSeconds / 60);
      if (studyMinutes > 0 && timerMode !== 'break') {
        onAddStudyMinutes(studyMinutes);
      }

      fireCelebrationConfetti('streak');
      if (settings.soundEffects) playRewardSound('streak_level');

      if (onTriggerNotification) {
        onTriggerNotification({
          type: 'streak',
          title: `🎯 ${studyMinutes}-Min Focus Session Completed!`,
          subtitle: `Great work focusing on "${activeTask.title}"!`,
          description: `Logged ${studyMinutes} minutes of focused study time.`,
          xpAwarded: studyMinutes * 3
        });
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, secondsLeft, totalSeconds, timerMode, activeTask.title, onAddStudyMinutes, settings.soundEffects, onTriggerNotification]);

  const handleSetTimerMode = (mode: 'pomodoro' | 'deep' | 'break') => {
    setTimerMode(mode);
    setIsRunning(false);
    const secs = getInitialSeconds(mode);
    setTotalSeconds(secs);
    setSecondsLeft(secs);
    setSessionCompleted(false);
  };

  const handleToggleTimer = () => {
    setIsRunning(prev => !prev);
    setSessionCompleted(false);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    const secs = getInitialSeconds(timerMode);
    setSecondsLeft(secs);
    setSessionCompleted(false);
  };

  const handleAddFiveMinutes = () => {
    setSecondsLeft(prev => prev + 300);
    setTotalSeconds(prev => prev + 300);
  };

  // Format time (MM:SS)
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  // Progress percentage (0 - 100)
  const progressPercent = totalSeconds > 0 ? Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100) : 0;

  // -------------------------------------------------------------
  // 3. MINIMALIST AI STUDY CHAT
  // -------------------------------------------------------------
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'focus_welcome',
      role: 'model',
      text: `Hello ${user.name.split(' ')[0]}! 🧘 I'm your dedicated Focus Mode study tutor.\n\nI'm set to **${activeTask.subject}** to help you complete: **"${activeTask.title}"**.\n\nAsk me anything you're stuck on, or choose one of the quick prompts below to get started!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      subject: activeTask.subject
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatLang, setChatLang] = useState<LanguageMode>('en');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  // Clean up speech
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSendMessage = async (customPrompt?: string) => {
    const promptToSend = (customPrompt || chatInput).trim();
    if (!promptToSend || chatLoading) return;

    const userMsg: ChatMessage = {
      id: 'user_' + Date.now(),
      role: 'user',
      text: promptToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      subject: activeTask.subject
    };

    setMessages(prev => [...prev, userMsg]);
    if (!customPrompt) setChatInput('');
    setChatLoading(true);

    try {
      const historyFormatted = messages.map(m => ({ role: m.role, text: m.text }));
      const response = await sendChatMessage({
        message: promptToSend,
        history: historyFormatted,
        grade: user.grade,
        language: chatLang,
        responseStyle: 'simple',
        subject: activeTask.subject
      });

      const modelMsg: ChatMessage = {
        id: 'model_' + Date.now(),
        role: 'model',
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        subject: activeTask.subject,
        followUps: response.followUps
      };

      setMessages(prev => [...prev, modelMsg]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [
        ...prev,
        {
          id: 'err_' + Date.now(),
          role: 'model',
          text: "I ran into a temporary issue connecting to the AI tutor. Please try asking again in a moment.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isError: true
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeakMessage = (id: string, text: string) => {
    if (!('speechSynthesis' in window)) return;

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#`_$\\]/g, ' ').substring(0, 400);
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  // -------------------------------------------------------------
  // TASK INTERACTION HANDLERS
  // -------------------------------------------------------------
  const handleToggleTaskCompletion = () => {
    const nextCompleted = !activeTask.isCompleted;
    setActiveTask(prev => ({
      ...prev,
      isCompleted: nextCompleted,
      subtasks: prev.subtasks.map(s => ({ ...s, completed: nextCompleted }))
    }));

    if (nextCompleted) {
      fireCelebrationConfetti('quiz_high');
      if (settings.soundEffects) playRewardSound('achievement');
      if (onTriggerNotification) {
        onTriggerNotification({
          type: 'badge',
          title: `🏆 Focus Task Completed!`,
          subtitle: `Finished: "${activeTask.title}"`,
          description: `All subtasks marked complete. Outstanding discipline!`,
          xpAwarded: 75
        });
      }
    }
  };

  const handleToggleSubtask = (subtaskId: string) => {
    setActiveTask(prev => {
      const updatedSubtasks = prev.subtasks.map(sub => 
        sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
      );
      const allDone = updatedSubtasks.every(s => s.completed);
      return {
        ...prev,
        isCompleted: allDone,
        subtasks: updatedSubtasks
      };
    });
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskInput.trim()) return;
    setActiveTask(prev => ({
      ...prev,
      subtasks: [
        ...prev.subtasks,
        { id: 'sub_' + Date.now(), text: newSubtaskInput.trim(), completed: false }
      ]
    }));
    setNewSubtaskInput('');
  };

  const handleDeleteSubtask = (subId: string) => {
    setActiveTask(prev => ({
      ...prev,
      subtasks: prev.subtasks.filter(s => s.id !== subId)
    }));
  };

  const handleSaveEditedTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    setActiveTask(prev => ({
      ...prev,
      title: taskInput.trim(),
      subject: taskSubject,
      isCompleted: false
    }));
    setIsEditingTask(false);
  };

  // Quick preset tasks
  const presetSuggestions = [
    { title: 'Solve 10 Calculus & Trigonometry Questions', subject: 'Mathematics' },
    { title: 'Memorize Botany Plant Cell & Photosynthesis Stages', subject: 'Biology' },
    { title: 'Revise Newton Laws & Friction Numerical Problems', subject: 'Physics' },
    { title: 'Review Chemical Bonding & Periodic Table Trends', subject: 'Chemistry' }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
      
      {/* 1. TOP MINIMALIST STATUS BAR */}
      <header aria-label="Focus mode header" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:px-6 rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-indigo-200/60 dark:border-indigo-900/40 shadow-sm">
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Focus className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                Focus Mode
              </h1>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Zero Distractions
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Cognitive load reduced • Single-task deep learning
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          
          {/* Quick Header Ambient Sound Controller */}
          <AmbientSoundPlayer compact />

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold">
            <Flame className="w-4 h-4 text-amber-500" />
            <span>{user.streakDays} Day Streak</span>
          </div>

          <button
            onClick={() => onUpdateSettings({ focusMode: false })}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
            title="Exit Focus Mode and return to full dashboard"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Standard View</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Open Settings"
          >
            <Settings2 className="w-4 h-4" />
          </button>
        </div>

      </header>

      {/* 2. MAIN 2-COLUMN FOCUS INTERFACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Current Task (5 cols) & Timer */}
        <div className="lg:col-span-5 space-y-6 flex flex-col">
          
          {/* SECTION A: CURRENT TASK CARD */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 shadow-sm space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <ListTodo className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Active Study Goal
                </h2>
              </div>

              <button
                onClick={() => {
                  setIsEditingTask(!isEditingTask);
                  setTaskInput(activeTask.title);
                  setTaskSubject(activeTask.subject);
                }}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                {isEditingTask ? 'Cancel' : 'Change Task'}
              </button>
            </div>

            {/* Task Edit Form */}
            {isEditingTask ? (
              <form onSubmit={handleSaveEditedTask} className="space-y-3 animate-in fade-in">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">
                    Subject
                  </label>
                  <select
                    value={taskSubject}
                    onChange={(e) => setTaskSubject(e.target.value)}
                    className="w-full text-xs font-semibold p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 block mb-1">
                    What are you working on right now?
                  </label>
                  <input
                    type="text"
                    value={taskInput}
                    onChange={(e) => setTaskInput(e.target.value)}
                    placeholder="e.g. Chapter 4 Thermodynamics Review"
                    className="w-full text-xs font-semibold p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Quick Preset Topics */}
                <div className="space-y-1 pt-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Quick Presets:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {presetSuggestions.map((item, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setTaskInput(item.title);
                          setTaskSubject(item.subject);
                        }}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 transition-colors"
                      >
                        {item.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 shadow-xs transition-colors"
                  >
                    Set Focus Task
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                
                {/* Main Task Header */}
                <div className={`p-4 rounded-2xl border transition-all ${
                  activeTask.isCompleted
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200/80 dark:border-emerald-900/50'
                    : 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/30'
                }`}>
                  <div className="flex items-start gap-3">
                    <button
                      onClick={handleToggleTaskCompletion}
                      className="mt-0.5 text-indigo-600 dark:text-indigo-400 hover:scale-110 transition-transform cursor-pointer"
                      title={activeTask.isCompleted ? "Mark incomplete" : "Mark task complete"}
                    >
                      {activeTask.isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-500/20" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-400 hover:text-indigo-500" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                        {activeTask.subject}
                      </span>
                      <h3 className={`text-sm sm:text-base font-extrabold mt-1 leading-snug ${
                        activeTask.isCompleted 
                          ? 'line-through text-slate-400 dark:text-slate-500' 
                          : 'text-slate-900 dark:text-white'
                      }`}>
                        {activeTask.title}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Subtask Micro-Steps to Reduce Cognitive Overwhelm */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                    <span>ACTION CHECKLIST ({activeTask.subtasks.filter(s => s.completed).length}/{activeTask.subtasks.length})</span>
                  </div>

                  <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                    {activeTask.subtasks.map((sub) => (
                      <div
                        key={sub.id}
                        className="group flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <button
                          onClick={() => handleToggleSubtask(sub.id)}
                          className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                        >
                          {sub.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0 group-hover:text-indigo-500" />
                          )}
                          <span className={`text-xs font-medium truncate ${
                            sub.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-200'
                          }`}>
                            {sub.text}
                          </span>
                        </button>

                        <button
                          onClick={() => handleDeleteSubtask(sub.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 transition-all"
                          title="Delete subtask"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add Subtask Input */}
                  <form onSubmit={handleAddSubtask} className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={newSubtaskInput}
                      onChange={(e) => setNewSubtaskInput(e.target.value)}
                      placeholder="Add micro-step (e.g. Solve Question 3)..."
                      className="flex-1 text-xs px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden"
                    />
                    <button
                      type="submit"
                      disabled={!newSubtaskInput.trim()}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 disabled:opacity-40 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </form>
                </div>

              </div>
            )}

          </div>

          {/* SECTION B: FOCUS TIMER CARD */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 shadow-sm space-y-5">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <TimerIcon className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Focus Timer
                </h2>
              </div>

              {/* Mode Selectors */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                <button
                  onClick={() => handleSetTimerMode('pomodoro')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    timerMode === 'pomodoro'
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  25m Pomodoro
                </button>
                <button
                  onClick={() => handleSetTimerMode('deep')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    timerMode === 'deep'
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  50m Deep
                </button>
                <button
                  onClick={() => handleSetTimerMode('break')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    timerMode === 'break'
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  5m Break
                </button>
              </div>
            </div>

            {/* Visual Digital Timer Center */}
            <div className="flex flex-col items-center justify-center py-2 space-y-3">
              
              {/* Giant Readable Time */}
              <div className="text-5xl sm:text-6xl font-black tracking-tight font-mono text-slate-900 dark:text-white select-none">
                {formatTime(secondsLeft)}
              </div>

              {/* Progress Line */}
              <div className="w-full max-w-xs h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${
                    timerMode === 'break'
                      ? 'bg-emerald-500'
                      : 'bg-gradient-to-r from-indigo-500 to-blue-500'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="text-xs font-semibold text-slate-400">
                {isRunning ? (
                  <span className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-bold animate-pulse">
                    <Brain className="w-3.5 h-3.5" />
                    Focus Session Active
                  </span>
                ) : sessionCompleted ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                    🎉 Session Finished! Time recorded.
                  </span>
                ) : (
                  <span>Ready to start focused block</span>
                )}
              </div>
            </div>

            {/* Timer Buttons */}
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={handleToggleTimer}
                className={`px-6 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-2 shadow-md transition-all transform hover:scale-105 cursor-pointer ${
                  isRunning
                    ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/25'
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>{secondsLeft === totalSeconds ? 'Start Session' : 'Resume'}</span>
                  </>
                )}
              </button>

              <button
                onClick={handleResetTimer}
                className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold transition-colors"
                title="Reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                onClick={handleAddFiveMinutes}
                className="px-3 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold transition-colors"
                title="Add 5 minutes"
              >
                +5 Min
              </button>
            </div>

          </div>

          {/* SECTION C: BACKGROUND AMBIENT SOUND PLAYER */}
          <AmbientSoundPlayer />

        </div>

        {/* RIGHT COLUMN: Minimalist AI Study Chat (7 cols) */}
        <div className="lg:col-span-7 flex flex-col h-[650px] sm:h-[720px] rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 shadow-sm overflow-hidden">
          
          {/* Chat Header */}
          <div className="p-4 sm:px-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-xs">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Focus AI Assistant
                </h3>
                <p className="text-[11px] text-slate-400 font-medium">
                  Oriented to: <span className="text-indigo-600 dark:text-indigo-400 font-bold">{activeTask.subject}</span>
                </p>
              </div>
            </div>

            {/* Language Indicator */}
            <div className="flex items-center gap-1">
              <span className="px-2 py-1 rounded-lg text-[10px] font-bold bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                English
              </span>
            </div>
          </div>

          {/* Quick Context Prompt Pills */}
          <div className="px-4 py-2 bg-indigo-50/40 dark:bg-indigo-950/20 border-b border-indigo-100/50 dark:border-indigo-900/30 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 shrink-0">
              💡 Quick Ask:
            </span>
            {[
              `Explain "${activeTask.title.substring(0, 24)}..." step-by-step`,
              `Give me 3 high-yield exam formulas for this topic`,
              `Test my understanding with 1 tricky concept question`,
              `Provide a real-world analogy to remember this easily`
            ].map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                disabled={chatLoading}
                className="text-[11px] font-semibold whitespace-nowrap px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors shrink-0 disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in`}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-tr-xs shadow-xs'
                      : msg.isError
                      ? 'bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 rounded-tl-xs'
                      : 'bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-slate-800 dark:text-slate-100 rounded-tl-xs'
                  }`}>
                    
                    {/* Message Body */}
                    {isUser ? (
                      <p className="whitespace-pre-wrap font-medium">{msg.text}</p>
                    ) : (
                      <div className="markdown-content">
                        <MarkdownRenderer content={msg.text} />
                      </div>
                    )}

                    {/* Footer Actions for Model */}
                    {!isUser && !msg.isError && (
                      <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-200/50 dark:border-slate-700/50 text-[10px] text-slate-400">
                        <span>{msg.timestamp}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleSpeakMessage(msg.id, msg.text)}
                            className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                            title={speakingId === msg.id ? "Stop voice" : "Read aloud"}
                          >
                            {speakingId === msg.id ? (
                              <VolumeX className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <button
                            onClick={() => handleCopyMessage(msg.id, msg.text)}
                            className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                            title="Copy explanation"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Interactive Follow-up Prompts */}
                    {msg.followUps && msg.followUps.length > 0 && (
                      <div className="mt-3 pt-2 border-t border-slate-200/50 dark:border-slate-700/50 space-y-1">
                        <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
                          Suggested Next Steps:
                        </span>
                        <div className="flex flex-col gap-1">
                          {msg.followUps.slice(0, 2).map((followUp, fIdx) => (
                            <button
                              key={fIdx}
                              onClick={() => handleSendMessage(followUp)}
                              className="text-left text-[11px] text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:underline flex items-center gap-1 font-medium"
                            >
                              <ArrowRight className="w-3 h-3 text-indigo-500 shrink-0" />
                              <span className="truncate">{followUp}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>

                  {isUser && (
                    <div className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* AI Loading Bubble */}
            {chatLoading && (
              <div className="flex gap-3 justify-start items-center">
                <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
                  <span>AI Tutor is formulating a focused explanation...</span>
                </div>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Chat Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3.5 sm:p-4 bg-slate-50/80 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={`Ask a question about ${activeTask.subject}...`}
              className="flex-1 text-xs sm:text-sm px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 shadow-inner"
              disabled={chatLoading}
            />

            <button
              type="submit"
              disabled={!chatInput.trim() || chatLoading}
              className="p-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white shadow-md shadow-indigo-500/20 transition-all cursor-pointer"
              title="Send question"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
};
