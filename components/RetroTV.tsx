
import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { audioService } from '../services/audioService';

interface RetroTVProps {
  children: React.ReactNode;
  isReward?: boolean;
}

const RetroTV: React.FC<RetroTVProps> = ({ children, isReward }) => {
  const [glitching, setGlitching] = useState(false);
  const [flickering, setFlickering] = useState(false);
  const santaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let glitchTimer: ReturnType<typeof setTimeout>;
    let flickerTimer: ReturnType<typeof setTimeout>;

    const triggerGlitch = () => {
      setGlitching(true);
      setTimeout(() => setGlitching(false), 80);
      glitchTimer = setTimeout(triggerGlitch, 8000 + Math.random() * 10000);
    };

    const triggerFlicker = () => {
      setFlickering(true);
      setTimeout(() => setFlickering(false), 120 + Math.random() * 200);
      flickerTimer = setTimeout(triggerFlicker, 4000 + Math.random() * 5000);
    };

    glitchTimer = setTimeout(triggerGlitch, 3000);
    flickerTimer = setTimeout(triggerFlicker, 1000);

    if (santaRef.current) {
      const radiusX = window.innerWidth * 0.45;
      const radiusY = window.innerHeight * 0.35;
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const flightPath = { angle: 0 };
      
      gsap.to(flightPath, {
        angle: Math.PI * 2,
        duration: 30,
        repeat: -1,
        ease: "none",
        onUpdate: () => {
          const x = centerX + Math.cos(flightPath.angle) * radiusX;
          const y = centerY + Math.sin(flightPath.angle) * radiusY;
          const rotation = (flightPath.angle + Math.PI / 2) * (180 / Math.PI);
          gsap.set(santaRef.current, {
            x: x - 50,
            y: y - 25,
            rotation: rotation,
            scale: 0.7 + Math.sin(flightPath.angle) * 0.1
          });
          const currentAngleDeg = (flightPath.angle * 180 / Math.PI) % 360;
          if (Math.abs(currentAngleDeg - 90) < 0.5 || Math.abs(currentAngleDeg - 270) < 0.5) {
            audioService.hoHoHo();
          }
        }
      });
    }

    return () => {
      clearTimeout(glitchTimer);
      clearTimeout(flickerTimer);
    };
  }, []);

  return (
    <div className="relative w-full h-full max-w-6xl mx-auto p-0 md:p-6 select-none flex items-center justify-center">
      {/* Background Santa */}
      <div ref={santaRef} className="santa-sleigh opacity-20 blur-[2px] hidden md:block">🎅🛷</div>

      <div className="w-full h-[95vh] md:h-auto bg-[#f5f1e8] p-2 md:p-14 rounded-xl md:rounded-[4.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.4),inset_0_-12px_0_rgba(0,0,0,0.1)] relative border-2 md:border-4 border-[#d4af37]/40">
        
        {/* Rotating Jingle Bells around the frame */}
        <div className="absolute top-4 left-4 text-4xl animate-jingle">🔔</div>
        <div className="absolute top-4 right-4 text-4xl animate-jingle">🔔</div>
        <div className="absolute bottom-4 left-4 text-4xl animate-jingle">🔔</div>
        <div className="absolute bottom-4 right-4 text-4xl animate-jingle">🔔</div>

        <div className="w-full h-full bg-[#1a1a1a] p-1 md:p-6 rounded-lg md:rounded-[3.8rem] shadow-[inset_0_8px_20px_rgba(0,0,0,0.8)]">
          <div className="relative w-full h-full bg-[#080808] rounded-md md:rounded-[3.2rem] overflow-hidden">
            
            {/* Drifting Snowflakes */}
            {[...Array(15)].map((_, i) => (
              <div key={i} className="snowflake text-white/40" style={{ 
                left: `${Math.random() * 100}%`, 
                animationDuration: `${Math.random() * 8 + 4}s`, 
                animationDelay: `${Math.random() * 10}s`, 
                fontSize: `${Math.random() * 12 + 6}px` 
              }}>❄</div>
            ))}

            {isReward && (
              <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center pointer-events-none bg-black/60 backdrop-blur-md animate-[fadeIn_1s_ease]">
                <div className="relative flex flex-col items-center">
                  <div className="absolute inset-0 bg-[#d4af37] blur-3xl opacity-30 animate-pulse"></div>
                  {/* Styled Ferrero Rocher-like visual */}
                  <div className="rocher-glow relative z-10 flex flex-col items-center">
                    <div className="w-32 h-32 md:w-64 md:h-64 bg-gradient-to-br from-[#d4af37] via-[#f1c40f] to-[#b8860b] rounded-full shadow-[0_0_50px_rgba(212,175,55,0.8)] flex items-center justify-center border-4 border-white/20">
                      <span className="text-4xl md:text-8xl">🍬</span>
                    </div>
                    <div className="w-24 h-8 md:w-48 md:h-12 bg-[#8b4513] rounded-t-full mt-[-10px] shadow-lg"></div>
                  </div>
                  <div className="mt-10 px-8 py-4 bg-[#c0392b] text-white border-4 border-[#d4af37] shadow-2xl rounded-2xl pixel-text text-xl md:text-4xl animate-bounce text-center">
                    🏆 YOU WIN A FERRERO ROCHER! 🏆
                  </div>
                  <p className="mt-4 text-white/60 font-mono-retro text-lg">ENJOY THE GOLDEN MOMENT</p>
                </div>
              </div>
            )}

            <div className={`relative w-full h-full flex flex-col items-center justify-center p-2 md:p-8 transition-all ${glitching ? 'brightness-125 translate-x-1 blur-[0.5px]' : ''}`}>
              <div className="absolute inset-0 pointer-events-none z-50 screen-curvature"></div>
              <div className="absolute inset-0 pointer-events-none z-40 opacity-[0.06] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.2)_50%),linear-gradient(90deg,rgba(255,0,0,0.04),rgba(0,255,0,0.02),rgba(0,255,0,0.04))] bg-[length:100%_4px,4px_100%]"></div>
              <div className={`absolute inset-0 pointer-events-none z-30 opacity-[0.02] mix-blend-screen bg-gray-400 ${flickering ? 'animate-crt-flicker' : 'hidden'}`}></div>
              <div className="relative z-10 w-full h-full font-mono-retro text-white">
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RetroTV;
