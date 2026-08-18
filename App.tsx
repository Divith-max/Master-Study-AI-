/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { HomeDashboard } from './components/HomeDashboard';
import { FocusModeDashboard } from './components/FocusModeDashboard';
import { AIChat } from './components/AIChat';
import { AITutor } from './components/AITutor';
import { QuizGenerator } from './components/QuizGenerator';
import { Flashcards } from './components/Flashcards';
import { NotesGenerator } from './components/NotesGenerator';
import { ProblemSolver } from './components/ProblemSolver';
import { Summarizer } from './components/Summarizer';
import { StudyPlanner } from './components/StudyPlanner';
import { SubjectsView } from './components/SubjectsView';
import { ProgressTracking } from './components/ProgressTracking';
import { StudentProfile } from './components/StudentProfile';
import { SettingsModal } from './components/SettingsModal';
import { AuthModal } from './components/AuthModal';
import { AchievementNotifier } from './components/AchievementNotifier';

import { 
  UserProfile, 
  UserSettings, 
  Subject, 
  ActiveTab, 
  UserStats, 
  ChatSession, 
  QuizResult, 
  GeneratedNotes, 
  StudyPlan,
  AchievementNotification 
} from './types';

import { 
  getUserProfile, 
  saveUserProfile, 
  getUserSettings, 
  saveUserSettings, 
  getSubjects, 
  saveSubjects, 
  getUserStats, 
  saveUserStats, 
  getChatSessions, 
  saveChatSessions, 
  getQuizResults, 
  saveQuizResult, 
  getSavedNotes, 
  saveNotesList, 
  deleteSavedNote, 
  getStudyPlan, 
  saveStudyPlan, 
  recordQuestionAsked, 
  recordQuizCompleted, 
  recordStudyMinutes, 
  resetAllData 
} from './services/storageService';

import { fireCelebrationConfetti, playRewardSound, getStreakMilestoneInfo } from './services/gamificationService';

export const App: React.FC = () => {
  // State Initialization
  const [user, setUser] = useState<UserProfile>(getUserProfile());
  const [settings, setSettings] = useState<UserSettings>(getUserSettings());
  const [subjects, setSubjects] = useState<Subject[]>(getSubjects());
  const [stats, setStats] = useState<UserStats>(getUserStats());
  const [sessions, setSessions] = useState<ChatSession[]>(getChatSessions());
  const [activeSessionId, setActiveSessionId] = useState<string>(sessions[0]?.id || 'session_default');
  const [quizResults, setQuizResults] = useState<QuizResult[]>(getQuizResults());
  const [savedNotes, setSavedNotes] = useState<GeneratedNotes[]>(getSavedNotes());
  const [studyPlan, setStudyPlanState] = useState<StudyPlan | null>(getStudyPlan());
  const [notifications, setNotifications] = useState<AchievementNotification[]>([]);
  
  // Navigation & Modals State
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  // Transient state for 1-click jumps between tools
  const [initialPrompt, setInitialPrompt] = useState<string>('');
  const [initialSubject, setInitialSubject] = useState<string>('');
  const [quizInitialTopic, setQuizInitialTopic] = useState<string>('');

  // Push achievement or milestone toast
  const addNotification = (notif: Omit<AchievementNotification, 'id' | 'createdAt'>) => {
    const newNotif: AchievementNotification = {
      ...notif,
      id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      createdAt: Date.now()
    };
    setNotifications(prev => [newNotif, ...prev.slice(0, 2)]);
  };

  const handleDismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Claim Daily Streak & Milestone celebration
  const handleClaimDailyStreak = () => {
    const nextStreak = (user.streakDays || 0) + 1;
    const milestone = getStreakMilestoneInfo(nextStreak);
    const updatedUser = {
      ...user,
      streakDays: nextStreak,
      lastActiveDate: new Date().toISOString().split('T')[0]
    };
    setUser(updatedUser);
    saveUserProfile(updatedUser);

    const updatedStats = {
      ...stats,
      streakDays: nextStreak,
      lastActiveDate: new Date().toISOString().split('T')[0]
    };
    setStats(updatedStats);
    saveUserStats(updatedStats);

    fireCelebrationConfetti('streak');
    if (settings.soundEffects) playRewardSound('streak_level');

    addNotification({
      type: 'streak',
      title: milestone.isMilestone ? milestone.title : `🔥 ${nextStreak}-Day Study Streak Unlocked!`,
      subtitle: milestone.isMilestone 
        ? milestone.subtitle 
        : `Consistent daily practice builds mastery! You have logged ${nextStreak} active days.`,
      description: `Daily Streak: ${nextStreak} Days`,
      streakDays: nextStreak,
      xpAwarded: milestone.isMilestone ? milestone.xp : 50
    });
  };

  // Apply dark mode on initial mount
  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  // Tab Selection Handler
  const handleSelectTab = (tab: ActiveTab) => {
    if (tab === 'settings') {
      setSettingsModalOpen(true);
      return;
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Quick Ask from Dashboard
  const handleQuickAsk = (prompt: string, subject?: string) => {
    setInitialPrompt(prompt);
    setInitialSubject(subject || '');
    setActiveTab('chat');
  };

  // Subject Card Click from Dashboard
  const handleSelectSubjectFromDashboard = (sub: Subject) => {
    setInitialSubject(sub.name);
    setActiveTab('tutor');
  };

  // 1-Click Action from Subjects View
  const handleLaunchSubjectAction = (sub: Subject, action: 'chat' | 'tutor' | 'quiz' | 'notes' | 'solver' | 'flashcards') => {
    setInitialSubject(sub.name);
    if (action === 'chat') {
      setInitialPrompt(`Explain the key formulas and important topics in ${sub.name}`);
      setActiveTab('chat');
    } else if (action === 'tutor') {
      setActiveTab('tutor');
    } else if (action === 'flashcards') {
      setActiveTab('flashcards');
    } else if (action === 'quiz') {
      setQuizInitialTopic(`${sub.name} High-Yield Practice`);
      setActiveTab('quiz');
    } else if (action === 'notes') {
      setActiveTab('notes');
    } else if (action === 'solver') {
      setActiveTab('solver');
    }
  };

  // Launch Quiz from Tutor Page
  const handleLaunchQuizFromTutor = (topic: string, subject: string) => {
    setQuizInitialTopic(topic);
    setInitialSubject(subject);
    setActiveTab('quiz');
  };

  // Update Profile
  const handleUpdateProfile = (updated: Partial<UserProfile>) => {
    const newUser = { ...user, ...updated };
    setUser(newUser);
    saveUserProfile(newUser);
  };

  // Update Settings
  const handleUpdateSettings = (updated: Partial<UserSettings>) => {
    const newSettings = { ...settings, ...updated };
    setSettings(newSettings);
    saveUserSettings(newSettings);
  };

  // Add Subject
  const handleAddSubject = (newSubject: Subject) => {
    const updated = [...subjects, newSubject];
    setSubjects(updated);
    saveSubjects(updated);
  };

  // Save Chat Sessions
  const handleSaveSessions = (newSessions: ChatSession[]) => {
    setSessions(newSessions);
    saveChatSessions(newSessions);
  };

  // Save Quiz Result
  const handleSaveQuizResult = (res: QuizResult) => {
    const updatedResults = saveQuizResult(res);
    setQuizResults(updatedResults);
    const updatedStats = recordQuizCompleted(res.score, res.totalQuestions);
    setStats(updatedStats || getUserStats());
  };

  // Save Study Note
  const handleSaveNote = (note: GeneratedNotes) => {
    const existing = savedNotes.filter(n => n.id !== note.id);
    const updated = [note, ...existing];
    setSavedNotes(updated);
    saveNotesList(updated);
  };

  // Delete Study Note
  const handleDeleteNote = (noteId: string) => {
    const updated = deleteSavedNote(noteId);
    setSavedNotes(updated);
  };

  // Save Study Plan
  const handleSaveStudyPlan = (plan: StudyPlan) => {
    setStudyPlanState(plan);
    saveStudyPlan(plan);
  };

  // Add Study Minutes
  const handleAddStudyMinutes = (mins: number) => {
    const updatedStats = recordStudyMinutes(mins);
    setStats(updatedStats || getUserStats());
  };

  // Record Question Asked
  const handleRecordQuestion = () => {
    const updatedStats = recordQuestionAsked();
    setStats(updatedStats || getUserStats());
  };

  // Reset Data
  const handleResetData = () => {
    resetAllData();
    setUser(getUserProfile());
    setSettings(getUserSettings());
    setSubjects(getSubjects());
    setStats(getUserStats());
    setSessions(getChatSessions());
    setQuizResults([]);
    setSavedNotes([]);
    setStudyPlanState(null);
    setActiveTab('home');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans flex flex-col transition-colors">
      
      {/* Top Sticky Navigation */}
      <Navbar
        user={user}
        settings={settings}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onUpdateSettings={handleUpdateSettings}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onClaimStreak={handleClaimDailyStreak}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      {/* Main Content Area with Sidebar */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        
        {/* Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          stats={stats}
        />

        {/* View Router */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          
          {activeTab === 'home' && (
            settings.focusMode ? (
              <FocusModeDashboard
                user={user}
                settings={settings}
                subjects={subjects}
                onUpdateSettings={handleUpdateSettings}
                onAddStudyMinutes={handleAddStudyMinutes}
                onSelectTab={handleSelectTab}
                onTriggerNotification={addNotification}
                onOpenSettings={() => setSettingsModalOpen(true)}
              />
            ) : (
              <HomeDashboard
                user={user}
                settings={settings}
                subjects={subjects}
                stats={stats}
                recentSessions={sessions}
                recentQuizzes={quizResults}
                recentNotes={savedNotes}
                onSelectTab={handleSelectTab}
                onQuickAsk={handleQuickAsk}
                onSelectSubject={handleSelectSubjectFromDashboard}
                onClaimStreak={handleClaimDailyStreak}
              />
            )
          )}

          {activeTab === 'chat' && (
            <AIChat
              user={user}
              settings={settings}
              subjects={subjects}
              sessions={sessions}
              activeSessionId={activeSessionId}
              onSaveSessions={handleSaveSessions}
              onSelectSession={setActiveSessionId}
              onRecordQuestion={handleRecordQuestion}
              initialPrompt={initialPrompt}
              initialSubject={initialSubject}
              onClearInitialPrompt={() => setInitialPrompt('')}
            />
          )}

          {activeTab === 'tutor' && (
            <AITutor
              user={user}
              settings={settings}
              subjects={subjects}
              onSaveNote={handleSaveNote}
              onLaunchQuiz={handleLaunchQuizFromTutor}
            />
          )}

          {activeTab === 'flashcards' && (
            <Flashcards
              user={user}
              settings={settings}
              subjects={subjects}
              initialSubject={initialSubject}
              onRecordStudyTime={handleAddStudyMinutes}
              onTriggerNotification={addNotification}
            />
          )}

          {activeTab === 'quiz' && (
            <QuizGenerator
              user={user}
              settings={settings}
              subjects={subjects}
              initialTopic={quizInitialTopic}
              initialSubject={initialSubject}
              onSaveQuizResult={handleSaveQuizResult}
              onTriggerNotification={addNotification}
            />
          )}

          {activeTab === 'notes' && (
            <NotesGenerator
              user={user}
              settings={settings}
              subjects={subjects}
              savedNotes={savedNotes}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeTab === 'solver' && (
            <ProblemSolver
              user={user}
              settings={settings}
              subjects={subjects}
            />
          )}

          {activeTab === 'summarizer' && (
            <Summarizer
              user={user}
              settings={settings}
            />
          )}

          {activeTab === 'planner' && (
            <StudyPlanner
              user={user}
              settings={settings}
              subjects={subjects}
              studyPlan={studyPlan}
              onSaveStudyPlan={handleSaveStudyPlan}
              onSelectTab={handleSelectTab}
            />
          )}

          {activeTab === 'subjects' && (
            <SubjectsView
              subjects={subjects}
              onAddSubject={handleAddSubject}
              onSelectTab={handleSelectTab}
              onLaunchSubjectAction={handleLaunchSubjectAction}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressTracking
              user={user}
              stats={stats}
              subjects={subjects}
              recentQuizzes={quizResults}
              onAddStudyMinutes={handleAddStudyMinutes}
              onClaimStreak={handleClaimDailyStreak}
            />
          )}

          {activeTab === 'profile' && (
            <StudentProfile
              user={user}
              stats={stats}
              onUpdateProfile={handleUpdateProfile}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          )}

        </main>
      </div>

      {/* Floating Gamified Achievement & Streak Notifications */}
      <AchievementNotifier
        notifications={notifications}
        onDismiss={handleDismissNotification}
        onNavigateToTab={handleSelectTab}
      />

      {/* Global Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={(loggedUser) => {
          setUser(loggedUser);
          saveUserProfile(loggedUser);
        }}
      />

      <SettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onResetData={handleResetData}
      />

    </div>
  );
};

export default App;
