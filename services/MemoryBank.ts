
import { MemoryBankState, PastSession, TranscriptionEntry } from '../types';
import { GoogleGenAI } from "@google/genai";

export class MemoryBank {
  private state: MemoryBankState;
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const saved = localStorage.getItem('aurora_memory_bank');
    this.state = saved ? JSON.parse(saved) : {
      worldFacts: [],
      userExperiences: [],
      mentalModel: {
        persona: 'Supportive Mentor',
        preferences: [],
        weaknesses: []
      }
    };
  }

  private save() {
    localStorage.setItem('aurora_memory_bank', JSON.stringify(this.state));
  }

  async retain(session: PastSession) {
    const index = this.state.userExperiences.findIndex(s => s.id === session.id);
    if (index !== -1) {
      this.state.userExperiences[index] = session;
    } else {
      this.state.userExperiences = [session, ...this.state.userExperiences];
    }
    this.save();
    await this.reflect(session.id);
  }

  async updateSessionHistory(sessionId: string, history: TranscriptionEntry[]) {
    const session = this.state.userExperiences.find(s => s.id === sessionId);
    if (session) {
      session.history = history;
      this.save();
      
      // Auto-title generation if it's a new session
      if (session.title === 'New Immersion' && history.length >= 2) {
        this.generateTitle(sessionId);
      }
    }
  }

  private async generateTitle(sessionId: string) {
    const session = this.state.userExperiences.find(s => s.id === sessionId);
    if (!session || session.history.length < 2) return;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate a 3-word title for this conversation: ${session.history.slice(0,3).map(h => h.text).join(' ')}`,
      });
      // Corrected: Safely handling potentially undefined response.text
      session.title = response.text?.trim().replace(/"/g, '') || 'Linguistic Node';
      this.save();
    } catch (e) {
      console.error("Titling failed", e);
    }
  }

  getSessions() {
    return this.state.userExperiences;
  }

  getSession(id: string) {
    return this.state.userExperiences.find(s => s.id === id);
  }

  private async reflect(sessionId: string) {
    const session = this.state.userExperiences.find(s => s.id === sessionId);
    if (!session) return;

    try {
      const recentHistory = session.history.map(h => `${h.role}: ${h.text}`).join('\n');
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze conversation: ${recentHistory}. Update preferences and weaknesses JSON.`,
        config: { responseMimeType: "application/json" }
      });
      // Corrected: Safely handling potentially undefined response.text before parsing
      const reflection = response.text ? JSON.parse(response.text) : null;
      if (reflection) {
        this.state.mentalModel.preferences = [...new Set([...this.state.mentalModel.preferences, ...(reflection.preferences || [])])];
        this.state.mentalModel.weaknesses = [...new Set([...this.state.mentalModel.weaknesses, ...(reflection.weaknesses || [])])];
        this.save();
      }
    } catch (e) { console.error(e); }
  }

  getMentalModel() { return this.state.mentalModel; }
  
  recall(topic: string) {
    return `Previous context on ${topic}: ${this.state.mentalModel.preferences.join(', ')}`;
  }
}

export const memoryBank = new MemoryBank();
