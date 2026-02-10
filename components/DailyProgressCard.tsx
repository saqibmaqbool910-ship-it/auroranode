
import React from 'react';
import { DailyProgress, DailyGoals } from '../types';

interface DailyProgressCardProps {
  progress: DailyProgress;
  goals: DailyGoals;
}

const DailyProgressCard: React.FC<DailyProgressCardProps> = ({ progress, goals }) => {
  const calculatePercent = (current: number, target: number) => Math.min(100, Math.round((current / target) * 100));

  const minPercent = calculatePercent(progress.minutesPracticed, goals.practiceMinutes);
  const wordPercent = calculatePercent(progress.wordsLearned, goals.newWords);
  const sessionPercent = calculatePercent(progress.sessionsCompleted, goals.sessions);

  return (
    <div className="bg-slate-50 rounded-[2rem] p-6 border border-slate-100 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Daily Target</h3>
        <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-[9px] font-black rounded-md">TODAY</span>
      </div>

      <div className="space-y-5">
        {/* Minutes Progress */}
        <div className="space-y-2">
          <div className="flex justify-between items-end">
            <span className="text-xs font-bold text-slate-700">Practice Time</span>
            <span className="text-[10px] font-black text-slate-400 uppercase">{progress.minutesPracticed}/{goals.practiceMinutes}m</span>
          </div>
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-500 transition-all duration-1000 ease-out rounded-full" 
              style={{ width: `${minPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Vocabulary Progress */}
        <div className="space-y-2">
          <div className="flex justify-between items-end">
            <span className="text-xs font-bold text-slate-700">New Words</span>
            <span className="text-[10px] font-black text-slate-400 uppercase">{progress.wordsLearned}/{goals.newWords}</span>
          </div>
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-500 transition-all duration-1000 ease-out rounded-full" 
              style={{ width: `${wordPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Session Progress */}
        <div className="space-y-2">
          <div className="flex justify-between items-end">
            <span className="text-xs font-bold text-slate-700">Sessions</span>
            <span className="text-[10px] font-black text-slate-400 uppercase">{progress.sessionsCompleted}/{goals.sessions}</span>
          </div>
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 transition-all duration-1000 ease-out rounded-full" 
              style={{ width: `${sessionPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      {minPercent === 100 && wordPercent === 100 && sessionPercent === 100 && (
        <div className="mt-6 p-3 bg-blue-600 rounded-2xl text-center animate-in zoom-in duration-500">
          <p className="text-white text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2">
            <i className="fas fa-crown"></i> Goal Achieved!
          </p>
        </div>
      )}
    </div>
  );
};

export default DailyProgressCard;
