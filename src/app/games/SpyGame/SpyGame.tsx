import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, RotateCcw, Home, Sparkles, Search, Info, X } from 'lucide-react';

const SECRETS = [
  "Pizza", "The Eiffel Tower", "Deep Sea Diving", "Neon Pink", "A Rubber Duck", 
  "The Moon", "Baking a Cake", "Elon Musk", "A Samurai", "Minecraft", 
  "Spaghetti", "A Haunted House", "Golden Retriever", "Time Travel", "The Internet",
  "A Wedding", "Ice Cream", "The Sahara Desert", "Playing Guitar", "A Spaceship",
  "A Library", "Yoga", "Christmas", "A Waterfall", "Chess"
];

type GameState = 'setup' | 'reveal' | 'playing' | 'result';

export function SpyGame({ onHome }: { onHome: () => void }) {
  const [gameState, setGameState] = useState<GameState>('setup');
  const [playerCount, setPlayerCount] = useState(3);
  const [spyCount, setSpyCount] = useState(1);
  const [spyIndices, setSpyIndices] = useState<number[]>([]);
  const [startingPlayer, setStartingPlayer] = useState<number | null>(null);
  const [secret, setSecret] = useState("");
  const [revealIndex, setRevealIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);
  const [showInstructions, setShowInstructions] = useState(false);

  const getAllowedSpies = () => {
    if (playerCount >= 16) return [1, 2, 3, 4];
    if (playerCount >= 8) return [1, 2, 3];
    if (playerCount >= 6) return [1, 2];
    return [1];
  };

  const allowedSpies = getAllowedSpies();

  useEffect(() => {
    if (!allowedSpies.includes(spyCount)) setSpyCount(1);
  }, [playerCount, allowedSpies]);

  const startGame = () => {
    const randomSecret = SECRETS[Math.floor(Math.random() * SECRETS.length)];
    const indices = Array.from({ length: playerCount }, (_, i) => i);
    const shuffled = [...indices].sort(() => 0.5 - Math.random());
    const selectedSpies = shuffled.slice(0, spyCount);
    
    const potentialStarters = indices.filter(i => !selectedSpies.includes(i));
    const randomStarter = potentialStarters[Math.floor(Math.random() * potentialStarters.length)];

    setSecret(randomSecret);
    setSpyIndices(selectedSpies);
    setStartingPlayer(randomStarter);
    setGameState('reveal');
    setRevealIndex(0);
    setIsRevealed(false);
    setTimeLeft(300);
  };

  useEffect(() => {
    let interval: number;
    if (gameState === 'playing' && timeLeft > 0) {
      interval = window.setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [gameState, timeLeft]);

  // --- SETUP SCREEN ---
  if (gameState === 'setup') {
    return (
      <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-center gap-6 relative">
        <div className="text-center mb-2">
          <div className="w-16 h-16 bg-cyan-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-cyan-500/30">
            <ShieldAlert className="text-cyan-500" size={32} />
          </div>
          <h2 className="text-4xl font-black text-white uppercase tracking-tight">Spyfall</h2>
        </div>

        <button 
          onClick={() => setShowInstructions(true)}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-slate-400 text-sm hover:text-white transition-colors"
        >
          <Info size={16} /> How to play?
        </button>

        <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 w-full max-w-xs flex flex-col items-center gap-4">
          <span className="text-cyan-500 font-bold uppercase text-[10px] tracking-widest">Players</span>
          <div className="flex items-center gap-8">
            <button onClick={() => setPlayerCount(Math.max(3, playerCount - 1))} className="text-3xl text-white opacity-50">-</button>
            <span className="text-5xl font-bold text-white leading-none">{playerCount}</span>
            <button onClick={() => setPlayerCount(Math.min(20, playerCount + 1))} className="text-3xl text-white opacity-50">+</button>
          </div>
        </div>

        <AnimatePresence>
          {allowedSpies.length > 1 && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-red-500/5 p-6 rounded-[2rem] border border-red-500/20 w-full max-w-xs flex flex-col items-center gap-4">
              <span className="text-red-500 font-bold uppercase text-[10px] tracking-widest">Number of Spies</span>
              <div className="flex bg-slate-900 rounded-xl p-1 w-full gap-1">
                {allowedSpies.map(num => (
                  <button key={num} onClick={() => setSpyCount(num)} className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${spyCount === num ? 'bg-red-500 text-white shadow-lg' : 'text-slate-500'}`}>{num}</button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button onClick={startGame} className="w-full max-w-xs bg-cyan-500 py-5 rounded-2xl font-bold text-slate-950 text-xl shadow-xl shadow-cyan-500/20">Start Round</button>
        <button onClick={onHome} className="text-slate-500 flex items-center gap-2 mt-2"><Home size={18}/> Exit</button>

        {/* INSTRUCTIONS MODAL */}
        <AnimatePresence>
          {showInstructions && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm p-6 flex items-center justify-center">
              <motion.div initial={{ y: 20 }} animate={{ y: 0 }} className="bg-slate-900 border border-white/10 w-full max-w-sm rounded-[2.5rem] p-8 relative max-h-[80vh] overflow-y-auto">
                <button onClick={() => setShowInstructions(false)} className="absolute top-6 right-6 text-slate-500"><X /></button>
                <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2"><Search className="text-cyan-500" /> Instructions</h3>
                <div className="space-y-6 text-slate-300 text-sm leading-relaxed">
                  <section>
                    <h4 className="text-cyan-500 font-bold uppercase text-xs mb-2">1. The Setup</h4>
                    <p>Everyone is given a **Secret** (object, place, or color). However, 1 or more players are chosen as **Spies**—they get no secret!</p>
                  </section>
                  <section>
                    <h4 className="text-cyan-500 font-bold uppercase text-xs mb-2">2. The Questioning</h4>
                    <p>The **Leader** starts by asking anyone a question. Questions should be vague enough that the Spy doesn't guess the secret, but specific enough that you prove you're not the Spy.</p>
                  </section>
                  <section>
                    <h4 className="text-cyan-500 font-bold uppercase text-xs mb-2">3. The Goal</h4>
                    <p>**Citizens:** Find and unmask the Spy before the timer ends.<br/>**Spies:** Blend in and try to figure out what the Secret is!</p>
                  </section>
                </div>
                <button onClick={() => setShowInstructions(false)} className="w-full mt-8 bg-white text-black py-4 rounded-2xl font-bold">Got it!</button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // --- REVEAL SCREEN ---
  if (gameState === 'reveal') {
    const isSpy = spyIndices.includes(revealIndex);
    return (
      <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-between text-white text-center">
        <div className="mt-12">
          <span className="text-cyan-500 font-black text-lg tracking-widest uppercase">Player {revealIndex + 1}</span>
          <p className="text-slate-500 text-sm mt-2">Take the device and tap below</p>
        </div>
        <motion.div onClick={() => setIsRevealed(!isRevealed)} className={`w-full max-w-sm aspect-[4/5] rounded-[3rem] border-2 flex flex-col items-center justify-center p-8 transition-all duration-500 ${isRevealed ? 'bg-slate-900 border-cyan-500 shadow-2xl shadow-cyan-500/20' : 'bg-slate-900/50 border-white/10 border-dashed'}`}>
          {isRevealed ? (
            <div className="text-center">
              {isSpy ? (
                <>
                  <ShieldAlert size={80} className="text-red-500 mx-auto mb-6" />
                  <h3 className="text-4xl font-black text-red-500 uppercase italic">Spy</h3>
                  <p className="text-slate-400 mt-6 text-sm">You don't know the secret. Ask clever questions and don't get caught!</p>
                </>
              ) : (
                <>
                  <Sparkles size={80} className="text-cyan-500 mx-auto mb-6" />
                  <span className="text-slate-500 uppercase tracking-widest text-[10px]">The Secret is:</span>
                  <h3 className="text-5xl font-black text-white uppercase mt-4 leading-tight">{secret}</h3>
                </>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <Search size={48} className="text-slate-800" />
              <p className="text-slate-600 font-bold uppercase tracking-widest text-xs">Tap to reveal</p>
            </div>
          )}
        </motion.div>
        <button onClick={() => { if (!isRevealed) setIsRevealed(true); else { if (revealIndex === playerCount - 1) setGameState('playing'); else { setRevealIndex(prev => prev + 1); setIsRevealed(false); } } }} className="w-full max-w-sm bg-white text-slate-950 py-5 rounded-2xl font-black">{isRevealed ? (revealIndex === playerCount - 1 ? "Start Round" : "Hide & Pass") : "Reveal Identity"}</button>
      </div>
    );
  }

  // --- PLAYING SCREEN ---
  if (gameState === 'playing') {
    return (
      <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-between">
        <div className="w-full flex justify-between items-center">
          <button onClick={() => setGameState('setup')} className="p-3 bg-white/5 rounded-full text-slate-400"><RotateCcw size={20}/></button>
          <div className="bg-white/5 px-6 py-2 rounded-full border border-white/10 text-white font-mono text-xl">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</div>
          <div className="w-10" />
        </div>
        <div className="text-center">
           <span className="text-cyan-500 font-bold uppercase text-[10px] tracking-[0.3em]">Round Leader</span>
           <h2 className="text-6xl font-black text-white mt-4">P{startingPlayer! + 1}</h2>
           <p className="text-slate-500 mt-6 max-w-[220px] mx-auto text-sm italic">"Ask a question to any player about the secret. OR Start making a statement in turns"</p>
        </div>
        <button onClick={() => setGameState('result')} className="w-full max-w-sm bg-red-600 text-white py-5 rounded-2xl font-black uppercase shadow-lg shadow-red-600/20">End & Reveal Spies</button>
      </div>
    );
  }

  // --- RESULT SCREEN ---
  return (
    <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-center text-center">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-sm bg-slate-900 border-2 border-red-500/50 p-10 rounded-[3rem]">
        <ShieldAlert size={64} className="text-red-500 mx-auto mb-6" />
        <span className="text-slate-500 uppercase tracking-widest text-xs font-bold">The Spies Were:</span>
        <div className="flex flex-wrap justify-center gap-4 mt-6 mb-8">
          {spyIndices.sort((a,b) => a-b).map(idx => (
            <div key={idx} className="bg-red-500 text-white w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black shadow-lg shadow-red-500/40">{idx + 1}</div>
          ))}
        </div>
        <div className="h-px w-full bg-white/10 mb-8" />
        <span className="text-slate-500 uppercase tracking-widest text-xs">The Secret Was:</span>
        <h3 className="text-4xl font-black text-cyan-400 mt-2 uppercase">{secret}</h3>
      </motion.div>
      <div className="mt-10 w-full max-w-xs space-y-4">
        <button onClick={startGame} className="w-full bg-white text-slate-950 py-5 rounded-2xl font-bold shadow-xl">New Round</button>
        <button onClick={() => setGameState('setup')} className="text-slate-500 font-medium">Back to Settings</button>
      </div>
    </div>
  );
}