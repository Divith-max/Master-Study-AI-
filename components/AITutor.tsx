/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Sparkles, 
  BookOpen, 
  Lightbulb, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  Copy, 
  Check, 
  Save, 
  Printer, 
  ArrowRight, 
  Flame, 
  Languages,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Volume2,
  VolumeX,
  StopCircle
} from 'lucide-react';
import { UserProfile, UserSettings, Subject, TutorExplanation, LanguageMode, GeneratedNotes } from '../types';
import { generateTutorExplanation } from '../services/geminiService';
import { MarkdownRenderer } from './MarkdownRenderer';

interface AITutorProps {
  user: UserProfile;
  settings: UserSettings;
  subjects: Subject[];
  onSaveNote: (note: GeneratedNotes) => void;
  onLaunchQuiz: (topic: string, subject: string) => void;
}

export const AITutor: React.FC<AITutorProps> = ({
  user,
  settings,
  subjects,
  onSaveNote,
  onLaunchQuiz
}) => {
  const [topic, setTopic] = useState('');
  const [selectedSubject, setSelectedSubject] = useState(subjects[0]?.name || 'Physics');
  const [language, setLanguage] = useState<LanguageMode>('en');
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState<TutorExplanation | null>(null);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [revealedAnswers, setRevealedAnswers] = useState<{ [idx: number]: boolean }>({});
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // Cleanup speech synthesis on component unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const sampleTopics = [
    { name: "Newton's Laws of Motion & Inertia", sub: "Physics" },
    { name: "Photosynthesis & Light-Dependent Reactions", sub: "Biology" },
    { name: "Quadratic Formula & Nature of Roots", sub: "Mathematics" },
    { name: "Chemical Reactions & Balancing Equations", sub: "Chemistry" },
    { name: "Electromagnetic Induction & Faraday's Law", sub: "Physics" },
    { name: "Object-Oriented Programming (OOP) in Python", sub: "Computer Science" }
  ];

  // Text-To-Speech function using Web SpeechSynthesis API
  const toggleSpeech = useCallback((textToSpeak: string, id: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();

    // Clean text: strip markdown syntax, equation symbols, and formatting
    const cleanedText = textToSpeak
      .replace(/###|##|#|\*\*|\*|`|\$|_|\[|\]/g, '')
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 over $2')
      .replace(/\\cdot/g, 'times')
      .trim();

    if (!cleanedText) return;

    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    // Detect and assign voice matching language
    const voices = window.speechSynthesis.getVoices();
    const teluguVoice = voices.find(v => v.lang.includes('te') || v.name.toLowerCase().includes('telugu'));
    const indianEnglishVoice = voices.find(v => v.lang.includes('en-IN') || v.lang.includes('hi-IN'));

    if (language === 'te' && teluguVoice) {
      utterance.voice = teluguVoice;
    } else if (indianEnglishVoice) {
      utterance.voice = indianEnglishVoice;
    }

    utterance.onend = () => {
      setSpeakingId(null);
    };

    utterance.onerror = (e) => {
      console.warn('SpeechSynthesis error:', e);
      setSpeakingId(null);
    };

    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  }, [speakingId, language]);

  const handleGenerate = async (targetTopic?: string, targetSub?: string) => {
    const topicToRun = targetTopic || topic;
    const subToRun = targetSub || selectedSubject;
    if (!topicToRun.trim() || loading) return;

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);

    setLoading(true);
    setSaved(false);
    setRevealedAnswers({});

    try {
      const data = await generateTutorExplanation({
        topic: topicToRun,
        subject: subToRun,
        grade: user.grade,
        language: language,
        responseStyle: settings.responseStyle || 'simple'
      });
      setExplanation(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getFullExplanationSpeechText = () => {
    if (!explanation) return '';
    let speech = `Lesson on ${explanation.topic} in ${explanation.subject}. ` +
      `Overview: ${explanation.simpleOverview}. ` +
      `Core concepts: ` + explanation.coreConcepts.map(c => `${c.title}. ${c.explanation}`).join('. ') + `. ` +
      `Key points to remember: ` + explanation.keyPointsToRemember.join('. ');
    return speech;
  };

  const copyFullGuide = () => {
    if (!explanation) return;
    const text = `Master Study AI - ${explanation.topic} (${explanation.subject})\n\n` +
      `### Overview:\n${explanation.simpleOverview}\n\n` +
      `### Core Concepts:\n` + explanation.coreConcepts.map(c => `- ${c.title}: ${c.explanation}`).join('\n') + `\n\n` +
      `### Key Points:\n` + explanation.keyPointsToRemember.map(k => `- ${k}`).join('\n');
    
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveToNotes = () => {
    if (!explanation) return;
    const newNote: GeneratedNotes = {
      id: 'note_' + Date.now(),
      title: `${explanation.topic} - Tutor Guide`,
      subject: explanation.subject,
      chapter: explanation.topic,
      style: 'revision',
      language: explanation.language,
      createdAt: new Date().toISOString(),
      content: {
        summary: explanation.simpleOverview,
        coreConcepts: explanation.coreConcepts.map(c => ({ heading: c.title, details: c.explanation })),
        keyPoints: explanation.keyPointsToRemember,
        commonMistakes: explanation.commonMistakes.map(m => `${m.mistake} -> Fix: ${m.correction}`),
        examQuestions: explanation.practiceQuestions.map(p => ({ question: p.question, answerHint: p.answer }))
      }
    };

    onSaveNote(newNote);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const toggleRevealAnswer = (idx: number) => {
    setRevealedAnswers(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      
      {/* 1. TUTOR INPUT CARD */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white">
              AI Tutor - Deep Conceptual Learning
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter any topic to get step-by-step intuition, core formulas, real-world examples, and pitfalls
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          
          {/* Topic Input */}
          <div className="sm:col-span-6">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Topic or Chapter Name
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Newton's Third Law, Photosynthesis, Quadratic Equations..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm font-medium border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Subject Dropdown */}
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Subject
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.name}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          {/* Language Selection */}
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Explanation Language
            </label>
            <div className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <span>English (Standard)</span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold border border-amber-500/20">Active</span>
            </div>
          </div>

        </div>

        {/* Action Button & Sample Chips */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 no-scrollbar">
            <span className="text-[11px] font-bold text-slate-400 shrink-0">Try:</span>
            {sampleTopics.map((item, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setTopic(item.name);
                  setSelectedSubject(item.sub);
                  handleGenerate(item.name, item.sub);
                }}
                className="px-2 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/30 text-slate-700 dark:text-slate-300 text-xs rounded-lg transition-colors shrink-0 whitespace-nowrap"
              >
                {item.name.split('(')[0].slice(0, 24)}...
              </button>
            ))}
          </div>

          <button
            onClick={() => handleGenerate()}
            disabled={!topic.trim() || loading}
            className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-amber-500/20 hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            {loading ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>AI Tutor is preparing lesson...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Teach Me This Topic</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. EXPLANATION OUTPUT CARD */}
      {explanation && (
        <div className="space-y-5 animate-in fade-in duration-300">
          
          {/* Header & Controls Bar */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                {explanation.subject} • {explanation.gradeLevel}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1.5">
                {explanation.topic}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {/* Main Lesson Read Aloud Button */}
              <button
                onClick={() => toggleSpeech(getFullExplanationSpeechText(), 'full_lesson')}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  speakingId === 'full_lesson'
                    ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30 animate-pulse'
                    : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/20'
                }`}
                title={speakingId === 'full_lesson' ? 'Stop Read Aloud' : 'Read full lesson aloud'}
              >
                {speakingId === 'full_lesson' ? (
                  <>
                    <VolumeX className="w-4 h-4 text-white" />
                    <span>Stop Audio</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>Read Aloud</span>
                  </>
                )}
              </button>

              <button
                onClick={copyFullGuide}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                title="Copy Full Lesson"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                onClick={handleSaveToNotes}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/20 transition-colors"
                title="Save into My Study Notes"
              >
                <Save className="w-4 h-4" />
                <span>{saved ? 'Saved in Notes!' : 'Save Note'}</span>
              </button>

              <button
                onClick={() => onLaunchQuiz(explanation.topic, explanation.subject)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-500/20 transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Take Quiz</span>
              </button>
            </div>
          </div>

          {/* 1. Simple Overview Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm">
                <BookOpen className="w-4 h-4" />
                <span>1. Simple Intuition & Overview</span>
              </div>
              <button
                onClick={() => toggleSpeech(explanation.simpleOverview, 'sec_overview')}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                  speakingId === 'sec_overview'
                    ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 animate-pulse'
                    : 'text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title="Listen to overview"
              >
                {speakingId === 'sec_overview' ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{speakingId === 'sec_overview' ? 'Stop' : 'Read Aloud'}</span>
              </button>
            </div>
            <div className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-medium bg-blue-50/50 dark:bg-blue-950/20 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/40">
              <MarkdownRenderer content={explanation.simpleOverview} />
            </div>
          </div>

          {/* 2. Core Concepts Breakdown */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-bold text-sm">
                <Lightbulb className="w-4 h-4" />
                <span>2. Core Concepts & Equations</span>
              </div>
              <button
                onClick={() => toggleSpeech(
                  explanation.coreConcepts.map(c => `${c.title}. ${c.explanation}. ${c.example || ''}`).join('. '),
                  'sec_concepts'
                )}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                  speakingId === 'sec_concepts'
                    ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 animate-pulse'
                    : 'text-slate-500 hover:text-purple-600 dark:text-slate-400 dark:hover:text-purple-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title="Listen to core concepts"
              >
                {speakingId === 'sec_concepts' ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{speakingId === 'sec_concepts' ? 'Stop' : 'Read Aloud'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {explanation.coreConcepts.map((concept, idx) => (
                <div 
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-2"
                >
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {concept.title}
                  </h4>
                  <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    <MarkdownRenderer content={concept.explanation} />
                  </div>
                  {concept.example && (
                    <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/50 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-200 italic">
                      <strong>Example:</strong> {concept.example}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 3. Real-World Applications */}
          {explanation.realWorldExamples.length > 0 && (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>3. Real-World Everyday Examples</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {explanation.realWorldExamples.map((ex, idx) => (
                  <li 
                    key={idx} 
                    className="p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium"
                  >
                    💡 {ex}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 4. Common Mistakes & Pitfalls to Avoid */}
          {explanation.commonMistakes.length > 0 && (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
                  <AlertTriangle className="w-4 h-4" />
                  <span>4. Common Mistakes & Exam Pitfalls (Don't Lose Marks!)</span>
                </div>
                <button
                  onClick={() => toggleSpeech(
                    explanation.commonMistakes.map(m => `Common mistake: ${m.mistake}. How to solve correctly: ${m.correction}`).join('. '),
                    'sec_mistakes'
                  )}
                  className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                    speakingId === 'sec_mistakes'
                      ? 'bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-300 animate-pulse'
                      : 'text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  title="Listen to common mistakes"
                >
                  {speakingId === 'sec_mistakes' ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{speakingId === 'sec_mistakes' ? 'Stop' : 'Read Aloud'}</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {explanation.commonMistakes.map((item, idx) => (
                  <div 
                    key={idx}
                    className="p-3.5 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 text-xs sm:text-sm space-y-1"
                  >
                    <div className="font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                      <span>❌ Common Mistake:</span>
                      <span className="font-normal">{item.mistake}</span>
                    </div>
                    <div className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 pl-4">
                      <span>✅ How to Solve Correctly:</span>
                      <span className="font-normal">{item.correction}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. Key Points to Remember for Exams */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>5. High-Yield Key Points to Memorize</span>
              </div>
              <button
                onClick={() => toggleSpeech(
                  explanation.keyPointsToRemember.map((p, i) => `Point ${i + 1}: ${p}`).join('. '),
                  'sec_keypoints'
                )}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                  speakingId === 'sec_keypoints'
                    ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 animate-pulse'
                    : 'text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title="Listen to key points"
              >
                {speakingId === 'sec_keypoints' ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{speakingId === 'sec_keypoints' ? 'Stop' : 'Read Aloud'}</span>
              </button>
            </div>
            <div className="space-y-2">
              {explanation.keyPointsToRemember.map((point, idx) => (
                <div 
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium"
                >
                  <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="flex-1 leading-relaxed">
                    <MarkdownRenderer content={point} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 6. Interactive Practice Questions */}
          {explanation.practiceQuestions.length > 0 && (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm">
                  <HelpCircle className="w-4 h-4" />
                  <span>6. Practice Questions (Test Yourself)</span>
                </div>
                <span className="text-xs text-slate-400">Click to reveal step-by-step solutions</span>
              </div>

              <div className="space-y-3">
                {explanation.practiceQuestions.map((q, idx) => (
                  <div 
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                        <span className="text-blue-600 dark:text-blue-400 mr-1.5">Q{idx + 1}:</span>
                        {q.question}
                      </div>
                      <button
                        onClick={() => toggleRevealAnswer(idx)}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/60 flex items-center gap-1 shrink-0"
                      >
                        {revealedAnswers[idx] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{revealedAnswers[idx] ? 'Hide Answer' : 'Show Answer'}</span>
                      </button>
                    </div>

                    {q.hint && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 italic">
                        <strong>Hint:</strong> {q.hint}
                      </div>
                    )}

                    {revealedAnswers[idx] && (
                      <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 leading-relaxed font-medium animate-in fade-in">
                        <strong className="text-emerald-700 dark:text-emerald-400">Step-by-step Solution:</strong>
                        <div className="mt-1">
                          <MarkdownRenderer content={q.answer} />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
