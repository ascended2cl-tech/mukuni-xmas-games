
import React from 'react';

export type NickMood = 'idle' | 'happy' | 'sad' | 'talking';

interface NickDigitalProps {
  mood: NickMood;
}

const NickDigital: React.FC<NickDigitalProps> = ({ mood }) => {
  return (
    <div className="relative w-24 h-24 md:w-32 md:h-32 flex items-center justify-center">
      {/* Nick's CRT Head */}
      <div className={`
        relative w-20 h-20 md:w-28 md:h-28 bg-[#1a1a1a] rounded-2xl border-4 border-[#d4af37]/40 overflow-hidden 
        shadow-[0_0_20px_rgba(212,175,55,0.2)] 
        ${mood === 'happy' ? 'animate-bounce' : mood === 'talking' ? 'scale-[1.05]' : ''}
      `}>
        {/* Face Screen */}
        <div className={`absolute inset-1 bg-[#0a0a0a] rounded-xl flex flex-col items-center justify-center transition-all duration-300`}>
          {/* Eyes */}
          <div className="flex gap-4 md:gap-6 mb-2">
            <div className={`w-3 h-3 md:w-4 md:h-4 bg-[#00f3ff] rounded-full shadow-[0_0_10px_#00f3ff] 
              ${mood === 'happy' ? 'h-1 translate-y-2' : mood === 'sad' ? 'opacity-50' : 'animate-pulse'}`} />
            <div className={`w-3 h-3 md:w-4 md:h-4 bg-[#00f3ff] rounded-full shadow-[0_0_10px_#00f3ff] 
              ${mood === 'happy' ? 'h-1 translate-y-2' : mood === 'sad' ? 'opacity-50' : 'animate-pulse'}`} />
          </div>

          {/* Mouth */}
          <div className={`
            w-8 md:w-12 h-1 bg-[#00f3ff] shadow-[0_0_8px_#00f3ff] rounded-full
            ${mood === 'talking' ? 'animate-[mouthMove_0.2s_infinite]' : mood === 'happy' ? 'w-10 md:w-14 h-4 rounded-b-full border-b-4 border-[#00f3ff] bg-transparent' : mood === 'sad' ? 'w-6 opacity-40' : ''}
          `} />
          
          {/* Scanlines on Face */}
          <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.2)_50%)] bg-[length:100%_2px]" />
        </div>
      </div>

      {/* Antennae */}
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-0.5 h-6 bg-[#d4af37] shadow-[0_0_5px_gold]">
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#c0392b] rounded-full animate-ping" />
      </div>

      <style>{`
        @keyframes mouthMove {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(4); }
        }
      `}</style>
    </div>
  );
};

export default NickDigital;
