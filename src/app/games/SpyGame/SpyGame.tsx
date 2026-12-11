import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, RotateCcw, Home, Sparkles, Search, Info, X, Timer } from 'lucide-react';
import { fetchSheet } from '../../lib/sheet';
import { getPlayers } from '../../lib/players';
import { ExitButton } from '../../components/ExitButton';
import { PlayersEditor } from '../../components/Players';
import { LoadingScreen, LoadError } from '../../components/LoadState';
import { APP_CONFIG } from '../../../config';

type GameState = 'setup' | 'reveal' | 'playing' | 'result';

export function SpyGame({ onHome }: { onHome: () => void }) {
  const [gameState, setGameState] = useState<GameState>('setup');
  // Names come from the shared player list; the count defaults to it.
  const [savedNames, setSavedNames] = useState(getPlayers);
  const [editingNames, setEditingNames] = useState(false);
  const [playerCount, setPlayerCount] = useState(() => Math.min(20, Math.max(3, getPlayers().length)));
  const nameOf = (i: number) => savedNames[i] || `Player ${i + 1}`;
  const [spyCount, setSpyCount] = useState(1);
  const [spyIndices, setSpyIndices] = useState<number[]>([]);
  const [startingPlayer, setStartingPlayer] = useState<number | null>(null);
  const [secret, setSecret] = useState("");
  const [allSecrets, setAllSecrets] = useState<string[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);
  const [showInstructions, setShowInstructions] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    loadSecrets();
  }, []);

  const loadSecrets = async () => {
    setIsLoading(true);
    setLoadError(false);
    try {
      const text = await fetchSheet(APP_CONFIG.SPY_SHEET_URL);
      const rows = text.split(/\r?\n/)
        .filter(row => row.trim() !== '')
        .map(row => row.replace(/^"|"$/g, '').trim());
      
      // If your sheet has NO header, change slice(1) to slice(0)
      setAllSecrets(rows.length > 1 ? rows.slice(1) : rows);
    } catch (error) {
      console.error('Error loading spy words:', error);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const getAllowedSpies = () => {
    if (playerCount >= 16) return [1, 2, 3, 4];
    if (playerCount >= 8) return [1, 2, 3];
    if (playerCount >= 6) return [1, 2];
    return [1];
  };

  const allowedSpies = getAllowedSpies();

  useEffect(() => {
    if (!allowedSpies.includes(spyCount)) setSpyCount(1);
  }, [playerCount]);

  const startGame = () => {
    if (allSecrets.length === 0) return;

    const randomSecret = allSecrets[Math.floor(Math.random() * allSecrets.length)];
    const indices = Array.from({ length: playerCount }, (_, i) => i);
    const shuffled = [...indices].sort(() => 0.5 - Math.random());
    const selectedSpies = shuffled.slice(0, spyCount);
    
    const potentialStarters = indices.filter(i => !selectedSpies.includes(i));
    const randomStarter = potentialStarters[Math.floor(Math.random() * potentialStarters.length)];

    setSecret(randomSecret);
    setSpyIndices(selectedSpies);
    setStartingPlayer(randomStarter);
    setRevealIndex(0);
    setIsRevealed(false);
    setTimeLeft(300);
    setGameState('reveal');
  };

  useEffect(() => {
    let interval: number;
    if (gameState === 'playing' && timeLeft > 0) {
      interval = window.setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [gameState, timeLeft]);

  if (isLoading) {
    return <LoadingScreen label="Loading secret words…" accent="text-cyan-500" />;
  }
  if (loadError) return <LoadError onRetry={loadSecrets} onHome={onHome} what="secret words" />;

  // --- RENDER LOGIC ---
  switch (gameState) {
    case 'setup':
      return (
        <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-center gap-6 relative text-white">
          <div className="text-center mb-2">
            <div className="w-16 h-16 bg-cyan-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-cyan-500/30">
              <ShieldAlert className="text-cyan-500" size={32} />
            </div>
            <h2 className="text-4xl font-black uppercase tracking-tight">Spyfall</h2>
          </div>

          <button onClick={() => setShowInstructions(true)} className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-slate-400 text-sm"><Info size={16} /> How to play?</button>

          <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 w-full max-w-xs flex flex-col items-center gap-4">
            <span className="text-cyan-500 font-bold uppercase text-[10px] tracking-widest">Players</span>
            <div className="flex items-center gap-8">
              <button onClick={() => setPlayerCount(Math.max(3, playerCount - 1))} className="text-3xl opacity-50">-</button>
              <span className="text-5xl font-bold leading-none">{playerCount}</span>
              <button onClick={() => setPlayerCount(Math.min(20, playerCount + 1))} className="text-3xl opacity-50">+</button>
            </div>
            <p className="text-slate-400 text-xs text-center">
              {savedNames.length > 0 ? Array.from({ length: playerCount }, (_, i) => nameOf(i)).join(', ') : 'Players will be numbered'}
            </p>
            <button onClick={() => setEditingNames(true)} className="text-cyan-400 text-xs font-bold underline">
              {savedNames.length > 0 ? 'Edit names' : 'Add names'}
            </button>
            {editingNames && (
              <PlayersEditor onClose={(n) => {
                setSavedNames(n);
                if (n.length >= 3) setPlayerCount(Math.min(20, n.length));
                setEditingNames(false);
              }} />
            )}
          </div>

          {allowedSpies.length > 1 && (
            <div className="bg-red-500/5 p-6 rounded-[2rem] border border-red-500/20 w-full max-w-xs flex flex-col items-center gap-4">
              <span className="text-red-500 font-bold uppercase text-[10px] tracking-widest">Number of Spies</span>
              <div className="flex bg-slate-900 rounded-xl p-1 w-full gap-1">
                {allowedSpies.map(num => (
                  <button key={num} onClick={() => setSpyCount(num)} className={`flex-1 py-2 rounded-lg font-bold text-sm ${spyCount === num ? 'bg-red-500 text-white' : 'text-slate-500'}`}>{num}</button>
                ))}
              </div>
            </div>
          )}

          <button onClick={startGame} className="w-full max-w-xs bg-cyan-500 py-5 rounded-2xl font-bold text-slate-950 text-xl shadow-xl shadow-cyan-500/20 active:scale-95 transition-transform">Start Round</button>
          <button onClick={onHome} className="text-slate-500 flex items-center gap-2 mt-2"><Home size={18}/> Exit</button>

          <AnimatePresence>
            {showInstructions && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm p-6 flex items-center justify-center">
                <div className="bg-slate-900 border border-white/10 w-full max-w-sm rounded-[2.5rem] p-8 relative">
                  <button onClick={() => setShowInstructions(false)} className="absolute top-6 right-6 text-slate-500"><X /></button>
                  <h3 className="text-2xl font-bold mb-6 flex items-center gap-2 text-white"><Search className="text-cyan-500" /> Instructions</h3>
                  <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
                    <p><strong className="text-cyan-500 uppercase text-xs">The Goal:</strong> Citizens must find the Spy. Spies must figure out the Secret word.</p>
                    <p><strong className="text-cyan-500 uppercase text-xs">Play:</strong> Ask vague questions. If the secret is "Pizza," don't ask "Do you like pepperoni?" or the spy will know!</p>
                  </div>
                  <button onClick={() => setShowInstructions(false)} className="w-full mt-8 bg-white text-black py-4 rounded-2xl font-bold">Got it!</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );

    case 'reveal':
      const isSpy = spyIndices.includes(revealIndex);
      return (
        <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-between text-white text-center">
          <ExitButton onExit={onHome} confirmText={undefined} />
          <div className="mt-12">
            <span className="text-cyan-500 font-black text-lg tracking-widest uppercase">{nameOf(revealIndex)}</span>
            <p className="text-slate-500 text-sm mt-2">Privacy Check: Tap to see your secret</p>
          </div>
          <motion.div onClick={() => setIsRevealed(!isRevealed)} className={`w-full max-w-sm aspect-[4/5] rounded-[3rem] border-2 flex flex-col items-center justify-center p-8 transition-all duration-500 ${isRevealed ? 'bg-slate-900 border-cyan-500 shadow-2xl shadow-cyan-500/20' : 'bg-slate-900/50 border-white/10 border-dashed'}`}>
            {isRevealed ? (
              <div className="text-center">
                {isSpy ? (
                  <div className="animate-in fade-in zoom-in duration-300">
                    <ShieldAlert size={80} className="text-red-500 mx-auto mb-6" />
                    <h3 className="text-4xl font-black text-red-500 uppercase italic">Spy</h3>
                    <p className="text-slate-400 mt-6 text-sm italic">"Listen to the others and guess the word."</p>
                  </div>
                ) : (
                  <div className="animate-in fade-in zoom-in duration-300">
                    <Sparkles size={80} className="text-cyan-500 mx-auto mb-6" />
                    <span className="text-slate-500 uppercase tracking-widest text-[10px]">The Secret is:</span>
                    <h3 className="text-5xl font-black text-white uppercase mt-4">{secret}</h3>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <Search size={48} className="text-slate-800" />
                <p className="text-slate-600 font-bold uppercase tracking-widest text-xs">Tap to reveal</p>
              </div>
            )}
          </motion.div>
          <button 
            onClick={() => { 
              if (!isRevealed) setIsRevealed(true); 
              else { 
                if (revealIndex === playerCount - 1) setGameState('playing'); 
                else { setRevealIndex(prev => prev + 1); setIsRevealed(false); } 
              } 
            }} 
            className="w-full max-w-sm bg-white text-slate-950 py-5 rounded-2xl font-black"
          >
            {isRevealed ? (revealIndex === playerCount - 1 ? "Start Round" : "Next Player") : "Reveal Identity"}
          </button>
        </div>
      );

    case 'playing':
      return (
        <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-between">
          <ExitButton onExit={onHome} confirmText={undefined} />
          <div className="w-full flex justify-between items-center text-white">
            <button onClick={() => setGameState('setup')} className="p-3 bg-white/5 rounded-full"><RotateCcw size={20}/></button>
            <div className="bg-white/5 px-6 py-2 rounded-full border border-white/10 font-mono text-xl">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</div>
            <div className="w-10" />
          </div>
          <div className="text-center text-white">
             <span className="text-cyan-500 font-bold uppercase text-[10px] tracking-[0.3em]">Round Leader</span>
             <h2 className="text-6xl font-black mt-4">{nameOf(startingPlayer!)}</h2>
             <p className="text-slate-500 mt-6 max-w-[220px] mx-auto text-sm italic">"Ask a question to any player about the secret."</p>
          </div>
          <button onClick={() => setGameState('result')} className="w-full max-w-sm bg-red-600 text-white py-5 rounded-2xl font-black uppercase">Reveal the Spies</button>
        </div>
      );

    case 'result':
      return (
        <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-center text-center">
          <ExitButton onExit={onHome} confirmText={false} />
          <div className="w-full max-w-sm bg-slate-900 border-2 border-red-500/50 p-10 rounded-[3rem] text-white">
            <ShieldAlert size={64} className="text-red-500 mx-auto mb-6" />
            <span className="text-slate-500 uppercase tracking-widest text-xs font-bold">The Spies Were:</span>
            <div className="flex flex-wrap justify-center gap-4 mt-6 mb-8">
              {spyIndices.map(idx => (
                <div key={idx} className="bg-red-500 text-white px-4 h-14 rounded-2xl flex items-center justify-center text-xl font-black">{nameOf(idx)}</div>
              ))}
            </div>
            <div className="h-px w-full bg-white/10 mb-8" />
            <span className="text-slate-500 uppercase tracking-widest text-xs">The Secret Was:</span>
            <h3 className="text-4xl font-black text-cyan-400 mt-2 uppercase">{secret}</h3>
          </div>
          <div className="mt-10 w-full max-w-xs space-y-4">
            <button onClick={startGame} className="w-full bg-white text-slate-950 py-5 rounded-2xl font-bold">New Round</button>
            <button onClick={() => setGameState('setup')} className="text-slate-500">Settings</button>
          </div>
        </div>
      );
  }
}