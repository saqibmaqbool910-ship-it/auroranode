
import React, { useState } from 'react';

interface AuthPortalProps {
  onLogin: (email: string) => void;
  onSignUp: (email: string) => void;
}

const AuthPortal: React.FC<AuthPortalProps> = ({ onLogin, onSignUp }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    // Simulate database lookup
    const users = JSON.parse(localStorage.getItem('aqualink_registered_users') || '[]');
    const userExists = users.includes(email.toLowerCase());

    setTimeout(() => {
      if (isSignUp) {
        if (userExists) {
          setError("This neural link already exists. Please login instead.");
          setIsLoading(false);
        } else {
          users.push(email.toLowerCase());
          localStorage.setItem('aqualink_registered_users', JSON.stringify(users));
          onSignUp(email);
        }
      } else {
        if (!userExists) {
          setError("No neural record found for this identifier.");
          setIsLoading(false);
        } else {
          onLogin(email);
        }
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[#020617] relative">
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-[120px] animate-pulse delay-1000"></div>
      </div>

      <div className="w-full max-w-md z-10 animate-in fade-in zoom-in-95 duration-700">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-indigo-600 rounded-3xl flex items-center justify-center text-white text-3xl shadow-2xl mx-auto mb-6">
            <i className="fas fa-atom animate-spin-slow"></i>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
            Aqua<span className="text-cyan-400">Link</span>
          </h1>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.4em] mt-2">Neural Linguistic Portal</p>
        </div>

        <div className="bg-[#09090b]/80 backdrop-blur-xl border border-white/5 rounded-[2.5rem] p-8 md:p-10 shadow-2xl relative overflow-hidden">
          <div className="flex bg-white/5 p-1 rounded-2xl mb-8 border border-white/5">
            <button onClick={() => {setIsSignUp(false); setError(null);}} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!isSignUp ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' : 'text-slate-500 hover:text-white'}`}>Login</button>
            <button onClick={() => {setIsSignUp(true); setError(null);}} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isSignUp ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20' : 'text-slate-500 hover:text-white'}`}>Signup</button>
          </div>

          <form onSubmit={handleAuth} className="space-y-5">
            <div>
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block ml-2 mb-2">Neural Identifier (Email)</label>
              <input 
                type="email" 
                required 
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="commander@neural.link"
                className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-xs font-bold text-white outline-none focus:border-cyan-500/50 transition-all placeholder:text-slate-700"
              />
            </div>
            <div>
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block ml-2 mb-2">Security Key (Password)</label>
              <input 
                type="password" 
                required 
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-xs font-bold text-white outline-none focus:border-cyan-500/50 transition-all placeholder:text-slate-700"
              />
            </div>

            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl animate-in slide-in-from-top-2">
                <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest leading-relaxed">{error}</p>
              </div>
            )}

            <button 
              disabled={isLoading}
              className="w-full py-5 bg-white hover:bg-cyan-400 text-slate-950 font-black rounded-2xl shadow-xl transition-all uppercase tracking-[0.4em] text-[10px] flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin"></div>
              ) : (
                <>{isSignUp ? 'Initialize Link' : 'Secure Connection'}</>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AuthPortal;
