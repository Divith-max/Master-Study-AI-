/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { 
  FileText, 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  Printer, 
  Trash2, 
  Search, 
  BookMarked, 
  Languages, 
  Zap,
  Bookmark,
  ChevronRight,
  ListOrdered,
  Eye,
  FileDown,
  FileCode
} from 'lucide-react';
import { UserProfile, UserSettings, Subject, GeneratedNotes, LanguageMode } from '../types';
import { generateStudyNotes } from '../services/geminiService';
import { MarkdownRenderer } from './MarkdownRenderer';
import { PrintFriendlyView } from './PrintFriendlyView';

interface NotesGeneratorProps {
  user: UserProfile;
  settings: UserSettings;
  subjects: Subject[];
  savedNotes: GeneratedNotes[];
  onSaveNote: (note: GeneratedNotes) => void;
  onDeleteNote: (noteId: string) => void;
}

export const NotesGenerator: React.FC<NotesGeneratorProps> = ({
  user,
  settings,
  subjects,
  savedNotes,
  onSaveNote,
  onDeleteNote
}) => {
  const [topic, setTopic] = useState('');
  const [selectedSubject, setSelectedSubject] = useState(subjects[0]?.name || 'Physics');
  const [noteStyle, setNoteStyle] = useState<'revision' | 'formulas' | 'detailed' | 'bullet'>('revision');
  const [language, setLanguage] = useState<LanguageMode>('en');
  const [loading, setLoading] = useState(false);
  const [activeNote, setActiveNote] = useState<GeneratedNotes | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloadedMd, setDownloadedMd] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [savedNotesSearch, setSavedNotesSearch] = useState('');
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printModalNote, setPrintModalNote] = useState<GeneratedNotes | null>(null);
  const [autoTriggerExport, setAutoTriggerExport] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim() || loading) return;
    setLoading(true);
    setSavedSuccess(false);

    try {
      const note = await generateStudyNotes({
        subject: selectedSubject,
        chapter: topic,
        style: noteStyle,
        language: language,
        grade: user.grade
      });
      setActiveNote(note);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCurrentNote = () => {
    if (!activeNote) return;
    onSaveNote(activeNote);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  // Helper to compile structured note into rich formatted Markdown
  const generateMarkdownContent = (note: GeneratedNotes): string => {
    const content = note.content;
    const dateStr = new Date(note.createdAt || Date.now()).toLocaleDateString();
    
    let md = `# ${note.title}\n\n`;
    md += `> **Subject:** ${note.subject} | **Format:** ${note.style.toUpperCase()} | **Grade:** ${user.grade || 'Student'} | **Date:** ${dateStr}\n\n`;
    md += `---\n\n`;
    
    // Chapter Overview / Summary
    if (content.summary) {
      md += `## 📌 Chapter Overview\n\n${content.summary}\n\n`;
    }
    
    // Core Concepts
    if (content.coreConcepts && content.coreConcepts.length > 0) {
      md += `## 💡 Core Concepts & Explanations\n\n`;
      content.coreConcepts.forEach((concept, idx) => {
        md += `### ${idx + 1}. ${concept.heading}\n\n${concept.details}\n\n`;
      });
    }
    
    // Formulas Table
    if (content.formulaTable && content.formulaTable.length > 0) {
      md += `## 📐 Important Formulas & Equations\n\n`;
      md += `| Concept / Quantity | Formula | Description |\n`;
      md += `| :--- | :--- | :--- |\n`;
      content.formulaTable.forEach(f => {
        const cleanFormula = (f.formula || '').replace(/\|/g, '\\|');
        md += `| **${f.name}** | \`${cleanFormula}\` | ${f.description} |\n`;
      });
      md += `\n`;
    }
    
    // Key Definitions
    if (content.definitions && content.definitions.length > 0) {
      md += `## 📖 Key Definitions to Memorize\n\n`;
      content.definitions.forEach(def => {
        md += `- **${def.term}**: ${def.definition}\n`;
      });
      md += `\n`;
    }
    
    // Key Points
    if (content.keyPoints && content.keyPoints.length > 0) {
      md += `## ⚡ High-Yield Key Points\n\n`;
      content.keyPoints.forEach(pt => {
        md += `- ${pt}\n`;
      });
      md += `\n`;
    }
    
    md += `---\n*Generated with Master Study AI • Empowering Smart Learning*\n`;
    return md;
  };

  // Download note as local .md file
  const handleDownloadMarkdown = (noteToExport?: GeneratedNotes) => {
    const target = noteToExport || activeNote;
    if (!target) return;

    try {
      const markdownText = generateMarkdownContent(target);
      const blob = new Blob([markdownText], { type: 'text/markdown;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      
      const cleanTitle = (target.title || 'study_notes')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
      const cleanSubject = (target.subject || 'subject')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_');
      
      link.href = url;
      link.setAttribute('download', `${cleanTitle}_${cleanSubject}_notes.md`);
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

  const handleCopyMarkdown = () => {
    if (!activeNote) return;
    const md = generateMarkdownContent(activeNote);
    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredSavedNotes = savedNotes.filter(n => 
    n.title.toLowerCase().includes(savedNotesSearch.toLowerCase()) ||
    n.subject.toLowerCase().includes(savedNotesSearch.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      
      {/* 1. NOTES MAKER CONTROL FORM */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/20">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white">
              AI Notes Maker & Formula Sheets
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Generate structured exam revision notes, key formulas, definitions, and high-yield question sheets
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
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.name}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          {/* Chapter / Topic Input */}
          <div className="sm:col-span-8">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Chapter or Topic Name
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Electromagnetic Waves, Organic Chemistry Reactions, Matrices & Determinants..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm font-medium border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Note Style */}
          <div className="sm:col-span-6">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Note Format Style
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'revision', label: '⚡ Quick Revision Sheet' },
                { id: 'formulas', label: '📐 Formula & Definitions' },
                { id: 'detailed', label: '📖 Comprehensive Notes' },
                { id: 'bullet', label: '🎯 High-Yield Bullet Points' }
              ].map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setNoteStyle(style.id as any)}
                  className={`p-2 rounded-xl text-xs font-bold text-left transition-colors truncate ${
                    noteStyle === style.id
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          {/* Language */}
          <div className="sm:col-span-6">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Language
            </label>
            <div className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <span>English (Standard)</span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold border border-purple-500/20">Active</span>
            </div>
          </div>

        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={handleGenerate}
            disabled={!topic.trim() || loading}
            className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-purple-500/20 hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>AI is compiling structured notes...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Generate Notes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. GENERATED NOTE SHEET VIEW */}
      {activeNote && (
        <div className="space-y-5 animate-in fade-in duration-300">
          
          {/* Header Action Bar */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-full border border-purple-500/20">
                {activeNote.subject} • {activeNote.style.toUpperCase()}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1.5">
                {activeNote.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* DIRECT EXPORT TO PDF BUTTON */}
              <button
                onClick={() => {
                  setPrintModalNote(activeNote);
                  setAutoTriggerExport(true);
                  setShowPrintModal(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-md shadow-purple-500/20 hover:scale-105 transition-all cursor-pointer"
                title="Export high-resolution study note PDF using print-friendly styling"
              >
                <FileDown className="w-4 h-4" />
                <span>Export to PDF</span>
              </button>

              {/* DIRECT EXPORT TO MARKDOWN (.MD) BUTTON */}
              <button
                id="export-markdown-active-note-button"
                onClick={() => handleDownloadMarkdown(activeNote)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-xs transition-all cursor-pointer"
                title="Download note as a local Markdown file (.md)"
              >
                {downloadedMd ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">Downloaded .md!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <span>Export to Markdown</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  setPrintModalNote(activeNote);
                  setAutoTriggerExport(false);
                  setShowPrintModal(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 transition-all cursor-pointer"
                title="Open Print-Friendly layout with custom font & column settings"
              >
                <Printer className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Print Layout</span>
              </button>

              <button
                onClick={handleCopyMarkdown}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                title="Copy note content"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                onClick={handleSaveCurrentNote}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 text-white hover:bg-purple-700 shadow-md shadow-purple-500/20 transition-colors cursor-pointer"
              >
                <Bookmark className="w-4 h-4" />
                <span>{savedSuccess ? 'Saved in Shelf!' : 'Save Note'}</span>
              </button>
            </div>
          </div>

          {/* Note Document Canvas */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-md space-y-6">
            
            {/* Quick Summary */}
            <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/30 space-y-1.5">
              <div className="text-xs font-bold text-purple-700 dark:text-purple-300 uppercase tracking-wider">
                📌 Chapter Overview
              </div>
              <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                <MarkdownRenderer content={activeNote.content.summary} />
              </div>
            </div>

            {/* Core Concepts */}
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                Core Concepts & Explanations
              </h3>
              <div className="space-y-4">
                {activeNote.content.coreConcepts.map((concept, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <h4 className="text-sm font-bold text-purple-600 dark:text-purple-400">
                      {idx + 1}. {concept.heading}
                    </h4>
                    <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      <MarkdownRenderer content={concept.details} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Formulas Table (if any) */}
            {activeNote.content.formulaTable && activeNote.content.formulaTable.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                  📐 Important Formulas & Equations
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeNote.content.formulaTable.map((f, idx) => (
                    <div 
                      key={idx}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-1"
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{f.name}</div>
                      <div className="p-2 bg-purple-50 dark:bg-purple-950/40 rounded-xl font-mono text-xs sm:text-sm font-bold text-purple-700 dark:text-purple-300 border border-purple-200/50 dark:border-purple-800/50">
                        {f.formula}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{f.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Definitions (if any) */}
            {activeNote.content.definitions && activeNote.content.definitions.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                  📖 Key Definitions to Memorize
                </h3>
                <div className="space-y-2">
                  {activeNote.content.definitions.map((def, idx) => (
                    <div key={idx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-white font-bold">{def.term}: </strong>
                      <span>{def.definition}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Points */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                ⚡ High-Yield Key Points
              </h3>
              <ul className="space-y-1.5">
                {activeNote.content.keyPoints.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mt-2 shrink-0" />
                    <span><MarkdownRenderer content={pt} /></span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

        </div>
      )}

      {/* 3. SAVED NOTES SHELF & PAST REVISION SHEETS */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-purple-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              My Saved Notes Shelf ({savedNotes.length})
            </h3>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={savedNotesSearch}
              onChange={(e) => setSavedNotesSearch(e.target.value)}
              placeholder="Search saved notes..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {filteredSavedNotes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {filteredSavedNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => setActiveNote(note)}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 border border-slate-200/70 dark:border-slate-700/60 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-purple-600 dark:text-purple-400 mb-1">
                    <span>{note.subject}</span>
                    <span className="text-slate-400 font-normal">{new Date(note.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 line-clamp-2">
                    {note.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                    {note.content.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 mt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 flex items-center">
                    Open <ChevronRight className="w-3 h-3 ml-0.5" />
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadMarkdown(note);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
                      title="Export to Markdown (.md)"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPrintModalNote(note);
                        setAutoTriggerExport(true);
                        setShowPrintModal(true);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
                      title="Export PDF Document"
                    >
                      <FileDown className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPrintModalNote(note);
                        setAutoTriggerExport(false);
                        setShowPrintModal(true);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors"
                      title="Print-Friendly Sheet"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteNote(note.id);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                      title="Delete Note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-xs text-slate-400">
            No saved notes yet. Generate your first revision note above!
          </div>
        )}
      </div>

      {/* PRINT FRIENDLY VIEW MODAL */}
      {showPrintModal && (printModalNote || activeNote) && (
        <PrintFriendlyView
          type="notes"
          notes={printModalNote || activeNote}
          user={user}
          autoTriggerExport={autoTriggerExport}
          onClose={() => {
            setShowPrintModal(false);
            setPrintModalNote(null);
            setAutoTriggerExport(false);
          }}
        />
      )}

    </div>
  );
};
