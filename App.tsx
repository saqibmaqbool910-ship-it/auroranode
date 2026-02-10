
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { 
  Language, 
  Difficulty, 
  SessionConfig, 
  TranscriptionEntry, 
  UserStats, 
  SessionSummary, 
  PastSession, 
  UserProfile,
  DailyProgress,
  DailyGoals
} from './types';
import SettingsPanel from './components/SettingsPanel';
import LiveVoiceInterface from './components/LiveVoiceInterface';
import ChatHistory from './components/ChatHistory';
import SummaryView from './components/SummaryView';
import AuthPortal from './components/AuthPortal';
import Onboarding from './components/Onboarding';
import ProgressDashboard from './components/ProgressDashboard';
import DailyProgressCard from './components/DailyProgressCard';
import { GoogleGenAI } from "@google/genai";
import { translateText } from './services/translationService';
import { memoryBank } from './services/MemoryBank';
import { Analytics } from '@vercel/analytics/react';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [summaryData, setSummaryData] = useState<SessionSummary | null>(null);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'home' | 'dashboard' | 'chat'>('home');
  const [currentSessionHistory, setCurrentSessionHistory] = useState<TranscriptionEntry[]>([]);
  const [stats, setStats] = useState<UserStats>({ totalMinutes: 0, totalMessages: 0, sessionsCompleted: 0, streak: 1 });
  const [sessions, setSessions] = useState<PastSession[]>([]);
  
  const [dailyProgress, setDailyProgress] = useState<DailyProgress>({
    minutesPracticed: 0,
    wordsLearned: 0,
    sessionsCompleted: 0
  });

  const [dailyGoals, setDailyGoals] = useState<DailyGoals>({
    practiceMinutes: 30,
    newWords: 10,
    sessions: 3
  });

  const [config, setConfig] = useState<SessionConfig>({
    language: Language.ENGLISH, 
    nativeLanguage: Language.URDU,
    difficulty: Difficulty.BEGINNER,
    topic: 'General Conversation',
    mcpTools: ['vocabulary_vault']
  });
  
  const sessionStartTimeRef = useRef<number>(0);

  useEffect(() => {
    const savedAuth = localStorage.getItem('aurora_user_profile');
    if (savedAuth) {
      setUserProfile(JSON.parse(savedAuth));
      setIsAuthenticated(true);
    }
    const savedStats = localStorage.getItem('aurora_stats');
    if (savedStats) setStats(JSON.parse(savedStats));

    const savedProgress = localStorage.getItem('aurora_daily_progress');
    const today = new Date().toLocaleDateString();
    if (savedProgress && localStorage.getItem('aurora_last_progress_date') === today) {
      setDailyProgress(JSON.parse(savedProgress));
    } else {
      localStorage.setItem('aurora_last_progress_date', today);
    }
    setSessions(memoryBank.getSessions());
  }, []);

  useEffect(() => {
    if (activeSessionId && currentSessionHistory.length > 0) {
      memoryBank.updateSessionHistory(activeSessionId, currentSessionHistory);
      setSessions(memoryBank.getSessions());
    }
  }, [currentSessionHistory, activeSessionId]);

  const auditGrammar = async (text: string, entryId: string) => {
    // Corrected: Initializing GoogleGenAI inside the function as per guidelines
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `NEURAL AUDIT: Language: ${config.language}. Input: "${text}". JSON: {original, correction, ruleName, explanation}. Return "null" if perfect.`,
        config: { responseMimeType: 'application/json' }
      });
      // Corrected: Safely handling potentially undefined response.text
      const result = response.text?.trim() || 'null';
      if (result !== 'null') {
        setCurrentSessionHistory(prev => prev.map(entry => 
          entry.id === entryId ? { ...entry, mistake: JSON.parse(result) } : entry
        ));
      }
    } catch (e) { console.error(e); }
  };

  const handleTranscription = useCallback(async (entry: TranscriptionEntry) => {
    setCurrentSessionHistory(prev => [...prev, entry]);
    setStats(prev => ({ ...prev, totalMessages: prev.totalMessages + 1 }));
    
    translateText(entry.text, config.nativeLanguage).then(translated => {
      setCurrentSessionHistory(prev => prev.map(e => 
        e.id === entry.id ? { ...e, translation: translated } : e
      ));
    });

    if (entry.role === 'user') auditGrammar(entry.text, entry.id);
  }, [config.language, config.nativeLanguage]);

  const handleStartSession = (newConfig: SessionConfig) => {
    const newId = Date.now().toString();
    const newSession: PastSession = {
      id: newId,
      title: 'New Immersion',
      language: newConfig.language,
      topic: newConfig.topic,
      history: [],
      timestamp: Date.now()
    };
    memoryBank.retain(newSession);
    setSessions(memoryBank.getSessions());
    
    setConfig(newConfig);
    setActiveSessionId(newId);
    setCurrentSessionHistory([]);
    setIsSessionActive(true);
    setCurrentView('chat');
    sessionStartTimeRef.current = Date.now();
  };

  const loadSession = (session: PastSession) => {
    setActiveSessionId(session.id);
    setCurrentSessionHistory(session.history);
    setConfig(p => ({ ...p, language: session.language, topic: session.topic }));
    setCurrentView('chat');
    setIsSessionActive(false);
    setIsSidebarOpen(false);
  };

  const handleEndSession = useCallback(async () => {
    setIsSessionActive(false);
    const durationSeconds = Math.floor((Date.now() - sessionStartTimeRef.current) / 1000);
    const durationMinutes = Math.floor(durationSeconds / 60);

    setStats(prev => ({
      ...prev,
      totalMinutes: prev.totalMinutes + durationMinutes,
      sessionsCompleted: prev.sessionsCompleted + 1
    }));

    setDailyProgress(prev => ({
      ...prev,
      minutesPracticed: prev.minutesPracticed + durationMinutes,
      sessionsCompleted: prev.sessionsCompleted + 1
    }));
    
    setSummaryData({
      durationSeconds,
      messageCount: currentSessionHistory.length,
      mistakesCount: currentSessionHistory.filter(h => h.mistake).length,
      language: config.language,
      topic: config.topic,
      startTime: sessionStartTimeRef.current
    });
    setShowSummary(true);
  }, [currentSessionHistory, config]);

  if (!isAuthenticated) {
    if (isOnboarding) return <Onboarding email={localStorage.getItem('aurora_last_email') || ''} onComplete={(p) => { setUserProfile(p); setIsAuthenticated(true); localStorage.setItem('aurora_user_profile', JSON.stringify(p)); }} />;
    return <AuthPortal onLogin={(e) => { setIsAuthenticated(true); }} onSignUp={(e) => { setIsOnboarding(true); }} />;
  }

  return (
    <>
      <div className="min-h-screen text-slate-100 flex relative bg-[#020617] overflow-hidden">
      {/* PERSISTENT SIDEBAR - MOBILE DRAWER & DESKTOP FIXED */}
      <aside className={`fixed inset-y-0 left-0 z-[60] w-72 bg-[#09090b] border-r border-white/5 transform transition-transform duration-500 ease-in-out lg:translate-x-0 lg:static lg:block ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center text-slate-950 shadow-lg">
              <i className="fas fa-atom text-xs"></i>
            </div>
            <h2 className="text-sm font-black uppercase tracking-widest italic">Aurora<span className="text-cyan-500">Node</span></h2>
          </div>

          <button 
            onClick={() => { setCurrentView('home'); setIsSessionActive(false); setIsSidebarOpen(false); }}
            className="w-full py-4 mb-8 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] transition-all border border-white/5"
          >
            New Connection
          </button>

          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
            <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest px-2 mb-4">Past Transmissions</p>
            {sessions.map(s => (
              <button 
                key={s.id}
                onClick={() => loadSession(s)}
                className={`w-full text-left p-4 rounded-2xl border transition-all group ${activeSessionId === s.id ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-transparent border-transparent hover:bg-white/5'}`}
              >
                <p className={`text-[10px] font-black uppercase tracking-tight truncate ${activeSessionId === s.id ? 'text-cyan-400' : 'text-slate-400 group-hover:text-white'}`}>
                  {s.title || 'Untitled Session'}
                </p>
                <div className="flex items-center justify-between mt-1 opacity-40">
                  <span className="text-[8px] font-bold uppercase">{s.language}</span>
                  <span className="text-[8px] font-medium">{new Date(s.timestamp).toLocaleDateString()}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="pt-6 border-t border-white/5">
             <button onClick={() => setCurrentView('dashboard')} className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 transition-all text-slate-400 hover:text-white">
                <i className="fas fa-chart-pie text-sm"></i>
                <span className="text-[10px] font-black uppercase tracking-widest">Analytics</span>
             </button>
          </div>
        </div>
      </aside>

      {/* MOBILE OVERLAY */}
      {isSidebarOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[55] lg:hidden" onClick={() => setIsSidebarOpen(false)}></div>}

      <main className="flex-1 flex flex-col relative overflow-hidden h-screen">
        <header className="px-6 py-5 flex justify-between items-center bg-[#020617]/50 backdrop-blur-xl border-b border-white/5 z-40">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden w-10 h-10 flex items-center justify-center text-slate-400">
              <i className="fas fa-bars"></i>
            </button>
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${isSessionActive ? 'bg-cyan-500 animate-pulse shadow-[0_0_8px_cyan]' : 'bg-slate-700'}`}></div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] italic">
                {isSessionActive ? `Active Link: ${config.language}` : 'System Standby'}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden sm:block text-right">
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{userProfile?.name}</p>
              <p className="text-[8px] font-bold text-cyan-500 uppercase tracking-widest italic">Tier {Math.floor(stats.totalMinutes / 100) + 1} Linguistic</p>
            </div>
            <div className="w-10 h-10 bg-white/5 rounded-full border border-white/10 flex items-center justify-center text-slate-400">
              <i className="fas fa-user-ninja text-xs"></i>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar relative">
          {showSummary && summaryData ? (
            <SummaryView summary={summaryData} history={currentSessionHistory} onDismiss={() => setShowSummary(false)} />
          ) : (
            <>
              {currentView === 'home' && (
                <div className="max-w-6xl mx-auto py-12 px-8 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
                  <div className="lg:col-span-7 space-y-10 animate-in fade-in slide-in-from-left duration-700">
                    <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter uppercase italic leading-[0.85]">
                      Establish<br/><span className="text-cyan-500 text-glow">Link.</span>
                    </h1>
                    <div className="w-full max-w-md">
                      <SettingsPanel config={config} setConfig={setConfig} disabled={false} onStart={handleStartSession} />
                    </div>
                  </div>
                  <div className="lg:col-span-5 space-y-8 animate-in fade-in slide-in-from-right duration-700">
                    <DailyProgressCard progress={dailyProgress} goals={dailyGoals} />
                    <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-8">
                       <h4 className="text-[9px] font-black text-cyan-500 uppercase tracking-[0.4em] mb-4 italic">Core Status</h4>
                       <p className="text-slate-400 text-sm leading-relaxed font-medium italic">"Persistent memory initialized. Aurora will remember your progress across sessions."</p>
                    </div>
                  </div>
                </div>
              )}

              {currentView === 'dashboard' && <ProgressDashboard progress={dailyProgress} goals={dailyGoals} stats={stats} />}

              {currentView === 'chat' && (
                <div className="flex flex-col h-full">
                  <div className="flex-1 overflow-y-auto px-6 md:px-24 lg:px-48 py-16 custom-scrollbar scroll-smooth">
                    <ChatHistory history={currentSessionHistory} onSaveWord={() => setDailyProgress(p => ({ ...p, wordsLearned: p.wordsLearned + 1 }))} />
                  </div>
                  
                  {isSessionActive ? (
                    <div className="p-8 sticky bottom-0 flex flex-col items-center bg-gradient-to-t from-[#020617] via-[#020617]/90 to-transparent">
                      <LiveVoiceInterface user={userProfile} config={config} onTranscription={handleTranscription} isActive={isSessionActive} />
                      <button onClick={handleEndSession} className="mt-4 text-[9px] font-black text-rose-500 uppercase tracking-[0.5em] hover:text-rose-400 transition-all italic">Terminate Current Thread</button>
                    </div>
                  ) : (
                    <div className="p-12 text-center border-t border-white/5 bg-white/5 backdrop-blur-xl">
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 italic">Thread Frozen • Observation Mode</p>
                       <button 
                        onClick={() => setIsSessionActive(true)}
                        className="px-10 py-4 bg-cyan-500 text-slate-950 rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] shadow-xl shadow-cyan-500/20 hover:bg-white transition-all"
                       >
                         Re-Engage Voice Link
                       </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
      <Analytics />
    </>
  );
};

export default App;
