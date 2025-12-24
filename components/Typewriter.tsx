
import React, { useState, useEffect, useRef } from 'react';
import { audioService } from '../services/audioService';

interface TypewriterProps {
  text: string;
  speed?: number;
  delay?: number;
  className?: string;
  onComplete?: () => void;
  showCursor?: boolean;
}

const Typewriter: React.FC<TypewriterProps> = ({ 
  text, 
  speed = 40, 
  delay = 0, 
  className = "", 
  onComplete,
  showCursor = true
}) => {
  const [displayedText, setDisplayedText] = useState("");
  const [isStarted, setIsStarted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const startTimer = setTimeout(() => {
      setIsStarted(true);
    }, delay);
    return () => clearTimeout(startTimer);
  }, [delay, text]);

  useEffect(() => {
    if (!isStarted) return;
    
    setDisplayedText("");
    let currentIdx = 0;

    const tick = () => {
      if (currentIdx < text.length) {
        setDisplayedText(text.substring(0, currentIdx + 1));
        audioService.typeClick();
        currentIdx++;
        const nextSpeed = speed + (Math.random() * speed * 0.2);
        timerRef.current = setTimeout(tick, nextSpeed);
      } else {
        if (onComplete) onComplete();
      }
    };

    tick();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [text, speed, isStarted, onComplete]);

  return (
    <span className={className}>
      {displayedText}
      {showCursor && isStarted && (
        <span className="inline-block w-2 md:w-3 h-5 md:h-7 bg-[#d4af37] ml-1 animate-[blink_0.8s_infinite] align-middle" />
      )}
      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </span>
  );
};

export default Typewriter;
