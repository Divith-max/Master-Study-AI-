/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { 
  AlignLeft, 
  Sparkles, 
  Copy, 
  Check, 
  Lightbulb, 
  HelpCircle, 
  Zap, 
  BookOpen, 
  Languages,
  Clock,
  Printer,
  FileDown,
  Download
} from 'lucide-react';
import { UserProfile, UserSettings, SummaryResult, LanguageMode } from '../types';
import { summarizeTextWithAI } from '../services/geminiService';
import { MarkdownRenderer } from './MarkdownRenderer';
import { PrintFriendlyView } from './PrintFriendlyView';

interface SummarizerProps {
  user: UserProfile;
  settings: UserSettings;
}

export const Summarizer: React.FC<SummarizerProps> = ({
  user,
  settings
}) => {
  const [textToSummarize, setTextToSummarize] = useState('');
  const [summaryLength, setSummaryLength] = useState<'short' | 'medium' | 'detailed'>('medium');
  const [language, setLanguage] = useState<LanguageMode>('en');
  const [loading, setLoading] = useState(false);
  const [summaryResult, setSummaryResult] = useState<SummaryResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloadedMd, setDownloadedMd] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [autoTriggerExport, setAutoTriggerExport] = useState(false);

  const sampleTexts = [
    {
      title: "Cell Respiration & Mitochondria",
      text: "Cellular respiration is a set of metabolic reactions and processes that take place in the cells of organisms to convert biochemical energy from nutrients into adenosine triphosphate (ATP), and then release waste products. The catabolic reactions involved in respiration include glycolysis, the citric acid cycle (Krebs cycle), and oxidative phosphorylation in the mitochondrial cristae."
    },
    {
      title: "Law of Conservation of Energy",
      text: "In physics and chemistry, the law of conservation of energy states that the total energy of an isolated system remains constant; it is said to be conserved over time. This law means that energy can neither be created nor destroyed; rather, it can only be transformed or transferred from one form to another. For example, chemical energy is converted to kinetic energy when a stick of dynamite explodes."
    }
  ];

  const handleSummarize = async (customText?: string) => {
    const text = customText || textToSummarize;
    if (!text.trim() || loading) return;

    setLoading(true);

    try {
      const res = await summarizeTextWithAI({
        text: text,
        length: summaryLength,
        language: language,
        grade: user.grade
      });
      setSummaryResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateMarkdownContent = (res: SummaryResult): string => {
    let md = `# AI Study Summary\n\n`;
    md += `> **Grade:** ${user.grade || 'Student'} | **Length:** ${summaryLength.toUpperCase()} | **Date:** ${new Date().toLocaleDateString()}\n\n`;
    md += `---\n\n`;
    
    // Core Takeaway
    md += `## ⏱️ 1-Minute Core Takeaway\n\n${res.oneMinuteTakeaway}\n\n`;
    
    // Key Bullet Points
    const bullets = res.keyBulletPoints || res.keyPoints || [];
    if (bullets.length > 0) {
      md += `## 📌 Key Takeaways & Highlights\n\n`;
      bullets.forEach(b => {
        md += `- ${b}\n`;
      });
      md += `\n`;
    }
    
    // Important Terms
    if (res.importantTerms && res.importantTerms.length > 0) {
      md += `## 📖 Important Terminology & Definitions\n\n`;
      res.importantTerms.forEach(t => {
        md += `- **${t.term}**: ${t.explanation}\n`;
      });
      md += `\n`;
    }
    
    // Expected Exam Questions
    if (res.expectedExamQuestions && res.expectedExamQuestions.length > 0) {
      md += `## 🎯 Expected Exam Questions\n\n`;
      res.expectedExamQuestions.forEach((q, idx) => {
        md += `### Q${idx + 1}. ${q.question}\n\n**Hint / Answer:** ${q.answerHint}\n\n`;
      });
    }
    
    md += `---\n*Generated with Master Study AI • Summarizer & Rapid Recall*\n`;
    return md;
  };

  const handleDownloadMarkdown = () => {
    if (!summaryResult) return;
    try {
      const markdownText = generateMarkdownContent(summaryResult);
      const blob = new Blob([markdownText], { type: 'text/markdown;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      
      link.href = url;
      link.setAttribute('download', `study_summary_${Date.now()}.md`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setDownloadedMd(true);
      setTimeout(() => setDownloadedMd(false), 2200);
    } catch (err) {
      console.error('Failed to export markdown:', err);
    }
  };

  const copySummary = () => {
    if (!summaryResult) return;
    const text = generateMarkdownContent(summaryResult);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const keyBullets = summaryResult ? (summaryResult.keyBulletPoints || summaryResult.keyPoints || []) : [];
  const importantTerms = summaryResult ? (summaryResult.importantTerms || []) : [];
  const expectedExamQuestions = summaryResult ? (summaryResult.expectedExamQuestions || []) : [];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      
      {/* 1. INPUT CARD */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-500/20">
            <AlignLeft className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white">
              AI Study Summarizer & Rapid Recall
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Paste textbook paragraphs, essays, or study material to extract key takeaways, vocabulary & test questions
            </p>
          </div>
        </div>

        {/* Text Input */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            Text to Summarize
          </label>
          <textarea
            rows={5}
            value={textToSummarize}
            onChange={(e) => setTextToSummarize(e.target.value)}
            placeholder="Paste your study chapter, lecture notes, or long articles here..."
            className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm font-medium border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500 leading-relaxed resize-none"
          />
        </div>

        {/* Configuration Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Summary Depth
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'short', label: '1-Min Quick' },
                { id: 'medium', label: 'Balanced' },
                { id: 'detailed', label: 'Deep Keypoints' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSummaryLength(opt.id as any)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold transition-colors ${
                    summaryLength === opt.id
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Language
            </label>
            <div className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <span>English (Standard)</span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-600 dark:text-teal-400 font-bold border border-teal-500/20">Active</span>
            </div>
          </div>

        </div>

        {/* Sample Texts & Submit */}
        <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 no-scrollbar">
            <span className="text-[11px] font-bold text-slate-400 shrink-0">Sample:</span>
            {sampleTexts.map((s, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setTextToSummarize(s.text);
                  handleSummarize(s.text);
                }}
                className="px-2 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/30 text-slate-700 dark:text-slate-300 text-xs rounded-lg transition-colors shrink-0 whitespace-nowrap"
              >
                {s.title}
              </button>
            ))}
          </div>

          <button
            onClick={() => handleSummarize()}
            disabled={!textToSummarize.trim() || loading}
            className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-teal-500 to-emerald-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-teal-500/20 hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            {loading ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>Summarizing key insights...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Summarize Text</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. SUMMARY RESULT OUTPUT */}
      {summaryResult && (
        <div className="space-y-5 animate-in fade-in duration-300">
          
          {/* 1-Minute Takeaway Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-teal-600 to-emerald-700 text-white shadow-xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-200">
                <Clock className="w-4 h-4" />
                <span>1-Minute Core Takeaway</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setAutoTriggerExport(true);
                    setShowPrintModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-extrabold rounded-xl bg-white text-teal-950 hover:bg-teal-50 shadow-md hover:scale-105 transition-all cursor-pointer"
                  title="Export high-resolution PDF document using print styling"
                >
                  <FileDown className="w-3.5 h-3.5 text-teal-700" />
                  <span>Export to PDF</span>
                </button>

                <button
                  id="export-markdown-summary-button"
                  onClick={handleDownloadMarkdown}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-teal-800/60 hover:bg-teal-800 text-teal-100 border border-teal-500/40 shadow-sm transition-all cursor-pointer"
                  title="Download summary as local Markdown file (.md)"
                >
                  {downloadedMd ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span className="text-emerald-200 font-bold">Downloaded .md!</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5 text-teal-200" />
                      <span>Export to Markdown</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    setAutoTriggerExport(false);
                    setShowPrintModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-teal-800/60 hover:bg-teal-800 text-teal-100 border border-teal-500/40 shadow-sm transition-all cursor-pointer"
                  title="Open Print-Friendly layout with custom font & column settings"
                >
                  <Printer className="w-3.5 h-3.5 text-teal-200" />
                  <span>Print View</span>
                </button>

                <button
                  onClick={copySummary}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="text-base sm:text-lg font-bold leading-relaxed font-display">
              <MarkdownRenderer content={summaryResult.oneMinuteTakeaway} />
            </div>
          </div>

          {/* Bullet Points */}
          {keyBullets.length > 0 && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Key Insights & Bullet Points
                </h3>
                <button
                  onClick={() => setShowPrintModal(true)}
                  className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print View</span>
                </button>
              </div>
              <div className="space-y-2.5">
                {keyBullets.map((point, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium">
                    <span className="w-5 h-5 rounded-full bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="flex-1 leading-relaxed">
                      <MarkdownRenderer content={point} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Vocabulary & Definitions */}
          {importantTerms.length > 0 && (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                📖 Important Vocabulary & Definitions
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {importantTerms.map((t, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                    <strong className="text-xs sm:text-sm font-bold text-teal-600 dark:text-teal-400 block mb-1">
                      {t.term}
                    </strong>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {t.meaning || t.definition}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Exam Questions Formulated from Text */}
          {expectedExamQuestions.length > 0 && (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                🎯 Expected Exam Questions from this Text
              </h3>
              <ul className="space-y-2">
                {expectedExamQuestions.map((q, idx) => (
                  <li key={idx} className="p-3 rounded-xl bg-teal-50/50 dark:bg-teal-950/20 text-xs sm:text-sm font-semibold text-teal-900 dark:text-teal-200 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

        </div>
      )}

      {/* PRINT FRIENDLY VIEW MODAL */}
      {showPrintModal && summaryResult && (
        <PrintFriendlyView
          type="summary"
          summary={summaryResult}
          user={user}
          autoTriggerExport={autoTriggerExport}
          onClose={() => {
            setShowPrintModal(false);
            setAutoTriggerExport(false);
          }}
        />
      )}

    </div>
  );
};
