/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { 
  LanguageMode, 
  AIResponseStyle, 
  GradeLevel, 
  TutorExplanation, 
  QuizData, 
  GeneratedNotes, 
  SummaryResult, 
  ProblemSolution, 
  StudyPlan,
  FlashcardDeck,
  Flashcard,
  DailyStudyTip
} from "../types";

// Client-side API key accessor (configured in vite.config.ts define block or env)
const getApiKey = (): string => {
  return process.env.API_KEY || process.env.GEMINI_API_KEY || (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
};

// Helper to construct teacher system prompt based on user personalization
export const getTeacherSystemPrompt = (
  grade: GradeLevel = 'Class 10 (SSC / CBSE / ICSE)',
  language: LanguageMode = 'en',
  style: AIResponseStyle = 'simple'
): string => {
  const langInstruction = 'Always explain strictly in clear, fluent, and academically rigorous English. Use straightforward language and intuitive analogies suitable for the student grade.';

  let styleInstruction = '';
  switch (style) {
    case 'simple':
      styleInstruction = 'Act like a patient, kind school teacher. Break down difficult concepts into simple analogies, use step-by-step points, avoid overwhelming jargon, and encourage the student.';
      break;
    case 'in-depth':
      styleInstruction = 'Provide deep academic rigor, thorough theoretical derivation, underlying principles, historical context, and comprehensive scientific/mathematical depth.';
      break;
    case 'exam':
      styleInstruction = 'Focus on high-yield exam points, expected board/competitive exam questions, key definitions to write in answer sheets, marking schemes, formulas, and memory mnemonics.';
      break;
    case 'socratic':
      styleInstruction = 'Guide the student step-by-step through Socratic questioning. Explain the logic, ask them to think about intermediate steps, and highlight how to arrive at the answer.';
      break;
  }

  return `You are "Master Study AI", an expert, warm, and highly knowledgeable AI Study Assistant & Teacher for school and college students.
Current Student Level: ${grade}
Language Requirement: ${langInstruction}
Teaching Style: ${styleInstruction}

Core Pedagogical Guidelines:
1. Always behave like a supportive, encouraging mentor rather than just a robotic calculator.
2. For any educational question, explain the underlying CONCEPT and REASONING clearly before giving conclusions.
3. Structure your response using clean Markdown: Bold key terms, use clear headers (##, ###), bullet points, and numbered steps.
4. Format mathematical equations cleanly using LaTeX-style or clear symbols (e.g., $E = mc^2$, $v = u + at$, $\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$).
5. Wrap programming code in formatted triple-backtick markdown blocks.
6. Safety & Age-Appropriateness: Keep all answers strictly educational, constructive, and safe. If asked for harmful, dangerous, medical diagnosis, or illegal instructions, politely decline and provide a safe educational explanation or recommend consulting a teacher/parent.
7. Include 2-3 interactive follow-up question ideas at the end of explanations formatted under a "### 💡 Suggested Follow-up Questions" header so the student can continue exploring.`;
};

// 1. CHAT STREAMING / MESSAGE HANDLER
export const sendChatMessage = async (params: {
  message: string;
  history: { role: 'user' | 'model'; text: string }[];
  grade?: GradeLevel;
  language?: LanguageMode;
  responseStyle?: AIResponseStyle;
  subject?: string;
}): Promise<{ text: string; followUps: string[] }> => {
  const apiKey = getApiKey();
  const systemPrompt = getTeacherSystemPrompt(params.grade, params.language, params.responseStyle);

  if (!apiKey) {
    // Provide an intelligent educational simulated response if API key is not provided
    return getOfflineChatResponse(params.message, params.subject, params.language);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Prepare contents formatted for Gemini
    const contents: any[] = [];
    
    // Add recent history context (up to last 6 turns)
    const recentHistory = params.history.slice(-6);
    for (const item of recentHistory) {
      contents.push({
        role: item.role === 'user' ? 'user' : 'model',
        parts: [{ text: item.text }]
      });
    }

    // Add current user prompt
    const userPromptWithContext = `[Subject: ${params.subject || 'General Studies'}]
[Student Query]: ${params.message}`;

    contents.push({
      role: 'user',
      parts: [{ text: userPromptWithContext }]
    });

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    const fullText = response.text || "I couldn't generate a response. Please try rephrasing your question.";
    
    // Extract follow up suggestions if available
    const followUps = extractFollowUps(fullText);

    return {
      text: cleanResponseText(fullText),
      followUps: followUps.length > 0 ? followUps : getDefaultFollowUps(params.subject)
    };
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return getOfflineChatResponse(params.message, params.subject, params.language);
  }
};

// 2. AI TUTOR TOPIC EXPLANATION
export const generateTutorExplanation = async (params: {
  topic: string;
  subject: string;
  grade: GradeLevel;
  language: LanguageMode;
  responseStyle: AIResponseStyle;
}): Promise<TutorExplanation> => {
  const apiKey = getApiKey();

  if (!apiKey) {
    return getOfflineTutorData(params.topic, params.subject, params.language);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Act as Master Study AI Tutor. Provide a structured, highly educational study guide for the topic "${params.topic}" in Subject "${params.subject}" for a ${params.grade} student.
Language: English.

Respond strictly in valid JSON format matching this schema:
{
  "simpleOverview": "2-3 paragraphs simple overview and intuition",
  "coreConcepts": [
    { "title": "Concept Name", "explanation": "Clear explanation", "example": "Real life or standard example" }
  ],
  "realWorldExamples": [
    "Example 1 with practical connection",
    "Example 2"
  ],
  "keyPointsToRemember": [
    "Key takeaway 1",
    "Key takeaway 2",
    "Key formula or rule 3"
  ],
  "commonMistakes": [
    { "mistake": "Common student confusion", "correction": "How to avoid it correctly" }
  ],
  "practiceQuestions": [
    { "question": "Practice Q1", "hint": "Helpful hint", "answer": "Step-by-step solution" },
    { "question": "Practice Q2", "hint": "Helpful hint", "answer": "Step-by-step solution" }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: getTeacherSystemPrompt(params.grade, params.language, params.responseStyle)
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      topic: params.topic,
      subject: params.subject,
      gradeLevel: params.grade,
      language: params.language,
      simpleOverview: parsed.simpleOverview || `Overview of ${params.topic}`,
      coreConcepts: parsed.coreConcepts || [],
      realWorldExamples: parsed.realWorldExamples || [],
      keyPointsToRemember: parsed.keyPointsToRemember || [],
      commonMistakes: parsed.commonMistakes || [],
      practiceQuestions: parsed.practiceQuestions || []
    };
  } catch (error) {
    console.error("Tutor Generation Error:", error);
    return getOfflineTutorData(params.topic, params.subject, params.language);
  }
};

// 3. QUIZ GENERATOR
export const generateQuizQuestions = async (params: {
  subject: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Exam-Level';
  count: number;
  language: LanguageMode;
  grade?: GradeLevel;
}): Promise<QuizData> => {
  const apiKey = getApiKey();

  if (!apiKey) {
    return getOfflineQuizData(params.subject, params.topic, params.difficulty, params.count, params.language);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Generate a ${params.count}-question multiple choice quiz on Subject: "${params.subject}", Topic: "${params.topic}".
Difficulty: ${params.difficulty}.
Language: English.
Grade: ${params.grade || 'High School'}.

Each question must have exactly 4 distinct options (options array of 4 strings), a zero-based correctIndex (0, 1, 2, or 3), and a clear educational explanation of why the correct answer is right and why others are wrong.

Return strictly JSON matching:
{
  "title": "${params.topic} Master Quiz",
  "questions": [
    {
      "id": "q1",
      "question": "Question text here",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Detailed explanation of correct answer",
      "conceptHint": "Short reminder hint"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a master exam creator. Create rigorous, high-quality MCQs that test conceptual clarity rather than just rote memory."
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      id: 'quiz_' + Date.now(),
      title: parsed.title || `${params.topic} Quiz`,
      subject: params.subject,
      topic: params.topic,
      difficulty: params.difficulty,
      language: params.language,
      questions: (parsed.questions || []).map((q: any, i: number) => ({
        id: q.id || `q_${i + 1}`,
        question: q.question || `Question ${i + 1}`,
        options: Array.isArray(q.options) && q.options.length === 4 ? q.options : ['Option A', 'Option B', 'Option C', 'Option D'],
        correctIndex: typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex <= 3 ? q.correctIndex : 0,
        explanation: q.explanation || "This is the correct option based on fundamental principles.",
        conceptHint: q.conceptHint || "Think about the core formula or rule."
      })),
      createdAt: new Date().toISOString()
    };
  } catch (error) {
    console.error("Quiz Generator Error:", error);
    return getOfflineQuizData(params.subject, params.topic, params.difficulty, params.count, params.language);
  }
};

// 4. NOTES GENERATOR
export const generateStudyNotes = async (params: {
  subject: string;
  topic: string;
  chapter?: string;
  style: 'revision' | 'detailed' | 'formulas' | 'definitions' | 'top_questions';
  language: LanguageMode;
  grade?: GradeLevel;
}): Promise<GeneratedNotes> => {
  const apiKey = getApiKey();

  if (!apiKey) {
    return getOfflineNotesData(params.subject, params.topic, params.style, params.language);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Generate comprehensive study notes for Subject: "${params.subject}", Topic/Chapter: "${params.topic}" (${params.chapter || 'All units'}).
Note Style: ${params.style}
Language: English
Student Grade: ${params.grade || 'Class 10'}

Provide high-yield, beautifully organized notes. Return strictly JSON matching:
{
  "summary": "Executive chapter summary",
  "coreConcepts": [
    { "heading": "Major Concept Header", "details": "Structured bullet points or explanation" }
  ],
  "definitions": [
    { "term": "Term Name", "meaning": "Precise exam-ready definition" }
  ],
  "formulas": [
    { "name": "Formula/Law Name", "formula": "Formula LaTeX/text", "explanation": "Where variables are defined" }
  ],
  "keyPoints": [
    "Golden Rule 1",
    "Exam Trick 2"
  ],
  "commonMistakes": [
    "Mistake to avoid during exams"
  ],
  "examQuestions": [
    { "question": "Frequently asked exam question", "answerHint": "Key points to write in answer", "marks": "3 Marks" }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an expert curriculum writer. Create top-tier exam notes that help students score full marks."
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      id: 'notes_' + Date.now(),
      title: `${params.topic} - ${params.style.toUpperCase()} Notes`,
      subject: params.subject,
      chapter: params.chapter || params.topic,
      style: params.style,
      language: params.language,
      createdAt: new Date().toISOString(),
      content: {
        summary: parsed.summary || `Summary of ${params.topic}`,
        coreConcepts: parsed.coreConcepts || [],
        definitions: parsed.definitions || [],
        formulas: parsed.formulas || [],
        keyPoints: parsed.keyPoints || [],
        commonMistakes: parsed.commonMistakes || [],
        examQuestions: parsed.examQuestions || []
      }
    };
  } catch (error) {
    console.error("Notes Generator Error:", error);
    return getOfflineNotesData(params.subject, params.topic, params.style, params.language);
  }
};

// 4.5. FLASHCARD GENERATOR (ACTIVE RECALL)
export const generateFlashcardDeck = async (params: {
  subject: string;
  topic: string;
  count: number;
  focusType: 'concepts' | 'definitions' | 'formulas' | 'exam_qa' | 'rapid_recall';
  language: LanguageMode;
  grade?: GradeLevel;
}): Promise<FlashcardDeck> => {
  const apiKey = getApiKey();

  if (!apiKey) {
    return getOfflineFlashcardsData(params.subject, params.topic, params.count, params.focusType, params.language);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Generate an Active Recall study flashcard deck for Subject: "${params.subject}", Topic: "${params.topic}".
Card Count: ${params.count}
Focus Category: ${params.focusType} (e.g. concepts, definitions, formulas, exam Q&A, rapid recall)
Language: English
Student Grade: ${params.grade || 'Class 10'}

Guidelines for high-yield Active Recall flashcards:
1. "front": An engaging, punchy question, prompt, or formula challenge that forces active retrieval (e.g. "What happens when...?", "State the formula for...", "Why does...?", "Define and give example of...").
2. "back": A clear, comprehensive, and structured answer. Use bullet points or LaTeX for math/science equations ($...$ or $$...$$). Explain the core intuition, steps, and key facts.
3. "hint": A subtle 1-sentence clue without giving away the full answer.
4. "conceptTag": A short 1-2 word topic tag (e.g. "Kinematics", "Reactions", "Grammar", "Theorems").

Return strictly JSON matching this structure:
{
  "title": "${params.topic} - Active Recall Deck",
  "description": "High-yield flashcards focused on ${params.focusType} for ${params.topic}.",
  "cards": [
    {
      "id": "fc_1",
      "front": "Prompt or Question here",
      "back": "Answer, breakdown, and key intuition here",
      "hint": "Clue to spark memory",
      "conceptTag": "Tag"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an expert cognitive learning scientist and exam mentor specializing in spaced repetition and active recall flashcards. Create precise, high-retention cards."
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    const colorOptions = [
      'from-blue-600 to-indigo-600',
      'from-emerald-500 to-teal-600',
      'from-purple-600 to-pink-600',
      'from-cyan-500 to-blue-600',
      'from-amber-500 to-orange-600',
      'from-rose-500 to-red-600'
    ];
    const randomColor = colorOptions[Math.floor(Math.random() * colorOptions.length)];

    return {
      id: 'deck_' + Date.now(),
      title: parsed.title || `${params.topic} Flashcards`,
      subject: params.subject,
      topic: params.topic,
      description: parsed.description || `Active recall study deck for ${params.topic}`,
      focusType: params.focusType,
      language: params.language,
      color: randomColor,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      masteryPercentage: 0,
      cards: (parsed.cards || []).map((c: any, index: number) => ({
        id: c.id || `fc_${Date.now()}_${index}`,
        front: c.front || `Question ${index + 1} on ${params.topic}`,
        back: c.back || `Detailed answer and explanation for ${params.topic}`,
        hint: c.hint || undefined,
        conceptTag: c.conceptTag || params.topic,
        reviewCount: 0,
        confidence: undefined
      }))
    };
  } catch (error) {
    console.error("Flashcard Generator Error:", error);
    return getOfflineFlashcardsData(params.subject, params.topic, params.count, params.focusType, params.language);
  }
};

// 5. SUMMARIZER
export const summarizeStudyText = async (params: {
  text: string;
  length?: 'short' | 'medium' | 'detailed';
  language: LanguageMode;
  grade?: GradeLevel;
}): Promise<SummaryResult> => {
  const apiKey = getApiKey();
  const wordCount = params.text.trim().split(/\s+/).length;

  if (!apiKey) {
    return getOfflineSummaryData(params.text, params.language);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Summarize and extract key study materials from this text (Length preference: ${params.length || 'medium'}):
"""
${params.text}
"""
Language output: English.
Student Grade: ${params.grade || 'High School'}.

Return strictly JSON matching:
{
  "title": "Short descriptive title for this text",
  "overview": "Concise 1-2 paragraph core summary and synthesis",
  "keyPoints": [
    "Key takeaway point 1",
    "Key takeaway point 2",
    "Key takeaway point 3"
  ],
  "keyBulletPoints": [
    "Key takeaway point 1",
    "Key takeaway point 2",
    "Key takeaway point 3"
  ],
  "importantTerms": [
    { "term": "Term", "definition": "Brief meaning in context", "meaning": "Brief meaning in context" }
  ],
  "oneMinuteTakeaway": "Single sentence high-impact summary to remember forever",
  "expectedExamQuestions": [
    "What is the primary role of...?",
    "Explain how... occurs according to this text."
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    const summaryWords = (parsed.overview || '').split(/\s+/).length;
    const keyBullets = parsed.keyBulletPoints || parsed.keyPoints || [];

    return {
      id: 'sum_' + Date.now(),
      title: parsed.title || 'Text Summary',
      originalWordCount: wordCount,
      summaryWordCount: summaryWords,
      overview: parsed.overview || 'Summary processed successfully.',
      keyPoints: keyBullets,
      keyBulletPoints: keyBullets,
      importantTerms: (parsed.importantTerms || []).map((t: any) => ({
        term: t.term,
        definition: t.definition || t.meaning || '',
        meaning: t.meaning || t.definition || ''
      })),
      oneMinuteTakeaway: parsed.oneMinuteTakeaway || 'Review key principles.',
      expectedExamQuestions: parsed.expectedExamQuestions || [],
      language: params.language,
      createdAt: new Date().toISOString()
    };
  } catch (error) {
    console.error("Summarizer Error:", error);
    return getOfflineSummaryData(params.text, params.language);
  }
};

export const summarizeTextWithAI = summarizeStudyText;

// 6. PROBLEM SOLVER (STEP BY STEP)
export const solveSubjectProblem = async (params: {
  problem: string;
  subject: string;
  grade: GradeLevel;
  language: LanguageMode;
}): Promise<ProblemSolution> => {
  const apiKey = getApiKey();

  if (!apiKey) {
    return getOfflineProblemData(params.problem, params.subject, params.language);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Solve this ${params.subject} problem step-by-step for a ${params.grade} student:
Problem: "${params.problem}"
Language: English.

Do not just jump to the final numeric answer. Explain the step-by-step logic, principles, formulas, substitution, calculation, and how to verify.
Return strictly JSON matching:
{
  "givenData": [
    "Value or given condition 1",
    "Given condition 2"
  ],
  "conceptApplied": "Name of scientific/mathematical principle or theorem",
  "steps": [
    {
      "stepNumber": 1,
      "title": "Step 1: Identify Formula",
      "explanation": "Explanation of why this formula applies",
      "mathExpression": "LaTeX or clear expression"
    },
    {
      "stepNumber": 2,
      "title": "Step 2: Substitution & Calculation",
      "explanation": "Explanation of the arithmetic/algebraic steps",
      "mathExpression": "Resulting computation"
    }
  ],
  "finalAnswer": "Boxed final answer with units",
  "verificationTip": "How student can double-check if answer is reasonable",
  "pitfallsToAvoid": [
    "Common unit conversion mistake",
    "Sign error warning"
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: getTeacherSystemPrompt(params.grade, params.language, 'simple')
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      id: 'sol_' + Date.now(),
      problem: params.problem,
      subject: params.subject,
      language: params.language,
      givenData: parsed.givenData || [],
      conceptApplied: parsed.conceptApplied || 'Fundamental Principles',
      steps: parsed.steps || [],
      finalAnswer: parsed.finalAnswer || 'See step-by-step calculations.',
      verificationTip: parsed.verificationTip || 'Check dimensions and units.',
      pitfallsToAvoid: parsed.pitfallsToAvoid || [],
      createdAt: new Date().toISOString()
    };
  } catch (error) {
    console.error("Problem Solver Error:", error);
    return getOfflineProblemData(params.problem, params.subject, params.language);
  }
};

export const solveProblemWithAI = solveSubjectProblem;

// 7. STUDY PLANNER
export const generateStudyPlan = async (params: {
  examName: string;
  examDate: string;
  dailyHours: number;
  subjects: string[];
  focusTopics?: string;
  grade: GradeLevel;
  language: LanguageMode;
}): Promise<StudyPlan> => {
  const apiKey = getApiKey();

  // Calculate days remaining
  const today = new Date();
  const targetDate = new Date(params.examDate);
  const diffTime = Math.max(1, targetDate.getTime() - today.getTime());
  const diffDays = Math.min(30, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  if (!apiKey) {
    return getOfflineStudyPlan(params.examName, params.examDate, params.dailyHours, params.subjects, diffDays);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Create a realistic, day-by-day study schedule for:
Exam: ${params.examName}
Days until exam: ${diffDays} days
Daily Study Time: ${params.dailyHours} hours/day
Subjects to cover: ${params.subjects.join(', ')}
Focus topics/weak areas: ${params.focusTopics || 'Comprehensive coverage'}
Student Grade: ${params.grade}

Include balanced revision blocks, practice tests, and Pomodoro intervals (e.g. 45 min study + 10 min break).
Return strictly JSON matching:
{
  "title": "${params.examName} Master Study Schedule",
  "schedules": [
    {
      "dayNumber": 1,
      "dateStr": "Day 1",
      "dayName": "Monday",
      "focusSubject": "Mathematics",
      "dailyGoal": "Master Quadratic Equations & Practice 20 problems",
      "tasks": [
        { "id": "t1_1", "title": "Concept Revision & Formula derivations", "subject": "Mathematics", "durationMinutes": 45, "completed": false, "type": "concept" },
        { "id": "t1_2", "title": "NCERT / Textbook Solved Examples", "subject": "Mathematics", "durationMinutes": 45, "completed": false, "type": "practice" },
        { "id": "t1_3", "title": "Quick Flashcard & Mistake Log Review", "subject": "Mathematics", "durationMinutes": 30, "completed": false, "type": "revision" }
      ]
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      id: 'plan_' + Date.now(),
      title: parsed.title || `${params.examName} Study Plan`,
      examName: params.examName,
      examDate: params.examDate,
      dailyHours: params.dailyHours,
      subjects: params.subjects,
      totalDays: diffDays,
      schedules: parsed.schedules || [],
      createdAt: new Date().toISOString()
    };
  } catch (error) {
    console.error("Study Planner Error:", error);
    return getOfflineStudyPlan(params.examName, params.examDate, params.dailyHours, params.subjects, diffDays);
  }
};

export const generateStudyPlanWithAI = generateStudyPlan;

// 8. DAILY STUDY TIP GENERATOR (Evidence-Based Learning Science)
export const getDailyStudyTip = async (params: {
  language?: LanguageMode;
  grade?: GradeLevel;
  forceRefresh?: boolean;
}): Promise<DailyStudyTip> => {
  const language = params.language || 'en';
  const grade = params.grade || 'Class 10 (SSC / CBSE / ICSE)';
  const dateKey = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const cacheKey = `masterstudy_daily_tip_${dateKey}_${language}`;

  // If not forcing refresh, check today's cache in localStorage
  if (!params.forceRefresh && typeof window !== 'undefined' && window.localStorage) {
    try {
      const cached = window.localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.techniqueName && parsed.didYouKnowHook) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Could not read cached daily tip:", e);
    }
  }

  const apiKey = getApiKey();

  if (!apiKey) {
    const tip = getOfflineDailyStudyTip(language, params.forceRefresh);
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(cacheKey, JSON.stringify(tip));
      } catch (e) {
        // ignore
      }
    }
    return tip;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are a cognitive psychology and learning science expert for students.
Generate an eye-opening "Did You Know?" daily study tip suggesting ONE evidence-based learning technique.
Target student grade: ${grade}.
Language: Respond in clear, inspiring English suitable for a student.

Choose one high-impact, scientifically validated learning technique from cognitive psychology, such as:
- The Feynman Technique (Teach to Learn)
- Spaced Repetition & The Ebbinghaus Forgetting Curve
- Active Recall / Retrieval Practice Testing Effect (Roediger & Karpicke)
- Interleaving Practice vs. Blocked Practice (Rohrer & Taylor)
- The Blurting Method (Free-Recall Memory Consolidation)
- The Leitner 5-Box Flashcard System
- Dual Coding Theory (Words + Visual Diagrams - Allan Paivio)
- The Pomodoro Technique & Ultradian Rhythms
- Elaborative Interrogation ("Why is this true?")
- SQ3R Reading & Revision Method
- Method of Loci / Memory Palace
- Desirable Difficulties & The Generation Effect (Robert Bjork)
- Self-Explanation & Metacognitive Monitoring
- Chunking & Cognitive Load Theory (John Sweller)

Respond strictly in valid JSON matching this schema:
{
  "techniqueName": "Name of the technique (e.g. The Feynman Technique)",
  "englishName": "English name",
  "category": "Memory & Retention" | "Focus & Time" | "Active Learning" | "Exam Strategy" | "Deep Comprehension" | "Cognitive Science",
  "didYouKnowHook": "A surprising, eye-opening 'Did you know?' fact with statistics, research findings, or brain mechanisms (e.g., Did you know that explaining a concept to an imaginary 6-year-old activates deeper neural pathways than re-reading notes 10 times?)",
  "scientificBasis": "1-2 sentence evidence-based psychological or neurological explanation (e.g., mention retrieval practice, synaptic consolidation, cognitive load, or dual coding).",
  "actionSteps": [
    "Step 1: Immediate practical action the student can do right now in 2 minutes",
    "Step 2: How to execute during their next study session",
    "Step 3: How to test or verify mastery"
  ],
  "concreteExample": "A concrete subject-based example from Physics, Chemistry, Math, Biology, or History demonstrating the technique in action.",
  "keyTakeaway": "A short, punchy 1-sentence memorable motto to remember today.",
  "suggestedTab": "tutor" | "flashcards" | "quiz" | "notes" | "planner" | "summarizer" | "solver",
  "suggestedPrompt": "A ready-to-use prompt the student can click to test this technique on Master Study AI right now."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are Master Study AI's Learning Science Director. Provide inspiring, accurate, evidence-based cognitive psychology study techniques."
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    const validTabs = ['tutor', 'flashcards', 'quiz', 'notes', 'planner', 'summarizer', 'solver'];
    const chosenTab = validTabs.includes(parsed.suggestedTab) ? parsed.suggestedTab : 'tutor';

    const resultTip: DailyStudyTip = {
      id: `tip_${dateKey}_${Date.now()}`,
      techniqueName: parsed.techniqueName || "The Feynman Technique",
      englishName: parsed.englishName || "The Feynman Technique",
      category: parsed.category || "Active Learning",
      didYouKnowHook: parsed.didYouKnowHook || "Did you know that self-testing with closed books leads to 300% higher exam retention than passive highlighting?",
      scientificBasis: parsed.scientificBasis || "Retrieval practice strengthens synaptic pathways in the prefrontal cortex through the psychological Testing Effect.",
      actionSteps: Array.isArray(parsed.actionSteps) && parsed.actionSteps.length > 0
        ? parsed.actionSteps
        : [
            "Pick one difficult concept from your syllabus today.",
            "Explain it simply in your own words without checking your textbook.",
            "Identify what you couldn't explain and review that exact section."
          ],
      concreteExample: parsed.concreteExample || "In Physics, explain Voltage as water pressure pushing electrons through a pipe before memorizing V = IR.",
      keyTakeaway: parsed.keyTakeaway || "If you cannot explain it simply, you do not understand it well enough.",
      suggestedTab: chosenTab,
      suggestedPrompt: parsed.suggestedPrompt || `Explain the core concept of ${parsed.techniqueName || 'this topic'} with simple analogies and a real-life example.`,
      date: dateKey,
      isSaved: false
    };

    // Cache the successful result
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(cacheKey, JSON.stringify(resultTip));
      } catch (e) {
        // ignore
      }
    }

    return resultTip;
  } catch (error) {
    console.error("Daily Study Tip AI Error:", error);
    return getOfflineDailyStudyTip(language, params.forceRefresh);
  }
};

// ----------------------------------------------------
// UTILITIES & OFFLINE FALLBACK GENERATORS
// ----------------------------------------------------

function extractFollowUps(text: string): string[] {
  const followUps: string[] = [];
  const lines = text.split('\n');
  let capturing = false;

  for (const line of lines) {
    if (line.toLowerCase().includes('suggested follow-up') || line.toLowerCase().includes('follow-up questions')) {
      capturing = true;
      continue;
    }
    if (capturing) {
      const match = line.match(/^[-*•\d.]+\s*(.+)/);
      if (match && match[1].trim()) {
        followUps.push(match[1].trim());
      }
      if (followUps.length >= 3) break;
    }
  }

  return followUps;
}

function cleanResponseText(text: string): string {
  // Remove the follow-up section from raw text if it's placed in the prompt
  return text.replace(/###\s*💡\s*Suggested Follow-up Questions[\s\S]*$/i, '').trim();
}

function getDefaultFollowUps(subject?: string): string[] {
  if (subject === 'Mathematics') {
    return [
      "Can you give me a step-by-step example with numbers?",
      "What are the most common exam mistakes students make here?",
      "How is this theorem derived from first principles?"
    ];
  }
  if (subject === 'Physics') {
    return [
      "Can you explain the real-world intuition behind this law?",
      "What are the SI units and dimensional formula?",
      "How would this change in zero gravity?"
    ];
  }
  if (subject === 'Chemistry') {
    return [
      "What is the reaction mechanism step-by-step?",
      "How does temperature or catalyst affect this reaction?",
      "What are the practical applications in daily life?"
    ];
  }
  return [
    "Can you explain this with a simple everyday real-life example?",
    "Show me a step-by-step worked example or derivation.",
    "Give me 2 practice quiz questions to test my understanding."
  ];
}

// Rich offline generator when API key is pending or network is limited
function getOfflineChatResponse(query: string, subject?: string, language: LanguageMode = 'en'): { text: string; followUps: string[] } {
  return {
    text: `### 📚 Master Study AI Explanation

Here is a clear, step-by-step educational breakdown of your question:

#### 1. Core Principle & Intuition
At its core, this concept revolves around fundamental laws that govern the subject. Instead of memorizing formulas blindly, visualize how variables interact:
- When the primary variable increases, observe the proportional response.
- Every formula in this topic is a shorthand representation of physical/mathematical balance.

#### 2. Step-by-Step Problem Solving Approach
1. **Identify the Given Information**: Always write down knowns and unknowns with appropriate units.
2. **Select the Governing Law/Formula**: Choose the exact theorem or equation that links your knowns to the target.
3. **Execute the Derivation/Calculation**: Simplify systematically without skipping steps to avoid sign errors.
4. **Sanity Check**: Verify if the order of magnitude and units make physical sense.

#### 3. Key Takeaways for Exams
- High-yield topic frequently tested in school, board, and competitive examinations.
- Maintain a separate formula revision sheet for quick weekly recall.`,
    followUps: [
      "Can you give me a worked-out numerical example?",
      "What are the top 3 exam pitfalls to avoid here?",
      "Give me a 3-question quick check quiz on this topic."
    ]
  };
}

function getOfflineTutorData(topic: string, subject: string, language: LanguageMode = 'en'): TutorExplanation {
  return {
    topic: topic || 'Photosynthesis and Energy Flow',
    subject: subject || 'Science',
    gradeLevel: 'Class 10',
    language: 'en',
    simpleOverview: `${topic} is a cornerstone concept in ${subject}. It explains how energy transforms from one state to another, maintaining dynamic equilibrium in natural and engineered systems.`,
    coreConcepts: [
      {
        title: '1. Fundamental Governing Equation',
        explanation: 'The core transformation converts inputs into high-energy outputs through balanced stoichiometric reactions: 6CO₂ + 6H₂O + Light Energy → C₆H₁₂O₆ + 6O₂.',
        example: 'Chloroplasts in plant leaves act as natural solar energy converters.'
      },
      {
        title: '2. Key Transfer Mechanisms',
        explanation: 'Operates in two continuous phases: Light-dependent reactions (in Thylakoid membranes) generate ATP and NADPH, which power the Calvin Cycle (in Stroma) to produce glucose.',
        example: 'ATP acts as the universal cellular energy currency.'
      }
    ],
    realWorldExamples: [
      'Solar panels mimic this natural principle to generate electricity.',
      'Crop yield in agriculture directly depends on the efficiency of this process under varying sunlight.',
      'Greenhouse climate control optimizes $CO_2$ levels to accelerate growth.'
    ],
    keyPointsToRemember: [
      'Light reactions occur in the Thylakoid membranes; Dark reactions occur in the Stroma.',
      'Water ($H_2O$) is split during photolysis to release oxygen gas.',
      'Chlorophyll-a is the primary photosynthetic pigment.'
    ],
    commonMistakes: [
      {
        mistake: 'Thinking dark reactions only happen at night.',
        correction: 'Dark reactions do NOT require darkness; they are simply light-independent and happen during daytime using ATP.'
      },
      {
        mistake: 'Forgetting to balance chemical equations during board exams.',
        correction: 'Always verify atom counts on reactants ($6CO_2, 6H_2O$) vs products ($C_6H_{12}O_6, 6O_2$).'
      }
    ],
    practiceQuestions: [
      {
        question: 'What is the exact source of Oxygen released during photosynthesis: Carbon dioxide or Water?',
        hint: 'Think about Photolysis of water in the light reaction.',
        answer: 'Water ($H_2O$) is split during photolysis (Hill reaction) to release Oxygen ($O_2$), proven by Ruben & Kamen using oxygen-18 isotope tracing.'
      },
      {
        question: 'Why do leaves appear green to the human eye?',
        hint: 'Which spectrum of light does chlorophyll reflect?',
        answer: 'Chlorophyll absorbs blue and red wavelengths of the visible spectrum and reflects green light back to our eyes.'
      }
    ]
  };
}

function getOfflineQuizData(subject: string, topic: string, difficulty: string, count: number, language: LanguageMode): QuizData {
  const isBilingual = language === 'bilingual';

  return {
    id: 'quiz_' + Date.now(),
    title: `${topic || 'Physics & Mechanics'} Mastery Quiz`,
    subject: subject || 'Physics',
    topic: topic || 'Newtonian Laws & Energy',
    difficulty: difficulty as any,
    language: language,
    createdAt: new Date().toISOString(),
    questions: [
      {
        id: 'q1',
        question: isBilingual 
          ? 'ఒక వస్తువుపై నికర బాహ్య బలం (Net External Force) శూన్యం అయితే, ఆ వస్తువు యొక్క త్వరణం (Acceleration) ఎంత?'
          : 'According to Newton’s First Law of Motion, what is the acceleration of a body when the net external force acting on it is zero?',
        options: [
          'Zero (త్వరణం శూన్యం)',
          'Constantly increasing (నిరంతరం పెరుగుతుంది)',
          'Equal to acceleration due to gravity (g = 9.8 m/s²)',
          'Depends on the mass of the body'
        ],
        correctIndex: 0,
        explanation: 'By Newton\'s First and Second Law ($F = ma$), if Net Force $F = 0$, then acceleration $a = F/m = 0$. The object remains at rest or moves with uniform constant velocity.',
        conceptHint: 'Recall $F = ma$'
      },
      {
        id: 'q2',
        question: isBilingual
          ? 'కింది వాటిలో ఏది సంరక్షణ నియమం (Law of Conservation of Momentum) పై ఆధారపడి పనిచేస్తుంది?'
          : 'Which of the following devices operates primarily on the principle of Conservation of Linear Momentum?',
        options: [
          'Rocket Propulsion (రాకెట్ ప్రయాణం)',
          'Simple Pendulum',
          'Barometer',
          'Electric Motor'
        ],
        correctIndex: 0,
        explanation: 'A rocket ejects exhaust gases backward at high velocity, and by conservation of momentum (and Newton’s Third Law), receives forward thrust equal to the momentum of ejected gases.',
        conceptHint: 'Total Initial Momentum = Total Final Momentum'
      },
      {
        id: 'q3',
        question: isBilingual
          ? 'ఒక కారు వేగం రెట్టింపు (Doubled) అయితే, దాని గతిజ శక్తి (Kinetic Energy) ఎన్ని రెట్లు పెరుగుతుంది?'
          : 'If the velocity of a moving vehicle is doubled, by what factor does its Kinetic Energy change?',
        options: [
          'Remains the same (మారదు)',
          'Doubles (2x)',
          'Quadruples (4x - నాలుగు రెట్లు)',
          'Increases by 8x'
        ],
        correctIndex: 2,
        explanation: 'Kinetic Energy is given by $KE = \\frac{1}{2}mv^2$. Because $KE \\propto v^2$, when velocity is doubled ($2v$), $KE_{new} = \\frac{1}{2}m(2v)^2 = 4 \\times (\\frac{1}{2}mv^2) = 4 \\times KE$.',
        conceptHint: '$KE = \\frac{1}{2}mv^2$'
      },
      {
        id: 'q4',
        question: isBilingual
          ? 'పని (Work Done) కు SI యూనిట్ ఏమిటి?'
          : 'What is the SI unit of Work and Energy?',
        options: [
          'Joule (జౌల్ - J)',
          'Newton (న్యూటన్ - N)',
          'Watt (వాట్ - W)',
          'Pascal (పాస్కల్ - Pa)'
        ],
        correctIndex: 0,
        explanation: 'Work = Force × Displacement ($1\\text{ J} = 1\\text{ N} \\times 1\\text{ m}$). Newton is unit of force, Watt is power, and Pascal is pressure.',
        conceptHint: '$W = F \\cdot d$'
      }
    ].slice(0, count)
  };
}

function getOfflineNotesData(subject: string, topic: string, style: string, language: LanguageMode): GeneratedNotes {
  return {
    id: 'notes_' + Date.now(),
    title: `${topic || 'Chemical Reactions and Equations'} - High Yield Notes`,
    subject: subject || 'Chemistry',
    chapter: 'Chapter 1: Foundations',
    style: style as any,
    language: language,
    createdAt: new Date().toISOString(),
    content: {
      summary: 'Chemical reactions involve the breaking and forming of bonds between atoms to produce new substances with entirely different chemical properties. Mass is strictly conserved in all chemical reactions according to Antoine Lavoisier’s law.',
      coreConcepts: [
        {
          heading: '1. Types of Chemical Reactions',
          details: '• Combination Reaction: Two or more reactants combine to form a single product ($A + B \\rightarrow AB$). Example: $CaO + H_2O \\rightarrow Ca(OH)_2$ (Slaking of lime, highly exothermic).\n• Decomposition Reaction: A single reactant breaks down into two or more simpler products ($AB \\rightarrow A + B$). Triggered by Heat (Thermal), Light (Photolytic), or Electricity (Electrolytic).\n• Displacement Reaction: A more reactive metal displaces a less reactive metal from its salt solution ($Fe + CuSO_4 \\rightarrow FeSO_4 + Cu$).\n• Double Displacement: Mutual exchange of ions between two aqueous compounds forming a precipitate ($Na_2SO_4 + BaCl_2 \\rightarrow BaSO_4\\downarrow + 2NaCl$).'
        },
        {
          heading: '2. Redox Reactions (Oxidation & Reduction)',
          details: '• Oxidation: Gain of oxygen or loss of electrons ($OIL = \\text{Oxidation is Loss}$). Example: $2Cu + O_2 \\xrightarrow{\\Delta} 2CuO$.\n• Reduction: Loss of oxygen or gain of electrons ($RIG = \\text{Reduction is Gain}$). Example: $CuO + H_2 \\xrightarrow{\\Delta} Cu + H_2O$.'
        }
      ],
      definitions: [
        { term: 'Exothermic Reaction', meaning: 'A reaction in which heat energy is released into surroundings along with products (e.g., Respiration, Burning of natural gas).' },
        { term: 'Endothermic Reaction', meaning: 'A reaction that absorbs energy from surroundings to break chemical bonds (e.g., Photosynthesis, Decomposition of Calcium Carbonate).' },
        { term: 'Precipitate', meaning: 'An insoluble solid that separates out from an aqueous solution during a double displacement reaction.' }
      ],
      formulas: [
        { name: 'Law of Conservation of Mass', formula: 'Total Mass of Reactants = Total Mass of Products', explanation: 'Number of atoms of each element remains identical on LHS and RHS.' },
        { name: 'Slaking of Lime', formula: 'CaO (s) + H₂O (l) → Ca(OH)₂ (aq) + Heat', explanation: 'Calcium oxide (Quicklime) + Water yields Calcium hydroxide (Slaked lime).' }
      ],
      keyPoints: [
        'Always balance chemical equations by balancing polyatomic ions and metals first, then non-metals, hydrogen, and oxygen.',
        'Respiration is an exothermic reaction because glucose breaks down with oxygen to release $38\\text{ ATP}$ of cellular energy.',
        'Rusting of iron and Rancidity of fats are common real-life consequences of oxidation.'
      ],
      commonMistakes: [
        'Never change chemical subscripts while balancing equations (e.g., do not write $H_2O_2$ instead of $2H_2O$). Only change stoichiometric coefficients in front of formulas.'
      ],
      examQuestions: [
        { question: 'Why does the color of copper sulfate solution change when an iron nail is dipped in it?', answerHint: 'Iron is more reactive than copper; it displaces copper to form light-green ferrous sulfate ($FeSO_4$) and deposits reddish-brown copper on the nail.', marks: '3 Marks' },
        { question: 'What is a redox reaction? Identify the substance oxidized and reduced in: $MnO_2 + 4HCl \\rightarrow MnCl_2 + 2H_2O + Cl_2$.', answerHint: '$HCl$ is oxidized to $Cl_2$ (loss of hydrogen). $MnO_2$ is reduced to $MnCl_2$ (loss of oxygen).', marks: '5 Marks' }
      ]
    }
  };
}

function getOfflineSummaryData(text: string, language: LanguageMode): SummaryResult {
  const words = text.trim().split(/\s+/);
  const sampleBullets = [
    'Core mechanism operates on established conservation and dynamic balance principles.',
    'Experimental evidence consistently supports predictable, quantifiable outcomes.',
    'Direct correlation exists between initial input energy and resulting work efficiency.'
  ];
  return {
    id: 'sum_' + Date.now(),
    title: 'Study Passage Summary',
    originalWordCount: words.length,
    summaryWordCount: 45,
    overview: 'The provided text outlines fundamental scientific principles, detailing empirical observations, key relationships between variables, and practical applications in modern technology and daily phenomena.',
    keyPoints: sampleBullets,
    keyBulletPoints: sampleBullets,
    importantTerms: [
      { term: 'Equilibrium', definition: 'A state in which opposing forces or influences are balanced.', meaning: 'A state in which opposing forces or influences are balanced.' },
      { term: 'Efficiency', definition: 'The ratio of useful output energy to total input energy supplied.', meaning: 'The ratio of useful output energy to total input energy supplied.' }
    ],
    oneMinuteTakeaway: 'Master the fundamental causal relationship to easily solve any related analytical or exam problem.',
    expectedExamQuestions: [
      'State the primary conservation principle demonstrated in this phenomenon.',
      'Explain how system efficiency varies with different input parameters.'
    ],
    language: language,
    createdAt: new Date().toISOString()
  };
}

function getOfflineProblemData(problem: string, subject: string, language: LanguageMode): ProblemSolution {
  return {
    id: 'sol_' + Date.now(),
    problem: problem || 'Find the roots of the quadratic equation $2x^2 - 5x + 3 = 0$.',
    subject: subject || 'Mathematics',
    language: language,
    givenData: [
      'Quadratic equation in standard form $ax^2 + bx + c = 0$',
      'Coefficients: $a = 2$, $b = -5$, $c = 3$'
    ],
    conceptApplied: 'Quadratic Formula / Factorization Method',
    steps: [
      {
        stepNumber: 1,
        title: 'Step 1: Calculate the Discriminant (D)',
        explanation: 'We check the discriminant $D = b^2 - 4ac$ to determine the nature of the roots.',
        mathExpression: 'D = (-5)^2 - 4(2)(3) = 25 - 24 = 1'
      },
      {
        stepNumber: 2,
        title: 'Step 2: Apply the Quadratic Formula',
        explanation: 'Since $D = 1 > 0$, the roots are real and distinct. Formula: $x = \\frac{-b \\pm \\sqrt{D}}{2a}$.',
        mathExpression: 'x = \\frac{-(-5) \\pm \\sqrt{1}}{2(2)} = \\frac{5 \\pm 1}{4}'
      },
      {
        stepNumber: 3,
        title: 'Step 3: Evaluate Both Root Cases',
        explanation: 'Evaluating the positive and negative sign branches gives our two solutions:',
        mathExpression: 'x_1 = \\frac{5 + 1}{4} = \\frac{6}{4} = \\frac{3}{2}, \\quad x_2 = \\frac{5 - 1}{4} = \\frac{4}{4} = 1'
      }
    ],
    finalAnswer: 'The roots of the equation are $x = \\frac{3}{2}$ and $x = 1$.',
    verificationTip: 'Substitute $x = 1$ into LHS: $2(1)^2 - 5(1) + 3 = 2 - 5 + 3 = 0 = \\text{RHS}$. Verified!',
    pitfallsToAvoid: [
      'Remember that in $b^2 - 4ac$, squaring negative $b$ gives positive result: $(-5)^2 = +25$, not $-25$.',
      'Do not forget the $2a$ in the denominator applies to the whole numerator $(-b \\pm \\sqrt{D})$.'
    ],
    createdAt: new Date().toISOString()
  };
}

function getOfflineStudyPlan(examName: string, examDate: string, dailyHours: number, subjects: string[], totalDays: number): StudyPlan {
  const daysList = [];
  const subs = subjects.length > 0 ? subjects : ['Mathematics', 'Physics', 'Chemistry', 'English'];

  for (let i = 1; i <= Math.min(totalDays, 7); i++) {
    const sub = subs[(i - 1) % subs.length];
    daysList.push({
      dayNumber: i,
      dateStr: `Day ${i}`,
      dayName: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][(i - 1) % 7],
      focusSubject: sub,
      dailyGoal: `Cover fundamental formulas and solve 15 high-frequency questions in ${sub}`,
      tasks: [
        {
          id: `t_${i}_1`,
          title: `${sub} - Key Theory & Concept Revision`,
          subject: sub,
          durationMinutes: Math.round((dailyHours * 60) * 0.4),
          completed: false,
          type: 'concept' as const
        },
        {
          id: `t_${i}_2`,
          title: `${sub} - Numerical Problems & Previous Year Questions`,
          subject: sub,
          durationMinutes: Math.round((dailyHours * 60) * 0.4),
          completed: false,
          type: 'practice' as const
        },
        {
          id: `t_${i}_3`,
          title: `Active Recall Quiz & Error Analysis`,
          subject: sub,
          durationMinutes: Math.round((dailyHours * 60) * 0.2),
          completed: false,
          type: 'quiz' as const
        }
      ]
    });
  }

  return {
    id: 'plan_' + Date.now(),
    title: `${examName || 'Board Exams'} Study Blueprint`,
    examName: examName || 'Board Examination',
    examDate: examDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    dailyHours: dailyHours || 3,
    subjects: subs,
    totalDays: totalDays,
    schedules: daysList,
    createdAt: new Date().toISOString()
  };
}

// Simulated High-Yield Flashcard Deck generator when offline or API key missing
export function getOfflineFlashcardsData(
  subject: string,
  topic: string,
  count: number = 6,
  focusType: string = 'concepts',
  language: LanguageMode = 'en'
): FlashcardDeck {
  const cards: Flashcard[] = [];
  const cleanTopic = topic || 'Key Concepts';

  const defaultTemplates = [
    {
      front: `What is the core definition and underlying principle of ${cleanTopic}?`,
      back: `**${cleanTopic}** is a foundational concept in ${subject}.\n\nKey Takeaways:\n• Governs interactions and relationships in this domain.\n• Requires strict adherence to boundary conditions and units.\n• Widely tested in competitive and board exams.`,
      hint: `Recall the primary definition and law.`,
      conceptTag: "Core Definition"
    },
    {
      front: `What is the primary governing formula/equation for ${cleanTopic} and define each variable?`,
      back: `$$\\text{General Form: } Y = f(X) + C$$\n\n• Variable $Y$: Dependent output / result\n• Variable $X$: Independent state parameter\n• Constant $C$: Initial boundary offset`,
      hint: `Think of standard SI units and dimensional formula.`,
      conceptTag: "Formulas"
    },
    {
      front: `What are 2 common mistakes students make when solving questions on ${cleanTopic}?`,
      back: `1. **Unit Conversion Error**: Forgetting to convert units to standard SI (e.g. cm to meters, minutes to seconds).\n2. **Sign Convention / Assumptions**: Misapplying direction or initial condition signs during calculations.`,
      hint: `Watch out for sign errors and units.`,
      conceptTag: "Pitfalls"
    },
    {
      front: `How is ${cleanTopic} applied in real-world engineering, nature, or technology?`,
      back: `Real-world application:\n• Used in designing modern devices, sensors, and structural calculations.\n• Explains natural physical/biological phenomena observed in daily life.`,
      hint: `Think of daily life or technological examples.`,
      conceptTag: "Applications"
    },
    {
      front: `What are the necessary boundary conditions or criteria required for ${cleanTopic} to hold true?`,
      back: `Criteria & Constraints:\n• System must be in steady state / equilibrium unless dynamic terms are included.\n• External disturbances must be factored into net equations.`,
      hint: `What assumptions are made in the derivation?`,
      conceptTag: "Conditions"
    },
    {
      front: `Quick Recall: Summarize the key law or theorem of ${cleanTopic} in one punchy sentence.`,
      back: `"${cleanTopic} establishes the mathematical and conceptual equivalence between input state variables and resulting systemic outputs."`,
      hint: `Keep it short and memorable.`,
      conceptTag: "Rapid Recall"
    }
  ];

  const neededCount = Math.min(Math.max(count, 3), defaultTemplates.length);
  for (let i = 0; i < neededCount; i++) {
    const tmpl = defaultTemplates[i];
    cards.push({
      id: `fc_sim_${Date.now()}_${i + 1}`,
      front: tmpl.front,
      back: tmpl.back,
      hint: tmpl.hint,
      conceptTag: tmpl.conceptTag,
      reviewCount: 0,
      confidence: undefined
    });
  }

  return {
    id: 'deck_sim_' + Date.now(),
    title: `${cleanTopic} - Flashcard Deck`,
    subject: subject || 'General Science',
    topic: cleanTopic,
    description: `High-yield active recall flashcard deck for ${cleanTopic} (${focusType})`,
    focusType: focusType as any,
    language: language,
    cards: cards,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    masteryPercentage: 0,
    color: 'from-blue-600 to-indigo-600'
  };
}

// Offline Evidence-Based Learning Science Tips Repository
let offlineTipCycleIndex = 0;

function getOfflineDailyStudyTip(language: LanguageMode = 'en', cycleNext: boolean = false): DailyStudyTip {
  const dateKey = new Date().toISOString().slice(0, 10);
  
  // Calculate day-of-year index for consistent daily rotation
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);

  if (cycleNext) {
    offlineTipCycleIndex = (offlineTipCycleIndex + 1) % 10;
  }

  const tipIndex = cycleNext ? offlineTipCycleIndex : (dayOfYear % 10);

  const tipsEnglish: DailyStudyTip[] = [
    {
      id: `tip_feynman_${dateKey}`,
      techniqueName: "The Feynman Technique (Teach to Learn)",
      englishName: "The Feynman Technique",
      category: "Deep Comprehension",
      didYouKnowHook: "Nobel Prize physicist Richard Feynman discovered that explaining a complex topic in simple language as if to a 10-year-old child exposes hidden knowledge gaps 3x faster than re-reading textbooks.",
      scientificBasis: "Metacognitive Monitoring: Translating abstract academic jargon into everyday metaphors activates verbal-associative neural networks and eliminates the 'Illusion of Explanatory Depth'.",
      actionSteps: [
        "Pick a challenging concept you studied today (e.g., Photosynthesis or Newton's Third Law).",
        "Write out an explanation without looking at your book, avoiding any buzzwords or complex jargon.",
        "Identify the exact sentences where you stumbled or struggled to simplify, and re-study only those specific gaps."
      ],
      concreteExample: "In Physics, explain Voltage as 'water pressure in a garden hose pushing water droplets (current) through a narrow pipe (resistance)' before memorizing V = IR.",
      keyTakeaway: "If you cannot explain it simply, you do not understand it well enough.",
      suggestedTab: "tutor",
      suggestedPrompt: "Explain the Feynman Technique for understanding Photosynthesis with a simple everyday real-life analogy.",
      date: dateKey,
      isSaved: false
    },
    {
      id: `tip_spaced_rep_${dateKey}`,
      techniqueName: "Spaced Repetition & The Forgetting Curve",
      englishName: "Spaced Repetition",
      category: "Memory & Retention",
      didYouKnowHook: "Psychologist Hermann Ebbinghaus proved that humans forget nearly 70% of new information within 24 hours. But reviewing material at spaced intervals (1 day, 3 days, 7 days, 14 days) completely flattens the forgetting curve.",
      scientificBasis: "Synaptic Consolidation: Forcing the brain to retrieve information just as it is on the verge of being forgotten triggers 'Desirable Difficulty' (Bjork), forming robust long-term neural connections.",
      actionSteps: [
        "Review today's new notes for 10 minutes right before sleeping.",
        "Test yourself with flashcards on Day 3 and Day 7 without looking at answers first.",
        "Do a final high-speed 5-minute active recall session on Day 14."
      ],
      concreteExample: "In Chemistry, reviewing periodic trends and valencies across 4 spaced 15-minute sessions yields 200% higher exam retention than a single 4-hour cramming session.",
      keyTakeaway: "Study in brief, spaced intervals rather than exhausting last-minute marathons.",
      suggestedTab: "flashcards",
      suggestedPrompt: "Create 5 spaced repetition flashcards for Organic Chemistry functional groups and reactions.",
      date: dateKey,
      isSaved: false
    },
    {
      id: `tip_testing_effect_${dateKey}`,
      techniqueName: "Active Recall & The Testing Effect",
      englishName: "The Testing Effect",
      category: "Active Learning",
      didYouKnowHook: "A landmark study by Roediger & Karpicke (2006) revealed that students who practiced self-testing retained 80% of material after one week, while students who re-read the text retained only 34%.",
      scientificBasis: "Retrieval-Induced Facilitation: The mental effort required to pull knowledge out of memory restructures synaptic pathways in the prefrontal cortex, transforming passive recognition into durable recall.",
      actionSteps: [
        "Read a textbook section for 10 minutes, then immediately close the book completely.",
        "On a blank piece of paper, write down every formula, diagram, and definition you can remember from memory.",
        "Open the book and use a colored pen to note what was missing—those missed points are your study focus for tomorrow."
      ],
      concreteExample: "In Biology, close your book and draw the stages of Mitosis and Meiosis from memory, then verify chromosome numbers against the diagram.",
      keyTakeaway: "Testing yourself is not just an assessment tool; it is the most powerful learning tool.",
      suggestedTab: "quiz",
      suggestedPrompt: "Give me a 5-question active recall test on Newton's Laws of Motion with step-by-step explanations.",
      date: dateKey,
      isSaved: false
    },
    {
      id: `tip_interleaving_${dateKey}`,
      techniqueName: "Interleaving Practice vs. Blocked Practice",
      englishName: "Interleaving Practice",
      category: "Exam Strategy",
      didYouKnowHook: "Solving 20 identical math problems in a row (Blocked Practice) feels easy but creates false mastery. Mixing 4 different problem types (Interleaving) boosts final exam scores by up to 43%.",
      scientificBasis: "Discriminative Categorization: Interleaving trains the brain to recognize the underlying deep structure of a problem and select the correct formula, which mirrors real exam conditions.",
      actionSteps: [
        "Instead of doing 2 hours of only Quadratic Equations, mix 3 Quadratic, 3 Trigonometry, and 3 Probability problems.",
        "Notice which problem type requires which specific formula before starting calculations.",
        "Rotate between subjects (e.g., 30 mins Physics calculation, then 30 mins Chemistry mechanism)."
      ],
      concreteExample: "In Mathematics, mix Kinematic velocity problems with Work-Energy Theorem calculations so your brain learns to spot whether time $t$ or distance $s$ is given.",
      keyTakeaway: "Mix up problem types to train your brain for unpredictable exam papers.",
      suggestedTab: "solver",
      suggestedPrompt: "Show me how to solve a mixed Physics problem involving both Conservation of Momentum and Kinetic Energy.",
      date: dateKey,
      isSaved: false
    },
    {
      id: `tip_dual_coding_${dateKey}`,
      techniqueName: "Dual Coding Theory (Words + Visual Diagrams)",
      englishName: "Dual Coding Theory",
      category: "Cognitive Science",
      didYouKnowHook: "Allan Paivio's Dual Coding Theory showed that combining visual diagrams with verbal notes creates two independent retrieval pathways in the brain, doubling your ability to recall facts under exam pressure.",
      scientificBasis: "Bimodal Cognitive Processing: Visual and verbal information are processed through distinct cognitive channels in the brain, creating interconnected mental anchors that reduce cognitive overload.",
      actionSteps: [
        "Whenever you write a definition, always sketch a quick flowchart, table, or labeled diagram right next to it.",
        "Use arrows to show cause-and-effect relationships and color-code inputs vs outputs.",
        "Practice re-drawing the visual diagram from memory in under 60 seconds."
      ],
      concreteExample: "In Chemistry, draw the Bohr atomic model with electron orbits alongside the text definition of Atomic Number and Valency.",
      keyTakeaway: "Pair every text concept with a quick sketch or flowchart for double memory power.",
      suggestedTab: "notes",
      suggestedPrompt: "Generate a structured high-yield revision note for Chemical Bonding with formula tables and visual comparisons.",
      date: dateKey,
      isSaved: false
    },
    {
      id: `tip_blurting_${dateKey}`,
      techniqueName: "The Blurting Revision Method",
      englishName: "The Blurting Method",
      category: "Active Learning",
      didYouKnowHook: "The Blurting Method is used by top exam rankers: review a 2-page summary for 5 minutes, close everything, and frantically 'blurt' all equations, definitions, and facts onto blank paper in 4 minutes.",
      scientificBasis: "Free-Recall Cognitive Stress: Time-pressured free recall forces the brain to retrieve information without external prompts, instantly pinpointing exact conceptual blind spots.",
      actionSteps: [
        "Spend 8 minutes reviewing a high-yield formula or concept sheet.",
        "Set a 4-minute timer, close all notes, and write down everything you remember with a blue pen.",
        "Open your notes and fill in what you missed using a red pen—review only the red points tomorrow!"
      ],
      concreteExample: "In History or English Grammar, blurt all key rules or historical dates from memory, then verify what was forgotten.",
      keyTakeaway: "Blurt from memory first, check second, master what was missed.",
      suggestedTab: "summarizer",
      suggestedPrompt: "Summarize the core formulas and key definitions of Thermodynamics into a 1-minute high-yield takeaway.",
      date: dateKey,
      isSaved: false
    },
    {
      id: `tip_pomodoro_${dateKey}`,
      techniqueName: "Pomodoro Focus & Ultradian Rhythms",
      englishName: "The Pomodoro Technique",
      category: "Focus & Time",
      didYouKnowHook: "Neuroscience shows that human attention and dopamine stores degrade sharply after 40 minutes of continuous focus. A 25-minute sprint followed by a 5-minute break sustains peak cognitive efficiency all day.",
      scientificBasis: "Ultradian Rhythm Consolidation: During the 5-minute break, the Default Mode Network (DMN) in your brain passively consolidates recently encoded information while replenishing cellular glucose in neurons.",
      actionSteps: [
        "Pick exactly ONE specific chapter or problem set to conquer (zero multitasking).",
        "Set a 25-minute timer and put your phone in another room or on Do Not Disturb.",
        "When the timer rings, take a strict 5-minute break: walk, stretch, drink water, and avoid social media screens."
      ],
      concreteExample: "Four 25-minute Pomodoro sessions with active flashcards accomplish more than 4 hours of passive, distracted reading with social media interruptions.",
      keyTakeaway: "Protect 25 minutes of deep focus, then give your brain 5 minutes to recharge.",
      suggestedTab: "planner",
      suggestedPrompt: "Generate a 3-day exam study schedule using 25-minute Pomodoro intervals for Mathematics and Science.",
      date: dateKey,
      isSaved: false
    },
    {
      id: `tip_leitner_${dateKey}`,
      techniqueName: "The Leitner 5-Box Flashcard System",
      englishName: "The Leitner System",
      category: "Memory & Retention",
      didYouKnowHook: "Developed by German science journalist Sebastian Leitner, this system automatically prioritizes difficult flashcards for daily review while pushing mastered cards to weekly review, cutting study time in half.",
      scientificBasis: "Optimized Retrieval Interval: Targeting cognitive effort exclusively toward weak memory traces maximizes neuroplastic learning efficiency per minute invested.",
      actionSteps: [
        "Place all new flashcards in Box 1 (Review Daily).",
        "If you get a card right, promote it to Box 2 (Review Every 3 Days). If you get it wrong, demote it straight back to Box 1!",
        "Cards that pass Box 3 (Weekly) and Box 4 (Bi-weekly) enter Box 5 for permanent long-term retention."
      ],
      concreteExample: "Master 100 organic chemistry reaction mechanisms by reviewing hard ones daily and mastered ones once a week.",
      keyTakeaway: "Spend time where you struggle; don't waste hours re-reading what you already know.",
      suggestedTab: "flashcards",
      suggestedPrompt: "Create a flashcard deck with concept tags and difficulty ratings for Physics Optics and Ray Diagrams.",
      date: dateKey,
      isSaved: false
    },
    {
      id: `tip_elaborative_${dateKey}`,
      techniqueName: "Elaborative Interrogation ('Why is this true?')",
      englishName: "Elaborative Interrogation",
      category: "Deep Comprehension",
      didYouKnowHook: "Students who constantly ask 'Why does this make logical sense?' when reading new facts achieve 60% higher test scores than students who simply try to memorize the statement.",
      scientificBasis: "Schema Integration: Asking 'Why?' forces the brain to connect newly introduced facts to existing cognitive schemas stored in long-term memory, preventing isolated memory decay.",
      actionSteps: [
        "Whenever you encounter a rule or theorem, pause and ask: 'Why is this true? What would break if it were false?'",
        "Formulate the underlying cause-and-effect relationship in your own words.",
        "Link the concept to a real-world physical phenomenon."
      ],
      concreteExample: "Don't just memorize that artery walls are thicker than vein walls—ask *why* (because oxygenated blood is pumped under high systolic pressure directly from the heart).",
      keyTakeaway: "Understand the 'Why', and the 'What' becomes impossible to forget.",
      suggestedTab: "tutor",
      suggestedPrompt: "Explain why sound travels faster in solids than in gases from first molecular principles.",
      date: dateKey,
      isSaved: false
    },
    {
      id: `tip_sq3r_${dateKey}`,
      techniqueName: "The SQ3R Textbook Revision Method",
      englishName: "The SQ3R Method",
      category: "Exam Strategy",
      didYouKnowHook: "Developed by educational psychologist Francis Robinson, the SQ3R method (Survey, Question, Read, Retrieve, Review) transforms passive reading into an active forensic investigation.",
      scientificBasis: "Top-Down Cognitive Framing: Pre-viewing headings and formulating questions primes the brain's Reticular Activating System (RAS) to spot key answers instantly while reading.",
      actionSteps: [
        "**Survey**: Skim section headers, bold terms, and chapter summaries for 2 minutes.",
        "**Question**: Turn each header into a question (e.g. Turn 'Ohm's Law' into 'What controls resistance in Ohm's Law?').",
        "**Read, Retrieve, Review**: Read to answer your question, close the book to test your memory, and review key points."
      ],
      concreteExample: "Use SQ3R on Biology or Social Science chapters to extract high-yield exam bullet points in half the time.",
      keyTakeaway: "Turn headings into questions before reading to prime your brain for recall.",
      suggestedTab: "summarizer",
      suggestedPrompt: "Summarize this chapter into key vocabulary definitions and expected board exam questions.",
      date: dateKey,
      isSaved: false
    }
  ];

  return tipsEnglish[tipIndex % tipsEnglish.length];
}


