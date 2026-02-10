
import React from 'react';
import { ShadowSummary } from '../types';

interface ShadowReturnReportProps {
  report: ShadowSummary;
  onClose: () => void;
}

const ShadowReturnReport: React.FC<ShadowReturnReportProps> = ({ report, onClose }) => {
  const userEntries = report.entries.filter(e => e.role === 'user');
  const mistakes = report.entries.filter(e => e.mistake);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-2xl flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-500">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[3.5rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-700">
        
        {/* Header with animated gradient */}
        <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 text-white">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                <i className="fas fa-ghost text-xl"></i>
              </div>
              <h2 className="text-3xl font-black tracking-tighter uppercase italic">Focus Mode Analysis</h2>
            </div>
            <p className="text-blue-100 text-xs font-black opacity-80 uppercase tracking-[0.2em]">
              Post-Session Linguistic Breakdown • {new Date(report.timestamp).toLocaleTimeString()}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="w-14 h-14 rounded-[1.5rem] bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all group active:scale-90"
          >
            <i className="fas fa-times text-xl group-hover:rotate-90 transition-transform"></i>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-10 space-y-12">
          
          {/* Dashboard Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 group hover:border-blue-200 transition-colors">
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                <i className="fas fa-clock text-blue-500"></i> Active Time
              </p>
              <p className="text-3xl font-black text-slate-800">
                {Math.floor(report.durationSeconds / 60)}<span className="text-sm opacity-40 ml-1">m</span> {report.durationSeconds % 60}<span className="text-sm opacity-40 ml-1">s</span>
              </p>
            </div>
            <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 group hover:border-indigo-200 transition-colors">
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                <i className="fas fa-comments text-indigo-500"></i> Exchanges
              </p>
              <p className="text-3xl font-black text-slate-800">{userEntries.length}</p>
            </div>
            <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 group hover:border-red-200 transition-colors">
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                <i className="fas fa-bolt text-red-500"></i> Accuracy
              </p>
              <p className={`text-3xl font-black ${mistakes.length === 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                {userEntries.length > 0 ? Math.round(((userEntries.length - mistakes.length) / userEntries.length) * 100) : 100}%
              </p>
            </div>
          </div>

          {/* Detailed Mistakes Breakdown */}
          <section>
            <div className="flex items-end justify-between mb-8 border-b border-slate-100 pb-4">
               <div>
                  <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                    <i className="fas fa-spell-check text-red-500"></i>
                    Linguistic Corrections
                  </h3>
                  <p className="text-sm text-slate-400 font-medium">Refinement opportunities identified during background practice.</p>
               </div>
               <span className="px-4 py-1.5 bg-red-50 text-red-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                 {mistakes.length} Detected
               </span>
            </div>

            {mistakes.length === 0 ? (
              <div className="bg-emerald-50/50 p-12 rounded-[3rem] border border-emerald-100 text-center">
                <div className="w-16 h-16 bg-white rounded-full shadow-xl flex items-center justify-center mx-auto mb-6 text-emerald-500 text-2xl animate-bounce">
                  <i className="fas fa-star"></i>
                </div>
                <h4 className="text-emerald-800 font-black text-lg mb-2">Flawless Background Performance</h4>
                <p className="text-emerald-600 text-sm max-w-sm mx-auto">Your conversational accuracy remained consistent even without visual aids. Impressive work!</p>
              </div>
            ) : (
              <div className="grid gap-6">
                {mistakes.map((entry, idx) => (
                  <div key={idx} className="group relative bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-300">
                    <div className="flex flex-col md:flex-row gap-8">
                      {/* Comparison Side */}
                      <div className="flex-1 space-y-4">
                        <div>
                          <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-2">Original Context</p>
                          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
                             <p className="text-slate-400 line-through italic text-sm font-medium leading-relaxed">"{entry.mistake?.original}"</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest mb-2">Corrected Input</p>
                          <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100/50">
                             <p className="text-slate-800 font-black text-lg leading-relaxed">"{entry.mistake?.correction}"</p>
                          </div>
                        </div>
                      </div>

                      {/* Explanation Side */}
                      <div className="flex-1 border-t md:border-t-0 md:border-l border-slate-100 md:pl-8 pt-6 md:pt-0">
                        {entry.mistake?.ruleName && (
                          <div className="mb-4">
                            <span className="px-3 py-1 bg-indigo-600 text-white text-[9px] font-black uppercase tracking-widest rounded-lg shadow-lg shadow-indigo-100">
                              <i className="fas fa-book-bookmark mr-2"></i> {entry.mistake.ruleName}
                            </span>
                          </div>
                        )}
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">The Insight</p>
                        <p className="text-slate-600 text-sm leading-relaxed font-medium bg-slate-50/50 p-4 rounded-2xl italic border border-slate-100">
                          {entry.mistake?.explanation}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Intelligence Insight Card */}
          <section className="bg-slate-900 p-12 rounded-[3.5rem] text-white relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-12 text-blue-500/10 text-[12rem] rotate-12 transition-transform duration-1000 group-hover:rotate-45 group-hover:scale-125">
               <i className="fas fa-brain"></i>
             </div>
             <div className="relative z-10 max-w-2xl">
               <div className="flex items-center gap-4 mb-6">
                 <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-xl shadow-2xl shadow-blue-500/30">
                   <i className="fas fa-shield-halved"></i>
                 </div>
                 <h4 className="text-2xl font-black tracking-tight">Post-Shadow Evaluation</h4>
               </div>
               <p className="text-slate-400 text-lg leading-relaxed mb-8">
                 Practicing in Shadow Mode triggers <strong>Automatic Processing</strong>. By focusing purely on sound without the visual crutch of text, you've strengthened your neural pathways for listening comprehension.
               </p>
               <div className="flex flex-wrap gap-4">
                  <div className="px-6 py-3 bg-white/5 rounded-2xl text-[10px] font-black border border-white/10 uppercase tracking-widest backdrop-blur-sm">
                    Retention: <span className="text-blue-400">+18% High</span>
                  </div>
                  <div className="px-6 py-3 bg-white/5 rounded-2xl text-[10px] font-black border border-white/10 uppercase tracking-widest backdrop-blur-sm">
                    Cognitive Load: <span className="text-indigo-400">Optimal</span>
                  </div>
               </div>
             </div>
          </section>
        </div>

        {/* Footer */}
        <div className="p-10 bg-slate-50 border-t border-slate-100 flex gap-4">
          <button 
            onClick={onClose}
            className="flex-1 py-5 bg-slate-900 hover:bg-black text-white font-black rounded-3xl transition-all shadow-xl shadow-slate-200 uppercase tracking-widest text-sm flex items-center justify-center gap-3 active:scale-[0.98]"
          >
            <i className="fas fa-arrow-left text-xs"></i>
            Continue to Sessions
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShadowReturnReport;
