/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Send, 
  Sparkles, 
  Copy, 
  Check, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  Trash2, 
  Download, 
  Plus, 
  Languages, 
  GraduationCap, 
  BookOpen,
  MessageSquare,
  Bot,
  User,
  History,
  X,
  AlertCircle,
  Mic,
  MicOff,
  Radio,
  StopCircle,
  Waves
} from 'lucide-react';
import { ChatMessage, ChatSession, UserProfile, UserSettings, LanguageMode, Subject } from '../types';
import { sendChatMessage } from '../services/geminiService';
import { MarkdownRenderer } from './MarkdownRenderer';

// Type definitions for Web Speech API
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

interface AIChatProps {
  user: UserProfile;
  settings: UserSettings;
  subjects: Subject[];
  sessions: ChatSession[];
  activeSessionId: string;
  onSaveSessions: (sessions: ChatSession[]) => void;
  onSelectSession: (sessionId: string) => void;
  onRecordQuestion: () => void;
  initialPrompt?: string;
  initialSubject?: string;
  onClearInitialPrompt?: () => void;
}

export const AIChat: React.FC<AIChatProps> = ({
  user,
  settings,
  subjects,
  sessions,
  activeSessionId,
  onSaveSessions,
  onSelectSession,
  onRecordQuestion,
  initialPrompt,
  initialSubject,
  onClearInitialPrompt
}) => {
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeLanguage, setActiveLanguage] = useState<LanguageMode>('en');
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject || 'General Studies');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);

  // Web Speech Recognition States
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);
  const [autoSendOnVoice, setAutoSendOnVoice] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<any>(null);

  // Check speech recognition support on mount
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSpeechSupported(false);
    }
  }, []);

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }
    };
  }, []);

  // Stop listening helper
  const stopListening = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
    setInterimTranscript('');
  }, []);

  // Start speech recognition
  const startListening = useCallback(() => {
    setSpeechError(null);
    setInterimTranscript('');

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError('Speech recognition is not supported in this browser. Please try Chrome, Edge, or Safari.');
      setIsSpeechSupported(false);
      return;
    }

    try {
      // If already listening, stop first
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setSpeechError(null);
      };

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let finalTrans = '';
        let interimTrans = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcriptSegment = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTrans += transcriptSegment;
          } else {
            interimTrans += transcriptSegment;
          }
        }

        if (finalTrans) {
          setInputMessage((prev) => {
            const separator = prev && !prev.endsWith(' ') ? ' ' : '';
            const updated = prev + separator + finalTrans.trim();
            if (textareaRef.current) {
              textareaRef.current.style.height = 'auto';
              textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight + 20, 140)}px`;
            }
            return updated;
          });

          // If auto-send on voice is active, set a timer on silence
          if (autoSendOnVoice) {
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = setTimeout(() => {
              stopListening();
              // Read current accumulated text and send
              setTimeout(() => {
                const el = textareaRef.current;
                const text = el ? el.value : '';
                if (text && text.trim()) {
                  handleSendMessage(text.trim());
                }
              }, 300);
            }, 2000);
          }
        }

        setInterimTranscript(interimTrans);
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.warn('Speech recognition event error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setSpeechError('Microphone permission was denied. Please allow microphone access in your browser to use Voice Command.');
        } else if (event.error === 'no-speech') {
          // Don't flag fatal error on short silence
        } else if (event.error === 'network') {
          setSpeechError('Network error encountered during speech recognition.');
        } else {
          setSpeechError(`Voice command error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognition.start();
    } catch (err: any) {
      console.error('Failed to start speech recognition:', err);
      setSpeechError('Could not start microphone dictation. Please check browser permissions.');
      setIsListening(false);
    }
  }, [activeLanguage, autoSendOnVoice]);

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Get active session
  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0] || {
    id: 'session_default',
    title: 'New Study Conversation',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: []
  };

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession.messages, loading]);

  // Clean up speech synthesis on component unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Handle initial prompt passed from Dashboard
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      handleSendMessage(initialPrompt, initialSubject);
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  // Auto-resize textarea
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputMessage(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  };

  const handleSendMessage = async (textToSend?: string, overrideSubject?: string) => {
    const messageText = (textToSend || inputMessage).trim();
    if (!messageText || loading) return;

    const currentSub = overrideSubject || selectedSubject;

    const userMessage: ChatMessage = {
      id: 'msg_user_' + Date.now(),
      role: 'user',
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      subject: currentSub,
      language: activeLanguage
    };

    const updatedMessages = [...activeSession.messages, userMessage];

    // Update session title if first message
    const isFirstUserMessage = activeSession.messages.filter(m => m.role === 'user').length === 0;
    const newTitle = isFirstUserMessage 
      ? messageText.slice(0, 32) + (messageText.length > 32 ? '...' : '') 
      : activeSession.title;

    const updatedSession: ChatSession = {
      ...activeSession,
      title: newTitle,
      updatedAt: new Date().toISOString(),
      messages: updatedMessages
    };

    const newSessions = sessions.map(s => s.id === updatedSession.id ? updatedSession : s);
    if (!sessions.some(s => s.id === updatedSession.id)) {
      newSessions.unshift(updatedSession);
    }
    onSaveSessions(newSessions);

    if (isListening) {
      stopListening();
    }

    setInputMessage('');
    setInterimTranscript('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setLoading(true);
    onRecordQuestion();

    try {
      const historyForGemini = updatedMessages.map(m => ({
        role: m.role,
        text: m.text
      }));

      const aiResponse = await sendChatMessage({
        message: messageText,
        history: historyForGemini,
        grade: user.grade,
        language: activeLanguage,
        responseStyle: user.responseStyle || settings.responseStyle || 'simple',
        subject: currentSub
      });

      const modelMessage: ChatMessage = {
        id: 'msg_model_' + Date.now(),
        role: 'model',
        text: aiResponse.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        subject: currentSub,
        language: activeLanguage,
        followUps: aiResponse.followUps
      };

      const finalSession: ChatSession = {
        ...updatedSession,
        updatedAt: new Date().toISOString(),
        messages: [...updatedMessages, modelMessage]
      };

      onSaveSessions(newSessions.map(s => s.id === finalSession.id ? finalSession : s));
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: 'msg_err_' + Date.now(),
        role: 'model',
        text: "I encountered an error connecting to the teacher engine. Please try rephrasing or check your connection.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true
      };
      onSaveSessions(newSessions.map(s => s.id === updatedSession.id ? { ...updatedSession, messages: [...updatedMessages, errorMsg] } : s));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Copy message text
  const copyMessage = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  // Text-To-Speech (Read Aloud) using Web SpeechSynthesis API
  const toggleSpeech = useCallback((text: string, id: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis (Read Aloud) is not supported in this browser.');
      return;
    }

    if (speakingMsgId === id) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();

    // Clean text for speech: remove markdown symbols, code delimiters, LaTeX
    const cleanText = text
      .replace(/###|##|#|\*\*|\*|`|\$|_|\[|\]/g, '')
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 divided by $2')
      .replace(/\\cdot/g, 'times')
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    // Pick English voice if available
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.includes('en-US') || v.lang.includes('en-GB') || v.lang.includes('en'));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = (e) => {
      console.warn('SpeechSynthesis error:', e);
      setSpeakingMsgId(null);
    };

    setSpeakingMsgId(id);
    window.speechSynthesis.speak(utterance);
  }, [speakingMsgId, activeLanguage]);

  // Regenerate last response
  const handleRegenerate = () => {
    const userMessages = activeSession.messages.filter(m => m.role === 'user');
    if (userMessages.length === 0) return;
    const lastUserMsg = userMessages[userMessages.length - 1];
    
    // Remove last model message if present
    const updatedMessages = activeSession.messages.slice(0, activeSession.messages.lastIndexOf(lastUserMsg) + 1);
    const updatedSession = { ...activeSession, messages: updatedMessages };
    onSaveSessions(sessions.map(s => s.id === updatedSession.id ? updatedSession : s));

    handleSendMessage(lastUserMsg.text, lastUserMsg.subject);
  };

  // Clear conversation
  const handleClearChat = () => {
    if (window.confirm("Are you sure you want to clear this conversation?")) {
      const clearedSession: ChatSession = {
        ...activeSession,
        messages: []
      };
      onSaveSessions(sessions.map(s => s.id === clearedSession.id ? clearedSession : s));
    }
  };

  // Start new chat session
  const handleStartNewChat = () => {
    const newSession: ChatSession = {
      id: 'session_' + Date.now(),
      title: 'New Study Conversation',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [
        {
          id: 'msg_greet_' + Date.now(),
          role: 'model',
          text: `### 🎓 Ready to learn!
I'm your **Master Study AI Teacher**. Ask me any doubt in **${selectedSubject}** or any other subject in **English**!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          followUps: [
            "Explain the core concept in 3 simple steps",
            "Show me a solved practice question",
            "What are the key points to remember for exams?"
          ]
        }
      ]
    };
    onSaveSessions([newSession, ...sessions]);
    onSelectSession(newSession.id);
    setHistoryDrawerOpen(false);
  };

  // Export Chat
  const handleExportChat = () => {
    const textContent = activeSession.messages.map(m => 
      `### [${m.role === 'user' ? 'Student' : 'Master Study AI'}] (${m.timestamp})\n${m.text}\n`
    ).join('\n---\n\n');

    const blob = new Blob([textContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MasterStudyAI_Chat_${activeSession.title.slice(0, 20)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] max-w-5xl mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xl overflow-hidden transition-colors">
      
      {/* 1. CHAT HEADER & CONTROLS */}
      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
        
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {activeSession.title}
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 hidden sm:inline">
                Teacher Mode
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Personalized for {user.grade} • English
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* Dedicated Voice Command Button in Header */}
          <button
            id="voice-command-header-button"
            type="button"
            onClick={toggleListening}
            disabled={loading || !isSpeechSupported}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
              isListening
                ? 'bg-red-600 text-white animate-pulse shadow-red-500/30'
                : 'bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80'
            } disabled:opacity-40`}
            title={
              !isSpeechSupported
                ? 'Voice recognition not supported in this browser'
                : isListening
                  ? 'Click to stop Voice Command'
                  : 'Start Voice Command prompt (Web Speech API)'
            }
          >
            {isListening ? (
              <>
                <Radio className="w-3.5 h-3.5 animate-pulse text-white" />
                <span className="hidden sm:inline">Listening...</span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span className="hidden sm:inline">Voice Command</span>
              </>
            )}
          </button>

          {/* Language Indicator */}
          <div className="flex items-center bg-slate-200 dark:bg-slate-800 rounded-xl px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span>English</span>
          </div>

          {/* New Chat Button */}
          <button
            onClick={handleStartNewChat}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            title="Start New Chat"
          >
            <Plus className="w-4 h-4" />
          </button>

          {/* Chat History Drawer Trigger */}
          <button
            onClick={() => setHistoryDrawerOpen(!historyDrawerOpen)}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            title="Conversation History"
          >
            <History className="w-4 h-4" />
          </button>

          {/* Export Chat */}
          <button
            onClick={handleExportChat}
            className="hidden sm:inline-flex p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            title="Export Conversation (Markdown)"
          >
            <Download className="w-4 h-4" />
          </button>

          {/* Clear Chat */}
          <button
            onClick={handleClearChat}
            className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
            title="Clear Chat Messages"
          >
            <Trash2 className="w-4 h-4" />
          </button>

        </div>
      </div>

      {/* 2. CHAT MESSAGES BODY */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
        {activeSession.messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4 py-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                How can I assist your studies today?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ask any question from Mathematics, Physics, Chemistry, Biology, Social Studies, English, or CS. Get clear, step-by-step teacher explanations!
              </p>
            </div>

            {/* Voice Command Quick Start Action */}
            <button
              id="voice-command-welcome-button"
              onClick={startListening}
              disabled={!isSpeechSupported}
              className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 hover:from-indigo-500 hover:to-purple-600 text-white shadow-md shadow-indigo-500/20 flex items-center justify-between transition-all group cursor-pointer"
            >
              <div className="flex items-center gap-3 text-left">
                <div className="p-2 rounded-xl bg-white/15 text-white">
                  <Mic className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="text-xs font-black tracking-tight">Initiate with Voice Command</div>
                  <div className="text-[10px] text-indigo-100 font-medium">Speak naturally instead of typing</div>
                </div>
              </div>
              <div className="flex items-center gap-1 text-[11px] font-bold bg-white/20 px-2.5 py-1 rounded-xl">
                <span>Start Speaking</span>
                <Sparkles className="w-3.5 h-3.5" />
              </div>
            </button>

            <div className="w-full space-y-2 pt-1">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 text-left px-1">
                Or choose sample topics:
              </div>
              {[
                { q: "Explain Newton's Laws with real-life everyday examples", sub: "Physics" },
                { q: "How to solve Quadratic Equations step-by-step?", sub: "Mathematics" },
                { q: "What is Chemical Equilibrium and Le Chatelier's principle?", sub: "Chemistry" },
                { q: "Explain DNA Replication and Protein Synthesis clearly", sub: "Biology" }
              ].map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(sample.q, sample.sub)}
                  className="w-full p-2.5 text-left text-xs bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/30 border border-slate-200/80 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 font-medium transition-colors flex items-center justify-between group"
                >
                  <span className="truncate">{sample.q}</span>
                  <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          activeSession.messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-sm mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[88%] sm:max-w-[80%] space-y-2 ${isUser ? 'items-end' : 'items-start'}`}>
                  
                  {/* Message Bubble */}
                  <div
                    className={`p-4 sm:p-5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                      isUser
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : msg.isError
                        ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-800 rounded-bl-none'
                        : 'bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 border border-slate-200/70 dark:border-slate-700/60 rounded-bl-none'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap font-medium">{msg.text}</p>
                    ) : (
                      <MarkdownRenderer content={msg.text} />
                    )}
                  </div>

                  {/* Message Metadata & Utility Toolbar (Copy, TTS, Regenerate) */}
                  <div className={`flex items-center gap-2 px-1 text-[11px] text-slate-400 ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <span>{msg.timestamp}</span>
                    {msg.subject && (
                      <>
                        <span>•</span>
                        <span className="font-semibold text-blue-600 dark:text-blue-400">{msg.subject}</span>
                      </>
                    )}

                    {!isUser && !msg.isError && (
                      <div className="flex items-center gap-1.5 ml-2 border-l border-slate-200 dark:border-slate-700 pl-2">
                        {/* Copy Button */}
                        <button
                          onClick={() => copyMessage(msg.text, msg.id)}
                          className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Copy explanation"
                        >
                          {copiedMsgId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {/* Read Aloud Button */}
                        <button
                          onClick={() => toggleSpeech(msg.text, msg.id)}
                          className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-all ${
                            speakingMsgId === msg.id
                              ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 animate-pulse'
                              : 'text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                          title={speakingMsgId === msg.id ? 'Stop reading aloud' : 'Read Aloud (listen to AI explanation)'}
                        >
                          {speakingMsgId === msg.id ? (
                            <>
                              <VolumeX className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                              <span>Stop Audio</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Read Aloud</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Follow-up question suggestion chips */}
                  {!isUser && msg.followUps && msg.followUps.length > 0 && (
                    <div className="pt-2 space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500" />
                        <span>Suggested follow-up questions:</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.followUps.map((f, i) => (
                          <button
                            key={i}
                            onClick={() => handleSendMessage(f)}
                            className="text-xs px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/60 text-left transition-colors font-medium"
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center text-xs font-bold shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex gap-3 items-start animate-pulse">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 rounded-bl-none border border-slate-200/70 dark:border-slate-700/60 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>Master Study AI Teacher is thinking & structuring your answer...</span>
              </div>
              <div className="flex gap-1.5 py-1">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 3. INPUT BAR & SUBJECT SELECTOR */}
      <div className="p-3 sm:p-4 bg-slate-50/90 dark:bg-slate-950/80 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2.5">
        
        {/* Speech Error Banner */}
        {speechError && (
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 text-red-700 dark:text-red-300 text-xs animate-in fade-in">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{speechError}</span>
            </div>
            <button
              onClick={() => setSpeechError(null)}
              className="p-1 hover:bg-red-100 dark:hover:bg-red-900/60 rounded-md text-red-500"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Active Voice Command HUD / Dictation Banner */}
        {isListening && (
          <div 
            id="voice-command-hud"
            className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 text-white border border-indigo-700/60 shadow-xl space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-200"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {/* Equalizer Waveform Indicator */}
                <div className="flex items-end gap-1 h-5 px-2 py-1 rounded-lg bg-indigo-500/20 border border-indigo-400/30 shrink-0">
                  <div className="w-1 bg-red-400 rounded-full animate-bounce h-3" style={{ animationDuration: '400ms' }} />
                  <div className="w-1 bg-amber-400 rounded-full animate-bounce h-5" style={{ animationDuration: '600ms', animationDelay: '100ms' }} />
                  <div className="w-1 bg-emerald-400 rounded-full animate-bounce h-4" style={{ animationDuration: '500ms', animationDelay: '200ms' }} />
                  <div className="w-1 bg-indigo-400 rounded-full animate-bounce h-2" style={{ animationDuration: '700ms', animationDelay: '150ms' }} />
                </div>
                
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black tracking-tight text-indigo-200 flex items-center gap-1.5">
                      <Mic className="w-3.5 h-3.5 text-red-400 animate-pulse" />
                      <span>Voice Command Active</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-indigo-300">
                      English
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">Speak your question clearly in natural language</p>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const text = (inputMessage + (interimTranscript ? ' ' + interimTranscript : '')).trim();
                    stopListening();
                    if (text) {
                      handleSendMessage(text);
                    }
                  }}
                  disabled={!(inputMessage || interimTranscript).trim()}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-40 text-white text-xs font-bold transition-all shadow-md shadow-blue-500/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Voice Prompt</span>
                </button>

                <button
                  type="button"
                  onClick={stopListening}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <StopCircle className="w-3.5 h-3.5 text-red-400" />
                  <span>Done</span>
                </button>
              </div>
            </div>

            {/* Live Real-Time Spoken Transcript Box */}
            <div className="p-2.5 rounded-xl bg-black/40 border border-indigo-500/30 text-xs font-medium min-h-[38px] flex items-center">
              {inputMessage || interimTranscript ? (
                <div className="text-slate-100 leading-relaxed">
                  <span>{inputMessage}</span>
                  {interimTranscript && (
                    <span className="text-indigo-300 italic font-semibold ml-1">
                      {interimTranscript}
                    </span>
                  )}
                  <span className="inline-block w-1.5 h-3.5 bg-indigo-400 ml-1 animate-pulse" />
                </div>
              ) : (
                <span className="text-slate-400 italic flex items-center gap-1.5">
                  <Waves className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                  <span>Waiting for speech... say something like "Explain the Law of Conservation of Energy"</span>
                </span>
              )}
            </div>

            {/* Hands-Free Auto Send Toggle & Options */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-indigo-900/60 text-[11px] text-indigo-200/80">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoSendOnVoice}
                  onChange={(e) => setAutoSendOnVoice(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-indigo-500 text-blue-600 focus:ring-indigo-500 bg-slate-800"
                />
                <span>Auto-send prompt after 2 seconds of silence</span>
              </label>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Subject:</span>
                <span className="font-bold text-white bg-indigo-500/20 px-2 py-0.5 rounded-md border border-indigo-500/30">
                  {selectedSubject}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Subject Tag Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
          <span className="text-[11px] font-bold text-slate-400 shrink-0">Subject:</span>
          {['General Studies', ...subjects.map(s => s.name)].map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubject(sub)}
              className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold shrink-0 transition-colors ${
                selectedSubject === sub
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {/* Input Textarea, Voice Command Button & Send Button */}
        <div className={`relative flex items-end gap-2 bg-white dark:bg-slate-900 rounded-2xl border ${
          isListening 
            ? 'border-indigo-500 dark:border-indigo-500 ring-2 ring-indigo-500/30' 
            : 'border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-blue-500/40 focus-within:border-blue-500'
        } p-2 shadow-sm transition-all`}>
          <textarea
            ref={textareaRef}
            value={inputMessage}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder={
              isListening
                ? "Listening... Speak your prompt naturally"
                : `Ask a doubt in ${selectedSubject}... (Type or use Voice Command)`
            }
            className="flex-1 bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 text-sm font-medium resize-none px-2 py-1.5 focus:outline-none min-h-[36px] max-h-[140px] leading-relaxed"
          />

          <div className="flex items-center gap-1.5 shrink-0 pb-0.5">
            {/* Dedicated Voice Command Button */}
            <button
              id="voice-command-input-button"
              type="button"
              onClick={toggleListening}
              disabled={loading || !isSpeechSupported}
              className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse shadow-md shadow-red-500/30'
                  : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200/80 dark:border-indigo-800/80'
              } disabled:opacity-40 disabled:hover:bg-transparent`}
              title={
                !isSpeechSupported
                  ? 'Voice recognition not supported in this browser'
                  : isListening
                    ? 'Click to stop Voice Command'
                    : 'Voice Command: Speak your prompt with microphone'
              }
            >
              {isListening ? (
                <>
                  <MicOff className="w-4 h-4 text-white" />
                  <span className="hidden md:inline">Stop</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span className="hidden md:inline">Voice</span>
                </>
              )}
            </button>

            {activeSession.messages.length > 0 && (
              <button
                onClick={handleRegenerate}
                disabled={loading || isListening}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                title="Regenerate previous answer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim() || loading}
              className="p-2 sm:px-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:hover:bg-blue-600 transition-all shadow-md shadow-blue-500/20 cursor-pointer flex items-center gap-1 text-xs font-bold"
              title="Send message"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span className="flex items-center gap-1">
            <Mic className="w-3 h-3 text-indigo-500" />
            <span>Voice Command enabled • Natural language dictation in English</span>
          </span>
          <span className="hidden sm:inline">Powered by Gemini 3.7 Flash</span>
        </div>
      </div>

      {/* 4. CHAT HISTORY DRAWER */}
      {historyDrawerOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end animate-in fade-in"
          onClick={() => setHistoryDrawerOpen(false)}
        >
          <div 
            className="w-80 bg-white dark:bg-slate-900 h-full p-4 border-l border-slate-200 dark:border-slate-800 flex flex-col space-y-4 animate-in slide-in-from-right duration-200"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                <History className="w-4 h-4 text-blue-500" />
                <span>Chat History</span>
              </div>
              <button
                onClick={() => setHistoryDrawerOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={handleStartNewChat}
              className="w-full py-2.5 px-3 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Start New Conversation</span>
            </button>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  onClick={() => {
                    onSelectSession(s.id);
                    setHistoryDrawerOpen(false);
                  }}
                  className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                    s.id === activeSession.id
                      ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-800 text-blue-600 dark:text-blue-400 font-bold'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="text-xs font-semibold truncate">{s.title}</div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                    <span>{s.messages.length} messages</span>
                    <span>{new Date(s.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
