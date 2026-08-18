/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  HelpCircle, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  Award, 
  Timer, 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight, 
  Lightbulb, 
  BookOpen, 
  Zap, 
  Languages,
  Check
} from 'lucide-react';
import { UserProfile, UserSettings, Subject, QuizData, QuizResult, LanguageMode, AchievementNotification } from '../types';
import { generateQuizQuestions } from '../services/geminiService';
import { MarkdownRenderer } from './MarkdownRenderer';
import { fireCelebrationConfetti, playRewardSound } from '../services/gamificationService';

interface QuizGeneratorProps {
  user: UserProfile;
  settings: UserSettings;
  subjects: Subject[];
  initialTopic?: string;
  initialSubject?: string;
  onSaveQuizResult: (result: QuizResult) => void;
  onTriggerNotification?: (notif: Omit<AchievementNotification, 'id' | 'createdAt'>) => void;
}

export const QuizGenerator: React.FC<QuizGeneratorProps> = ({
  user,
  settings,
  subjects,
  initialTopic,
  initialSubject,
  onSaveQuizResult,
  onTriggerNotification
}) => {
  // Config state
  const [topic, setTopic] = useState(initialTopic || '');
  const [selectedSubject, setSelectedSubject] = useState(initialSubject || subjects[0]?.name || 'Physics');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard' | 'Exam-Level'>('Medium');
  const [questionCount, setQuestionCount] = useState(5);
  const [language, setLanguage] = useState<LanguageMode>('en');
  const [loading, setLoading] = useState(false);

  // Active quiz state
  const [activeQuiz, setActiveQuiz] = useState<QuizData | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [showInstantHint, setShowInstantHint] = useState(false);

  // Sync initial props
  useEffect(() => {
    if (initialTopic) setTopic(initialTopic);
    if (initialSubject) setSelectedSubject(initialSubject);
  }, [initialTopic, initialSubject]);

  // Quiz timer
  useEffect(() => {
    let interval: any;
    if (timerActive && !isSubmitted) {
      interval = setInterval(() => {
        setTimeSpent(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, isSubmitted]);

  const handleGenerateQuiz = async () => {
    if (!topic.trim() || loading) return;

    setLoading(true);
    setActiveQuiz(null);
    setIsSubmitted(false);
    setUserAnswers([]);
    setCurrentQuestionIdx(0);
    setTimeSpent(0);

    try {
      const quiz = await generateQuizQuestions({
        subject: selectedSubject,
        topic: topic,
        difficulty: difficulty,
        count: questionCount,
        language: language,
        grade: user.grade
      });

      setActiveQuiz(quiz);
      setUserAnswers(new Array(quiz.questions.length).fill(null));
      setTimerActive(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optionIndex: number) => {
    if (isSubmitted) return;
    const updated = [...userAnswers];
    updated[currentQuestionIdx] = optionIndex;
    setUserAnswers(updated);
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    setTimerActive(false);
    setIsSubmitted(true);

    // Calculate score
    let score = 0;
    activeQuiz.questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctIndex) {
        score += 1;
      }
    });

    const percentage = Math.round((score / activeQuiz.questions.length) * 100);

    // Dynamic celebratory confetti & Audio cues
    if (percentage === 100) {
      fireCelebrationConfetti('quiz_perfect');
      if (settings.soundEffects) playRewardSound('quiz_win');
    } else if (percentage >= 70) {
      fireCelebrationConfetti('quiz_high');
      if (settings.soundEffects) playRewardSound('quiz_win');
    } else {
      fireCelebrationConfetti('standard');
      if (settings.soundEffects) playRewardSound('pop');
    }

    // Trigger Floating Gamified Achievement Toast
    if (onTriggerNotification) {
      if (percentage === 100) {
        onTriggerNotification({
          type: 'quiz',
          title: '🏆 Perfect Score! 100% Quiz Mastery',
          subtitle: `Flawless execution! You scored ${score}/${activeQuiz.questions.length} on "${activeQuiz.title}"`,
          description: 'Aced all questions with 0 mistakes.',
          xpAwarded: 100
        });
      } else if (percentage >= 80) {
        onTriggerNotification({
          type: 'quiz',
          title: `🌟 High Distinction! Scored ${percentage}%`,
          subtitle: `Outstanding result! ${score}/${activeQuiz.questions.length} correct on ${activeQuiz.subject}`,
          description: 'Strong mastery of fundamental concepts.',
          xpAwarded: 60
        });
      } else if (percentage >= 50) {
        onTriggerNotification({
          type: 'quiz',
          title: `🎯 Quiz Passed! Scored ${score}/${activeQuiz.questions.length}`,
          subtitle: `Completed ${activeQuiz.title} with ${percentage}% accuracy.`,
          description: 'Review the detailed teacher explanations below to reinforce weak areas.',
          xpAwarded: 35
        });
      } else {
        onTriggerNotification({
          type: 'quiz',
          title: `💪 Practice Session Completed!`,
          subtitle: `You attempted ${activeQuiz.questions.length} questions in ${activeQuiz.subject}.`,
          description: 'Check the step-by-step solutions to master these questions for exams.',
          xpAwarded: 15
        });
      }
    }

    // Save result to storage
    const result: QuizResult = {
      id: 'res_' + Date.now(),
      quizId: activeQuiz.id,
      title: activeQuiz.title,
      subject: activeQuiz.subject,
      score: score,
      totalQuestions: activeQuiz.questions.length,
      percentage: percentage,
      timeSpentSeconds: timeSpent,
      userAnswers: userAnswers,
      date: new Date().toISOString()
    };

    onSaveQuizResult(result);
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const currentQuestion = activeQuiz?.questions[currentQuestionIdx];

  // Calculate score if submitted
  const score = isSubmitted && activeQuiz
    ? activeQuiz.questions.reduce((acc, q, idx) => acc + (userAnswers[idx] === q.correctIndex ? 1 : 0), 0)
    : 0;
  const percentage = activeQuiz ? Math.round((score / activeQuiz.questions.length) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      
      {/* 1. QUIZ CONFIGURATION PANEL */}
      {!activeQuiz && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white">
                AI Quiz Generator - Active Recall Practice
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Generate high-scoring MCQs with detailed explanations, scoring & hints
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            
            {/* Subject */}
            <div className="sm:col-span-4">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.name}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Topic Input */}
            <div className="sm:col-span-8">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Topic or Chapter Name
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Thermodynamics, Electric Current, Trigonometry, Cell Division..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm font-medium border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Difficulty */}
            <div className="sm:col-span-4">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Difficulty Level
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(['Easy', 'Medium', 'Hard', 'Exam-Level'] as const).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-colors ${
                      difficulty === diff
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            {/* Question Count */}
            <div className="sm:col-span-4">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Number of Questions
              </label>
              <div className="flex gap-1.5">
                {[3, 5, 10, 15].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      questionCount === cnt
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cnt} Qs
                  </button>
                ))}
              </div>
            </div>

            {/* Language */}
            <div className="sm:col-span-4">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Quiz Language
              </label>
              <div className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <span>English (Standard)</span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20">Active</span>
              </div>
            </div>

          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleGenerateQuiz}
              disabled={!topic.trim() || loading}
              className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-500/20 hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>Generating AI Quiz...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Start Practice Quiz ({questionCount} Questions)</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 2. ACTIVE QUIZ TEST ENVIRONMENT */}
      {activeQuiz && currentQuestion && (
        <div className="space-y-5 animate-in fade-in duration-200">
          
          {/* Header Progress Bar & Timer */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
                  {activeQuiz.subject} • {activeQuiz.difficulty}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                {activeQuiz.title}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              {/* Timer Pill */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-xs font-bold">
                <Timer className="w-4 h-4 text-emerald-500" />
                <span>{formatTimer(timeSpent)}</span>
              </div>

              {/* Progress Count */}
              <div className="text-xs font-bold text-slate-500">
                Question <span className="text-slate-900 dark:text-white font-extrabold">{currentQuestionIdx + 1}</span> of {activeQuiz.questions.length}
              </div>
            </div>
          </div>

          {/* Question Bubbles Navigation */}
          <div className="flex items-center gap-1.5 overflow-x-auto p-2 rounded-2xl bg-slate-100 dark:bg-slate-800/60 no-scrollbar">
            {activeQuiz.questions.map((q, idx) => {
              const isAnswered = userAnswers[idx] !== null;
              const isCurrent = currentQuestionIdx === idx;
              const isCorrect = isSubmitted && userAnswers[idx] === q.correctIndex;
              const isWrong = isSubmitted && userAnswers[idx] !== null && userAnswers[idx] !== q.correctIndex;

              return (
                <button
                  key={idx}
                  onClick={() => setCurrentQuestionIdx(idx)}
                  className={`w-8 h-8 rounded-xl text-xs font-bold shrink-0 transition-all ${
                    isCurrent
                      ? 'ring-2 ring-emerald-500 bg-emerald-600 text-white'
                      : isCorrect
                      ? 'bg-emerald-500 text-white'
                      : isWrong
                      ? 'bg-rose-500 text-white'
                      : isAnswered
                      ? 'bg-blue-600 text-white'
                      : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* 3. QUESTION CARD */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-6">
            
            <div className="space-y-2">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                Question {currentQuestionIdx + 1}:
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                <MarkdownRenderer content={currentQuestion.question} />
              </h3>
            </div>

            {/* Options List */}
            <div className="space-y-3">
              {currentQuestion.options.map((option, optIdx) => {
                const isSelected = userAnswers[currentQuestionIdx] === optIdx;
                const isCorrectOption = isSubmitted && optIdx === currentQuestion.correctIndex;
                const isWrongSelection = isSubmitted && isSelected && optIdx !== currentQuestion.correctIndex;

                return (
                  <button
                    key={optIdx}
                    onClick={() => handleSelectOption(optIdx)}
                    disabled={isSubmitted}
                    className={`w-full p-4 rounded-2xl text-left border transition-all flex items-start gap-3 cursor-pointer ${
                      isCorrectOption
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-950 dark:text-emerald-200 font-bold'
                        : isWrongSelection
                        ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-950 dark:text-rose-200'
                        : isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-600 text-blue-900 dark:text-blue-200 font-semibold shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                      isCorrectOption
                        ? 'bg-emerald-500 text-white'
                        : isWrongSelection
                        ? 'bg-rose-500 text-white'
                        : isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}>
                      {String.fromCharCode(65 + optIdx)}
                    </div>
                    <div className="flex-1 text-sm leading-relaxed">
                      <MarkdownRenderer content={option} />
                    </div>
                    {isCorrectOption && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />}
                    {isWrongSelection && <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>

            {/* Explanation box on submission or Hint */}
            {isSubmitted ? (
              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/80 space-y-2 animate-in fade-in">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-300">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span>Teacher's Detailed Explanation:</span>
                </div>
                <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  <MarkdownRenderer content={currentQuestion.explanation} />
                </div>
              </div>
            ) : (
              currentQuestion.conceptHint && (
                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => setShowInstantHint(!showInstantHint)}
                    className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>{showInstantHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                  </button>
                  {showInstantHint && (
                    <span className="text-xs text-amber-700 dark:text-amber-300 italic animate-in fade-in">
                      💡 {currentQuestion.conceptHint}
                    </span>
                  )}
                </div>
              )
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setCurrentQuestionIdx(prev => Math.max(0, prev - 1))}
                disabled={currentQuestionIdx === 0}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 disabled:opacity-40 transition-colors flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {currentQuestionIdx < activeQuiz.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestionIdx(prev => prev + 1)}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center gap-1"
                >
                  <span>Next Question</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : !isSubmitted ? (
                <button
                  onClick={handleSubmitQuiz}
                  className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-500/20 transition-all flex items-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  <span>Submit Quiz & View Score</span>
                </button>
              ) : null}
            </div>

          </div>

          {/* 4. SCORECARD SUMMARY (Shown after submission) */}
          {isSubmitted && (
            <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-950 text-white shadow-xl space-y-6 animate-in zoom-in-95 duration-300 border border-slate-800">
              
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div className="space-y-1">
                  <div className="text-xs uppercase font-extrabold tracking-wider text-emerald-400">
                    Quiz Performance Report
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold font-display">
                    {percentage >= 80 ? '🎉 Outstanding Master Performance!' : percentage >= 50 ? '👏 Good Effort, Keep Practicing!' : '💪 Review Concepts & Retake!'}
                  </h3>
                  <p className="text-xs text-slate-300">
                    You answered <strong className="text-white">{score}</strong> out of <strong className="text-white">{activeQuiz.questions.length}</strong> questions correctly in {formatTimer(timeSpent)}.
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex flex-col items-center justify-center">
                    <span className="text-2xl font-black text-emerald-400">{percentage}%</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Accuracy</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-800">
                <button
                  onClick={() => {
                    setIsSubmitted(false);
                    setUserAnswers(new Array(activeQuiz.questions.length).fill(null));
                    setCurrentQuestionIdx(0);
                    setTimeSpent(0);
                    setTimerActive(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition-colors flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retake This Quiz</span>
                </button>

                <button
                  onClick={() => setActiveQuiz(null)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white transition-colors flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Create Another Quiz</span>
                </button>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
};
