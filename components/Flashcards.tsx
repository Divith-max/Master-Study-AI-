/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { 
  Layers, 
  Sparkles, 
  Plus, 
  RotateCw, 
  Volume2, 
  VolumeX, 
  Star, 
  CheckCircle2, 
  XCircle, 
  ArrowLeft, 
  ArrowRight, 
  RotateCcw, 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  BookOpen, 
  Lightbulb, 
  Award, 
  Check, 
  Copy, 
  FileText, 
  Printer, 
  Shuffle, 
  SlidersHorizontal,
  Flame,
  HelpCircle,
  Clock,
  Eye,
  EyeOff,
  ChevronRight,
  TrendingUp,
  BrainCircuit,
  Zap,
  Bookmark
} from 'lucide-react';
import { 
  UserProfile, 
  UserSettings, 
  Subject, 
  FlashcardDeck, 
  Flashcard, 
  CardConfidenceLevel, 
  LanguageMode,
  AchievementNotification 
} from '../types';
import { 
  getFlashcardDecks, 
  saveSingleFlashcardDeck, 
  deleteSingleFlashcardDeck, 
  updateFlashcardConfidence,
  recordStudyMinutes
} from '../services/storageService';
import { generateFlashcardDeck } from '../services/geminiService';
import { MarkdownRenderer } from './MarkdownRenderer';
import { fireCelebrationConfetti, playRewardSound } from '../services/gamificationService';

interface FlashcardsProps {
  user: UserProfile;
  settings: UserSettings;
  subjects: Subject[];
  initialSubject?: string;
  onRecordStudyTime?: (minutes: number) => void;
  onTriggerNotification?: (notif: Omit<AchievementNotification, 'id' | 'createdAt'>) => void;
}

const CONFIDENCE_CONFIG: {
  [key in CardConfidenceLevel]: {
    label: string;
    description: string;
    color: string;
    bgLight: string;
    borderLight: string;
    badgeBg: string;
    key: string;
  };
} = {
  again: {
    label: 'Again',
    description: 'Blackout / Need Review',
    color: 'text-rose-600 dark:text-rose-400',
    bgLight: 'bg-rose-50 dark:bg-rose-950/40',
    borderLight: 'border-rose-200 dark:border-rose-800 hover:border-rose-400',
    badgeBg: 'bg-rose-500 text-white',
    key: '1'
  },
  hard: {
    label: 'Hard',
    description: 'Recalled with struggle',
    color: 'text-amber-600 dark:text-amber-400',
    bgLight: 'bg-amber-50 dark:bg-amber-950/40',
    borderLight: 'border-amber-200 dark:border-amber-800 hover:border-amber-400',
    badgeBg: 'bg-amber-500 text-white',
    key: '2'
  },
  good: {
    label: 'Good',
    description: 'Recalled with effort',
    color: 'text-emerald-600 dark:text-emerald-400',
    bgLight: 'bg-emerald-50 dark:bg-emerald-950/40',
    borderLight: 'border-emerald-200 dark:border-emerald-800 hover:border-emerald-400',
    badgeBg: 'bg-emerald-500 text-white',
    key: '3'
  },
  easy: {
    label: 'Easy',
    description: 'Instant recall / Mastered',
    color: 'text-blue-600 dark:text-blue-400',
    bgLight: 'bg-blue-50 dark:bg-blue-950/40',
    borderLight: 'border-blue-200 dark:border-blue-800 hover:border-blue-400',
    badgeBg: 'bg-blue-500 text-white',
    key: '4'
  }
};

export const Flashcards: React.FC<FlashcardsProps> = ({
  user,
  settings,
  subjects,
  initialSubject,
  onRecordStudyTime
}) => {
  // Decks state
  const [decks, setDecks] = useState<FlashcardDeck[]>(() => getFlashcardDecks());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  
  // Active study session state
  const [activeDeck, setActiveDeck] = useState<FlashcardDeck | null>(null);
  const [studyCards, setStudyCards] = useState<Flashcard[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [sessionConfidenceCounts, setSessionConfidenceCounts] = useState<{ [key in CardConfidenceLevel]: number }>({
    again: 0,
    hard: 0,
    good: 0,
    easy: 0
  });
  const [isShuffle, setIsShuffle] = useState(false);
  const [starredOnly, setStarredOnly] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);

  // Audio Speech state
  const [speakingText, setSpeakingText] = useState<string | null>(null);

  // Modals state
  const [showAIModal, setShowAIModal] = useState(false);
  const [showManualModal, setShowManualModal] = useState(false);
  const [showCheatSheetModal, setShowCheatSheetModal] = useState<FlashcardDeck | null>(null);
  const [editingDeck, setEditingDeck] = useState<FlashcardDeck | null>(null);

  // AI Generator Form State
  const [aiSubject, setAiSubject] = useState(initialSubject || subjects[0]?.name || 'Physics');
  const [aiTopic, setAiTopic] = useState('');
  const [aiFocusType, setAiFocusType] = useState<'concepts' | 'definitions' | 'formulas' | 'exam_qa' | 'rapid_recall'>('formulas');
  const [aiCount, setAiCount] = useState(8);
  const [aiLanguage, setAiLanguage] = useState<LanguageMode>('en');
  const [isGenerating, setIsGenerating] = useState(false);

  // Manual Deck Editor Form State
  const [manualTitle, setManualTitle] = useState('');
  const [manualSubject, setManualSubject] = useState(subjects[0]?.name || 'Physics');
  const [manualTopic, setManualTopic] = useState('');
  const [manualDescription, setManualDescription] = useState('');
  const [manualCards, setManualCards] = useState<Omit<Flashcard, 'id'>[]>([
    { front: '', back: '', hint: '', conceptTag: '', reviewCount: 0 }
  ]);

  // Topic suggestions
  const topicSuggestions = [
    { sub: 'Physics', topics: ["Newton's Laws of Motion", "Optics & Ray Diagrams", "Current Electricity & Circuits", "Thermodynamics Laws", "Electromagnetic Induction"] },
    { sub: 'Mathematics', topics: ["Quadratic Equations & Roots", "Trigonometric Identities", "Coordinate Geometry Formulas", "Differentiation Rules", "Probability Theorems"] },
    { sub: 'Chemistry', topics: ["Periodic Trends & Blocks", "Chemical Bonding & Hybridization", "Acids, Bases & Salts", "Organic Functional Groups", "Thermodynamics & Enthalpy"] },
    { sub: 'Biology', topics: ["Cell Organelles & Functions", "Photosynthesis Reactions", "Human Digestive System", "Genetics & Mendel's Laws", "Neuron & Nervous System"] },
    { sub: 'Computer Science', topics: ["Data Structures & Arrays", "Algorithms & Complexity", "OOP Principles", "Database Normalization"] },
    { sub: 'English', topics: ["Active & Passive Voice Rules", "Direct & Indirect Speech", "High-Frequency Idioms", "Essential Phrasal Verbs"] }
  ];

  // Clean Speech synthesis on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Keyboard navigation for active recall study session
  useEffect(() => {
    if (!activeDeck || sessionCompleted) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid shortcuts when typing in inputs/textareas
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        setIsFlipped(prev => !prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextCard();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevCard();
      } else if (e.key === 'h' || e.key === 'H') {
        setShowHint(prev => !prev);
      } else if (isFlipped) {
        if (e.key === '1') handleRateConfidence('again');
        else if (e.key === '2') handleRateConfidence('hard');
        else if (e.key === '3') handleRateConfidence('good');
        else if (e.key === '4') handleRateConfidence('easy');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDeck, isFlipped, currentCardIndex, sessionCompleted, studyCards]);

  // Audio Speech handler
  const handleToggleSpeech = (text: string) => {
    if (!('speechSynthesis' in window)) return;

    if (speakingText === text) {
      window.speechSynthesis.cancel();
      setSpeakingText(null);
      return;
    }

    window.speechSynthesis.cancel();

    // Clean text of markdown and LaTeX symbols
    let cleanText = text
      .replace(/```[\s\S]*?```/g, 'Code block omitted.')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[*#_~]/g, '')
      .replace(/\$\$(.*?)\$\$/g, 'Formula: $1')
      .replace(/\$(.*?)\$/g, '$1')
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 divided by $2')
      .replace(/\\cdot/g, ' times ')
      .replace(/\\pm/g, ' plus or minus ')
      .replace(/\\le/g, ' less than or equal to ')
      .replace(/\\ge/g, ' greater than or equal to ')
      .replace(/\\neq/g, ' not equal to ')
      .replace(/\\sqrt\{([^}]+)\}/g, ' square root of $1 ')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const langCode = activeDeck?.language || 'en';
    
    if (langCode === 'te') {
      const teVoice = voices.find(v => v.lang.startsWith('te') || v.name.toLowerCase().includes('telugu'));
      if (teVoice) utterance.voice = teVoice;
    } else {
      const inVoice = voices.find(v => v.lang.includes('IN') || v.name.toLowerCase().includes('india'));
      if (inVoice) utterance.voice = inVoice;
    }

    utterance.onend = () => setSpeakingText(null);
    utterance.onerror = () => setSpeakingText(null);

    setSpeakingText(text);
    window.speechSynthesis.speak(utterance);
  };

  // Launch study session
  const handleStartStudy = (deck: FlashcardDeck, customCards?: Flashcard[]) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeakingText(null);
    
    let cardsToStudy = customCards || [...deck.cards];
    if (cardsToStudy.length === 0) {
      alert("This deck has no cards yet. Click edit to add some!");
      return;
    }

    if (isShuffle) {
      cardsToStudy = [...cardsToStudy].sort(() => Math.random() - 0.5);
    }

    setActiveDeck(deck);
    setStudyCards(cardsToStudy);
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setShowHint(false);
    setSessionCompleted(false);
    setSessionConfidenceCounts({ again: 0, hard: 0, good: 0, easy: 0 });
    setSessionStartTime(Date.now());
  };

  // Rate confidence for current card
  const handleRateConfidence = (confidence: CardConfidenceLevel) => {
    if (!activeDeck || studyCards.length === 0) return;

    const currentCard = studyCards[currentCardIndex];
    if (!currentCard) return;

    // Update state in storage
    const updatedDecks = updateFlashcardConfidence(activeDeck.id, currentCard.id, confidence);
    setDecks(updatedDecks);

    // Update active deck reference
    const updatedDeck = updatedDecks.find(d => d.id === activeDeck.id);
    if (updatedDeck) setActiveDeck(updatedDeck);

    // Record session counts
    setSessionConfidenceCounts(prev => ({
      ...prev,
      [confidence]: prev[confidence] + 1
    }));

    // Move to next card or finish
    if (currentCardIndex < studyCards.length - 1) {
      setCurrentCardIndex(prev => prev + 1);
      setIsFlipped(false);
      setShowHint(false);
    } else {
      // Session finished
      setSessionCompleted(true);
      if (sessionStartTime) {
        const mins = Math.max(1, Math.round((Date.now() - sessionStartTime) / 60000));
        recordStudyMinutes(mins);
        if (onRecordStudyTime) onRecordStudyTime(mins);
      }

      fireCelebrationConfetti('badge');
      if (settings.soundEffects) playRewardSound('achievement');

      if (onTriggerNotification && activeDeck) {
        onTriggerNotification({
          type: 'flashcard',
          title: `🧠 Active Recall Deck Completed!`,
          subtitle: `Practiced ${studyCards.length} cards in "${activeDeck.title}"`,
          description: 'Spaced repetition retrieval strengthens synaptic recall for exams.',
          xpAwarded: 40
        });
      }
    }
  };

  // Previous / Next card navigation
  const handleNextCard = () => {
    if (currentCardIndex < studyCards.length - 1) {
      setCurrentCardIndex(prev => prev + 1);
      setIsFlipped(false);
      setShowHint(false);
    }
  };

  const handlePrevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(prev => prev - 1);
      setIsFlipped(false);
      setShowHint(false);
    }
  };

  // Toggle star on active card
  const handleToggleStar = () => {
    if (!activeDeck || studyCards.length === 0) return;
    const currentCard = studyCards[currentCardIndex];
    if (!currentCard) return;

    const updatedCard = { ...currentCard, isStarred: !currentCard.isStarred };
    const updatedCards = activeDeck.cards.map(c => c.id === currentCard.id ? updatedCard : c);
    const updatedDeck = { ...activeDeck, cards: updatedCards, updatedAt: new Date().toISOString() };
    
    const updatedDecks = saveSingleFlashcardDeck(updatedDeck);
    setDecks(updatedDecks);
    setActiveDeck(updatedDeck);
    setStudyCards(prev => prev.map(c => c.id === currentCard.id ? updatedCard : c));
  };

  // Generate Deck using Gemini AI
  const handleGenerateAIDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim()) return;

    setIsGenerating(true);
    try {
      const newDeck = await generateFlashcardDeck({
        subject: aiSubject,
        topic: aiTopic.trim(),
        count: aiCount,
        focusType: aiFocusType,
        language: aiLanguage,
        grade: user.grade
      });

      const updatedDecks = saveSingleFlashcardDeck(newDeck);
      setDecks(updatedDecks);
      setShowAIModal(false);
      setAiTopic('');
      
      // Automatically start studying new deck
      handleStartStudy(newDeck);
    } catch (err) {
      console.error("Failed to generate AI deck", err);
      alert("Failed to generate deck. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Open Manual Modal for new or existing deck
  const handleOpenManualModal = (deckToEdit?: FlashcardDeck) => {
    if (deckToEdit) {
      setEditingDeck(deckToEdit);
      setManualTitle(deckToEdit.title);
      setManualSubject(deckToEdit.subject);
      setManualTopic(deckToEdit.topic);
      setManualDescription(deckToEdit.description || '');
      setManualCards(deckToEdit.cards.map(c => ({
        front: c.front,
        back: c.back,
        hint: c.hint || '',
        conceptTag: c.conceptTag || '',
        reviewCount: c.reviewCount || 0,
        isStarred: c.isStarred || false
      })));
    } else {
      setEditingDeck(null);
      setManualTitle('');
      setManualSubject(subjects[0]?.name || 'Physics');
      setManualTopic('');
      setManualDescription('');
      setManualCards([
        { front: '', back: '', hint: '', conceptTag: '', reviewCount: 0 }
      ]);
    }
    setShowManualModal(true);
  };

  // Add card in manual editor
  const handleAddManualCard = () => {
    setManualCards(prev => [
      ...prev,
      { front: '', back: '', hint: '', conceptTag: '', reviewCount: 0 }
    ]);
  };

  // Remove card in manual editor
  const handleRemoveManualCard = (index: number) => {
    if (manualCards.length <= 1) return;
    setManualCards(prev => prev.filter((_, i) => i !== index));
  };

  // Save manual deck
  const handleSaveManualDeck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim() || manualCards.length === 0) return;

    // Filter valid cards
    const validCards: Flashcard[] = manualCards
      .filter(c => c.front.trim() && c.back.trim())
      .map((c, i) => ({
        id: editingDeck ? (editingDeck.cards[i]?.id || `fc_man_${Date.now()}_${i}`) : `fc_man_${Date.now()}_${i}`,
        front: c.front.trim(),
        back: c.back.trim(),
        hint: c.hint?.trim() || undefined,
        conceptTag: c.conceptTag?.trim() || manualTopic || 'Concept',
        reviewCount: c.reviewCount || 0,
        isStarred: c.isStarred || false
      }));

    if (validCards.length === 0) {
      alert("Please provide at least one card with both a Front question and Back answer.");
      return;
    }

    const deckToSave: FlashcardDeck = {
      id: editingDeck ? editingDeck.id : 'deck_' + Date.now(),
      title: manualTitle.trim(),
      subject: manualSubject,
      topic: manualTopic.trim() || manualTitle.trim(),
      description: manualDescription.trim() || `Study deck on ${manualSubject}`,
      focusType: 'concepts',
      language: settings.language || 'en',
      cards: validCards,
      color: editingDeck?.color || 'from-blue-600 to-indigo-600',
      createdAt: editingDeck?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      masteryPercentage: editingDeck?.masteryPercentage || 0
    };

    const updated = saveSingleFlashcardDeck(deckToSave);
    setDecks(updated);
    setShowManualModal(false);
  };

  // Delete Deck
  const handleDeleteDeck = (deckId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this flashcard deck?")) {
      const updated = deleteSingleFlashcardDeck(deckId);
      setDecks(updated);
      if (activeDeck?.id === deckId) {
        setActiveDeck(null);
      }
    }
  };

  // Filtered decks list
  const filteredDecks = decks.filter(deck => {
    const matchesSearch = 
      deck.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deck.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deck.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = selectedSubjectFilter === 'all' || deck.subject.toLowerCase() === selectedSubjectFilter.toLowerCase();
    return matchesSearch && matchesSubject;
  });

  // Calculate totals
  const totalCardsCount = decks.reduce((acc, d) => acc + d.cards.length, 0);
  const masteredCardsCount = decks.reduce((acc, d) => {
    return acc + d.cards.filter(c => c.confidence === 'good' || c.confidence === 'easy').length;
  }, 0);
  const overallMasteryPct = totalCardsCount > 0 ? Math.round((masteredCardsCount / totalCardsCount) * 100) : 0;

  // Render Active Recall Study Session View
  if (activeDeck) {
    const currentCard = studyCards[currentCardIndex];
    const progressPercent = Math.round(((currentCardIndex + 1) / studyCards.length) * 100);

    if (sessionCompleted) {
      const totalRated = Object.values(sessionConfidenceCounts).reduce((a, b) => a + b, 0);
      const highRetentionCount = sessionConfidenceCounts.good + sessionConfidenceCounts.easy;
      const sessionMasteryPct = totalRated > 0 ? Math.round((highRetentionCount / totalRated) * 100) : 100;
      const weakCards = activeDeck.cards.filter(c => c.confidence === 'again' || c.confidence === 'hard');

      return (
        <div className="max-w-3xl mx-auto space-y-6 py-4 animate-in fade-in">
          {/* Header */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setActiveDeck(null)}
              className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Decks</span>
            </button>
            <span className="text-xs font-bold px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full">
              Session Summary
            </span>
          </div>

          {/* Completion Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 text-center shadow-xl space-y-6">
            <div className="w-16 h-16 mx-auto bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-3xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/25 animate-bounce">
              <Award className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Active Recall Round Completed!
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Great mental effort! Spaced active recall strengthens synaptic connections and boosts long-term memory retention for exams.
              </p>
            </div>

            {/* Score Ring / Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto">
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-center">
                <span className="text-xs font-bold text-rose-600 dark:text-rose-400 block uppercase">Again</span>
                <span className="text-2xl font-black text-rose-700 dark:text-rose-300">{sessionConfidenceCounts.again}</span>
                <span className="text-[10px] text-rose-500 block">Needs review</span>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-center">
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 block uppercase">Hard</span>
                <span className="text-2xl font-black text-amber-700 dark:text-amber-300">{sessionConfidenceCounts.hard}</span>
                <span className="text-[10px] text-amber-500 block">Struggled</span>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-center">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block uppercase">Good</span>
                <span className="text-2xl font-black text-emerald-700 dark:text-emerald-300">{sessionConfidenceCounts.good}</span>
                <span className="text-[10px] text-emerald-500 block">Solid recall</span>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 text-center">
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 block uppercase">Easy</span>
                <span className="text-2xl font-black text-blue-700 dark:text-blue-300">{sessionConfidenceCounts.easy}</span>
                <span className="text-[10px] text-blue-500 block">Mastered</span>
              </div>
            </div>

            {/* Overall Retention Progress Bar */}
            <div className="max-w-md mx-auto space-y-1.5 text-left">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Session Retention Score</span>
                <span className="text-emerald-600 dark:text-emerald-400">{sessionMasteryPct}% Mastery</span>
              </div>
              <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500 rounded-full"
                  style={{ width: `${sessionMasteryPct}%` }}
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              {weakCards.length > 0 && (
                <button
                  onClick={() => handleStartStudy(activeDeck, weakCards)}
                  className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-md shadow-rose-500/20 transition-all transform active:scale-95"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Practice {weakCards.length} Weak Cards Only</span>
                </button>
              )}
              <button
                onClick={() => handleStartStudy(activeDeck)}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all transform active:scale-95"
              >
                <RotateCw className="w-4 h-4" />
                <span>Restart Full Deck ({activeDeck.cards.length})</span>
              </button>
              <button
                onClick={() => setActiveDeck(null)}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-sm transition-all"
              >
                <span>Return to Library</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-3xl mx-auto space-y-5 py-2 animate-in fade-in">
        {/* Top Session Control Bar */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => {
              if ('speechSynthesis' in window) window.speechSynthesis.cancel();
              setActiveDeck(null);
            }}
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Exit Study Mode</span>
          </button>

          {/* Title & Subject Pill */}
          <div className="flex items-center gap-2 truncate">
            <span className="text-xs font-extrabold px-2.5 py-1 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-lg">
              {activeDeck.subject}
            </span>
            <span className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">
              {activeDeck.title}
            </span>
          </div>

          {/* Quick Options */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleStar}
              className={`p-2 rounded-xl border transition-all ${
                currentCard?.isStarred
                  ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 hover:text-amber-500'
              }`}
              title={currentCard?.isStarred ? 'Starred card' : 'Star for review'}
            >
              <Star className={`w-4 h-4 ${currentCard?.isStarred ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={() => setIsShuffle(prev => !prev)}
              className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1 transition-all ${
                isShuffle
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
              }`}
              title="Shuffle Cards"
            >
              <Shuffle className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar & Index */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
            <span>Card {currentCardIndex + 1} of {studyCards.length}</span>
            <span>{progressPercent}% Complete</span>
          </div>
          <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-600 transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* THE 3D FLIPPABLE FLASHCARD */}
        <div 
          onClick={() => setIsFlipped(prev => !prev)}
          className="relative min-h-[360px] sm:min-h-[400px] w-full cursor-pointer select-none perspective-[1200px]"
        >
          <div className={`w-full h-full min-h-[360px] sm:min-h-[400px] rounded-3xl transition-all duration-500 transform-style-preserve-3d shadow-xl border ${
            isFlipped 
              ? 'bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 border-blue-300 dark:border-blue-800 shadow-blue-500/5' 
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600'
          } p-6 sm:p-8 flex flex-col justify-between`}>
            
            {/* Top Card Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-extrabold uppercase px-3 py-1 rounded-full ${
                  isFlipped 
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300' 
                    : 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                }`}>
                  {isFlipped ? '✨ Answer & Core Intuition' : '🎯 Active Recall Question'}
                </span>
                {currentCard?.conceptTag && (
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-lg hidden sm:inline">
                    {currentCard.conceptTag}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                {/* Speech Read Aloud Button */}
                <button
                  onClick={() => handleToggleSpeech(isFlipped ? currentCard?.back || '' : currentCard?.front || '')}
                  className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    speakingText === (isFlipped ? currentCard?.back : currentCard?.front)
                      ? 'bg-blue-600 text-white animate-pulse'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                  title="Read aloud with audio"
                >
                  {speakingText === (isFlipped ? currentCard?.back : currentCard?.front) ? (
                    <>
                      <VolumeX className="w-4 h-4" />
                      <span className="text-[11px] hidden sm:inline">Stop</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4" />
                      <span className="text-[11px] hidden sm:inline">Listen</span>
                    </>
                  )}
                </button>

                {/* Flip indicator */}
                <div className="text-xs text-slate-400 dark:text-slate-500 font-medium flex items-center gap-1">
                  <RotateCw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Click to flip</span>
                </div>
              </div>
            </div>

            {/* Card Content Area */}
            <div className="my-auto py-6">
              {!isFlipped ? (
                // FRONT OF CARD
                <div className="space-y-4 text-left">
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-relaxed">
                    {currentCard?.front}
                  </h3>

                  {/* Hint reveal */}
                  {currentCard?.hint && (
                    <div onClick={e => e.stopPropagation()} className="pt-2">
                      {!showHint ? (
                        <button
                          onClick={() => setShowHint(true)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 px-3 py-1.5 rounded-xl transition-all"
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                          <span>Show Clue / Hint</span>
                        </button>
                      ) : (
                        <div className="p-3 bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/50 rounded-2xl text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2 animate-in fade-in">
                          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                          <span><strong>Hint:</strong> {currentCard.hint}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                // BACK OF CARD (ANSWER)
                <div className="space-y-4 text-left animate-in fade-in">
                  <div className="text-slate-800 dark:text-slate-200 text-sm sm:text-base leading-relaxed">
                    <MarkdownRenderer content={currentCard?.back || ''} />
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Flip Reminder or Confidence Trigger */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span>{isFlipped ? 'Rate how well you recalled this:' : 'Think of the answer in your head, then flip!'}</span>
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                [Space / Enter to flip]
              </span>
            </div>

          </div>
        </div>

        {/* ACTIVE RECALL CONFIDENCE RATING BAR */}
        {isFlipped ? (
          <div className="space-y-2 animate-in slide-in-from-bottom-2">
            <div className="text-center text-xs font-bold text-slate-500 dark:text-slate-400">
              Rate your Active Recall Confidence to advance
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
              {(['again', 'hard', 'good', 'easy'] as CardConfidenceLevel[]).map(level => {
                const conf = CONFIDENCE_CONFIG[level];
                return (
                  <button
                    key={level}
                    onClick={() => handleRateConfidence(level)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all text-center group cursor-pointer ${conf.bgLight} ${conf.borderLight} hover:scale-[1.02] active:scale-95 shadow-sm`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className={`text-sm font-extrabold ${conf.color}`}>
                        {conf.label}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500">
                        {conf.key}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {conf.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={handlePrevCard}
              disabled={currentCardIndex === 0}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all ${
                currentCardIndex === 0
                  ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800 border-transparent text-slate-400'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              onClick={() => setIsFlipped(true)}
              className="flex-1 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2 transform active:scale-98"
            >
              <RotateCw className="w-4 h-4" />
              <span>Flip Card to Reveal Answer</span>
            </button>

            <button
              onClick={handleNextCard}
              disabled={currentCardIndex === studyCards.length - 1}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all ${
                currentCardIndex === studyCards.length - 1
                  ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800 border-transparent text-slate-400'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    );
  }

  // Render Primary Decks Library Dashboard
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Top Header & Highlights */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold text-blue-200 border border-white/10">
              <BrainCircuit className="w-3.5 h-3.5 text-blue-400" />
              <span>Active Recall & Spaced Repetition</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              Active Recall Flashcards
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Test your cognitive retrieval, rate your confidence per card, and pinpoint weak topics before exam day.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowAIModal(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-bold text-sm shadow-lg shadow-blue-500/30 transition-all transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>AI Deck Generator</span>
            </button>
            <button
              onClick={() => handleOpenManualModal()}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm backdrop-blur-md border border-white/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Deck</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Total Decks</span>
            <span className="text-xl sm:text-2xl font-black text-white">{decks.length}</span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Total Cards</span>
            <span className="text-xl sm:text-2xl font-black text-white">{totalCardsCount}</span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Mastered Cards</span>
            <span className="text-xl sm:text-2xl font-black text-emerald-400">{masteredCardsCount}</span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Overall Mastery</span>
            <span className="text-xl sm:text-2xl font-black text-blue-400">{overallMasteryPct}%</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search decks, topics, formulas..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
          />
        </div>

        {/* Subject Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full no-scrollbar">
          <button
            onClick={() => setSelectedSubjectFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedSubjectFilter === 'all'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
            }`}
          >
            All Subjects
          </button>
          {subjects.map(s => (
            <button
              key={s.id}
              onClick={() => setSelectedSubjectFilter(s.name)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedSubjectFilter.toLowerCase() === s.name.toLowerCase()
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Decks Grid */}
      {filteredDecks.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
            <Layers className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No Flashcard Decks Found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Create a custom deck or generate one in seconds with the AI Flashcard Generator.
            </p>
          </div>
          <button
            onClick={() => setShowAIModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate AI Deck</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDecks.map(deck => {
            const totalCards = deck.cards.length;
            const masteredCount = deck.cards.filter(c => c.confidence === 'good' || c.confidence === 'easy').length;
            const needsReviewCount = deck.cards.filter(c => c.confidence === 'again' || c.confidence === 'hard').length;
            const deckMastery = totalCards > 0 ? Math.round((masteredCount / totalCards) * 100) : 0;

            return (
              <div
                key={deck.id}
                onClick={() => handleStartStudy(deck)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 dark:hover:border-blue-500/60 rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group cursor-pointer relative overflow-hidden"
              >
                {/* Top Accent Gradient Bar */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${deck.color || 'from-blue-600 to-indigo-600'}`} />

                <div className="space-y-3">
                  {/* Subject and Action Menu */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-extrabold px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg">
                      {deck.subject}
                    </span>

                    <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => setShowCheatSheetModal(deck)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="View All Cards / Cheat Sheet"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOpenManualModal(deck)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Edit Deck"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={e => handleDeleteDeck(deck.id, e)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        title="Delete Deck"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Title & Topic */}
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                      {deck.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                      {deck.description || deck.topic}
                    </p>
                  </div>

                  {/* Confidence Breakdown Pills */}
                  <div className="flex items-center gap-2 text-[11px] font-semibold flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-900/50">
                      {totalCards} Cards
                    </span>
                    {masteredCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-900/50">
                        {masteredCount} Mastered
                      </span>
                    )}
                    {needsReviewCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200/50 dark:border-rose-900/50">
                        {needsReviewCount} Due
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom Mastery Progress Bar & Start CTA */}
                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                  <div className="flex justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    <span>Mastery Progress</span>
                    <span className="text-slate-800 dark:text-slate-200">{deckMastery}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-300 rounded-full"
                      style={{ width: `${deckMastery}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      <span>Start Active Recall</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      English
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* AI DECK GENERATOR MODAL */}
      {showAIModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">AI Flashcard Generator</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Instantly generate high-yield active recall decks</p>
                </div>
              </div>
              <button
                onClick={() => setShowAIModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateAIDeck} className="space-y-4">
              {/* Subject Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Subject</label>
                <select
                  value={aiSubject}
                  onChange={e => setAiSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>

              {/* Topic Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Topic or Chapter</label>
                <input
                  type="text"
                  placeholder="e.g., Photosynthesis Reactions, Newton's Laws, Trigonometry"
                  value={aiTopic}
                  onChange={e => setAiTopic(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />

                {/* Quick Topic Suggestions */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {topicSuggestions.find(t => t.sub.toLowerCase().includes(aiSubject.toLowerCase()))?.topics.slice(0, 3).map((top, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setAiTopic(top)}
                      className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 px-2 py-0.5 rounded-md transition-colors"
                    >
                      + {top}
                    </button>
                  ))}
                </div>
              </div>

              {/* Focus Type */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Focus Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'formulas', label: 'Formulas & Equations' },
                    { id: 'concepts', label: 'Key Concepts & Laws' },
                    { id: 'definitions', label: 'Definitions & Terms' },
                    { id: 'exam_qa', label: 'Exam High-Yield Q&A' }
                  ].map(f => (
                    <button
                      type="button"
                      key={f.id}
                      onClick={() => setAiFocusType(f.id as any)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border text-left transition-all ${
                        aiFocusType === f.id
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Number of Cards & Language */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Card Count</label>
                  <select
                    value={aiCount}
                    onChange={e => setAiCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value={5}>5 Cards (Quick Revision)</option>
                    <option value={8}>8 Cards (Standard)</option>
                    <option value={10}>10 Cards (Comprehensive)</option>
                    <option value={15}>15 Cards (Deep Mastery)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Language</label>
                  <div className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold flex items-center justify-between">
                    <span>English (Standard)</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold border border-blue-500/20">Active</span>
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isGenerating || !aiTopic.trim()}
                  className={`w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2 ${
                    isGenerating ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer transform active:scale-98'
                  }`}
                >
                  {isGenerating ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      <span>Generating Active Recall Cards...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Generate & Study Flashcards</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MANUAL DECK CREATOR / EDITOR MODAL */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                    {editingDeck ? 'Edit Flashcard Deck' : 'Create Custom Flashcard Deck'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Add custom questions, answers, and formulas</p>
                </div>
              </div>
              <button
                onClick={() => setShowManualModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveManualDeck} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Deck Title</label>
                  <input
                    type="text"
                    placeholder="e.g., Optics & Ray Diagrams"
                    value={manualTitle}
                    onChange={e => setManualTitle(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Subject</label>
                  <select
                    value={manualSubject}
                    onChange={e => setManualSubject(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cards List Editor */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Flashcards ({manualCards.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddManualCard}
                    className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Another Card</span>
                  </button>
                </div>

                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {manualCards.map((card, idx) => (
                    <div 
                      key={idx} 
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 space-y-2 relative"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                        <span>Card #{idx + 1}</span>
                        {manualCards.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveManualCard(idx)}
                            className="text-rose-500 hover:text-rose-700"
                            title="Remove card"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <input
                          type="text"
                          placeholder="Front: Question or Active Recall Prompt"
                          value={card.front}
                          onChange={e => {
                            const val = e.target.value;
                            setManualCards(prev => prev.map((c, i) => i === idx ? { ...c, front: val } : c));
                          }}
                          required
                          className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-1 focus:ring-blue-500 focus:outline-none"
                        />
                        <textarea
                          placeholder="Back: Detailed Answer, explanation, or formulas (Markdown & LaTeX supported)"
                          value={card.back}
                          onChange={e => {
                            const val = e.target.value;
                            setManualCards(prev => prev.map((c, i) => i === idx ? { ...c, back: val } : c));
                          }}
                          required
                          rows={2}
                          className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-1 focus:ring-blue-500 focus:outline-none resize-none"
                        />
                        <input
                          type="text"
                          placeholder="Optional Hint / Clue"
                          value={card.hint || ''}
                          onChange={e => {
                            const val = e.target.value;
                            setManualCards(prev => prev.map((c, i) => i === idx ? { ...c, hint: val } : c));
                          }}
                          className="w-full px-3 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  Save Deck ({manualCards.filter(c => c.front.trim() && c.back.trim()).length} Cards)
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* CHEAT SHEET / PRINTABLE VIEW MODAL */}
      {showCheatSheetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-5 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                  {showCheatSheetModal.subject} • Cheat Sheet View
                </span>
                <h3 className="font-bold text-xl text-slate-900 dark:text-white">
                  {showCheatSheetModal.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5"
                  title="Print deck cards"
                >
                  <Printer className="w-4 h-4" />
                  <span className="hidden sm:inline">Print</span>
                </button>
                <button
                  onClick={() => setShowCheatSheetModal(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* List of all cards */}
            <div className="space-y-4">
              {showCheatSheetModal.cards.map((card, i) => (
                <div 
                  key={card.id || i}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400">
                    <span>Card #{i + 1}</span>
                    {card.confidence && (
                      <span className={`text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full ${CONFIDENCE_CONFIG[card.confidence].badgeBg}`}>
                        {CONFIDENCE_CONFIG[card.confidence].label}
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    Q: {card.front}
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-300 border-t border-slate-200 dark:border-slate-700/50 pt-2">
                    <MarkdownRenderer content={card.back} />
                  </div>
                  {card.hint && (
                    <div className="text-[11px] text-amber-600 dark:text-amber-400 italic">
                      Clue: {card.hint}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-2 text-center">
              <button
                onClick={() => {
                  const deck = showCheatSheetModal;
                  setShowCheatSheetModal(null);
                  handleStartStudy(deck);
                }}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all"
              >
                Start Active Recall Session on this Deck
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
