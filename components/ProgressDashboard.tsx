
import React from 'react';
import { DailyProgress, DailyGoals, UserStats } from '../types';

interface ProgressDashboardProps {
  progress: DailyProgress;
  goals: DailyGoals;
  stats: UserStats;
}

const ProgressDashboard: React.FC<ProgressDashboardProps> = ({ progress, goals, stats }) => {
  const calculatePercent = (current: number, target: number) => Math.min(100, Math.round((current / target) * 100));

  const metrics = [
    {
      label: 'Focus Time',
      current: progress.minutesPracticed,
      target: goals.practiceMinutes,
      unit: 'min',
      icon: 'fa-clock',
      color: 'blue',
      description: 'Active conversational practice'
    },
    {
      label: 'New Vocabulary',
      current: progress.wordsLearned,
      target: goals.newWords,
      unit: 'words',
      icon: 'fa-book-sparkles',
      color: 'indigo',
      description: 'Saved terms from sessions'
    },
    {
      label: 'Total Sessions',
      current: progress.sessionsCompleted,
      target: goals.sessions,
      unit: 'lessons',
      icon: 'fa-graduation-cap',
      color: 'emerald',
      description: 'Completed tutoring interactions'
    }
  ];

  return (
    <div className="p-8 h-full overflow-y-auto max-w-6xl mx-auto w-full animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-800 tracking-tight mb-2 italic uppercase">Daily Targets</h2>
          <p className="text-slate-500 font-medium">Your linguistic performance for <span className="text-blue-600 font-bold">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</span></p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white px-6 py-4 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center text-xl">
              <i className="fas fa-fire"></i>
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Streak</p>
              <p className="text-xl font-black text-slate-800">{stats.streak} Days</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        {metrics.map((m) => {
          const percent = calculatePercent(m.current, m.target);
          const isComplete = percent === 100;
          return (
            <div key={m.label} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/40 relative overflow-hidden group">
              <div className={`absolute top-0 right-0 p-8 opacity-5 text-6xl text-${m.color}-500 transform transition-transform group-hover:scale-125 group-hover:rotate-12`}>
                <i className={`fas ${m.icon}`}></i>
              </div>
              
              <div className="relative z-10">
                <div className={`w-10 h-10 bg-${m.color}-50 text-${m.color}-600 rounded-xl flex items-center justify-center mb-6 text-sm border border-${m.color}-100`}>
                  <i className={`fas ${m.icon}`}></i>
                </div>
                
                <h3 className="text-lg font-black text-slate-800 mb-1">{m.label}</h3>
                <p className="text-xs text-slate-400 mb-6 font-medium leading-relaxed">{m.description}</p>
                
                <div className="flex items-end justify-between mb-2">
                  <span className="text-3xl font-black text-slate-800">
                    {m.current}<span className="text-sm text-slate-300 font-bold ml-1">/ {m.target} {m.unit}</span>
                  </span>
                  <span className={`text-xs font-black ${isComplete ? 'text-emerald-500' : 'text-blue-500'}`}>{percent}%</span>
                </div>
                
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden mb-2 shadow-inner">
                  <div 
                    className={`h-full bg-gradient-to-r from-${m.color}-500 to-${m.color}-600 transition-all duration-1000 ease-out rounded-full shadow-lg`} 
                    style={{ width: `${percent}%` }}
                  />
                </div>
                
                {isComplete && (
                  <div className="flex items-center gap-1.5 text-emerald-500 text-[10px] font-black uppercase tracking-widest animate-in slide-in-from-left duration-500">
                    <i className="fas fa-check-circle"></i> Target Achieved
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Global Statistics Card */}
        <section className="bg-slate-900 rounded-[3.5rem] p-10 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-12 text-blue-500/10 text-[15rem] rotate-12 pointer-events-none">
            <i className="fas fa-chart-line"></i>
          </div>
          <div className="relative z-10">
            <h3 className="text-2xl font-black mb-8 flex items-center gap-3">
              <i className="fas fa-trophy text-blue-400"></i>
              Lifetime Impact
            </h3>
            <div className="grid grid-cols-2 gap-8">
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Total Practice</p>
                <p className="text-4xl font-black">{stats.totalMinutes}<span className="text-sm opacity-40 ml-1">mins</span></p>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Messages Sent</p>
                <p className="text-4xl font-black">{stats.totalMessages}</p>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Course Completion</p>
                <p className="text-4xl font-black">{stats.sessionsCompleted}<span className="text-sm opacity-40 ml-1">units</span></p>
              </div>
              <div className="flex items-center justify-center">
                <div className="w-20 h-20 bg-blue-600 rounded-full flex flex-col items-center justify-center border-4 border-blue-500/30 shadow-2xl">
                   <span className="text-xs font-black uppercase tracking-tighter">LVL</span>
                   <span className="text-2xl font-black">{Math.floor(stats.totalMinutes / 100) + 1}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Milestone Tracker */}
        <section className="bg-white rounded-[3.5rem] p-10 border border-slate-100 shadow-xl">
          <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-3">
            <i className="fas fa-flag-checkered text-indigo-500"></i>
            Upcoming Milestones
          </h3>
          <div className="space-y-6">
            <div className="flex items-center gap-6 p-4 hover:bg-slate-50 rounded-[2rem] transition-all group cursor-default">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-[1.5rem] flex items-center justify-center text-xl shadow-sm border border-blue-100">
                <i className="fas fa-medal"></i>
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <h4 className="font-black text-slate-800 text-sm">Century Speaker</h4>
                  <span className="text-[10px] font-bold text-slate-400">90/100m</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[90%]" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 p-4 hover:bg-slate-50 rounded-[2rem] transition-all group cursor-default opacity-60">
              <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-[1.5rem] flex items-center justify-center text-xl shadow-sm border border-indigo-100">
                <i className="fas fa-book-open-reader"></i>
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <h4 className="font-black text-slate-800 text-sm">Polyglot Initiate</h4>
                  <span className="text-[10px] font-bold text-slate-400">12/50 words</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 w-[24%]" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 p-4 hover:bg-slate-50 rounded-[2rem] transition-all group cursor-default opacity-40">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-[1.5rem] flex items-center justify-center text-xl shadow-sm border border-emerald-100">
                <i className="fas fa-bolt-lightning"></i>
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <h4 className="font-black text-slate-800 text-sm">Perfect Week</h4>
                  <span className="text-[10px] font-bold text-slate-400">3/7 days</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[42%]" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProgressDashboard;
