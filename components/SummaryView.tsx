
import React from 'react';
import { SessionSummary, TranscriptionEntry } from '../types';

interface SummaryViewProps {
  summary: SessionSummary;
  history: TranscriptionEntry[];
  onDismiss: () => void;
}

const SummaryView: React.FC<SummaryViewProps> = ({ summary, history, onDismiss }) => {
  const mistakes = history.filter(e => e.mistake);

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-white animate-in slide-in-from-bottom-8 duration-500">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-4xl font-black text-slate-800 tracking-tight mb-2">After Action Report</h2>
            <p className="text-slate-500 font-medium uppercase tracking-widest text-xs">
              {summary.language} Practice Session • {new Date(summary.startTime).toLocaleDateString()}
            </p>
          </div>
          <button onClick={onDismiss} className="px-6 py-3 bg-slate-100 hover:bg-slate-200 rounded-2xl text-slate-600 font-bold text-sm transition-all">
            DONE
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-blue-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-blue-200">
            <p className="text-blue-100 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Duration</p>
            <p className="text-4xl font-black">{Math.floor(summary.durationSeconds / 60)}m {summary.durationSeconds % 60}s</p>
          </div>
          <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-200">
            <p className="text-indigo-100 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Interaction</p>
            <p className="text-4xl font-black">{summary.messageCount} <span className="text-lg opacity-60">Lines</span></p>
          </div>
          <div className="bg-red-500 p-8 rounded-[2.5rem] text-white shadow-xl shadow-red-200">
            <p className="text-red-100 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Mistakes Found</p>
            <p className="text-4xl font-black">{summary.mistakesCount}</p>
          </div>
        </div>

        {/* Mistake Deep Dive */}
        <section className="mb-12">
          <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-3">
            <i className="fas fa-microscope text-red-500"></i>
            Mistake Deep Dive
          </h3>
          
          {mistakes.length === 0 ? (
            <div className="bg-green-50 p-12 rounded-[2rem] border border-green-100 text-center">
              <div className="text-green-500 text-3xl mb-4"><i className="fas fa-award"></i></div>
              <p className="text-green-700 font-bold">Flawless execution! No mistakes detected this session.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {mistakes.map((entry, idx) => (
                <div key={idx} className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 flex flex-col md:flex-row gap-6">
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-2">The Error</p>
                    <p className="text-lg font-medium text-slate-400 line-through">"{entry.mistake?.original}"</p>
                    <p className="text-xl font-black text-slate-800 mt-1">"{entry.mistake?.correction}"</p>
                  </div>
                  <div className="flex-1 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">The Explanation</p>
                    <p className="text-slate-600 text-sm italic">"{entry.mistake?.explanation}"</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Language Journey */}
        <section className="bg-slate-900 p-12 rounded-[3rem] text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-12 text-blue-500/10 text-[10rem] rotate-12 pointer-events-none">
            <i className="fas fa-chart-line"></i>
          </div>
          <h3 className="text-2xl font-black mb-4 relative z-10">Mentor Insights</h3>
          <p className="text-slate-400 text-lg leading-relaxed max-w-2xl relative z-10">
            You're becoming more natural in your {summary.language} delivery. 
            Focusing on "{summary.topic}" today helped strengthen your contextual vocabulary. 
            Try an <strong>Advanced</strong> session tomorrow to challenge your grammar.
          </p>
          <div className="mt-8 flex gap-4 relative z-10">
             <div className="px-4 py-2 bg-white/10 rounded-full text-xs font-bold border border-white/10">Fluency Rank: Silver III</div>
             <div className="px-4 py-2 bg-white/10 rounded-full text-xs font-bold border border-white/10">Vocabulary +12%</div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SummaryView;
