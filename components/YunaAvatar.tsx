
import React, { useEffect, useState } from 'react';

interface YunaAvatarProps {
  isSpeaking: boolean;
  isListening: boolean;
}

const YunaAvatar: React.FC<YunaAvatarProps> = ({ isSpeaking, isListening }) => {
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 4000);
    return () => clearInterval(blinkInterval);
  }, []);

  return (
    <div className="relative w-64 h-64 md:w-80 md:h-80 mx-auto pointer-events-none group">
      {/* Background Glow */}
      <div className={`absolute inset-0 bg-cyan-500/20 rounded-full blur-[80px] transition-all duration-1000 ${isSpeaking ? 'scale-125 opacity-100' : 'opacity-40'}`}></div>
      
      <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-[0_0_20px_rgba(56,189,248,0.3)]">
        {/* Hair Back */}
        <path d="M100,200 Q100,100 200,80 Q300,100 300,200 L320,350 Q200,380 80,350 Z" fill="#2c1e4a" />
        
        {/* Face */}
        <path d="M140,180 Q140,320 200,340 Q260,320 260,180 Q260,80 200,80 Q140,80 140,180" fill="#fff1f1" />
        
        {/* Eyes */}
        <g transform="translate(170, 190)">
          <ellipse cx="0" cy="0" rx="12" ry={blink ? 1 : 18} fill="#4f46e5" />
          <circle cx="2" cy="-4" r="4" fill="white" opacity="0.8" />
        </g>
        <g transform="translate(230, 190)">
          <ellipse cx="0" cy="0" rx="12" ry={blink ? 1 : 18} fill="#4f46e5" />
          <circle cx="2" cy="-4" r="4" fill="white" opacity="0.8" />
        </g>
        
        {/* Mouth */}
        <path 
          d={isSpeaking ? "M185,260 Q200,290 215,260" : "M190,265 Q200,270 210,265"} 
          fill="none" 
          stroke="#f472b6" 
          strokeWidth="3" 
          strokeLinecap="round"
          className="transition-all duration-100"
        />
        
        {/* Hair Front / Bangs */}
        <path d="M140,160 Q140,80 200,70 Q260,80 260,160 L280,240 Q200,150 120,240 Z" fill="#4c1d95" />
        <path d="M180,75 Q200,130 220,75" fill="none" stroke="#6d28d9" strokeWidth="2" opacity="0.5" />
        
        {/* Blushes */}
        <circle cx="160" cy="230" r="10" fill="#fbcfe8" opacity="0.4" />
        <circle cx="240" cy="230" r="10" fill="#fbcfe8" opacity="0.4" />
      </svg>

      {/* Status Rings */}
      <div className={`absolute inset-0 border-2 rounded-full transition-all duration-500 ${isListening ? 'border-cyan-400 scale-110 opacity-100' : 'border-white/5 opacity-0'}`}></div>
      <div className={`absolute inset-[-10px] border border-dashed rounded-full animate-[spin_10s_linear_infinite] ${isListening ? 'border-cyan-400/30' : 'border-transparent'}`}></div>
    </div>
  );
};

export default YunaAvatar;
