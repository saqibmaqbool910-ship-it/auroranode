
export enum Language {
  SPANISH = 'Spanish',
  FRENCH = 'French',
  GERMAN = 'German',
  JAPANESE = 'Japanese',
  ENGLISH = 'English',
  MANDARIN = 'Mandarin Chinese',
  ITALIAN = 'Italian',
  URDU = 'Urdu',
  HINDI = 'Hindi',
  KASHMIRI = 'Kashmiri'
}

export enum Difficulty {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced'
}

export interface UserProfile {
  name: string;
  email: string;
  interests: string[];
  level: number;
  joinedAt: number;
  traits: string[];
  learningGoals: string[];
}

export interface GrammarBreakdown {
  sentence: string;
  partsOfSpeech: { word: string; tag: string; explanation: string }[];
  rulesApplied: string[];
  complexity: 'Simple' | 'Compound' | 'Complex';
  tone: string;
}

export interface Mistake {
  original: string;
  correction: string;
  ruleName?: string;
  explanation: string;
}

export interface TranscriptionEntry {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  translation?: string;
  mistake?: Mistake;
  analysis?: GrammarBreakdown; // Detailed analysis for ANY sentence
}

export interface PastSession {
  id: string;
  title: string;
  language: Language;
  topic: string;
  history: TranscriptionEntry[];
  timestamp: number;
  summary?: string;
}

export interface SessionConfig {
  language: Language;
  nativeLanguage: Language;
  difficulty: Difficulty;
  topic: string;
  mcpTools: string[];
}

export interface UserStats {
  totalMinutes: number;
  totalMessages: number;
  sessionsCompleted: number;
  streak: number;
}

export interface SessionSummary {
  durationSeconds: number;
  messageCount: number;
  mistakesCount: number;
  language: Language;
  topic: string;
  startTime: number;
}

/**
 * Interface for Shadow Mode session summaries
 */
export interface ShadowSummary {
  entries: TranscriptionEntry[];
  timestamp: number;
  durationSeconds: number;
}

export interface VocabularyWord {
  id: string;
  word: string;
  translation: string;
  language: Language;
  addedAt: number;
}

export interface DailyProgress {
  minutesPracticed: number;
  wordsLearned: number;
  sessionsCompleted: number;
}

export interface DailyGoals {
  practiceMinutes: number;
  newWords: number;
  sessions: number;
}

export interface MemoryBankState {
  worldFacts: { id: string; content: string }[];
  userExperiences: PastSession[];
  mentalModel: {
    persona: string;
    preferences: string[];
    weaknesses: string[];
  };
}
