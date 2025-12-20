import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Search, Lock, UserX, Gavel, AlertCircle } from 'lucide-react';
import { HowToPlayModal } from './howToPlay';

type GameState = 'setup' | 'reveal' | 'discussion' | 'jail' | 'guess' | 'result';

export function HeistGame({ onHome }: { onHome: () => void }) {
  // Game Configuration
  const [gameState, setGameState] = useState<GameState>('setup');
  const [playerCount, setPlayerCount] = useState(5);
  const [policeIndex, setPoliceIndex] = useState<number | null>(null);
  const [vaultCode, setVaultCode] = useState<string[]>([]);
  const [fakeDigit, setFakeDigit] = useState("");
  const [jailedPlayers, setJailedPlayers] = useState<number[]>([]);
  const [showHowTo, setShowHowTo] = useState(false);

  // Gameplay Progress
  const [history, setHistory] = useState<{ guess: string; correct: number; misplaced: number }[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [currentGuess, setCurrentGuess] = useState<string[]>([]);

  const startGame = () => {
    const chorCount = playerCount - 1;

    // 1. Generate unique digits
    let digits: string[] = [];
    while (digits.length < chorCount) {
      const num = Math.floor(Math.random() * 10).toString();
      if (!digits.includes(num)) digits.push(num);
    }

    // 2. SORT ascending
    digits.sort((a, b) => parseInt(a) - parseInt(b));

    // 3. Generate fake digit
    let fake = Math.floor(Math.random() * 10).toString();
    while (digits.includes(fake)) {
      fake = Math.floor(Math.random() * 10).toString();
    }

    const pIdx = Math.floor(Math.random() * playerCount);

    setVaultCode(digits);
    setFakeDigit(fake);
    setPoliceIndex(pIdx);
    setJailedPlayers([]);
    setHistory([]);
    setRevealIndex(0);
    setIsRevealed(false);
    setCurrentGuess(Array(chorCount).fill(""));
    setGameState('reveal');
  };

  const getFeedback = (guess: string[]) => {
    let correct = 0;
    let misplaced = 0;
    let tempCode = [...vaultCode];
    let tempGuess = [...guess];

    tempGuess.forEach((digit, i) => {
      if (digit === tempCode[i]) {
        correct++;
        tempCode[i] = "_";
        tempGuess[i] = "X";
      }
    });

    tempGuess.forEach((digit) => {
      if (digit !== "X" && tempCode.includes(digit)) {
        misplaced++;
        tempCode[tempCode.indexOf(digit)] = "_";
      }
    });

    return { correct, misplaced };
  };

  const submitGuess = () => {
    const feedback = getFeedback(currentGuess);
    setHistory([{ guess: currentGuess.join(""), ...feedback }, ...history]);

    if (feedback.correct === vaultCode.length) {
      setGameState('result');
    } else {
      // Force a jailing after every failed guess
      setGameState('jail');
    }
  };

  const jailPlayer = (idx: number) => {
    const newJailed = [...jailedPlayers, idx];
    setJailedPlayers(newJailed);

    if (idx === policeIndex) {
      setGameState('result');
    } else if (playerCount - newJailed.length <= 1) {
      setGameState('result');
    } else {
      // Return to discussion/guess loop after jailing
      setGameState('discussion');
    }
  };

  // --- RENDERING ---
  switch (gameState) {
    case 'setup':
      return (
        <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-center gap-8 text-white font-sans">
          <Shield className="text-blue-500" size={48} />
          <div className="text-center">
            <h1 className="text-4xl font-black uppercase italic">The Jailbreak</h1>
            <p className="text-slate-500 text-[10px] font-bold tracking-[0.3em] mt-2 uppercase">Ascending Order Rules</p>
            <HowToPlayModal isOpen={showHowTo} onClose={() => setShowHowTo(false)} />
            <button
              onClick={() => setShowHowTo(true)}
              className="text-blue-500 text-[10px] font-black uppercase tracking-widest border-b border-blue-500/30"
            >
              How to play
            </button>
          </div>
          <div className="bg-white/5 p-6 rounded-[2.5rem] border border-white/10 w-full max-w-xs flex flex-col items-center gap-4">
            <span className="text-slate-500 font-bold uppercase text-[10px]">Total Players</span>
            <div className="flex items-center gap-8">
              <button onClick={() => setPlayerCount(Math.max(4, playerCount - 1))} className="text-3xl opacity-40">-</button>
              <span className="text-6xl font-black">{playerCount}</span>
              <button onClick={() => setPlayerCount(Math.min(10, playerCount + 1))} className="text-3xl opacity-40">+</button>
            </div>
          </div>
          <button onClick={startGame} className="w-full max-w-xs bg-blue-600 py-5 rounded-2xl font-black text-xl shadow-lg shadow-blue-900/20">Start Heist</button>
          <button onClick={onHome} className="text-slate-600 text-sm font-bold uppercase tracking-widest">Home</button>
        </div>
      );

    case 'reveal':
      const isPolice = revealIndex === policeIndex;
      const chorDigit = !isPolice ? vaultCode[revealIndex > (policeIndex ?? 0) ? revealIndex - 1 : revealIndex] : null;

      return (
        <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-between text-white text-center">
          <div className="mt-8 text-xs font-bold text-slate-500 tracking-[0.2em]">PLAYER {revealIndex + 1} / {playerCount}</div>
          <motion.div
            onClick={() => setIsRevealed(!isRevealed)}
            className={`w-full max-w-sm aspect-[4/5] rounded-[3rem] border-2 flex flex-col items-center justify-center p-8 transition-all duration-500 ${isRevealed ? 'bg-slate-900 border-blue-500 shadow-2xl shadow-blue-500/10' : 'bg-slate-900/50 border-white/10 border-dashed'}`}
          >
            {isRevealed ? (
              <div className="animate-in zoom-in duration-300">
                {isPolice ? (
                  <>
                    <Shield size={64} className="text-blue-500 mx-auto mb-4" />
                    <h3 className="text-3xl font-black text-blue-500 mb-6 tracking-tighter">POLICE AGENT</h3>
                    <p className="text-[10px] text-slate-500 mb-2 uppercase tracking-widest">Master Code (Ascending)</p>
                    <div className="text-3xl font-mono font-black mb-4 tracking-widest bg-white/5 py-2 rounded-xl">{vaultCode.join("")}</div>
                    <p className="text-[10px] text-red-500 mb-2 uppercase tracking-widest font-bold">Your False Digit</p>
                    <div className="text-5xl font-black text-red-500">{fakeDigit}</div>
                  </>
                ) : (
                  <>
                    <Search size={64} className="text-yellow-500 mx-auto mb-4" />
                    <h3 className="text-3xl font-black text-yellow-500 mb-10 tracking-widest">CHOR</h3>
                    <p className="text-[10px] text-slate-500 mb-2 uppercase tracking-widest">Your Private Digit</p>
                    <div className="text-9xl font-black">{chorDigit}</div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <Lock size={64} className="text-slate-800" />
                <p className="text-slate-600 font-bold text-xs uppercase tracking-widest">Tap to reveal</p>
              </div>
            )}
          </motion.div>
          <button onClick={() => {
            if (!isRevealed) setIsRevealed(true);
            else if (revealIndex < playerCount - 1) { setRevealIndex(i => i + 1); setIsRevealed(false); }
            else setGameState('discussion');
          }} className="w-full max-w-sm bg-white text-black py-5 rounded-2xl font-black uppercase tracking-tighter">{isRevealed ? "I've Memorized It" : "Reveal My Role"}</button>
        </div>
      );

    case 'discussion':
    case 'jail':
      return (
        <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-between text-white">
          <div className="w-full space-y-4">
            <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/10">
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Intelligence Report</span>
              <span className="text-[10px] font-black uppercase text-blue-500">Active: {playerCount - jailedPlayers.length}</span>
            </div>
            <div className="max-h-40 overflow-y-auto space-y-2 pr-2">
              {history.map((h, i) => (
                <div key={i} className="flex justify-between items-center bg-slate-900/50 p-3 rounded-xl border border-white/5">
                  <span className="font-mono text-xl tracking-[0.3em] font-bold">{h.guess}</span>
                  <div className="flex gap-3">
                    <span className="text-green-500 font-bold text-sm">✅{h.correct}</span>
                    <span className="text-yellow-500 font-bold text-sm">🔁{h.misplaced}</span>
                  </div>
                </div>
              ))}
              {history.length === 0 && <p className="text-center text-slate-700 py-4 text-[10px] font-bold uppercase tracking-widest">No breach attempts yet</p>}
            </div>
          </div>

          <div className="text-center w-full bg-white/5 p-6 rounded-[2.5rem] border border-white/10">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Gavel size={20} className={gameState === 'jail' ? 'text-red-500 animate-pulse' : 'text-slate-500'} />
              <h2 className="text-xl font-black uppercase italic">{gameState === 'jail' ? 'Must Jail Someone' : 'Suspect List'}</h2>
            </div>
            <div className="grid grid-cols-2 gap-2 max-w-sm mx-auto">
              {Array.from({ length: playerCount }).map((_, i) => (
                <button
                  key={i}
                  disabled={jailedPlayers.includes(i)}
                  onClick={() => jailPlayer(i)}
                  className={`p-4 rounded-xl border font-black text-xs transition-all ${jailedPlayers.includes(i) ? 'opacity-20 bg-transparent border-white/5 grayscale text-slate-500' : 'bg-white/5 border-white/10 active:bg-red-600 hover:border-red-500/50'}`}
                >
                  {jailedPlayers.includes(i) ? 'IN JAIL' : `PLAYER ${i + 1}`}
                </button>
              ))}
            </div>
          </div>

          {gameState === 'discussion' && (
            <button onClick={() => setGameState('guess')} className="w-full max-w-sm bg-blue-600 py-5 rounded-2xl font-black uppercase tracking-tighter">Enter Vault Code</button>
          )}
          {gameState === 'jail' && (
            <div className="flex items-center gap-2 text-red-500 text-[10px] font-black uppercase animate-bounce">
              <AlertCircle size={14} />
              Jail a player to continue
            </div>
          )}
        </div>
      );

    case 'guess':
      return (
        <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-center text-white">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-black uppercase italic tracking-tighter">Crack the Code</h2>
            <p className="text-[10px] text-blue-400 font-bold uppercase tracking-[0.2em] mt-2">Constraint: Strictly Ascending</p>
          </div>
          <div className="flex gap-2 mb-12">
            {currentGuess.map((digit, i) => (
              <input
                key={i}
                type="number"
                value={digit}
                onChange={(e) => {
                  const newGuess = [...currentGuess];
                  newGuess[i] = e.target.value.slice(-1);
                  setCurrentGuess(newGuess);
                }}
                className="w-12 h-16 bg-slate-900 border-2 border-white/10 rounded-xl text-center text-4xl font-black focus:border-blue-500 focus:outline-none transition-colors"
              />
            ))}
          </div>
          <div className="w-full max-w-xs space-y-4">
            <button
              onClick={submitGuess}
              disabled={currentGuess.includes("")}
              className="w-full bg-green-600 py-5 rounded-2xl font-black uppercase tracking-tighter shadow-lg shadow-green-900/20 disabled:opacity-20"
            >
              Verify Code
            </button>
            <button onClick={() => setGameState('discussion')} className="w-full text-slate-500 font-bold uppercase text-[10px] tracking-widest">Back to Discussion</button>
          </div>
        </div>
      );

    case 'result':
      const chorsWin = (history.length > 0 && history[0].correct === vaultCode.length) || jailedPlayers.includes(policeIndex!);

      return (
        <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-center text-white text-center">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`p-10 rounded-[4rem] border-2 w-full max-w-sm ${chorsWin ? 'bg-green-500/5 border-green-500 shadow-green-500/10 shadow-2xl' : 'bg-blue-500/5 border-blue-500 shadow-blue-500/10 shadow-2xl'}`}
          >
            <h2 className="text-5xl font-black uppercase mb-4 leading-none tracking-tighter">{chorsWin ? 'CHORS ESCAPED' : 'POLICE VICTORY'}</h2>
            <div className="h-px w-full bg-white/10 my-8" />
            <p className="text-slate-500 text-[10px] font-bold uppercase mb-2 tracking-widest">The Vault Combination</p>
            <div className="text-5xl font-mono font-black text-white tracking-[0.4em] mb-8">{vaultCode.join("")}</div>
            <p className="text-slate-500 text-[10px] font-bold uppercase mb-2 tracking-widest">The Police Was</p>
            <div className="w-20 h-20 bg-blue-600 rounded-3xl flex flex-col items-center justify-center mx-auto shadow-xl shadow-blue-600/20">
              <span className="text-[10px] font-bold uppercase">Player</span>
              <span className="text-3xl font-black">{(policeIndex ?? 0) + 1}</span>
            </div>
          </motion.div>
          <button onClick={startGame} className="w-full max-w-xs bg-white text-black py-5 rounded-2xl font-black uppercase tracking-tighter mt-12">Play Again</button>
          <button onClick={onHome} className="mt-6 text-slate-600 font-bold uppercase text-[10px] tracking-widest">Exit Game</button>
        </div>
      );
  }
}