
import React from 'react';
import { Language, Difficulty, SessionConfig } from '../types';

interface SettingsPanelProps {
  config: SessionConfig;
  setConfig: React.Dispatch<React.SetStateAction<SessionConfig>>;
  disabled: boolean;
  onStart: (config: SessionConfig) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ config, setConfig, disabled, onStart }) => {
  return (
    <div className="space-y-6 text-left">
      <div className="bg-white/5 border border-white/5 rounded-[2.5rem] p-8 space-y-8">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block ml-2">Native Bridge</label>
            <select 
              value={config.nativeLanguage} 
              onChange={(e) => setConfig(p => ({ ...p, nativeLanguage: e.target.value as Language }))}
              className="w-full bg-black/40 text-[11px] font-black text-slate-400 p-4 rounded-2xl border border-white/5 outline-none uppercase appearance-none cursor-pointer hover:border-white/10 transition-colors"
            >
              {Object.values(Language).map(l => <option key={l} value={l} className="bg-slate-900">{l}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block ml-2">Target Node</label>
            <select 
              value={config.language} 
              onChange={(e) => setConfig(p => ({ ...p, language: e.target.value as Language }))}
              className="w-full bg-black/40 text-[11px] font-black text-white p-4 rounded-2xl border border-cyan-500/20 outline-none uppercase appearance-none cursor-pointer hover:border-cyan-500/40 transition-colors"
            >
              {Object.values(Language).map(l => <option key={l} value={l} className="bg-slate-900">{l}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block ml-2">Competency Tier</label>
          <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/5">
            {Object.values(Difficulty).map(level => (
              <button
                key={level}
                onClick={() => setConfig(p => ({ ...p, difficulty: level }))}
                className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${config.difficulty === level ? 'bg-cyan-500 text-slate-950' : 'text-slate-600 hover:text-slate-400'}`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block ml-2">Neural Context Topic</label>
          <input 
             type="text"
             value={config.topic}
             onChange={(e) => setConfig(p => ({ ...p, topic: e.target.value }))}
             placeholder="Describe what you want to talk about..."
             className="w-full bg-black/40 p-4 rounded-2xl border border-white/5 outline-none text-xs font-bold text-white placeholder:text-slate-700 focus:border-cyan-500/30 transition-all"
          />
        </div>
      </div>

      <button
        onClick={() => onStart(config)}
        className="w-full py-6 bg-white hover:bg-cyan-400 text-slate-950 font-black rounded-[2.5rem] shadow-2xl transition-all active:scale-[0.98] uppercase tracking-[0.4em] text-[11px]"
      >
        Establish Connection
      </button>
    </div>
  );
};

export default SettingsPanel;
