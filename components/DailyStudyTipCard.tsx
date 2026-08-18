/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { 
  Lightbulb, 
  Sparkles, 
  Brain, 
  RotateCw, 
  Volume2, 
  VolumeX, 
  Bookmark, 
  BookmarkCheck, 
  Share2, 
  Check, 
  ArrowRight, 
  ChevronDown, 
  ChevronUp, 
  Zap, 
  Target, 
  Languages, 
  Layers, 
  FileText, 
  HelpCircle, 
  AlignLeft, 
  Calculator, 
  Calendar,
  MessageSquare
} from 'lucide-react';
import { DailyStudyTip, LanguageMode, GradeLevel, ActiveTab, UserProfile } from '../types';
import { getDailyStudyTip } from '../services/geminiService';

interface DailyStudyTipCardProps {
  user: UserProfile;
  onSelectTab: (tab: ActiveTab) => void;
  onQuickAsk: (prompt: string, subject?: string) => void;
}

export const DailyStudyTipCard: React.FC<DailyStudyTipCardProps> = ({
  user,
  onSelectTab,
  onQuickAsk
}) => {
  const [tip, setTip] = useState<DailyStudyTip | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<LanguageMode>(user.preferredLanguage || 'en');
  const [showScience, setShowScience] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Load Daily Tip
  const loadTip = async (force: boolean = false, lang: LanguageMode = language) => {
    setLoading(true);
    stopSpeech();
    try {
      const result = await getDailyStudyTip({
        language: lang,
        grade: user.grade,
        forceRefresh: force
      });
      setTip(result);
      checkIfSaved(result.id);
    } catch (err) {
      console.error("Error loading daily study tip:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTip(false, user.preferredLanguage || 'en');
    setLanguage(user.preferredLanguage || 'en');
  }, [user.preferredLanguage, user.grade]);

  // Check if current tip is bookmarked in localStorage
  const checkIfSaved = (tipId: string) => {
    try {
      const savedList = JSON.parse(localStorage.getItem('masterstudy_saved_tips') || '[]');
      setIsSaved(savedList.some((t: any) => t.id === tipId));
    } catch {
      setIsSaved(false);
    }
  };

  // Toggle Save / Bookmark
  const toggleSave = () => {
    if (!tip) return;
    try {
      const savedList: DailyStudyTip[] = JSON.parse(localStorage.getItem('masterstudy_saved_tips') || '[]');
      if (isSaved) {
        const filtered = savedList.filter(t => t.id !== tip.id);
        localStorage.setItem('masterstudy_saved_tips', JSON.stringify(filtered));
        setIsSaved(false);
      } else {
        const updated = [{ ...tip, isSaved: true }, ...savedList.filter(t => t.id !== tip.id)];
        localStorage.setItem('masterstudy_saved_tips', JSON.stringify(updated));
        setIsSaved(true);
      }
    } catch (e) {
      console.warn("Could not save tip:", e);
    }
  };

  // Copy Tip Text
  const copyTip = () => {
    if (!tip) return;
    const shareText = `💡 Did You Know? • Learning Science Tip\n\n` +
      `📌 Technique: ${tip.techniqueName}\n\n` +
      `🎯 Insight: ${tip.didYouKnowHook}\n\n` +
      `🚀 Action Steps:\n` + tip.actionSteps.map((s, i) => `${i + 1}. ${s}`).join('\n') + `\n\n` +
      `🔬 The Science: ${tip.scientificBasis}\n\n` +
      `✨ Example: ${tip.concreteExample}\n\n` +
      `💬 Motto: "${tip.keyTakeaway}"\n\n` +
      `— Master Study AI`;
    
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Text to Speech
  const toggleSpeech = () => {
    if (!tip) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }

    if ('speechSynthesis' in window) {
      const textToSpeak = `Did you know? ${tip.didYouKnowHook}. The technique is ${tip.techniqueName}. ${tip.actionSteps.join('. ')}. Key Takeaway: ${tip.keyTakeaway}`;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      if (language === 'te') {
        utterance.lang = 'te-IN';
      } else {
        utterance.lang = 'en-US';
      }

      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const stopSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // Handle Tool Navigation
  const handleLaunchTool = () => {
    if (!tip) return;
    if (tip.suggestedPrompt) {
      onQuickAsk(tip.suggestedPrompt);
    } else {
      onSelectTab(tip.suggestedTab || 'tutor');
    }
  };

  // Category Color Badges
  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'Deep Comprehension':
        return { bg: 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800' };
      case 'Memory & Retention':
        return { bg: 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800' };
      case 'Active Learning':
        return { bg: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' };
      case 'Exam Strategy':
        return { bg: 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800' };
      case 'Focus & Time':
        return { bg: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800' };
      default:
        return { bg: 'bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800' };
    }
  };

  // Tool name and icon resolver
  const getToolInfo = (tab: ActiveTab) => {
    switch (tab) {
      case 'tutor':
        return { name: 'AI Tutor Explanation', icon: Sparkles, color: 'text-amber-500' };
      case 'flashcards':
        return { name: 'Active Recall Flashcards', icon: Layers, color: 'text-blue-500' };
      case 'quiz':
        return { name: 'AI Practice Quiz', icon: HelpCircle, color: 'text-emerald-500' };
      case 'notes':
        return { name: 'High-Yield Notes Generator', icon: FileText, color: 'text-purple-500' };
      case 'summarizer':
        return { name: 'Textbook Chapter Summarizer', icon: AlignLeft, color: 'text-teal-500' };
      case 'solver':
        return { name: 'Step-by-Step Problem Solver', icon: Calculator, color: 'text-rose-500' };
      case 'planner':
        return { name: 'Personalized Study Planner', icon: Calendar, color: 'text-indigo-500' };
      default:
        return { name: 'AI Teacher Chat', icon: MessageSquare, color: 'text-blue-500' };
    }
  };

  const toolInfo = tip ? getToolInfo(tip.suggestedTab) : getToolInfo('tutor');
  const ToolIcon = toolInfo.icon;
  const badgeStyle = tip ? getCategoryBadge(tip.category) : getCategoryBadge('Active Learning');

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500/10 via-amber-50/50 to-orange-500/5 dark:from-amber-950/20 dark:via-slate-900 dark:to-orange-950/10 border-2 border-amber-300/60 dark:border-amber-600/30 shadow-md shadow-amber-500/5 transition-all">
      
      {/* Decorative top accent gradient bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-600" />

      <div className="p-5 sm:p-7 space-y-5">
        
        {/* TOP BAR: Tag, Date, Language Toggle, and Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/60 dark:border-slate-800 pb-4">
          
          {/* Header Tag */}
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500 text-white shadow-md shadow-amber-500/20 animate-bounce">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400 font-display flex items-center gap-1.5">
                  <span>Did You Know?</span>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 lowercase first-letter:uppercase">Daily Learning Science</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Evidence-based cognitive study technique for {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Action Bar (Refresh, Audio, Bookmark, Copy) */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            
            {/* English Badge */}
            <div className="flex items-center bg-white dark:bg-slate-800 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm text-xs font-bold text-slate-700 dark:text-slate-300">
              <span>English</span>
            </div>

            {/* Audio Speech Read Aloud */}
            <button
              onClick={toggleSpeech}
              disabled={loading || !tip}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isSpeaking 
                  ? 'bg-amber-500 text-white border-amber-600 animate-pulse' 
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:text-amber-600 hover:border-amber-300'
              }`}
              title={isSpeaking ? "Stop Voice Readout" : "Listen to Daily Tip (Audio TTS)"}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Bookmark / Save */}
            <button
              onClick={toggleSave}
              disabled={loading || !tip}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isSaved 
                  ? 'bg-amber-500/10 text-amber-600 border-amber-300 dark:border-amber-700 font-bold' 
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:text-amber-600 hover:border-amber-300'
              }`}
              title={isSaved ? "Saved to Bookmarked Tips" : "Save this study technique"}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4 text-amber-600" /> : <Bookmark className="w-4 h-4" />}
            </button>

            {/* Copy / Share */}
            <button
              onClick={copyTip}
              disabled={loading || !tip}
              className="p-2 rounded-xl bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:text-amber-600 hover:border-amber-300 transition-all cursor-pointer"
              title="Copy Tip to Clipboard"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
            </button>

            {/* Refresh / Next Tip Button */}
            <button
              onClick={() => loadTip(true)}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-sm hover:shadow transition-all cursor-pointer disabled:opacity-50"
              title="Generate another learning technique with Gemini API"
            >
              <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">New Tip</span>
            </button>

          </div>
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="py-8 flex flex-col items-center justify-center gap-3 text-center">
            <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
            <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Generating today's evidence-based study technique with Gemini AI...
            </div>
            <p className="text-xs text-slate-500 max-w-sm">
              Analyzing cognitive psychology research, memory retrieval patterns, and active recall methods.
            </p>
          </div>
        )}

        {/* MAIN TIP CONTENT */}
        {!loading && tip && (
          <div className="space-y-4">
            
            {/* Title & Category Badge */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white font-display flex items-center gap-2">
                  <span>{tip.techniqueName}</span>
                </h3>
                {tip.englishName && language !== 'en' && (
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {tip.englishName}
                  </p>
                )}
              </div>

              <div className={`px-3 py-1 rounded-full text-xs font-bold border ${badgeStyle.bg} flex items-center gap-1.5 shadow-xs`}>
                <Brain className="w-3.5 h-3.5" />
                <span>{tip.category}</span>
              </div>
            </div>

            {/* 1. Eye-Opening Hook Banner */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-600/30 shadow-sm relative">
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>The Cognitive Insight</span>
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100 leading-relaxed font-display">
                "{tip.didYouKnowHook}"
              </p>
            </div>

            {/* 2. Action Steps (How to apply in today's study) */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-amber-500" />
                <span>How to Apply in Today's Study:</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {tip.actionSteps.map((step, idx) => (
                  <div 
                    key={idx} 
                    className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 flex items-start gap-3 shadow-xs"
                  >
                    <span className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                      {idx + 1}
                    </span>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Concrete Subject Example & Science Accordion */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
              
              {/* Subject Example Box */}
              <div className="lg:col-span-7 p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40 text-xs space-y-1">
                <div className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-600" />
                  <span>Real-World Classroom Example:</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {tip.concreteExample}
                </p>
              </div>

              {/* Scientific Mechanism Toggle Card */}
              <div className="lg:col-span-5 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs flex flex-col justify-between">
                <div>
                  <button
                    onClick={() => setShowScience(!showScience)}
                    className="w-full flex items-center justify-between text-left font-bold text-slate-800 dark:text-slate-200 hover:text-amber-600 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Brain className="w-3.5 h-3.5 text-purple-500" />
                      <span>The Cognitive Science (Why It Works)</span>
                    </span>
                    {showScience ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </button>

                  <div className={`mt-2 text-slate-600 dark:text-slate-300 leading-relaxed ${showScience ? 'block' : 'line-clamp-2 text-slate-500'}`}>
                    {tip.scientificBasis}
                  </div>
                </div>

                {!showScience && (
                  <button
                    onClick={() => setShowScience(true)}
                    className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline mt-1 self-start cursor-pointer"
                  >
                    Read full research explanation →
                  </button>
                )}
              </div>

            </div>

            {/* 4. Bottom Launch Action & Key Takeaway Banner */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white flex flex-wrap items-center justify-between gap-3 shadow-md shadow-amber-600/10">
              
              {/* Motto / Punchline */}
              <div className="flex items-center gap-2 max-w-xl">
                <span className="text-base">💬</span>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-200">Daily Study Motto</div>
                  <div className="text-xs sm:text-sm font-bold font-display italic">
                    "{tip.keyTakeaway}"
                  </div>
                </div>
              </div>

              {/* Direct Tool Launch Button */}
              <button
                onClick={handleLaunchTool}
                className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-amber-50 font-extrabold text-xs shadow-md transition-all flex items-center gap-2 hover:scale-105 cursor-pointer shrink-0"
                title={`Try this technique with ${toolInfo.name}`}
              >
                <ToolIcon className={`w-4 h-4 ${toolInfo.color}`} />
                <span>Practice with {toolInfo.name.split(' ')[0]}</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
              </button>

            </div>

          </div>
        )}

      </div>

    </div>
  );
};
