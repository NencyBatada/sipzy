import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Home, RotateCcw, Sparkles, Loader2 } from 'lucide-react';
import { APP_CONFIG } from '../../../config';

interface ChallengeScreenProps {
  players: string[];
  onHome: () => void;
}

interface Challenge {
  text: string;
  category: string;
  intensity: '1' | '2' | '3';
}

const GOOGLE_SHEET_URL = APP_CONFIG.SHEET_URL;

const FALLBACK_CHALLENGES: Challenge[] = [
  { text: "Share a hidden talent with the group!", category: "Fun", intensity: '1' },
];

export function ChallengeScreen({ players, onHome }: ChallengeScreenProps) {
  // --- STATE WITH PERSISTENCE ---
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(() => {
    const saved = localStorage.getItem('game_player_index');
    return saved ? parseInt(saved) : 0;
  });
  
  const [usedChallenges, setUsedChallenges] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('game_used_challenges');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  const [filterIntensity, setFilterIntensity] = useState<'all' | '1' | '2' | '3'>(() => {
    return (localStorage.getItem('game_filter') as 'all' | '1' | '2' | '3') || 'all';
  });

  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(() => {
    const saved = localStorage.getItem('game_current_challenge');
    return saved ? JSON.parse(saved) : null;
  });

  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showTransition, setShowTransition] = useState(false);

  // --- PERSISTENCE EFFECT ---
  useEffect(() => {
    localStorage.setItem('game_player_index', currentPlayerIndex.toString());
    localStorage.setItem('game_used_challenges', JSON.stringify(Array.from(usedChallenges)));
    localStorage.setItem('game_filter', filterIntensity);
    if (currentChallenge) {
      localStorage.setItem('game_current_challenge', JSON.stringify(currentChallenge));
    }
  }, [currentPlayerIndex, usedChallenges, filterIntensity, currentChallenge]);

  useEffect(() => {
    loadChallenges();
  }, []);

const parseCSV = (text: string) => {
  // Splits by any newline character but ignores empty lines
  const rows = text.split(/\r?\n/).filter(row => row.trim() !== '');

  return rows.slice(1).map(row => {
    // Splits by comma, but handles quoted text correctly
    const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); 
    return {
      category: cols[0]?.replace(/^"|"$/g, '').trim() || 'General',
      text: cols[1]?.replace(/^"|"$/g, '').trim() || '',
      intensity: (cols[2]?.replace(/^"|"$/g, '').trim() || '1') as '1' | '2' | '3'
    };
  }).filter(c => c.text.length > 0); // This removes the rows that failed to parse
};

  const loadChallenges = async () => {
    try {
      const response = await fetch(GOOGLE_SHEET_URL);
      if (!response.ok) throw new Error("Network error");
      const text = await response.text();
      const parsedData = parseCSV(text);
      setChallenges(parsedData);
            // ONLY pick a new challenge if we don't have one saved in localStorage
      if (!currentChallenge) {
        pickRandomChallenge(parsedData, usedChallenges, filterIntensity);
      }
    } catch (error) {
      console.error(error);
      setChallenges(FALLBACK_CHALLENGES);
      if (!currentChallenge) {
        pickRandomChallenge(FALLBACK_CHALLENGES, new Set(), 'all');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const pickRandomChallenge = (source: Challenge[], used: Set<string>, intensity: string) => {
    if (!source.length) return;

    let available = source.filter(c => {
      const isUnused = !used.has(c.text);
      const matches = intensity === 'all' || c.intensity === intensity;
      return isUnused && matches;
    });
    
    if (available.length === 0) {
      const newUsed = new Set<string>();
      setUsedChallenges(newUsed);
      available = source.filter(c => intensity === 'all' || c.intensity === intensity);
    }

    const random = available[Math.floor(Math.random() * available.length)];
    if (random) {
      setCurrentChallenge(random);
      setUsedChallenges(prev => new Set([...prev, random.text]));
    }
  };

  const nextRound = () => {
    setShowTransition(true);
    setTimeout(() => {
      setCurrentPlayerIndex((prev) => (prev + 1) % players.length);
      pickRandomChallenge(challenges, usedChallenges, filterIntensity);
      setShowTransition(false);
    }, 600);
  };

const resetGame = () => {
    // Optional: add a small transition effect like the next button
    setShowTransition(true);
    setTimeout(() => {
      // Pick a new challenge WITHOUT changing currentPlayerIndex
      pickRandomChallenge(challenges, usedChallenges, filterIntensity);
      setShowTransition(false);
    }, 400);
  };

  const handleExitToHome = () => {
    if (confirm("Quit game and clear all progress?")) {
      localStorage.removeItem('game_player_index');
      localStorage.removeItem('game_used_challenges');
      localStorage.removeItem('game_filter');
      localStorage.removeItem('game_current_challenge');
      localStorage.removeItem('app_screen'); // If you want to force landing screen
      localStorage.removeItem('app_players'); 
      
      onHome(); // Call the parent function to change the screen
    }
  };

  const getIntensityColor = (level: string) => {
    if (level === '3') return 'bg-red-500 text-white';
    if (level === '2') return 'bg-orange-500 text-white';
    return 'bg-green-500 text-white';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-purple-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-purple-950/20 to-slate-950 p-6 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 mt-4">
        <button onClick={handleExitToHome} className="p-3 rounded-full bg-slate-800/50 border border-slate-700">
          <Home className="w-5 h-5 text-slate-400" />
        </button>
        <div className="text-center">
          <div className="text-slate-400 text-xs uppercase tracking-widest">
            Round {Math.floor(usedChallenges.size / players.length) + 1}
          </div>
        </div>
        <button onClick={resetGame} className="p-3 rounded-full bg-slate-800/50 border border-slate-700">
          <RotateCcw className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      {/* Difficulty Selector */}
      <div className="flex justify-center gap-2 mb-8">
        {(['all', '1', '2', '3'] as const).map((lvl) => (
          <button
            key={lvl}
            onClick={() => {
              setFilterIntensity(lvl);
              pickRandomChallenge(challenges, usedChallenges, lvl);
            }}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
              filterIntensity === lvl 
                ? 'bg-purple-600 border-purple-400 text-white shadow-[0_0_15px_rgba(147,51,234,0.5)]' 
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            {lvl === 'all' ? 'MIXED' : `LVL ${lvl}`}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
        <AnimatePresence mode="wait">
          {showTransition ? (
            <motion.div key="transition" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-cyan-500 flex items-center justify-center shadow-2xl shadow-cyan-500/50">
                <Sparkles className="w-10 h-10 text-white animate-pulse" />
              </div>
              <h2 className="text-3xl text-white font-bold">Next Up!</h2>
            </motion.div>
          ) : (
            <motion.div key="challenge" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
              <div className="text-center">
                <p className="text-slate-400 mb-2">Current Player</p>
                <h1 className="text-5xl font-black bg-gradient-to-r from-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                  {players[currentPlayerIndex]}
                </h1>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-600 to-purple-700 rounded-3xl blur-2xl opacity-30" />
                <div className="relative bg-slate-900/90 border border-white/10 backdrop-blur-xl rounded-3xl p-8 min-h-[250px] flex flex-col items-center justify-center text-center">
                  <div className="absolute top-6 flex gap-2">
                     <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${getIntensityColor(currentChallenge?.intensity || '1')}`}>
                       Level {currentChallenge?.intensity}
                     </span>
                     <span className="px-3 py-1 rounded-full bg-white/10 text-white text-[10px] font-black uppercase">
                       {currentChallenge?.category}
                     </span>
                  </div>
                  <p className="text-white text-2xl font-medium leading-relaxed mt-4">
                    {currentChallenge?.text}
                  </p>
                </div>
              </div>

              <div className="flex justify-center gap-2 overflow-hidden">
                {players.map((p, i) => (
                  <div key={i} className={`w-2 h-2 rounded-full ${i === currentPlayerIndex ? 'bg-fuchsia-500 w-6' : 'bg-slate-700'} transition-all duration-300`} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="max-w-md mx-auto w-full mt-8">
        <button
          onClick={nextRound}
          disabled={showTransition}
          className="w-full py-5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xl shadow-xl hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
        >
          Next Player
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}