/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Printer, 
  X, 
  ArrowLeft, 
  FileText, 
  Type, 
  Columns, 
  Square, 
  Maximize2, 
  Check, 
  PenTool, 
  Sparkles,
  BookOpen,
  Calendar,
  User,
  GraduationCap,
  Clock,
  Layers,
  HelpCircle,
  AlertCircle,
  FileDown,
  Download,
  Info
} from 'lucide-react';
import { GeneratedNotes, SummaryResult, UserProfile } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';
import { triggerBrowserPdfExport, getNotesPdfFilename, getSummaryPdfFilename } from '../utils/pdfExport';

interface PrintFriendlyViewProps {
  type: 'notes' | 'summary';
  notes?: GeneratedNotes | null;
  summary?: SummaryResult | null;
  user: UserProfile;
  onClose: () => void;
  autoTriggerExport?: boolean;
}

export const PrintFriendlyView: React.FC<PrintFriendlyViewProps> = ({
  type,
  notes,
  summary,
  user,
  onClose,
  autoTriggerExport = false
}) => {
  const [fontFamily, setFontFamily] = useState<'serif' | 'sans' | 'mono'>('serif');
  const [fontSize, setFontSize] = useState<'compact' | 'standard' | 'large'>('standard');
  const [columns, setColumns] = useState<'single' | 'two'>('single');
  const [themeMode, setThemeMode] = useState<'inkSaver' | 'academic' | 'clean'>('academic');
  const [includeMarginNotes, setIncludeMarginNotes] = useState(true);
  const [showPdfTip, setShowPdfTip] = useState(false);
  const [downloadedHtml, setDownloadedHtml] = useState(false);

  const documentFilename = type === 'notes' && notes 
    ? getNotesPdfFilename(notes, user) 
    : summary 
      ? getSummaryPdfFilename(summary, user) 
      : 'MasterStudy_Document';

  const handleExportPdf = () => {
    setShowPdfTip(true);
    triggerBrowserPdfExport(documentFilename);
  };

  const handlePrint = () => {
    triggerBrowserPdfExport(documentFilename);
  };

  const handleDownloadOfflineHtml = () => {
    const docElement = document.getElementById('printable-study-document');
    if (!docElement) return;

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${documentFilename}</title>
  <style>
    body { font-family: ${fontFamily === 'serif' ? 'Georgia, serif' : fontFamily === 'mono' ? 'Courier New, monospace' : 'Arial, sans-serif'}; margin: 30px auto; max-width: 850px; line-height: 1.6; color: #111; padding: 20px; }
    h1 { font-size: 24px; border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 12px; }
    h2 { font-size: 18px; border-bottom: 1px solid #333; padding-bottom: 4px; margin-top: 24px; }
    h3 { font-size: 15px; margin-top: 16px; }
    table { width: 100%; border-collapse: collapse; margin: 15px 0; }
    th, td { border: 1px solid #000; padding: 8px 10px; text-align: left; }
    th { background-color: #f0f0f0; font-weight: bold; }
    .box { border: 1px solid #000; padding: 12px 16px; border-radius: 8px; background: #fafafa; margin-bottom: 16px; }
    @media print {
      body { margin: 0; padding: 0; max-width: none; font-size: 11pt; }
      .no-print { display: none !important; }
      table, .box, tr { break-inside: avoid; page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  ${docElement.innerHTML}
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${documentFilename}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadedHtml(true);
    setTimeout(() => setDownloadedHtml(false), 2500);
  };

  React.useEffect(() => {
    if (autoTriggerExport) {
      const timer = setTimeout(() => {
        handleExportPdf();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [autoTriggerExport]);

  const title = type === 'notes' ? (notes?.title || 'Study Notes') : (summary?.title || 'Study Summary');
  const subject = type === 'notes' ? (notes?.subject || 'General Study') : 'Text Summary';
  const chapter = type === 'notes' ? (notes?.chapter || '') : '';
  const dateFormatted = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  const fontClass = 
    fontFamily === 'serif' 
      ? 'font-serif' 
      : fontFamily === 'mono' 
        ? 'font-mono' 
        : 'font-sans';

  const fontSizeClass = 
    fontSize === 'compact' 
      ? 'text-[11px] leading-relaxed' 
      : fontSize === 'large' 
        ? 'text-[15px] leading-relaxed' 
        : 'text-[13px] leading-relaxed';

  const headingSizeH1 = 
    fontSize === 'compact' ? 'text-lg' : fontSize === 'large' ? 'text-2xl' : 'text-xl';
  const headingSizeH2 = 
    fontSize === 'compact' ? 'text-sm' : fontSize === 'large' ? 'text-lg' : 'text-base';
  const headingSizeH3 = 
    fontSize === 'compact' ? 'text-xs' : fontSize === 'large' ? 'text-base' : 'text-sm';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm print:bg-white print:p-0 print:m-0 print:overflow-visible">
      
      {/* 1. TOP CONTROL BAR (HIDDEN IN PHYSICAL PRINT) */}
      <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 text-white shadow-xl no-print print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          
          {/* Left: Back & Info */}
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              title="Return to standard editor"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-600/30 border border-indigo-500/40 text-indigo-300">
                <Printer className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Print-Friendly View</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {type === 'notes' ? 'Revision Sheet' : 'Summary'}
                  </span>
                </h1>
                <p className="text-[11px] text-slate-400">
                  Clean, ink-optimized layout ready for printing or PDF export
                </p>
              </div>
            </div>
          </div>

          {/* Center / Right: Formatting Customizers */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Font Family Selector */}
            <div className="flex items-center bg-slate-800/90 rounded-xl p-1 border border-slate-700 text-xs">
              <span className="text-[10px] font-bold text-slate-400 px-2 flex items-center gap-1">
                <Type className="w-3 h-3" /> Font:
              </span>
              {(['serif', 'sans', 'mono'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFontFamily(f)}
                  className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                    fontFamily === f 
                      ? 'bg-indigo-600 text-white font-bold shadow-xs' 
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                  }`}
                >
                  {f === 'serif' ? 'Academic Serif' : f === 'sans' ? 'Modern Sans' : 'Technical Mono'}
                </button>
              ))}
            </div>

            {/* Font Size Selector */}
            <div className="flex items-center bg-slate-800/90 rounded-xl p-1 border border-slate-700 text-xs">
              <span className="text-[10px] font-bold text-slate-400 px-2">Size:</span>
              {(['compact', 'standard', 'large'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFontSize(s)}
                  className={`px-2 py-1 rounded-lg text-xs font-medium capitalize transition-all ${
                    fontSize === s 
                      ? 'bg-indigo-600 text-white font-bold shadow-xs' 
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                  }`}
                >
                  {s === 'compact' ? 'Compact (10pt)' : s === 'standard' ? 'Standard (12pt)' : 'Large (14pt)'}
                </button>
              ))}
            </div>

            {/* Column Layout */}
            <div className="flex items-center bg-slate-800/90 rounded-xl p-1 border border-slate-700 text-xs">
              <button
                onClick={() => setColumns('single')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  columns === 'single'
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                }`}
                title="Single Column Standard Page"
              >
                <Square className="w-3 h-3" />
                <span className="hidden md:inline">1-Column</span>
              </button>
              <button
                onClick={() => setColumns('two')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  columns === 'two'
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                }`}
                title="Two-Column Compact Cheatsheet"
              >
                <Columns className="w-3 h-3" />
                <span className="hidden md:inline">2-Column Cheatsheet</span>
              </button>
            </div>

            {/* Ink Saver Mode Toggle */}
            <button
              onClick={() => setThemeMode(themeMode === 'inkSaver' ? 'academic' : 'inkSaver')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                themeMode === 'inkSaver'
                  ? 'bg-emerald-600/30 border-emerald-500 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
              title="Black & White Pure High-Contrast Ink-Saver Mode"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{themeMode === 'inkSaver' ? 'Ink-Saver (Active)' : 'Ink-Saver B&W'}</span>
            </button>

            {/* Margin Notes Toggle */}
            <button
              onClick={() => setIncludeMarginNotes(!includeMarginNotes)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                includeMarginNotes
                  ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
              }`}
              title="Include blank ruled section for handwritten student annotations"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Handwriting Margin</span>
            </button>

            {/* Offline HTML Backup */}
            <button
              onClick={handleDownloadOfflineHtml}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
              title="Download standalone offline study document (.html)"
            >
              {downloadedHtml ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Download className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">{downloadedHtml ? 'HTML Saved' : 'Download HTML'}</span>
            </button>

            {/* SECONDARY PRINT BUTTON */}
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold transition-all cursor-pointer"
              title="Send directly to physical printer"
            >
              <Printer className="w-3.5 h-3.5 text-slate-300" />
              <span className="hidden sm:inline">Print</span>
            </button>

            {/* PRIMARY EXPORT TO PDF BUTTON */}
            <button
              onClick={handleExportPdf}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 hover:from-indigo-600 hover:via-purple-700 hover:to-pink-700 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-105 transition-all cursor-pointer"
              title="Export high-resolution PDF document formatted with print styles"
            >
              <FileDown className="w-4 h-4" />
              <span>Export to PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors ml-1"
              title="Close Print Preview"
            >
              <X className="w-4 h-4" />
            </button>

          </div>

        </div>

        {/* Informative PDF Tip Bar */}
        <div className="bg-indigo-950/80 border-t border-indigo-900/60 px-4 py-1.5 text-center text-xs text-indigo-200 flex items-center justify-center gap-2">
          <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span>
            <strong>Pro Tip for PDF Export:</strong> In the system dialog, set Destination to <strong className="text-white bg-indigo-900/80 px-1.5 py-0.5 rounded border border-indigo-500/40">"Save as PDF"</strong> for professional vector typography, sharp tables, and crisp formula layouts.
          </span>
        </div>
      </header>

      {/* 2. PRINTABLE DOCUMENT SHEET CONTAINER */}
      <main className="max-w-4xl mx-auto my-6 sm:my-8 px-4 print:p-0 print:m-0 print:max-w-none">
        
        {/* PHYSICAL PAPER CANVAS */}
        <div 
          id="printable-study-document"
          className={`print-sheet bg-white text-black p-8 sm:p-12 rounded-2xl shadow-2xl border border-slate-300 print:border-none print:shadow-none print:p-0 print:rounded-none ${fontClass} ${fontSizeClass} ${
            themeMode === 'inkSaver' ? 'text-black' : 'text-slate-900'
          }`}
        >
          
          {/* ACADEMIC HEADER & METADATA BANNER */}
          <header className="border-b-2 border-black pb-4 mb-6 print-avoid-break">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="text-[10px] uppercase tracking-widest font-black text-black">
                  {subject} {chapter ? `• ${chapter}` : ''}
                </div>
                <h1 className={`font-black text-black tracking-tight mt-0.5 ${headingSizeH1}`}>
                  {title}
                </h1>
                {type === 'notes' && notes?.style && (
                  <div className="text-[11px] italic text-slate-700 print:text-black mt-0.5">
                    Format: {notes.style.toUpperCase()} Sheet • Exam Ready Material
                  </div>
                )}
              </div>

              {/* Student Metadata Box */}
              <div className="sm:text-right border border-black/30 p-2.5 rounded-lg text-[11px] leading-tight space-y-1 bg-slate-50 print:bg-transparent print:border-black">
                <div className="font-bold flex items-center sm:justify-end gap-1.5">
                  <User className="w-3 h-3 text-black" />
                  <span>Student: {user.name}</span>
                </div>
                <div className="text-slate-700 print:text-black flex items-center sm:justify-end gap-1.5">
                  <GraduationCap className="w-3 h-3 text-black" />
                  <span>{user.grade}</span>
                </div>
                <div className="text-slate-700 print:text-black flex items-center sm:justify-end gap-1.5">
                  <Calendar className="w-3 h-3 text-black" />
                  <span>Date: {dateFormatted}</span>
                </div>
                {user.targetExam && (
                  <div className="text-slate-700 print:text-black font-semibold">
                    Target: {user.targetExam}
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* ========================================================================= */}
          {/* BODY: STUDY NOTES DOCUMENT */}
          {/* ========================================================================= */}
          {type === 'notes' && notes && (
            <div className={`space-y-6 ${columns === 'two' ? 'sm:columns-2 sm:gap-8' : ''}`}>
              
              {/* 1. EXECUTIVE CHAPTER SUMMARY */}
              {notes.content.summary && (
                <section className="break-inside-avoid print-avoid-break mb-5 p-4 rounded-xl border border-black bg-slate-50/80 print:bg-white space-y-1.5">
                  <h2 className={`font-black uppercase tracking-wider text-black border-b border-black/40 pb-1 flex items-center gap-1.5 ${headingSizeH3}`}>
                    <span>📌</span>
                    <span>Executive Overview & Key Takeaway</span>
                  </h2>
                  <div className="text-slate-900 print:text-black leading-relaxed font-medium">
                    <MarkdownRenderer content={notes.content.summary} />
                  </div>
                </section>
              )}

              {/* 2. FORMULA TABLE (CRITICAL FOR EXAMS) */}
              {notes.content.formulas && notes.content.formulas.length > 0 && (
                <section className="break-inside-avoid print-avoid-break mb-5 space-y-2">
                  <h2 className={`font-black uppercase tracking-wider text-black border-b-2 border-black pb-1 flex items-center gap-1.5 ${headingSizeH2}`}>
                    <span>📐</span>
                    <span>Important Formulas, Laws & Equations</span>
                  </h2>
                  <div className="border border-black rounded-lg overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 print:bg-slate-200 border-b border-black text-black font-black">
                          <th className="p-2 border-r border-black w-1/3">Law / Concept</th>
                          <th className="p-2 border-r border-black w-1/3 font-mono">Formula</th>
                          <th className="p-2">Variables & Explanation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/30">
                        {notes.content.formulas.map((f, idx) => (
                          <tr key={idx} className="print-avoid-break">
                            <td className="p-2 font-bold border-r border-black align-top text-black">
                              {f.name}
                            </td>
                            <td className="p-2 font-mono font-bold border-r border-black align-top bg-slate-50 print:bg-transparent text-black">
                              {f.formula}
                            </td>
                            <td className="p-2 text-slate-800 print:text-black align-top leading-tight">
                              {f.explanation}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* 3. KEY DEFINITIONS TO MEMORIZE */}
              {notes.content.definitions && notes.content.definitions.length > 0 && (
                <section className="break-inside-avoid print-avoid-break mb-5 space-y-2">
                  <h2 className={`font-black uppercase tracking-wider text-black border-b-2 border-black pb-1 flex items-center gap-1.5 ${headingSizeH2}`}>
                    <span>📖</span>
                    <span>Essential Definitions & Terminology</span>
                  </h2>
                  <div className="grid grid-cols-1 gap-2">
                    {notes.content.definitions.map((def, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg border border-black/40 print:border-black bg-slate-50/50 print:bg-transparent print-avoid-break">
                        <span className="font-bold text-black">{def.term}: </span>
                        <span className="text-slate-800 print:text-black">{def.meaning}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 4. CORE CONCEPTS & DEEP EXPLANATIONS */}
              {notes.content.coreConcepts && notes.content.coreConcepts.length > 0 && (
                <section className="space-y-4 mb-5">
                  <h2 className={`font-black uppercase tracking-wider text-black border-b-2 border-black pb-1 flex items-center gap-1.5 ${headingSizeH2}`}>
                    <span>💡</span>
                    <span>Core Concepts & Step-by-Step Logic</span>
                  </h2>
                  <div className="space-y-3.5">
                    {notes.content.coreConcepts.map((concept, idx) => (
                      <div key={idx} className="break-inside-avoid print-avoid-break p-3.5 rounded-lg border border-black/30 print:border-black space-y-1.5">
                        <h3 className={`font-bold text-black flex items-center gap-1.5 ${headingSizeH3}`}>
                          <span className="w-4 h-4 rounded-full border border-black flex items-center justify-center text-[10px] font-black shrink-0">
                            {idx + 1}
                          </span>
                          <span>{concept.heading}</span>
                        </h3>
                        <div className="text-slate-800 print:text-black leading-relaxed">
                          <MarkdownRenderer content={concept.details} />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 5. HIGH-YIELD KEY POINTS */}
              {notes.content.keyPoints && notes.content.keyPoints.length > 0 && (
                <section className="break-inside-avoid print-avoid-break mb-5 space-y-2">
                  <h2 className={`font-black uppercase tracking-wider text-black border-b-2 border-black pb-1 flex items-center gap-1.5 ${headingSizeH2}`}>
                    <span>⚡</span>
                    <span>High-Yield Revision Points</span>
                  </h2>
                  <ul className="space-y-1.5 list-none pl-0">
                    {notes.content.keyPoints.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2 print-avoid-break text-slate-900 print:text-black">
                        <span className="text-black font-black font-mono">▪</span>
                        <div className="leading-snug">
                          <MarkdownRenderer content={pt} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* 6. COMMON MISTAKES / TRAPS TO AVOID */}
              {notes.content.commonMistakes && notes.content.commonMistakes.length > 0 && (
                <section className="break-inside-avoid print-avoid-break mb-5 p-3.5 rounded-lg border-2 border-black bg-slate-50 print:bg-white space-y-1.5">
                  <h2 className={`font-black uppercase tracking-wider text-black flex items-center gap-1.5 ${headingSizeH3}`}>
                    <span>⚠️</span>
                    <span>Common Exam Mistakes to Avoid</span>
                  </h2>
                  <ul className="space-y-1 pl-4 list-disc text-slate-900 print:text-black">
                    {notes.content.commonMistakes.map((mistake, idx) => (
                      <li key={idx} className="leading-tight">
                        <MarkdownRenderer content={mistake} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* 7. FREQUENTLY ASKED EXAM QUESTIONS */}
              {notes.content.examQuestions && notes.content.examQuestions.length > 0 && (
                <section className="break-inside-avoid print-avoid-break mb-5 space-y-2">
                  <h2 className={`font-black uppercase tracking-wider text-black border-b-2 border-black pb-1 flex items-center gap-1.5 ${headingSizeH2}`}>
                    <span>🎯</span>
                    <span>Frequently Asked Exam Questions</span>
                  </h2>
                  <div className="space-y-2">
                    {notes.content.examQuestions.map((q, idx) => (
                      <div key={idx} className="p-3 rounded-lg border border-black/40 print:border-black print-avoid-break space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-bold text-black">
                            Q{idx + 1}: {q.question}
                          </div>
                          {q.marks && (
                            <span className="text-[10px] font-black uppercase px-1.5 py-0.5 border border-black rounded shrink-0">
                              {q.marks}
                            </span>
                          )}
                        </div>
                        {q.answerHint && (
                          <div className="text-slate-700 print:text-black text-xs italic pl-3 border-l-2 border-black/40">
                            <strong>Key Answer Hint: </strong> {q.answerHint}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

            </div>
          )}

          {/* ========================================================================= */}
          {/* BODY: STUDY SUMMARY DOCUMENT */}
          {/* ========================================================================= */}
          {type === 'summary' && summary && (
            <div className={`space-y-6 ${columns === 'two' ? 'sm:columns-2 sm:gap-8' : ''}`}>
              
              {/* 1. 1-MINUTE CORE TAKEAWAY */}
              {summary.oneMinuteTakeaway && (
                <section className="break-inside-avoid print-avoid-break mb-5 p-4 rounded-xl border-2 border-black bg-slate-50 print:bg-white space-y-1.5">
                  <h2 className={`font-black uppercase tracking-wider text-black border-b border-black pb-1 flex items-center gap-1.5 ${headingSizeH3}`}>
                    <span>⏱️</span>
                    <span>1-Minute Core Takeaway</span>
                  </h2>
                  <div className="text-black font-semibold text-base leading-relaxed">
                    <MarkdownRenderer content={summary.oneMinuteTakeaway} />
                  </div>
                </section>
              )}

              {/* 2. OVERVIEW PARAGRAPH */}
              {summary.overview && (
                <section className="break-inside-avoid print-avoid-break mb-5 space-y-2">
                  <h2 className={`font-black uppercase tracking-wider text-black border-b-2 border-black pb-1 flex items-center gap-1.5 ${headingSizeH2}`}>
                    <span>📖</span>
                    <span>Executive Summary & Synthesis</span>
                  </h2>
                  <div className="text-slate-900 print:text-black leading-relaxed font-medium">
                    <MarkdownRenderer content={summary.overview} />
                  </div>
                </section>
              )}

              {/* 3. KEY BULLET POINTS */}
              {((summary.keyBulletPoints && summary.keyBulletPoints.length > 0) || (summary.keyPoints && summary.keyPoints.length > 0)) && (
                <section className="break-inside-avoid print-avoid-break mb-5 space-y-2">
                  <h2 className={`font-black uppercase tracking-wider text-black border-b-2 border-black pb-1 flex items-center gap-1.5 ${headingSizeH2}`}>
                    <span>⚡</span>
                    <span>Key Insights & Core Bullet Points</span>
                  </h2>
                  <div className="space-y-2">
                    {(summary.keyBulletPoints || summary.keyPoints || []).map((point, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 print-avoid-break text-slate-900 print:text-black">
                        <span className="w-5 h-5 rounded-full border border-black flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div className="leading-relaxed flex-1">
                          <MarkdownRenderer content={point} />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 4. IMPORTANT TERMS & VOCABULARY */}
              {summary.importantTerms && summary.importantTerms.length > 0 && (
                <section className="break-inside-avoid print-avoid-break mb-5 space-y-2">
                  <h2 className={`font-black uppercase tracking-wider text-black border-b-2 border-black pb-1 flex items-center gap-1.5 ${headingSizeH2}`}>
                    <span>📚</span>
                    <span>Essential Terminology & Definitions</span>
                  </h2>
                  <div className="border border-black rounded-lg overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 print:bg-slate-200 border-b border-black text-black font-black">
                          <th className="p-2 border-r border-black w-1/3">Term</th>
                          <th className="p-2">Definition / Meaning</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/30">
                        {summary.importantTerms.map((t, idx) => (
                          <tr key={idx} className="print-avoid-break">
                            <td className="p-2 font-bold border-r border-black align-top text-black">
                              {t.term}
                            </td>
                            <td className="p-2 text-slate-800 print:text-black align-top leading-tight">
                              {t.definition || t.meaning}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* 5. EXPECTED EXAM QUESTIONS */}
              {summary.expectedExamQuestions && summary.expectedExamQuestions.length > 0 && (
                <section className="break-inside-avoid print-avoid-break mb-5 space-y-2">
                  <h2 className={`font-black uppercase tracking-wider text-black border-b-2 border-black pb-1 flex items-center gap-1.5 ${headingSizeH2}`}>
                    <span>🎯</span>
                    <span>Potential Exam Questions from this Text</span>
                  </h2>
                  <ul className="space-y-1.5 pl-4 list-decimal text-slate-900 print:text-black">
                    {summary.expectedExamQuestions.map((q, idx) => (
                      <li key={idx} className="font-semibold leading-snug">
                        {q}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Summary Stats Footer */}
              <div className="break-inside-avoid print-avoid-break p-2.5 rounded-lg border border-black/30 flex items-center justify-between text-[11px] text-slate-700 print:text-black">
                <span>Original: <strong>{summary.originalWordCount || 'N/A'} words</strong></span>
                <span>Summary: <strong>{summary.summaryWordCount || 'N/A'} words</strong></span>
                <span>Language: <strong>English</strong></span>
              </div>

            </div>
          )}

          {/* ========================================================================= */}
          {/* OPTIONAL HANDWRITTEN ANNOTATIONS & SCRATCH MARGIN */}
          {/* ========================================================================= */}
          {includeMarginNotes && (
            <section className="break-inside-avoid print-avoid-break mt-8 pt-4 border-t-2 border-dashed border-black/40 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-black uppercase tracking-wider">
                <span className="flex items-center gap-1.5">
                  <PenTool className="w-3 h-3 text-black" />
                  <span>Student Notes & Scratch Annotations (Handwritten)</span>
                </span>
                <span className="text-[10px] text-slate-500 print:text-black font-normal">
                  [For personal study reflections]
                </span>
              </div>
              <div className="space-y-3.5 pt-1">
                <div className="border-b border-black/20 w-full h-4" />
                <div className="border-b border-black/20 w-full h-4" />
                <div className="border-b border-black/20 w-full h-4" />
                <div className="border-b border-black/20 w-full h-4" />
              </div>
            </section>
          )}

          {/* ACADEMIC FOOTER */}
          <footer className="border-t border-black/30 mt-8 pt-3 flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-600 print:text-black gap-1">
            <div>
              Generated with <strong>Master Study AI</strong> • High-Yield Academic Revision Sheet
            </div>
            <div>
              Confidential & Educational Use • Student: {user.name} ({user.grade})
            </div>
          </footer>

        </div>

      </main>

    </div>
  );
};
