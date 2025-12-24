
import React, { useEffect, useRef, useState } from 'react';
import { audioService } from '../services/audioService';
import { gsap } from 'gsap';

const TransitionOverlay: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [msg, setMsg] = useState("WARMING UP TUBES...");

  useEffect(() => {
    audioService.init();
    audioService.powerOn();
    audioService.startHum(); // Fitting in the hum sound effect here
    
    const tl = gsap.timeline({
      onComplete: () => {
        onComplete();
      }
    });

    // Initial Flash and Hum
    tl.to(containerRef.current, { backgroundColor: "#080808", duration: 0.1 });
    
    // Status messages
    setTimeout(() => setMsg("SYNCING SATELLITE..."), 500);
    setTimeout(() => setMsg("NORTH POLE LINK ESTABLISHED"), 1200);

    // Compression and Expansion "Warm up"
    tl.fromTo(containerRef.current, 
      { scaleY: 0.001, scaleX: 0, opacity: 0 },
      { scaleY: 0.001, scaleX: 1, opacity: 1, duration: 0.5, ease: "power2.inOut" }
    );
    tl.to(containerRef.current, { scaleY: 1, duration: 0.8, ease: "expo.out" });

    tl.to(textRef.current, { opacity: 1, duration: 0.5 }, "-=1.0");
    tl.to(textRef.current, { opacity: 0, duration: 0.3, delay: 1.0 });

    tl.to(containerRef.current, { opacity: 0, duration: 0.5 });

  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none overflow-hidden bg-black flex items-center justify-center">
      <div 
        ref={containerRef}
        className="absolute inset-0 bg-[#0a0a0a] flex items-center justify-center border-y-2 border-white/20"
      >
        <div ref={textRef} className="opacity-0 flex flex-col items-center gap-4">
          <div className="text-[#d4af37] text-4xl font-black pixel-text tracking-widest animate-pulse">
            {msg}
          </div>
          <div className="w-64 h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-[#d4af37] animate-[load_2s_linear]"></div>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes load {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default TransitionOverlay;
