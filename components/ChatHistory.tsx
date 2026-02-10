
import React, { useEffect, useRef, useState } from 'react';
import { TranscriptionEntry, Mistake, GrammarBreakdown } from '../types';
import { translateText } from '../services/translationService';
import { GoogleGenAI } from "@google/genai";

interface ChatHistoryProps {
  history: TranscriptionEntry[];
  onSaveWord: (word: string, translation: string) => void;
}

const ChatHistory: React.FC<ChatHistoryProps> = ({ history, onSaveWord }) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [activeWord, setActiveWord] = useState<{ word: string; translation: string | null; loading: boolean } | null>(null);
  const [activeAnalysis, setActiveAnalysis] = useState<{ entryId: string; data: GrammarBreakdown | null; loading: boolean } | null>(null);
  const [ruleMasterclass, setRuleMasterclass] = useState<{ 
    rule: string; 
    explanation: string | null; 
    loading: boolean; 
    error?: string;
  } | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleWordClick = async (rawWord: string) => {
    const cleanWord = rawWord.replace(/[.,!?;:()]/g, "").trim();
    if (!cleanWord) return;
    setActiveWord({ word: cleanWord, translation: null, loading: true });
    try {
      const translation = await translateText(cleanWord, 'English');
      setActiveWord({ word: cleanWord, translation, loading: false });
    } catch { setActiveWord(null); }
  };

  const fetchRuleMasterclass = async (mistake: Mistake) => {
    if (!mistake.ruleName) return;
    
    setRuleMasterclass({ 
      rule: mistake.ruleName, 
      explanation: null, 
      loading: true 
    });

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `NEURAL MASTERCLASS: Provide an expert, deep-dive explanation for the grammar rule "${mistake.ruleName}". 
        Context: The user said "${mistake.original}" but should have said "${mistake.correction}".
        Explanation requirement: 
        1. Definition of the rule.
        2. Why the mistake occurred.
        3. 2 clear examples of correct usage.
        Tone: Encouraging, professional, mentor-like. 
        Length: Max 150 words.`,
      });

      if (!response.text) throw new Error("Empty response");
      
      setRuleMasterclass({
        rule: mistake.ruleName,
        explanation: response.text,
        loading: false
      });
    } catch (err: any) {
      const errorMessage = err?.message?.includes('429') 
        ? "The Neural Bridge is currently at capacity (Quota Exceeded). Please wait a moment for the cognitive cycles to clear."
        : "Neural transmission interrupted. Unable to retrieve masterclass data.";
      
      setRuleMasterclass(prev => prev ? { ...prev, loading: false, error: errorMessage } : null);
    }
  };

  const analyzeSentence = async (entry: TranscriptionEntry) => {
    if (entry.analysis) {
      setActiveAnalysis({ entryId: entry.id, data: entry.analysis, loading: false });
      return;
    }

    setActiveAnalysis({ entryId: entry.id, data: null, loading: true });
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze sentence: "${entry.text}". JSON structure: {sentence, partsOfSpeech: [{word, tag, explanation}], rulesApplied: [], complexity, tone}. Detailed linguistics only.`,
        config: { responseMimeType: 'application/json' }
      });
      const analysis = response.text ? JSON.parse(response.text) : null;
      if (analysis) {
        setActiveAnalysis({ entryId: entry.id, data: analysis, loading: false });
        entry.analysis = analysis;
      } else {
        setActiveAnalysis(null);
      }
    } catch (e: any) {
      console.error(e);
      setActiveAnalysis(null);
      if (e?.message?.includes('429')) {
        alert("System Quota Reached: Aurora is processing too many linguistic threads. Please wait 60 seconds.");
      }
    }
  };

  return (
    <div className="space-y-16 max-w-4xl mx-auto pb-64">
      {/* WORD LOOKUP MODAL */}
      {activeWord && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-[#0f172a] border border-cyan-500/30 p-10 rounded-[3rem] shadow-2xl w-full max-w-xs text-center animate-in zoom-in duration-300">
             <h4 className="text-3xl font-black text-white mb-2 italic tracking-tighter">{activeWord.word}</h4>
             {activeWord.loading ? (
               <div className="h-20 flex items-center justify-center gap-2"><div className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce"></div><div className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce delay-100"></div></div>
             ) : (
               <>
                 <p className="text-slate-400 font-medium mb-8 italic text-lg">{activeWord.translation}</p>
                 <div className="flex gap-3">
                   <button onClick={() => { onSaveWord(activeWord.word, activeWord.translation!); setActiveWord(null); }} className="flex-1 py-4 bg-cyan-500 text-slate-950 text-[10px] font-black rounded-2xl uppercase tracking-widest hover:bg-white transition-all shadow-lg shadow-cyan-500/20">Archive</button>
                   <button onClick={() => setActiveWord(null)} className="w-14 py-4 bg-white/5 text-white rounded-2xl border border-white/5"><i className="fas fa-times"></i></button>
                 </div>
               </>
             )}
          </div>
        </div>
      )}

      {/* RULE MASTERCLASS MODAL */}
      {ruleMasterclass && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-black/70 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-[#09090b] border border-indigo-500/40 p-10 rounded-[4rem] shadow-[0_0_100px_rgba(99,102,241,0.2)] w-full max-w-2xl animate-in zoom-in duration-300">
             <div className="flex justify-between items-start mb-8">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-white shadow-lg">
                      <i className="fas fa-graduation-cap"></i>
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] mb-1">Linguistic Deep-Dive</p>
                      <h4 className="text-2xl font-black text-white italic tracking-tighter">{ruleMasterclass.rule}</h4>
                   </div>
                </div>
                <button onClick={() => setRuleMasterclass(null)} className="w-12 h-12 flex items-center justify-center bg-white/5 text-slate-500 rounded-2xl hover:text-white transition-all">
                   <i className="fas fa-times"></i>
                </button>
             </div>
             
             {ruleMasterclass.loading ? (
               <div className="py-20 flex flex-col items-center gap-6">
                  <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                  <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] animate-pulse">Extracting Pattern Logic...</p>
               </div>
             ) : ruleMasterclass.error ? (
               <div className="py-12 text-center space-y-6">
                  <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto text-2xl">
                     <i className="fas fa-triangle-exclamation"></i>
                  </div>
                  <p className="text-slate-400 text-sm font-medium leading-relaxed italic max-w-sm mx-auto">
                    {ruleMasterclass.error}
                  </p>
                  <button onClick={() => setRuleMasterclass(null)} className="px-10 py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">Dismiss</button>
               </div>
             ) : (
               <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                  <div className="bg-white/[0.02] border border-white/5 p-8 rounded-[3rem]">
                    <div className="text-slate-300 text-lg leading-relaxed font-medium italic whitespace-pre-wrap">
                      {ruleMasterclass.explanation}
                    </div>
                  </div>
                  <button onClick={() => setRuleMasterclass(null)} className="w-full py-5 bg-indigo-600 text-white text-[10px] font-black rounded-[2rem] uppercase tracking-[0.5em] shadow-xl shadow-indigo-600/20 hover:bg-indigo-500 transition-all">
                    Sync Complete
                  </button>
               </div>
             )}
          </div>
        </div>
      )}

      {/* DEEP LINGUISTIC ANALYSIS MODAL */}
      {activeAnalysis && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl animate-in fade-in">
          <div className="bg-[#09090b] border border-cyan-500/20 p-10 rounded-[4rem] shadow-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto custom-scrollbar">
             <div className="flex justify-between items-start mb-10">
                <div>
                   <p className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.5em] mb-3">Neural Breakdown</p>
                   <h4 className="text-2xl font-black text-white italic tracking-tighter">Sentence Analysis</h4>
                </div>
                <button onClick={() => setActiveAnalysis(null)} className="w-12 h-12 flex items-center justify-center bg-white/5 text-slate-500 rounded-2xl hover:text-white transition-all">
                   <i className="fas fa-times"></i>
                </button>
             </div>
             
             {activeAnalysis.loading ? (
               <div className="py-20 flex flex-col items-center gap-6">
                  <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
                  <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] animate-pulse">Scanning Linguistic Patterns...</p>
               </div>
             ) : activeAnalysis.data && (
               <div className="space-y-10">
                 <div className="bg-white/5 p-8 rounded-3xl border border-white/5">
                    <p className="text-xl font-medium text-white italic leading-relaxed">"{activeAnalysis.data.sentence}"</p>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                       <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Morphology & Syntax</p>
                       <div className="flex flex-wrap gap-2">
                          {activeAnalysis.data.partsOfSpeech.map((p, i) => (
                             <div key={i} className="px-4 py-3 bg-white/[0.03] border border-white/5 rounded-2xl group cursor-default">
                                <span className="block text-white font-black text-xs">{p.word}</span>
                                <span className="text-[8px] text-cyan-500 font-bold uppercase tracking-tighter">{p.tag}</span>
                                <div className="hidden group-hover:block absolute bg-slate-800 text-[10px] p-4 rounded-xl border border-white/10 z-50 mt-2 max-w-xs shadow-2xl">
                                   {p.explanation}
                                </div>
                             </div>
                          ))}
                       </div>
                    </div>
                    <div className="space-y-4">
                       <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Applied Mechanics</p>
                       <ul className="space-y-3">
                          {activeAnalysis.data.rulesApplied.map((r, i) => (
                             <li key={i} className="flex items-start gap-3 text-slate-300 text-xs">
                                <i className="fas fa-check-circle text-cyan-500 mt-0.5"></i>
                                {r}
                             </li>
                          ))}
                       </ul>
                    </div>
                 </div>

                 <div className="flex gap-6 pt-6 border-t border-white/5">
                    <div className="flex-1 bg-cyan-500/5 p-6 rounded-3xl border border-cyan-500/10">
                       <p className="text-[9px] font-black text-cyan-500 uppercase tracking-widest mb-2">Complexity</p>
                       <p className="text-lg font-black text-white">{activeAnalysis.data.complexity}</p>
                    </div>
                    <div className="flex-1 bg-indigo-500/5 p-6 rounded-3xl border border-indigo-500/10">
                       <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-2">Tone Profile</p>
                       <p className="text-lg font-black text-white">{activeAnalysis.data.tone}</p>
                    </div>
                 </div>
               </div>
             )}
          </div>
        </div>
      )}

      {history.map((entry, idx) => (
        <div key={entry.id || idx} className={`flex flex-col ${entry.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-8 duration-700`}>
          <div className={`group relative max-w-[85%] p-8 rounded-[3rem] border transition-all duration-500 hover:shadow-2xl ${
            entry.role === 'user' ? 'bg-white/[0.03] border-white/10 text-slate-100' : 'bg-cyan-500/10 border-cyan-500/20 text-white'
          }`}>
            <div className="flex justify-between items-center mb-5 opacity-50 group-hover:opacity-100 transition-opacity">
               <div className={`text-[9px] font-black uppercase tracking-[0.4em] flex items-center gap-3 ${entry.role === 'user' ? 'text-slate-500' : 'text-cyan-400'}`}>
                  <i className={entry.role === 'user' ? 'fas fa-fingerprint' : 'fas fa-atom animate-spin-slow'}></i>
                  {entry.role === 'user' ? 'User Sig' : 'Aurora'}
               </div>
               <button 
                  onClick={() => analyzeSentence(entry)}
                  className="text-[8px] font-black text-slate-400 hover:text-cyan-400 uppercase tracking-[0.2em] flex items-center gap-2 px-3 py-1 bg-white/5 rounded-lg border border-transparent hover:border-cyan-500/30 transition-all"
               >
                  <i className="fas fa-microscope"></i> Analyze Mechanics
               </button>
            </div>

            <div className="text-lg md:text-xl font-medium leading-relaxed tracking-tight">
              {entry.text.split(' ').map((word, wIdx) => (
                <span key={wIdx} onClick={() => handleWordClick(word)} className="cursor-pointer hover:text-cyan-400 transition-all inline-block mr-1.5 hover:scale-110">
                  {word}
                </span>
              ))}
            </div>

            {entry.translation && (
              <div className="mt-6 pt-6 border-t border-white/5 flex items-start gap-4 opacity-40 group-hover:opacity-100 transition-all">
                <i className="fas fa-satellite-dish text-[10px] text-cyan-500 mt-1.5"></i>
                <p className="text-sm font-medium text-slate-400 italic leading-relaxed">{entry.translation}</p>
              </div>
            )}

            {entry.mistake && (
              <div className="mt-8 p-6 bg-rose-500/5 border border-rose-500/20 rounded-[2.5rem] animate-in slide-in-from-top-4">
                 <div className="flex items-center justify-between mb-5">
                   <div className="flex items-center gap-3">
                     <div className="w-2 h-2 bg-rose-500 rounded-full animate-ping"></div>
                     <span className="text-[10px] font-black text-rose-500 uppercase tracking-[0.3em]">Neural Correction</span>
                   </div>
                   {entry.mistake.ruleName && (
                     <button 
                       onClick={() => fetchRuleMasterclass(entry.mistake!)}
                       className="group/info flex items-center gap-2 px-4 py-1.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-[8px] font-black text-rose-400 hover:bg-rose-500 hover:text-white transition-all uppercase tracking-widest"
                     >
                       <i className="fas fa-circle-info text-[10px] group-hover/info:scale-125 transition-transform"></i>
                       {entry.mistake.ruleName}
                     </button>
                   )}
                 </div>
                 <div className="flex flex-col gap-2 mb-4">
                    <p className="text-sm text-slate-500 line-through opacity-40 italic font-medium">"{entry.mistake.original}"</p>
                    <p className="text-lg font-black text-white italic tracking-tight">"{entry.mistake.correction}"</p>
                 </div>
                 <p className="text-xs font-medium text-slate-400 leading-relaxed italic border-l-2 border-rose-500/20 pl-5">
                    {entry.mistake.explanation}
                 </p>
              </div>
            )}
          </div>
          <span className="mt-3 px-6 text-[8px] font-black text-slate-700 uppercase tracking-widest italic opacity-40">
            Node Synchronized {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
};

export default ChatHistory;
