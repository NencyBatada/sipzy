import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Shield, Search, Lock, Gavel, AlertCircle, Users, Eye, ArrowRight } from 'lucide-react';
import { HowToPlayModal } from './howToPlay';
import { ShareButton } from '../../components/ShareButton';
import { ExitButton } from '../../components/ExitButton';
import { playersForGame, savePlayers } from '../../lib/players';
import { generateVaultCode, generateFakeDigit, getFeedback, getChorDigit, outcomeAfterKick } from './logic';

// pass: "hand the phone to X" · reveal: X sees their role · discussion · kick: vote after a wrong code
type GameState = 'setup' | 'pass' | 'reveal' | 'discussion' | 'kick' | 'guess' | 'result';

const MIN_PLAYERS = 4;
const MAX_PLAYERS = 10;

const defaultName = (i: number) => `Player ${i + 1}`;
const loadNames = () => playersForGame(MIN_PLAYERS, MAX_PLAYERS);

export function HeistGame({ onHome }: { onHome: () => void }) {
  const [gameState, setGameState] = useState<GameState>('setup');
  const [names, setNames] = useState<string[]>(loadNames);
  const [traitorIndex, setTraitorIndex] = useState(0);
  const [vaultCode, setVaultCode] = useState<string[]>([]);
  const [fakeDigit, setFakeDigit] = useState('');
  const [kicked, setKicked] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [showHowTo, setShowHowTo] = useState(false);

  const [history, setHistory] = useState<{ guess: string; correct: number; misplaced: number }[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);
  const [currentGuess, setCurrentGuess] = useState<string[]>([]);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const playerCount = names.length;
  const nameOf = (i: number) => names[i]?.trim() || defaultName(i);

  const setPlayerCount = (n: number) => {
    const count = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, n));
    setNames((prev) => Array.from({ length: count }, (_, i) => prev[i] ?? defaultName(i)));
  };

  const startGame = () => {
    savePlayers(names);
    const digits = generateVaultCode(playerCount - 1);
    setVaultCode(digits);
    setFakeDigit(generateFakeDigit(digits));
    setTraitorIndex(Math.floor(Math.random() * playerCount));
    setKicked([]);
    setSelected(null);
    setHistory([]);
    setRevealIndex(0);
    setCurrentGuess(Array(digits.length).fill(''));
    setGameState('pass');
  };

  const submitGuess = () => {
    const feedback = getFeedback(vaultCode, currentGuess);
    setHistory([{ guess: currentGuess.join(''), ...feedback }, ...history]);
    setCurrentGuess(Array(vaultCode.length).fill(''));
    setSelected(null);
    setGameState(feedback.correct === vaultCode.length ? 'result' : 'kick');
  };

  const confirmKick = () => {
    if (selected === null) return;
    const newKicked = [...kicked, selected];
    setKicked(newKicked);
    setSelected(null);
    setGameState(outcomeAfterKick(newKicked, traitorIndex, playerCount) ? 'result' : 'discussion');
  };

  const page = 'min-h-screen bg-slate-950 p-6 flex flex-col items-center text-white text-center';
  const primaryBtn = 'w-full max-w-sm bg-blue-600 py-5 rounded-2xl font-black uppercase tracking-tighter text-lg disabled:opacity-30';

  const exit = gameState !== 'setup' && gameState !== 'result' && <ExitButton onExit={onHome} />;

  switch (gameState) {
    case 'setup':
      return (
        <div className={`${page} gap-6 py-10`}>
          <HowToPlayModal isOpen={showHowTo} onClose={() => setShowHowTo(false)} />
          <Shield className="text-blue-500" size={44} />
          <div>
            <h1 className="text-4xl font-black uppercase italic leading-none">Traitor amongst Chors</h1>
            <p className="text-slate-400 text-sm mt-3 max-w-xs mx-auto">
              A gang of chors must crack the vault code together. One of them is a secret police informer.
            </p>
            <button
              onClick={() => setShowHowTo(true)}
              className="mt-3 text-blue-400 text-xs font-black uppercase tracking-widest border-b border-blue-400/40"
            >
              How to play
            </button>
          </div>

          <div className="bg-white/5 p-5 rounded-[2rem] border border-white/10 w-full max-w-sm">
            <div className="flex items-center justify-between mb-4">
              <span className="flex items-center gap-2 text-slate-300 font-bold text-sm"><Users size={18} /> Who's playing?</span>
              <div className="flex items-center gap-3">
                <button aria-label="Fewer players" onClick={() => setPlayerCount(playerCount - 1)} disabled={playerCount <= MIN_PLAYERS} className="w-9 h-9 rounded-full bg-white/10 text-xl disabled:opacity-20">−</button>
                <span className="text-2xl font-black w-6">{playerCount}</span>
                <button aria-label="More players" onClick={() => setPlayerCount(playerCount + 1)} disabled={playerCount >= MAX_PLAYERS} className="w-9 h-9 rounded-full bg-white/10 text-xl disabled:opacity-20">+</button>
              </div>
            </div>
            <div className="space-y-2">
              {names.map((n, i) => (
                <input
                  key={i}
                  value={n}
                  aria-label={`Name of player ${i + 1}`}
                  onFocus={(e) => n === defaultName(i) && e.target.select()}
                  onChange={(e) => setNames((prev) => prev.map((p, j) => (j === i ? e.target.value.slice(0, 16) : p)))}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 font-bold focus:border-blue-500 focus:outline-none"
                />
              ))}
            </div>
            <p className="text-slate-500 text-xs mt-3">{MIN_PLAYERS}–{MAX_PLAYERS} players · one phone, passed around</p>
          </div>

          <button onClick={startGame} className={primaryBtn}>Start Game</button>
          <button onClick={onHome} className="text-slate-500 text-sm font-bold uppercase tracking-widest">Home</button>
        </div>
      );

    case 'pass':
      return (
        <div className={`${page} justify-center gap-8`}>
          {exit}
          <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em]">Secret role {revealIndex + 1} of {playerCount}</p>
          <div>
            <p className="text-slate-400 text-lg">Pass the phone to</p>
            <h2 className="text-5xl font-black mt-2 break-words">{nameOf(revealIndex)}</h2>
          </div>
          <p className="text-slate-500 text-sm max-w-xs">Everyone else, look away! Only {nameOf(revealIndex)} should see the next screen.</p>
          <button onClick={() => setGameState('reveal')} className={`${primaryBtn} flex items-center justify-center gap-2`}>
            <Eye size={20} /> I'm {nameOf(revealIndex)}, show my role
          </button>
        </div>
      );

    case 'reveal': {
      const isTraitor = revealIndex === traitorIndex;
      const isLast = revealIndex === playerCount - 1;
      const next = () => {
        if (isLast) setGameState('discussion');
        else { setRevealIndex((i) => i + 1); setGameState('pass'); }
      };
      return (
        <div className={`${page} justify-between`}>
          <p className="mt-6
          {exit} text-sm font-bold text-slate-400">{nameOf(revealIndex)}, you are…</p>
          <div className={`w-full max-w-sm rounded-[2.5rem] border-2 p-8 ${isTraitor ? 'border-red-500 bg-red-500/5' : 'border-yellow-500 bg-yellow-500/5'}`}>
            {isTraitor ? (
              <>
                <Shield size={56} className="text-red-500 mx-auto mb-3" />
                <h3 className="text-4xl font-black text-red-500 tracking-tighter">THE TRAITOR</h3>
                <p className="text-slate-300 text-sm mt-3">You secretly work for the police. Act like a chor and stop the gang from cracking the code.</p>
                <p className="text-[10px] text-slate-500 mt-6 mb-1 uppercase tracking-widest">The real code</p>
                <div className="text-3xl font-mono font-black tracking-[0.3em]">{vaultCode.join('')}</div>
                <p className="text-[10px] text-red-400 mt-5 mb-1 uppercase tracking-widest font-bold">Your fake digit (claim this one)</p>
                <div className="text-6xl font-black text-red-500">{fakeDigit}</div>
              </>
            ) : (
              <>
                <Search size={56} className="text-yellow-500 mx-auto mb-3" />
                <h3 className="text-4xl font-black text-yellow-500 tracking-tighter">A CHOR</h3>
                <p className="text-slate-300 text-sm mt-3">You hold one digit of the vault code. Share it with the gang, but watch out: one player is lying.</p>
                <p className="text-[10px] text-slate-500 mt-6 mb-1 uppercase tracking-widest">Your digit</p>
                <div className="text-8xl font-black">{getChorDigit(vaultCode, revealIndex, traitorIndex)}</div>
              </>
            )}
          </div>
          <button onClick={next} className="w-full max-w-sm bg-white text-black py-5 rounded-2xl font-black uppercase tracking-tighter flex items-center justify-center gap-2">
            {isLast ? 'Got it, start discussing' : <>Got it, hide &amp; pass to {nameOf(revealIndex + 1)} <ArrowRight size={18} /></>}
          </button>
        </div>
      );
    }

    case 'discussion':
    case 'kick': {
      const active = names.map((_, i) => i).filter((i) => !kicked.includes(i));
      return (
        <div className={`${page} gap-5`}>
          {exit}
          {gameState === 'discussion' ? (
            <div className="w-full max-w-sm bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4 text-left">
              <p className="text-blue-300 font-black uppercase text-xs tracking-widest mb-2">What to do now</p>
              <ol className="text-sm text-slate-200 space-y-1 list-decimal list-inside">
                <li>Everyone says their digit out loud.</li>
                <li>The code uses each chor's digit once, <b>smallest to largest</b>.</li>
                <li>Spot the liar: whose digit doesn't fit?</li>
                <li>Agree on a code and enter it.</li>
              </ol>
            </div>
          ) : (
            <div className="w-full max-w-sm bg-red-500/10 border border-red-500/40 rounded-2xl p-4">
              <p className="flex items-center justify-center gap-2 text-red-400 font-black uppercase tracking-widest"><AlertCircle size={18} /> Wrong code!</p>
              <p className="text-sm text-slate-300 mt-1">Vote on who you think the traitor is and kick them out.</p>
            </div>
          )}

          {history.length > 0 && (
            <div className="w-full max-w-sm">
              <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2 text-left">Past attempts</p>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {history.map((h, i) => (
                  <div key={i} className="flex justify-between items-center bg-slate-900/60 p-3 rounded-xl border border-white/5">
                    <span className="font-mono text-xl tracking-[0.3em] font-bold">{h.guess}</span>
                    <span className="text-xs text-left">
                      <span className="text-green-400 font-bold">{h.correct} right spot</span>
                      <span className="text-slate-600"> · </span>
                      <span className="text-yellow-400 font-bold">{h.misplaced} wrong spot</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="w-full max-w-sm bg-white/5 p-4 rounded-[2rem] border border-white/10">
            <p className="flex items-center justify-center gap-2 mb-3 font-black uppercase text-sm">
              <Gavel size={16} className={gameState === 'kick' ? 'text-red-500' : 'text-slate-500'} />
              {gameState === 'kick' ? 'Tap who to kick out' : `Players (${active.length} left)`}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {names.map((_, i) => {
                const out = kicked.includes(i);
                const isSel = selected === i;
                return (
                  <button
                    key={i}
                    disabled={out || gameState !== 'kick'}
                    onClick={() => setSelected(i)}
                    className={`p-3 rounded-xl border font-bold text-sm truncate transition-all ${
                      out ? 'opacity-30 line-through border-white/5 text-slate-500'
                        : isSel ? 'bg-red-600 border-red-500'
                        : gameState === 'kick' ? 'bg-white/5 border-white/20 hover:border-red-500/60'
                        : 'bg-white/5 border-white/10 cursor-default'
                    }`}
                  >
                    {nameOf(i)}{out && ' (out)'}
                  </button>
                );
              })}
            </div>
          </div>

          {gameState === 'discussion' ? (
            <button onClick={() => setGameState('guess')} className={primaryBtn}>Enter the code</button>
          ) : (
            <button onClick={confirmKick} disabled={selected === null} className="w-full max-w-sm bg-red-600 py-5 rounded-2xl font-black uppercase tracking-tighter text-lg disabled:opacity-30">
              {selected === null ? 'Choose a player' : `Kick out ${nameOf(selected)}`}
            </button>
          )}
        </div>
      );
    }

    case 'guess':
      return (
        <div className={`${page} justify-center`}>
          {exit}
          <h2 className="text-3xl font-black uppercase italic tracking-tighter">Enter the code</h2>
          <p className="text-sm text-slate-400 mt-2 mb-8">{vaultCode.length} digits, smallest to largest</p>
          <div className="flex gap-2 mb-10">
            {currentGuess.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputs.current[i] = el; }}
                inputMode="numeric"
                maxLength={1}
                autoFocus={i === 0}
                aria-label={`Digit ${i + 1}`}
                value={digit}
                onChange={(e) => {
                  const d = e.target.value.replace(/\D/g, '').slice(-1);
                  setCurrentGuess((g) => g.map((x, j) => (j === i ? d : x)));
                  if (d && i < currentGuess.length - 1) inputs.current[i + 1]?.focus();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Backspace' && !digit && i > 0) inputs.current[i - 1]?.focus();
                }}
                className="w-11 h-16 bg-slate-900 border-2 border-white/15 rounded-xl text-center text-3xl font-black focus:border-blue-500 focus:outline-none"
              />
            ))}
          </div>
          <div className="w-full max-w-sm space-y-4">
            <button onClick={submitGuess} disabled={currentGuess.includes('')} className="w-full bg-green-600 py-5 rounded-2xl font-black uppercase tracking-tighter text-lg disabled:opacity-30">
              Try this code
            </button>
            <button onClick={() => setGameState('discussion')} className="w-full text-slate-500 font-bold uppercase text-xs tracking-widest">Back</button>
          </div>
        </div>
      );

    case 'result': {
      const chorsWin = kicked.includes(traitorIndex) || history[0]?.correct === vaultCode.length;
      const reason = history[0]?.correct === vaultCode.length && !kicked.includes(traitorIndex)
        ? 'The gang cracked the vault code!'
        : chorsWin ? 'The gang caught the traitor!' : 'The traitor got every chor kicked out.';
      return (
        <div className={`${page} justify-center`}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`p-8 rounded-[3rem] border-2 w-full max-w-sm ${chorsWin ? 'bg-green-500/5 border-green-500' : 'bg-red-500/5 border-red-500'}`}
          >
            <h2 className="text-5xl font-black uppercase leading-none tracking-tighter">{chorsWin ? 'Chors win' : 'Traitor wins'}</h2>
            <p className="text-slate-300 mt-3">{reason}</p>
            <div className="h-px w-full bg-white/10 my-6" />
            <p className="text-slate-500 text-[10px] font-bold uppercase mb-1 tracking-widest">The traitor was</p>
            <p className="text-4xl font-black text-red-400 break-words">{nameOf(traitorIndex)}</p>
            <p className="text-slate-500 text-[10px] font-bold uppercase mt-6 mb-1 tracking-widest">The code was</p>
            <div className="text-4xl font-mono font-black tracking-[0.3em]">{vaultCode.join('')}</div>
          </motion.div>
          <button onClick={startGame} className="w-full max-w-sm bg-white text-black py-5 rounded-2xl font-black uppercase tracking-tighter mt-10">Play again</button>
          <ShareButton path="/imposter" text="We just played Traitor amongst Chors, try it! 🕵️" label="Share this game" className="mt-4" />
          <button onClick={() => setGameState('setup')} className="mt-4 text-slate-400 font-bold uppercase text-xs tracking-widest">Change players</button>
          <button onClick={onHome} className="mt-4 text-slate-600 font-bold uppercase text-xs tracking-widest">Exit game</button>
        </div>
      );
    }
  }
}
