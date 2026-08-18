/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { 
  BookMarked, 
  Plus, 
  Sparkles, 
  HelpCircle, 
  FileText, 
  Calculator, 
  MessageSquare, 
  CheckCircle2, 
  ChevronRight, 
  Trash2,
  BookOpen
} from 'lucide-react';
import { Subject, ActiveTab } from '../types';

interface SubjectsViewProps {
  subjects: Subject[];
  onAddSubject: (subject: Subject) => void;
  onSelectTab: (tab: ActiveTab) => void;
  onLaunchSubjectAction: (subject: Subject, action: 'chat' | 'tutor' | 'quiz' | 'notes' | 'solver') => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  subjects,
  onAddSubject,
  onSelectTab,
  onLaunchSubjectAction
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSubName, setNewSubName] = useState('');
  const [newSubCode, setNewSubCode] = useState('');
  const [newSubDesc, setNewSubDesc] = useState('');
  const [newSubTopics, setNewSubTopics] = useState(10);
  const [selectedColor, setSelectedColor] = useState('from-blue-600 to-indigo-600');

  const colorOptions = [
    { label: 'Blue Indigo', value: 'from-blue-600 to-indigo-600' },
    { label: 'Violet Purple', value: 'from-purple-600 to-indigo-600' },
    { label: 'Emerald Teal', value: 'from-emerald-500 to-teal-600' },
    { label: 'Amber Orange', value: 'from-amber-500 to-orange-600' },
    { label: 'Rose Pink', value: 'from-rose-500 to-pink-600' },
    { label: 'Cyan Sky', value: 'from-cyan-500 to-blue-600' },
  ];

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim()) return;

    const code = newSubCode.trim() || newSubName.slice(0, 3).toUpperCase();
    const newSubject: Subject = {
      id: 'sub_' + Date.now(),
      name: newSubName.trim(),
      code: code,
      description: newSubDesc.trim() || `Course syllabus and materials for ${newSubName}`,
      topicsCount: newSubTopics || 10,
      completedTopics: 0,
      color: selectedColor,
      isCustom: true
    };

    onAddSubject(newSubject);
    setShowAddModal(false);
    setNewSubName('');
    setNewSubCode('');
    setNewSubDesc('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      
      {/* Header & Add Subject Trigger */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20">
            <BookMarked className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white">
              Course Subjects & Syllabus
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Master individual subjects with tailored AI study tools, quizzes & formula sheets
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors shadow flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom Subject</span>
        </button>
      </div>

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((sub) => {
          const percent = Math.round((sub.completedTopics / sub.topicsCount) * 100);
          return (
            <div 
              key={sub.id}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-start justify-between mb-2">
                  <div className={`px-3 py-1 rounded-xl font-extrabold text-xs bg-gradient-to-r ${sub.color} text-white shadow-sm`}>
                    {sub.code}
                  </div>
                  <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                    {percent}% Done
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  {sub.name}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1 line-clamp-2">
                  {sub.description}
                </p>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mt-3">
                  <div 
                    className={`h-full rounded-full bg-gradient-to-r ${sub.color}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span>{sub.completedTopics} chapters mastered</span>
                  <span>{sub.topicsCount} total chapters</span>
                </div>
              </div>

              {/* 1-Click AI Tool Actions for this subject */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Launch Study Tool for {sub.name}:
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    onClick={() => onLaunchSubjectAction(sub, 'tutor')}
                    className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 text-amber-700 dark:text-amber-300 text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-colors"
                    title="Deep AI Tutor for this subject"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Tutor</span>
                  </button>

                  <button
                    onClick={() => onLaunchSubjectAction(sub, 'chat')}
                    className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/30 hover:bg-blue-100 text-blue-700 dark:text-blue-300 text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-colors"
                    title="Ask AI Questions"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Chat</span>
                  </button>

                  <button
                    onClick={() => onLaunchSubjectAction(sub, 'quiz')}
                    className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-colors"
                    title="Take MCQ Practice Quiz"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Quiz</span>
                  </button>

                  <button
                    onClick={() => onLaunchSubjectAction(sub, 'notes')}
                    className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/30 hover:bg-purple-100 text-purple-700 dark:text-purple-300 text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-colors"
                    title="Generate Revision Notes & Formulas"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Notes</span>
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* ADD SUBJECT MODAL */}
      {showAddModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowAddModal(false)}
        >
          <div 
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Add New Subject / Course
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleCreateSubject} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Subject Name
                </label>
                <input
                  type="text"
                  required
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  placeholder="e.g. Economics, History, Sanskrit, Psychology..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Short Code
                  </label>
                  <input
                    type="text"
                    value={newSubCode}
                    onChange={(e) => setNewSubCode(e.target.value)}
                    placeholder="e.g. ECO"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Total Chapters
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={newSubTopics}
                    onChange={(e) => setNewSubTopics(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newSubDesc}
                  onChange={(e) => setNewSubDesc(e.target.value)}
                  placeholder="Syllabus coverage & exam goals..."
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Card Theme Color
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {colorOptions.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setSelectedColor(c.value)}
                      className={`p-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r ${c.value} text-center transition-all ${
                        selectedColor === c.value ? 'ring-2 ring-blue-500 scale-105 shadow' : 'opacity-80'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-colors"
                >
                  Create Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
