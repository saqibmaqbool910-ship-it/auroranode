
import React, { useState } from 'react';
import { UserProfile } from '../types';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
  email: string;
}

const INTERESTS = ['Technology', 'Art', 'Business', 'Travel', 'Anime', 'Cooking', 'Music', 'Fitness', 'Science', 'Gaming'];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete, email }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [manualInterest, setManualInterest] = useState('');

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev => prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]);
  };

  const handleFinish = () => {
    const finalInterests = [...selectedInterests];
    if (manualInterest) finalInterests.push(manualInterest);
    
    // Fix: Provided missing mandatory UserProfile properties 'traits' and 'learningGoals'
    onComplete({
      name,
      email,
      interests: finalInterests,
      level: 1,
      joinedAt: Date.now(),
      traits: [],
      learningGoals: []
    });
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[#020617] text-white">
      <div className="w-full max-w-xl z-10 animate-in fade-in zoom-in-95 duration-700">
        <div className="text-center mb-10">
          <div className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.5em] mb-4">Neural Profile Creation - Step {step}/2</div>
        </div>

        <div className="bg-[#09090b] border border-white/5 rounded-[3rem] p-10 shadow-2xl">
          {step === 1 ? (
            <div className="animate-in slide-in-from-right duration-500">
              <h2 className="text-3xl font-black mb-2 uppercase tracking-tight italic">Who are you?</h2>
              <p className="text-slate-500 text-sm mb-8">Aqua needs your identifier to personalize the link.</p>
              
              <input 
                type="text" 
                placeholder="Enter your name..."
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-lg font-black text-white outline-none focus:border-cyan-500/50 transition-all placeholder:text-slate-800"
              />

              <button 
                disabled={!name.trim()}
                onClick={() => setStep(2)}
                className="w-full py-5 bg-white text-slate-950 font-black rounded-2xl mt-8 uppercase tracking-[0.4em] text-[10px] hover:bg-cyan-400 transition-all disabled:opacity-30"
              >
                Next Step
              </button>
            </div>
          ) : (
            <div className="animate-in slide-in-from-right duration-500">
              <h2 className="text-3xl font-black mb-2 uppercase tracking-tight italic">What drives you?</h2>
              <p className="text-slate-500 text-sm mb-8">Interests allow for contextual linguistic mastery.</p>
              
              <div className="flex flex-wrap gap-2 mb-8">
                {INTERESTS.map(interest => (
                  <button 
                    key={interest}
                    onClick={() => toggleInterest(interest)}
                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${selectedInterests.includes(interest) ? 'bg-cyan-500 border-cyan-500 text-slate-950' : 'bg-white/5 border-white/5 text-slate-500 hover:border-white/10'}`}
                  >
                    {interest}
                  </button>
                ))}
              </div>

              <div className="space-y-2 mb-10">
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block ml-2">Other Neural Interest</label>
                <input 
                  type="text" 
                  placeholder="Type anything else..."
                  value={manualInterest}
                  onChange={e => setManualInterest(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-xs font-bold text-white outline-none focus:border-cyan-500/50 transition-all placeholder:text-slate-800"
                />
              </div>

              <div className="flex gap-4">
                <button onClick={() => setStep(1)} className="flex-1 py-5 bg-white/5 text-slate-500 font-black rounded-2xl uppercase tracking-[0.2em] text-[10px] hover:text-white transition-all">Back</button>
                <button onClick={handleFinish} className="flex-2 py-5 bg-white text-slate-950 font-black rounded-2xl uppercase tracking-[0.4em] text-[10px] hover:bg-cyan-400 transition-all">Complete Profile</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
