import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Clapperboard, Eye, Timer, Check, X, Trophy, Beer } from 'lucide-react';
import { fetchSheet } from '../../lib/sheet';
import { ShareButton } from '../../components/ShareButton';
import { ExitButton } from '../../components/ExitButton';
import { LoadingScreen, LoadError } from '../../components/LoadState';
import { APP_CONFIG } from '../../../config';
import { Charade, LevelChoice, LEVELS, parseCharades, buildDeck, pointsFor, drinkResult, teamForTurn, isGameOver, winner } from './logic';

// handoff: "Team A, pick an actor" · peek: actor reads the title · acting: timer runs · scored: turn result
type Stage = 'setup' | 'handoff' | 'peek' | 'acting' | 'scored' | 'final';

const TIMES = [60, 90, 120];
const ROUNDS = [3, 5, 8];
const TEAMS_KEY = 'charades_team_names';

const page = 'min-h-screen bg-slate-950 p-6 flex flex-col items-center text-white text-center';
const primaryBtn = 'w-full max-w-sm bg-amber-500 text-black py-5 rounded-2xl font-black uppercase tracking-tighter text-lg disabled:opacity-30';
const chip = (on: boolean) => `px-4 py-2 rounded-full border text-sm font-bold ${on ? 'bg-amber-500 text-black border-amber-500' : 'border-white/15 text-slate-300'}`;

export function DumbCharades({ onHome }: { onHome: () => void }) {
  const [items, setItems] = useState<Charade[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [teams, setTeams] = useState<[string, string]>(() => {
    try { const t = JSON.parse(localStorage.getItem(TEAMS_KEY) || ''); if (t?.length === 2) return t; } catch { /* ignore */ }
    return ['Team A', 'Team B'];
  });
  const [level, setLevel] = useState<LevelChoice>('Mixed');
  const [seconds, setSeconds] = useState(90);
  const [rounds, setRounds] = useState(5);

  const [stage, setStage] = useState<Stage>('setup');
  const [deck, setDeck] = useState<Charade[]>([]);
  const [turn, setTurn] = useState(0);
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [lastGuessed, setLastGuessed] = useState(false);
  const [showTitle, setShowTitle] = useState(false);

  const load = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const parsed = parseCharades(await fetchSheet(APP_CONFIG.CHARADES_SHEET_URL));
      if (parsed.length === 0) throw new Error('Charades sheet is empty');
      setItems(parsed);
    } catch (e) {
      console.error('Error loading charades:', e);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  // Countdown while acting; time up = no point.
  useEffect(() => {
    if (stage !== 'acting') return;
    if (timeLeft <= 0) {
      navigator.vibrate?.([300, 100, 300]);
      endTurn(false);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [stage, timeLeft]);

  const team = teamForTurn(turn);
  const current = deck[0];
  const teamName = (i: number) => teams[i].trim() || (i === 0 ? 'Team A' : 'Team B');

  const startGame = () => {
    localStorage.setItem(TEAMS_KEY, JSON.stringify(teams));
    setDeck(buildDeck(items, level));
    setTurn(0);
    setScores([0, 0]);
    setStage('handoff');
  };

  const endTurn = (guessed: boolean) => {
    const pts = current ? pointsFor(current.level) : 1;
    if (guessed) setScores((s) => (team === 0 ? [s[0] + pts, s[1]] : [s[0], s[1] + pts]));
    setLastGuessed(guessed);
    setStage('scored');
  };

  const nextTurn = () => {
    const rest = deck.slice(1);
    const nextT = turn + 1;
    setDeck(rest);
    setTurn(nextT);
    setShowTitle(false);
    setStage(isGameOver(nextT, rounds, rest.length) ? 'final' : 'handoff');
  };

  const Scoreboard = () => (
    <div className="w-full max-w-sm grid grid-cols-2 gap-2">
      {[0, 1].map((i) => (
        <div key={i} className={`rounded-2xl p-3 border ${team === i && stage !== 'final' ? 'border-amber-500 bg-amber-500/10' : 'border-white/10 bg-white/5'}`}>
          <p className="text-xs font-bold text-slate-400 truncate">{teamName(i)}</p>
          <p className="text-3xl font-black">{scores[i]}</p>
        </div>
      ))}
    </div>
  );

  if (loading) return <LoadingScreen label="Loading movies…" accent="text-amber-500" />;
  if (loadError) return <LoadError what="movies" onRetry={load} onHome={onHome} />;

  const exit = <ExitButton onExit={onHome} confirmText="Leave the game? Scores will be lost." />;

  switch (stage) {
    case 'setup': {
      return (
        <div className={`${page} gap-6 py-10`}>
          <Clapperboard className="text-amber-500" size={44} />
          <div>
            <h1 className="text-4xl font-black uppercase italic">Dumb Charades</h1>
            <p className="text-slate-400 text-sm mt-3 max-w-xs mx-auto">
              Two teams. One player acts out a Bollywood movie without speaking. Guess it and the other team drinks. Miss it and your team drinks!
            </p>
          </div>

          <div className="w-full max-w-sm space-y-5 bg-white/5 border border-white/10 rounded-[2rem] p-5 text-left">
            <div>
              <p className="text-sm font-bold text-slate-300 mb-2">Teams</p>
              <div className="grid grid-cols-2 gap-2">
                {[0, 1].map((i) => (
                  <input
                    key={i}
                    aria-label={`Team ${i + 1} name`}
                    value={teams[i]}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setTeams((t) => (i === 0 ? [e.target.value.slice(0, 14), t[1]] : [t[0], e.target.value.slice(0, 14)]))}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-3 font-bold focus:border-amber-500 focus:outline-none"
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-300 mb-2">Level</p>
              <div className="flex flex-wrap gap-2">
                {(['Mixed', ...LEVELS] as LevelChoice[]).map((l) => (
                  <button key={l} onClick={() => setLevel(l)} disabled={l !== 'Mixed' && !items.some((c) => c.level === l)} className={`${chip(level === l)} disabled:opacity-30`}>{l}</button>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-2">Easy = 1 sip / point · Medium = 2 · Hard = 3</p>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-300 mb-2">Time per turn</p>
              <div className="flex gap-2">{TIMES.map((t) => <button key={t} onClick={() => setSeconds(t)} className={chip(seconds === t)}>{t}s</button>)}</div>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-300 mb-2">Turns per team</p>
              <div className="flex gap-2">{ROUNDS.map((r) => <button key={r} onClick={() => setRounds(r)} className={chip(rounds === r)}>{r}</button>)}</div>
            </div>
          </div>

          <button onClick={startGame} className={primaryBtn}>Start game</button>
          <button onClick={onHome} className="text-slate-500 text-sm font-bold uppercase tracking-widest">Home</button>
        </div>
      );
    }

    case 'handoff':
      return (
        <div className={`${page} justify-between py-10`}>
          {exit}
          <Scoreboard />
          <div>
            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Turn {Math.floor(turn / 2) + 1} of {rounds}</p>
            <h2 className="text-5xl font-black mt-3 break-words">{teamName(team)}</h2>
            <p className="text-slate-300 mt-4 max-w-xs mx-auto">Pick one player to act. Give them the phone. Nobody else should look!</p>
          </div>
          <button onClick={() => setStage('peek')} className={`${primaryBtn} flex items-center justify-center gap-2`}><Eye size={20} /> I'm acting, show me</button>
        </div>
      );

    case 'peek':
      return (
        <div className={`${page} justify-between py-10`}>
          {exit}
          <p className="text-slate-400 text-sm">Actor only. Act this out, no talking!</p>
          <div className="w-full max-w-sm rounded-[2.5rem] border-2 border-amber-500 bg-amber-500/5 p-8">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-3">{current?.level} · {current ? pointsFor(current.level) : 1} pts</p>
            <p className="text-4xl font-black leading-tight break-words">{current?.title}</p>
          </div>
          <button onClick={() => { setTimeLeft(seconds); setStage('acting'); }} className={`${primaryBtn} flex items-center justify-center gap-2`}><Timer size={20} /> Start the timer</button>
        </div>
      );

    case 'acting': {
      const pct = (timeLeft / seconds) * 100;
      const low = timeLeft <= 10;
      return (
        <div className={`${page} justify-between py-10`}>
          {exit}
          <p className="text-slate-300 font-bold">{teamName(team)} is guessing…</p>
          <div className="flex flex-col items-center">
            <div className={`text-[7rem] font-black leading-none tabular-nums ${low ? 'text-red-500 animate-pulse' : ''}`}>{timeLeft}</div>
            <div className="w-64 h-2 bg-white/10 rounded-full mt-4 overflow-hidden">
              <div className={`h-full transition-all duration-1000 ${low ? 'bg-red-500' : 'bg-amber-500'}`} style={{ width: `${pct}%` }} />
            </div>
            <button
              onPointerDown={() => setShowTitle(true)}
              onPointerUp={() => setShowTitle(false)}
              onPointerLeave={() => setShowTitle(false)}
              className="mt-8 text-slate-400 text-sm border border-white/10 rounded-full px-4 py-2 select-none"
            >
              {showTitle ? current?.title : 'Hold to peek (actor only)'}
            </button>
          </div>
          <div className="w-full max-w-sm space-y-3">
            <button onClick={() => endTurn(true)} className="w-full bg-green-600 py-5 rounded-2xl font-black uppercase tracking-tighter text-lg flex items-center justify-center gap-2"><Check size={22} /> They guessed it!</button>
            <button onClick={() => endTurn(false)} className="w-full text-slate-500 font-bold uppercase text-xs tracking-widest flex items-center justify-center gap-1"><X size={14} /> Give up</button>
          </div>
        </div>
      );
    }

    case 'scored': {
      const lvl = current?.level ?? 'Easy';
      const drink = drinkResult(team, lastGuessed, lvl);
      return (
        <div className={`${page} justify-between py-10`}>
          {exit}
          <Scoreboard />
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-sm">
            <p className={`text-4xl font-black uppercase ${lastGuessed ? 'text-green-400' : 'text-red-400'}`}>
              {lastGuessed ? `+${pointsFor(lvl)} point${pointsFor(lvl) > 1 ? 's' : ''}!` : timeLeft <= 0 ? "Time's up!" : 'No point'}
            </p>
            <p className="text-slate-400 mt-4 text-sm">It was</p>
            <p className="text-3xl font-black mt-1 break-words">{current?.title}</p>
            <div className="mt-8 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-center justify-center gap-3">
              <Beer className="text-amber-400 shrink-0" size={28} />
              <p className="text-lg font-black text-left">
                {teamName(drink.team)} drinks {drink.sips} sip{drink.sips > 1 ? 's' : ''}!
              </p>
            </div>
          </motion.div>
          <button onClick={nextTurn} className={primaryBtn}>
            {isGameOver(turn + 1, rounds, deck.length - 1) ? 'See results' : `Next: ${teamName(teamForTurn(turn + 1))}`}
          </button>
        </div>
      );
    }

    case 'final': {
      const w = winner(scores);
      return (
        <div className={`${page} justify-center gap-8`}>
          <Trophy className="text-amber-400" size={56} />
          <h2 className="text-5xl font-black uppercase tracking-tighter break-words">{w === 'tie' ? "It's a tie!" : `Winner: ${teamName(w)}`}</h2>
          <Scoreboard />
          {deck.length === 0 && <p className="text-slate-500 text-sm">You've played every movie in this category.</p>}
          <button onClick={startGame} className={primaryBtn}>Play again</button>
          <ShareButton path="/dumb-charades" text="Dumb Charades on your phone, try it at your next party! 🎬" label="Share this game" />
          <button onClick={() => setStage('setup')} className="text-slate-400 font-bold uppercase text-xs tracking-widest">Change settings</button>
          <button onClick={onHome} className="text-slate-600 font-bold uppercase text-xs tracking-widest">Exit game</button>
        </div>
      );
    }
  }
}
