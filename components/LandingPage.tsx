
import React, { useState } from 'react';
import { audioService } from '../services/audioService';

interface LandingPageProps {
  onStart: (name: string, room: string) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  const [muted, setMuted] = useState(false);
  const [name, setName] = useState("");
  const [room, setRoom] = useState("");

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !room) return;
    audioService.init();
    audioService.startBGM();
    onStart(name, room);
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    audioService.init(); 
    const newVal = !muted;
    setMuted(newVal);
    audioService.setEnabled(!newVal);
  };

  return (
    <div className="min-h-screen bg-[#f5f1e8] text-[#c0392b] flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden relative">
      
      {/* Background Decor with subtle sway/pulse */}
      <div className="absolute top-[10%] left-[5%] text-8xl opacity-10 animate-sway pointer-events-none">🎄</div>
      <div className="absolute bottom-[15%] right-[5%] text-8xl opacity-10 animate-sway-reverse pointer-events-none">🎁</div>
      <div className="absolute top-[20%] right-[10%] text-7xl opacity-5 animate-pulse-slow pointer-events-none">✨</div>

      {/* Mute Toggle */}
      <button 
        type="button"
        onClick={toggleMute}
        className="fixed top-8 right-8 z-[200] bg-white border-4 border-[#c0392b] px-6 py-3 rounded-2xl shadow-[6px_6px_0_#c0392b] hover:translate-y-1 hover:shadow-[3px_3px_0_#c0392b] active:translate-y-1.5 transition-all text-xl font-black uppercase tracking-tight"
      >
        {muted ? '🔇 Muted' : '🔊 Sound: ON'}
      </button>

      <div className="max-w-5xl space-y-12 relative z-10 animate-[fadeIn_1s_ease-out]">
        <div className="relative inline-block border-y-[12px] border-[#d4af37]/20 py-12 px-16 bg-white/5 backdrop-blur-sm rounded-3xl">
          <div className="absolute -top-10 -left-10 text-8xl animate-spin" style={{ animationDuration: '10s' }}>❄️</div>
          <div className="absolute -bottom-10 -right-10 text-8xl animate-spin" style={{ animationDuration: '10s' }}>❄️</div>
          
          <h1 className="text-6xl md:text-[8rem] font-black tracking-tighter uppercase leading-[0.85] pixel-text italic">
            <span className="text-[#1e5631] drop-shadow-[4px_4px_0_white]">Christmas</span>
            <br/>
            <span className="text-[#c0392b] drop-shadow-[4px_4px_0_white]">Trivia Night</span>
          </h1>
        </div>
        
        <form onSubmit={handleStart} className="space-y-6 max-w-md mx-auto bg-white/40 p-8 rounded-3xl border-4 border-[#d4af37]/30 shadow-xl backdrop-blur-md">
          <div className="space-y-4">
            <div className="text-left">
              <label className="block text-xs font-black uppercase tracking-widest mb-1 ml-2 text-[#1e5631]">Player Name</label>
              <input 
                required
                type="text" 
                placeholder="ENTER NAME..."
                value={name}
                onChange={(e) => setName(e.target.value.toUpperCase())}
                className="w-full bg-[#f5f1e8] border-4 border-[#1e5631] px-4 py-3 rounded-xl font-mono-retro text-2xl focus:outline-none focus:ring-4 focus:ring-[#d4af37]/50"
              />
            </div>
            <div className="text-left">
              <label className="block text-xs font-black uppercase tracking-widest mb-1 ml-2 text-[#1e5631]">Family Room Code</label>
              <input 
                required
                type="text" 
                placeholder="ROOM CODE..."
                value={room}
                onChange={(e) => setRoom(e.target.value.toUpperCase())}
                className="w-full bg-[#f5f1e8] border-4 border-[#1e5631] px-4 py-3 rounded-xl font-mono-retro text-2xl focus:outline-none focus:ring-4 focus:ring-[#d4af37]/50"
              />
            </div>
          </div>
          
          <div className="pt-4">
            <button 
              type="submit"
              onMouseEnter={() => audioService.hover()}
              className="group relative w-full py-8 bg-[#c0392b] text-white text-4xl font-black uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95 shadow-[0_12px_0_#8e241b] rounded-2xl overflow-hidden disabled:opacity-50"
            >
              PRESS START
              <div className="absolute top-0 left-0 w-full h-2 bg-white/20"></div>
            </button>
          </div>
        </form>
      </div>

      <div className="fixed bottom-10 w-full flex justify-center gap-16 text-[10px] md:text-[11px] font-black tracking-[0.5em] md:tracking-[0.7em] uppercase opacity-20 text-[#1e5631]">
        <span>BROADCAST SIGNAL: 100%</span>
        <span>EST. 1984 NORTH POLE</span>
        <span>MASTER SOPN EDITION</span>
      </div>
    </div>
  );
};

export default LandingPage;
