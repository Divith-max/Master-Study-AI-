/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { 
  Calculator, 
  Sparkles, 
  CheckCircle2, 
  Copy, 
  Check, 
  Lightbulb, 
  ArrowRight, 
  Zap, 
  Flame,
  HelpCircle
} from 'lucide-react';
import { UserProfile, UserSettings, Subject, ProblemSolution, LanguageMode } from '../types';
import { solveProblemWithAI } from '../services/geminiService';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ProblemSolverProps {
  user: UserProfile;
  settings: UserSettings;
  subjects: Subject[];
}

export const ProblemSolver: React.FC<ProblemSolverProps> = ({
  user,
  settings,
  subjects
}) => {
  const [problemText, setProblemText] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('Mathematics');
  const [language, setLanguage] = useState<LanguageMode>('en');
  const [loading, setLoading] = useState(false);
  const [solution, setSolution] = useState<ProblemSolution | null>(null);
  const [copied, setCopied] = useState(false);

  // Virtual math symbol keyboard
  const mathSymbols = ['√', 'π', '²', '³', '±', '÷', '×', '∑', '∫', 'θ', 'Δ', 'α', 'β', 'λ', '∞', '≈', '≠', '≤', '≥'];

  const insertSymbol = (sym: string) => {
    setProblemText(prev => prev + sym);
  };

  const sampleProblems = [
    {
      sub: "Mathematics",
      text: "Solve for x: 2x² - 5x + 2 = 0 using both quadratic formula and factoring."
    },
    {
      sub: "Physics",
      text: "A car accelerates uniformly from rest to a speed of 20 m/s in 5 seconds. Find its acceleration and the distance traveled."
    },
    {
      sub: "Chemistry",
      text: "Calculate the molar mass and percentage composition of water (H2O)."
    }
  ];

  const handleSolve = async (overrideText?: string, overrideSub?: string) => {
    const textToSolve = overrideText || problemText;
    const subToSolve = overrideSub || selectedSubject;
    if (!textToSolve.trim() || loading) return;

    setLoading(true);

    try {
      const res = await solveProblemWithAI({
        problem: textToSolve,
        subject: subToSolve,
        grade: user.grade,
        language: language
      });
      setSolution(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copySolution = () => {
    if (!solution) return;
    const fullText = `Problem: ${solution.problem}\n\n` +
      `Given: ${solution.givenInfo.join(', ')}\n` +
      `Formula: ${solution.formulaUsed.join(', ')}\n\n` +
      `Steps:\n` + solution.steps.map(s => `Step ${s.stepNumber}: ${s.title}\n${s.explanation}\n${s.mathExpression}`).join('\n\n') +
      `\n\nFinal Answer: ${solution.finalAnswer}`;

    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      
      {/* 1. PROBLEM SOLVER INPUT CARD */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-rose-500 to-red-600 text-white shadow-md shadow-rose-500/20">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white">
              AI Step-by-Step Problem Solver
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Type or paste complex Mathematics, Physics, and Chemistry numericals & proofs
            </p>
          </div>
        </div>

        {/* Form Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          
          <div className="sm:col-span-6">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Subject
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              {['Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'General Science'].map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-6">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Explanation Language
            </label>
            <div className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <span>English (Standard)</span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold border border-rose-500/20">Active</span>
            </div>
          </div>

        </div>

        {/* Problem Textarea */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            Problem Statement / Equation
          </label>
          <textarea
            rows={4}
            value={problemText}
            onChange={(e) => setProblemText(e.target.value)}
            placeholder="Type your question or equation here (e.g. Find the roots of x² - 4x + 3 = 0, or calculate velocity when mass is 5kg and force is 20N)..."
            className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm font-medium border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500 leading-relaxed resize-none"
          />
        </div>

        {/* Math Symbol Insert Bar */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Virtual Math Keypad:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {mathSymbols.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => insertSymbol(sym)}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-700 dark:text-slate-300 font-mono text-sm font-bold border border-slate-200 dark:border-slate-700 transition-colors"
              >
                {sym}
              </button>
            ))}
          </div>
        </div>

        {/* Sample Problems */}
        <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 no-scrollbar">
            <span className="text-[11px] font-bold text-slate-400 shrink-0">Try:</span>
            {sampleProblems.map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setProblemText(p.text);
                  setSelectedSubject(p.sub);
                  handleSolve(p.text, p.sub);
                }}
                className="px-2 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-700 dark:text-slate-300 text-xs rounded-lg transition-colors shrink-0 whitespace-nowrap"
              >
                {p.text.slice(0, 26)}...
              </button>
            ))}
          </div>

          <button
            onClick={() => handleSolve()}
            disabled={!problemText.trim() || loading}
            className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-rose-500 to-red-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-rose-500/20 hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            {loading ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>Solving step-by-step...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Solve Step-by-Step</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. STEP-BY-STEP SOLUTION CARD */}
      {solution && (
        <div className="space-y-5 animate-in fade-in duration-300">
          
          {/* Header & Copy */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20">
                Verified Teacher Solution
              </span>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                {solution.problem}
              </h2>
            </div>

            <button
              onClick={copySolution}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition-colors shrink-0"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy Steps'}</span>
            </button>
          </div>

          {/* Given Data & Formula Box */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 space-y-2">
              <div className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider">
                1. Given Information & Target
              </div>
              <ul className="space-y-1">
                {solution.givenInfo.map((g, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2">
                    <span className="text-blue-500 font-bold">•</span>
                    <span><MarkdownRenderer content={g} /></span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/30 space-y-2">
              <div className="text-xs font-bold text-purple-700 dark:text-purple-300 uppercase tracking-wider">
                2. Formulas & Theorems Applied
              </div>
              <ul className="space-y-1">
                {solution.formulaUsed.map((f, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-mono font-semibold">
                    <MarkdownRenderer content={f} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Step-by-Step Working Out */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-md space-y-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
              Detailed Calculation Steps
            </h3>

            <div className="space-y-5">
              {solution.steps.map((step) => (
                <div key={step.stepNumber} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-extrabold flex items-center justify-center">
                      {step.stepNumber}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {step.title}
                    </h4>
                  </div>

                  <div className="pl-8 space-y-2">
                    <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      <MarkdownRenderer content={step.explanation} />
                    </div>

                    {step.mathExpression && (
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 font-mono text-xs sm:text-sm text-rose-700 dark:text-rose-300 font-bold">
                        <MarkdownRenderer content={step.mathExpression} />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Boxed Final Answer */}
            <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-500 text-emerald-950 dark:text-emerald-200 space-y-1 mt-6">
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Final Verified Answer</span>
              </div>
              <div className="text-base sm:text-lg font-mono font-extrabold">
                <MarkdownRenderer content={solution.finalAnswer} />
              </div>
            </div>

            {/* Alternative Method / Shortcut (if provided) */}
            {solution.alternativeMethod && (
              <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 space-y-1">
                <div className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4" />
                  <span>Shortcut Trick / Alternative Method:</span>
                </div>
                <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  <MarkdownRenderer content={solution.alternativeMethod} />
                </div>
              </div>
            )}

            {/* Similar Practice Question */}
            {solution.similarPracticeQuestion && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-blue-500" />
                  <span>Try this similar practice problem:</span>
                </div>
                <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <MarkdownRenderer content={solution.similarPracticeQuestion} />
                </div>
                <button
                  onClick={() => {
                    setProblemText(solution.similarPracticeQuestion!);
                    handleSolve(solution.similarPracticeQuestion!);
                  }}
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                >
                  <span>Solve this problem with AI</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
};
