import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Home, RotateCcw, Sparkles, WifiOff, Loader2 } from 'lucide-react';

interface ChallengeScreenProps {
  players: string[];
  onHome: () => void;
}

interface Challenge {
  text: string;
  category: string;
  intensity: '1' | '2' | '3'; // 1=Chill, 2=Medium, 3=Spicy
}

// FALLBACK DATA (Used if offline or fetch fails)
const FALLBACK_CHALLENGES: Challenge[] = [
  // { text: "Take a sip and share your most embarrassing moment", category: "Truth", intensity: '2' },
];

// 🔴 PASTE YOUR GOOGLE SHEET CSV LINK HERE 🔴
const GOOGLE_SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR6KpEAGHlA6cXcJt69L9cH2CLASEXkQoP8qpWOA5qDI-bh2Yaeb5v7tuFZpyFeTfrxFwBT--1YoyJT/pub?gid=0&single=true&output=csv"; 

export function ChallengeScreen({ players, onHome }: ChallengeScreenProps) {
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  
  // Game State
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
  const [usedChallenges, setUsedChallenges] = useState<Set<string>>(new Set());
  
  // UI State
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [showTransition, setShowTransition] = useState(false);

  useEffect(() => {
    loadChallenges();
  }, []);

  const parseCSV = (text: string) => {
    // Simple CSV parser that handles quotes
    const rows = text.split('\n').slice(1); // Remove header
    return rows.map(row => {
      // Split by comma, but handle potential commas inside quotes if you use them in the sheet
      const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); 
      return {
        category: cols[0]?.trim() || 'General',
        text: cols[1]?.replace(/^"|"$/g, '').trim() || '', // Remove quotes
        intensity: (cols[2]?.trim() || '1') as '1' | '2' | '3'
      };
    }).filter(c => c.text.length > 0);
  };



const loadChallenges = async () => {
    try {
      // 1. Improved check: Just make sure it starts with https
      if (!GOOGLE_SHEET_URL.startsWith("https")) {
        throw new Error("Invalid or missing URL");
      }
      
      const response = await fetch(GOOGLE_SHEET_URL);
      
      if (!response.ok) throw new Error("Network response was not ok");
      
      const text = await response.text();
      const parsedData = parseCSV(text);
      
      if (parsedData && parsedData.length > 0) {
        setChallenges(parsedData);
        pickRandomChallenge(parsedData, new Set());
      } else {
        throw new Error("Parsed data is empty. Check your sheet content.");
      }
    } catch (error) {
      console.error("Fetch failed, using local fallback:", error);
      setIsOffline(true);
      
      // Ensure we have at least one fallback so it doesn't crash
      const fallback = FALLBACK_CHALLENGES.length > 0 
        ? FALLBACK_CHALLENGES 
        : [{ text: "No challenges found. Check your connection.", category: "System", intensity: '1' as const }];
      
      setChallenges(fallback);
      pickRandomChallenge(fallback, new Set());
    } finally {
      setIsLoading(false);
    }
  };

  const pickRandomChallenge = (sourceChallenges: Challenge[], used: Set<string>) => {
    // Safety check: if the list is empty, don't try to pick
    if (!sourceChallenges || sourceChallenges.length === 0) return;

    let available = sourceChallenges.filter(c => !used.has(c.text));
    
    if (available.length === 0) {
      used = new Set();
      available = sourceChallenges;
    }

    const random = available[Math.floor(Math.random() * available.length)];
    
    // Final safety check
    if (random) {
      setCurrentChallenge(random);
      setUsedChallenges(new Set([...used, random.text]));
    }
  };

  const nextRound = () => {
    setShowTransition(true);
    setTimeout(() => {
      setCurrentPlayerIndex((currentPlayerIndex + 1) % players.length);
      pickRandomChallenge(challenges, usedChallenges);
      setShowTransition(false);
    }, 600);
  };

  const resetGame = () => {
    setCurrentPlayerIndex(0);
    setUsedChallenges(new Set());
    pickRandomChallenge(challenges, new Set());
  };

  const currentPlayer = players[currentPlayerIndex];

  // Helper for intensity badge color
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
      {/* Header Controls */}
      <div className="flex justify-between items-center mb-8 mt-4">
        <button
          onClick={onHome}
          className="p-3 rounded-full bg-slate-800/50 border-2 border-slate-700 hover:border-slate-600 transition-colors"
        >
          <Home className="w-5 h-5 text-slate-400" />
        </button>

        <div className="flex flex-col items-center">
          <div className="text-slate-400 text-xs uppercase tracking-widest mb-1">
            Round {Math.floor((currentPlayerIndex + usedChallenges.size) / players.length) + 1}
          </div>
          {isOffline && (
            <div className="flex items-center gap-1 text-xs text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded-full">
              <WifiOff className="w-3 h-3" /> Offline Mode
            </div>
          )}
        </div>

        <button
          onClick={resetGame}
          className="p-3 rounded-full bg-slate-800/50 border-2 border-slate-700 hover:border-slate-600 transition-colors"
        >
          <RotateCcw className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
        <AnimatePresence mode="wait">
          {showTransition ? (
            <motion.div
              key="transition"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center"
            >
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-2xl shadow-cyan-500/50">
                <Sparkles className="w-10 h-10 text-white animate-pulse" />
              </div>
              <h2 className="text-3xl text-white mb-2">Get Ready!</h2>
              <p className="text-slate-400">Next player up...</p>
            </motion.div>
          ) : (
            <motion.div
              key="challenge"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Player Name */}
              <div className="text-center">
                <p className="text-slate-400 mb-2">It's your turn</p>
                <motion.h1
                  className="text-6xl tracking-tight bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent font-bold"
                >
                  {currentPlayer}
                </motion.h1>
              </div>

              {/* Challenge Card */}
              <motion.div
                initial={{ rotateY: -90 }}
                animate={{ rotateY: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-500 to-purple-600 rounded-3xl blur-2xl opacity-50 group-hover:opacity-60 transition-opacity" />
                
                <div className="relative bg-slate-900/90 border border-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl min-h-[280px] flex flex-col items-center justify-center text-center">
                  
                  {/* Category Pill */}
                  <div className="absolute top-6 flex gap-2">
                     <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getIntensityColor(currentChallenge?.intensity || '1')}`}>
                       Level {currentChallenge?.intensity || '1'}
                     </span>
                     <span className="px-3 py-1 rounded-full bg-white/10 text-white text-xs font-bold uppercase tracking-wider">
                       {currentChallenge?.category || 'Fun'}
                     </span>
                  </div>

                  <p className="text-white text-2xl leading-relaxed mt-4">
                    {currentChallenge?.text}
                  </p>
                </div>

                <div className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-yellow-400 flex items-center justify-center shadow-lg animate-bounce">
                  <Sparkles className="w-6 h-6 text-slate-900" />
                </div>
              </motion.div>

              {/* Players Queue */}
              <div className="flex items-center justify-center gap-2 flex-wrap">
                {players.map((player, index) => (
                  <div
                    key={index}
                    className={`
                      px-4 py-2 rounded-full text-sm transition-all
                      ${index === currentPlayerIndex 
                        ? 'bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white shadow-lg shadow-fuchsia-500/50 scale-110' 
                        : 'bg-slate-800/50 text-slate-400'
                      }
                    `}
                  >
                    {player}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Next Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="max-w-md mx-auto w-full mt-8"
      >
        <button
          onClick={nextRound}
          disabled={showTransition}
          className="w-full py-5 rounded-3xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-2xl shadow-cyan-500/50 hover:shadow-cyan-500/70 active:scale-95 transition-all flex items-center justify-center gap-3 group disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="text-xl font-semibold">Next Round</span>
          <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
        </button>
      </motion.div>
    </div>
  );
}