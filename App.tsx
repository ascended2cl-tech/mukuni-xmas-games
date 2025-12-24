
import React, { useState, useCallback } from 'react';
import LandingPage from './components/LandingPage';
import CRTGame from './components/CRTGame';
import TransitionOverlay from './components/TransitionOverlay';
import { AppPhase } from './types';

const App: React.FC = () => {
  const [phase, setPhase] = useState<AppPhase>('landing');
  const [userName, setUserName] = useState("");
  const [roomCode, setRoomCode] = useState("");

  const startTransition = useCallback((name: string, room: string) => {
    setUserName(name);
    setRoomCode(room);
    setPhase('transition');
  }, []);

  const finishTransition = useCallback(() => {
    setPhase('game');
  }, []);

  const handleExit = useCallback(() => {
    setPhase('landing');
  }, []);

  return (
    <div className="relative overflow-hidden bg-black min-h-screen">
      {phase === 'landing' && (
        <LandingPage onStart={startTransition} />
      )}
      
      {phase === 'transition' && (
        <TransitionOverlay onComplete={finishTransition} />
      )}

      {phase === 'game' && (
        <CRTGame userName={userName} roomCode={roomCode} onExit={handleExit} />
      )}

      {/* Global Grainy Static Effect */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
    </div>
  );
};

export default App;
