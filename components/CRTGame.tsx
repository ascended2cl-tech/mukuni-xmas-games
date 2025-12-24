
import React, { useState, useEffect } from 'react';
import { GameState } from '../types';
import { DEFAULT_QUESTIONS } from '../constants';
import { audioService } from '../services/audioService';
import RetroTV from './RetroTV';
import Typewriter from './Typewriter';
import NickDigital, { NickMood } from './NickDigital';
import { generateHostGreeting } from '../services/geminiService';

interface CRTGameProps {
  userName: string;
  roomCode: string;
  onExit: () => void;
}

const CRTGame: React.FC<CRTGameProps> = ({ userName, roomCode, onExit }) => {
  const [gameState, setGameState] = useState<GameState>({
    currentQuestionIndex: -1, 
    score: 0,
    isGameOver: false,
    questions: DEFAULT_QUESTIONS,
    isRulesAccepted: false,
    currentHostMessage: "Syncing Broadcast...",
    userName,
    roomCode
  });
  
  const [loading, setLoading] = useState(true);
  const [gamePhase, setGamePhase] = useState<'intro' | 'rules' | 'quiz'>('intro');
  const [showOptions, setShowOptions] = useState(false);
  const [rulesChecked, setRulesChecked] = useState(false);
  const [lastFeedback, setLastFeedback] = useState("");
  const [scoreAnimating, setScoreAnimating] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(audioService.getIsEnabled());
  const [currentCommentary, setCurrentCommentary] = useState("");
  const [nickMood, setNickMood] = useState<NickMood>('idle');

  // Simulated live family members for "multi-user" feel
  const [simulatedPlayers] = useState([
    { name: "MOM", score: Math.floor(Math.random() * 5) },
    { name: "DAD", score: Math.floor(Math.random() * 5) },
    { name: "UNCLE FRANK", score: Math.floor(Math.random() * 5) },
    { name: "ALICE", score: Math.floor(Math.random() * 5) }
  ]);

  useEffect(() => {
    audioService.init();
    audioService.startHum();
    
    async function init() {
      setNickMood('talking');
      const greeting = await generateHostGreeting(userName);
      setGameState(prev => ({
        ...prev,
        currentHostMessage: greeting || `Ho-ho-ho, ${userName}! Welcome to Room ${roomCode} for our 1984 Christmas special!`
      }));
      setLoading(false);
    }
    init();
  }, [userName, roomCode]);

  useEffect(() => {
    if (showOptions) {
      audioService.appear();
    }
  }, [showOptions]);

  const handleAnswer = (index: number) => {
    const currentQ = gameState.questions[gameState.currentQuestionIndex];
    const isCorrect = index === currentQ.answer;
    audioService.beep(isCorrect);
    
    setShowOptions(false);
    setLastFeedback(isCorrect ? "SPLENDID!" : "OH NO!");
    setNickMood(isCorrect ? 'happy' : 'sad');
    
    if (isCorrect) {
      setGameState(prev => ({ ...prev, score: prev.score + 1 }));
      setScoreAnimating(true);
      setTimeout(() => setScoreAnimating(false), 600);
      audioService.celebrate();
    }

    // Set host commentary after answer
    setCurrentCommentary(currentQ.hostCommentary || "");
    setTimeout(() => setNickMood('talking'), 500);

    setTimeout(() => {
      setLastFeedback("");
      setCurrentCommentary("");
      setNickMood('idle');
      if (gameState.currentQuestionIndex < gameState.questions.length - 1) {
        setGameState(prev => ({ ...prev, currentQuestionIndex: prev.currentQuestionIndex + 1 }));
      } else {
        setGameState(prev => ({ ...prev, isGameOver: true }));
        audioService.victory();
        setNickMood('happy');
      }
    }, 3800); 
  };

  const getResultTitle = (score: number, total: number) => {
    const ratio = score / total;
    if (ratio === 1) return "Absolute Legend";
    if (ratio >= 0.8) return "Reindeer Elite";
    if (ratio >= 0.5) return "Holiday Helper";
    return "Fruitcake Tier";
  };

  const playHover = () => audioService.hover();

  const currentQuestion = gameState.questions[gameState.currentQuestionIndex];

  return (
    <div className="min-h-screen bg-[#f5f1e8] flex flex-col items-center justify-center p-2 md:p-8 overflow-hidden select-none">
      
      {/* Sound Toggle */}
      <button 
        onClick={() => {
          audioService.init();
          const next = !isAudioEnabled;
          audioService.setEnabled(next);
          setIsAudioEnabled(next);
        }}
        onMouseEnter={playHover}
        className={`fixed top-4 right-4 md:top-8 md:right-8 z-[200] border-2 md:border-4 px-3 py-2 md:p-5 rounded-xl md:rounded-2xl shadow-[4px_4px_0_rgba(0,0,0,0.2)] font-black uppercase text-[10px] md:text-sm tracking-widest transition-all active:translate-y-1 ${
          isAudioEnabled ? 'bg-[#1e5631] text-white border-white/20' : 'bg-[#c0392b] text-white border-white/20'
        }`}
      >
        {isAudioEnabled ? '🔊 ON' : '🔇 OFF'}
      </button>

      <RetroTV isReward={gameState.isGameOver}>
        <div className="h-full flex flex-col items-center py-2 md:py-4 relative">
          
          <div className="text-xl md:text-4xl font-black mb-2 md:mb-6 pixel-text text-[#c0392b] flex items-center gap-2 md:gap-4">
             <span className="text-[#d4af37] animate-pulse">★</span>
             ROOM {roomCode} BROADCAST
             <span className="text-[#d4af37] animate-pulse">★</span>
          </div>

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-6 md:space-y-10">
              <div className="text-4xl md:text-7xl animate-bounce">🦌</div>
              <Typewriter text="SYNCING SATELLITE SIGNAL..." speed={40} className="text-xs md:text-lg tracking-[0.3em] font-black opacity-50 text-[#d4af37]" />
            </div>
          ) : gameState.isGameOver ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-4 md:space-y-8 text-center px-4 animate-[fadeIn_1s_ease]">
               <div className="flex flex-col items-center gap-2">
                 <NickDigital mood="happy" />
                 <h2 className="text-xl md:text-3xl font-black text-[#d4af37] pixel-text uppercase">{userName}'S RESULTS</h2>
               </div>
               <p className="text-3xl md:text-6xl font-black text-[#c0392b] uppercase drop-shadow-lg leading-tight">
                 {getResultTitle(gameState.score, gameState.questions.length)}
               </p>
               <div className="p-4 md:p-8 bg-white/5 border-2 md:border-4 border-[#d4af37]/30 rounded-2xl md:rounded-[2rem] shadow-xl">
                 <p className="text-[8px] md:text-xs uppercase tracking-[0.4em] mb-2 opacity-40 font-black">Final Score</p>
                 <p className="text-6xl md:text-9xl font-black text-[#00f3ff] leading-none">{gameState.score}/{gameState.questions.length}</p>
               </div>
               <div className="flex gap-4 md:gap-8 w-full justify-center">
                  <button onClick={() => window.location.reload()} onMouseEnter={playHover} className="px-6 py-3 md:px-10 md:py-4 bg-[#1e5631] text-white font-black uppercase text-xs md:text-base tracking-widest shadow-[4px_4px_0_#0f331b] hover:translate-y-[-2px] hover:shadow-[6px_6px_0_#0f331b] active:translate-y-1 transition-all rounded-xl border-2 border-white/10">REPLAY</button>
                  <button onClick={onExit} onMouseEnter={playHover} className="px-6 py-3 md:px-10 md:py-4 bg-[#c0392b] text-white font-black uppercase text-xs md:text-base tracking-widest shadow-[4px_4px_0_#751d16] hover:translate-y-[-2px] hover:shadow-[6px_6px_0_#751d16] active:translate-y-1 transition-all rounded-xl border-2 border-white/10">EXIT</button>
               </div>
            </div>
          ) : gamePhase === 'intro' ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center max-w-2xl px-4">
              <NickDigital mood={nickMood} />
              <div className="text-[10px] md:text-xs text-[#d4af37] font-black tracking-widest uppercase mb-4 mt-4 opacity-60 italic">STATION NICK ONLINE</div>
              <div className="text-2xl md:text-5xl mb-8 md:mb-12 text-white font-bold leading-tight h-32 md:h-48 flex items-center justify-center text-center">
                <Typewriter text={gameState.currentHostMessage} speed={40} onComplete={() => { setShowOptions(true); setNickMood('idle'); }} />
              </div>
              {showOptions && (
                <button 
                  onClick={() => { setGamePhase('rules'); setShowOptions(false); setNickMood('talking'); }}
                  onMouseEnter={playHover}
                  className="px-8 py-4 md:px-16 md:py-6 bg-[#1e5631] text-white text-xl md:text-3xl font-black uppercase tracking-widest shadow-[4px_4px_0_rgba(0,0,0,0.5)] hover:translate-y-[-2px] hover:shadow-[6px_6px_0_rgba(0,0,0,0.5)] active:translate-y-0 active:shadow-none transition-all rounded-2xl animate-[fadeIn_0.5s_ease]"
                >
                  CONTINUE TO RULES ➔
                </button>
              )}
            </div>
          ) : gamePhase === 'rules' ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center max-w-xl px-4 md:px-6">
              <NickDigital mood={nickMood} />
              <h2 className="text-2xl md:text-4xl font-black text-[#d4af37] mb-6 md:mb-10 uppercase pixel-text mt-4">Room {roomCode} Rules</h2>
              <ul className="text-left text-sm md:text-xl space-y-4 md:space-y-6 mb-8 md:mb-12 text-white/80 font-bold">
                <li className="flex gap-4"><span>●</span> {userName}, your family is watching!</li>
                <li className="flex gap-4"><span>●</span> 30 Questions of Retro Holiday Magic</li>
                <li className="flex gap-4"><span>●</span> High scores earn the Golden Rocher</li>
              </ul>
              <div className="flex flex-col items-center gap-6">
                <label className="flex items-center gap-4 cursor-pointer group" onMouseEnter={playHover}>
                  <input type="checkbox" className="w-6 h-6 md:w-8 md:h-8 accent-[#1e5631]" onChange={(e) => setRulesChecked(e.target.checked)} />
                  <span className="text-xs md:text-lg font-black uppercase tracking-widest text-[#d4af37]">I ACCEPT THE CHALLENGE</span>
                </label>
                <button 
                  disabled={!rulesChecked}
                  onMouseEnter={() => rulesChecked && playHover()}
                  onClick={() => { setGamePhase('quiz'); setGameState(p => ({ ...p, currentQuestionIndex: 0 })); setShowOptions(false); setNickMood('idle'); }}
                  className={`px-10 py-4 md:px-20 md:py-8 bg-[#c0392b] text-white text-xl md:text-4xl font-black uppercase tracking-widest transition-all rounded-3xl ${!rulesChecked ? 'opacity-20 cursor-not-allowed' : 'shadow-[4px_4px_0_rgba(0,0,0,0.5)] hover:translate-y-[-4px] hover:shadow-[8px_8px_0_rgba(0,0,0,0.5)] active:translate-y-0 active:shadow-none'}`}
                >
                  START QUIZ
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center">
              <div className="w-full flex justify-between items-center mb-2 md:mb-6 px-4 md:px-10 py-1 md:py-2 border-b border-white/10 bg-white/5 text-[8px] md:text-[12px] font-black uppercase tracking-widest">
                 <span className="opacity-50 text-white">Q: {gameState.currentQuestionIndex + 1} / {gameState.questions.length}</span>
                 <div className="flex items-center gap-4">
                   <span className="text-white/40">{userName}</span>
                   <span className={`text-[#d4af37] transition-all ${scoreAnimating ? 'animate-score-pop' : ''}`}>SCORE: {gameState.score}</span>
                 </div>
              </div>

              {/* Simulated Live Leaderboard for "Multi-User" feel */}
              <div className="absolute right-4 top-24 hidden lg:flex flex-col gap-2 p-4 bg-black/20 border-l border-white/10 rounded-l-xl backdrop-blur-sm">
                <div className="text-[10px] font-black text-[#d4af37] tracking-widest mb-2 border-b border-white/10 pb-1">LIVE ROOM {roomCode}</div>
                {simulatedPlayers.map((p, i) => (
                  <div key={i} className="flex justify-between gap-8 text-[12px] font-bold">
                    <span className="text-white/60">{p.name}</span>
                    <span className="text-[#00f3ff]">{p.score + (gameState.score > 2 ? 1 : 0)}</span>
                  </div>
                ))}
              </div>

              <div className="flex-1 flex flex-col items-center justify-center w-full px-2 md:px-12 relative overflow-y-auto">
                <div className="absolute top-0 right-4">
                  <NickDigital mood={nickMood} />
                </div>

                {lastFeedback && (
                  <div className={`absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full px-8 py-3 rounded-full font-black pixel-text text-xl md:text-4xl z-[100] border-4 ${
                    lastFeedback === "SPLENDID!" 
                    ? "bg-[#1e5631] text-white border-white/20 animate-bounce" 
                    : "bg-[#c0392b] text-white border-white/20 animate-shake-horizontal"
                  }`}>
                    {lastFeedback === "SPLENDID!" ? `✨ WELL DONE, ${userName}! ✨` : `💨 OH NO! 💨`}
                  </div>
                )}

                <div className="text-white text-base md:text-3xl text-center font-bold tracking-tight mb-4 md:mb-10 max-w-2xl leading-tight h-16 md:h-32 flex items-center justify-center drop-shadow-md">
                  {!currentCommentary ? (
                    <Typewriter key={`q-${gameState.currentQuestionIndex}`} text={currentQuestion.question} speed={30} onComplete={() => setShowOptions(true)} />
                  ) : (
                    <div className={`p-6 rounded-2xl italic text-lg md:text-2xl transition-all duration-500 bg-white/5 border border-white/10 ${
                      lastFeedback === "SPLENDID!" 
                        ? "sparkle-effect glow-gold text-[#d4af37] border-[#d4af37]/30" 
                        : "text-white/80"
                    }`}>
                      {currentCommentary}
                    </div>
                  )}
                </div>

                <div className="w-full max-w-lg grid grid-cols-1 gap-2 md:gap-5 px-2">
                  {currentQuestion.options.map((option, idx) => (
                    <button
                      key={`opt-${idx}`}
                      onClick={() => handleAnswer(idx)}
                      onMouseEnter={playHover}
                      disabled={!showOptions}
                      className={`
                        w-full px-4 py-3 md:px-10 md:py-5 text-xs md:text-xl font-black text-left 
                        flex items-center gap-4 transition-all rounded-xl md:rounded-2xl 
                        border-2 md:border-4 border-white/20 bg-black/40 relative overflow-hidden group 
                        ${showOptions ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} 
                        shadow-[4px_4px_0_rgba(0,0,0,0.5)] active:translate-y-[2px] active:shadow-none 
                        hover:bg-white/10 hover:border-[#d4af37] disabled:cursor-wait
                      `}
                      style={{ transitionDelay: `${idx * 100}ms` }}
                    >
                      <span className="w-5 h-5 md:w-8 md:h-8 flex-shrink-0 bg-[#c0392b] text-white text-[8px] md:text-sm flex items-center justify-center rounded-lg font-black group-hover:bg-[#d4af37] border-2 border-white/10">{idx + 1}</span>
                      <span className="flex-1 truncate uppercase tracking-widest">{option}</span>
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity">🎄</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-2 md:mt-8 flex gap-4 md:gap-10 text-[6px] md:text-[10px] font-black tracking-widest uppercase opacity-20 border-t border-white/5 pt-2 md:pt-4 w-full justify-center">
                <span>V-SYNC: OK</span>
                <span>SIGNAL: 100%</span>
                <span>ROOM: {roomCode}</span>
              </div>
            </div>
          )}
        </div>
      </RetroTV>
    </div>
  );
};

export default CRTGame;
