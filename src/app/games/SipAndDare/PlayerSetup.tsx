import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserPlus, X, Play, ArrowLeft, Sparkles } from 'lucide-react';
import { getPlayers, savePlayers } from '../../lib/players';

interface PlayerSetupProps {
  onStart: (players: string[]) => void;
  onBack: () => void;
}

export function PlayerSetup({ onStart, onBack }: PlayerSetupProps) {
  // Prefill from the shared player list (at least 2 slots)
  const [players, setPlayers] = useState<string[]>(() => {
    const saved = getPlayers().slice(0, 10);
    while (saved.length < 2) saved.push('');
    return saved;
  });
  const [error, setError] = useState('');

  const addPlayer = () => {
    if (players.length < 10) {
      setPlayers([...players, '']);
      setError('');
    }
  };

  const removePlayer = (index: number) => {
    if (players.length > 2) {
      setPlayers(players.filter((_, i) => i !== index));
      setError('');
    }
  };

  const updatePlayer = (index: number, value: string) => {
    const newPlayers = [...players];
    newPlayers[index] = value;
    setPlayers(newPlayers);
    setError('');
  };

  const handleStart = () => {
    // Fill empty names with "Player X"
    const finalPlayers = players.map((p, i) => 
      p.trim() === '' ? `Player ${i + 1}` : p.trim()
    );
    
    if (finalPlayers.length < 2) {
      setError('Add at least 2 players to start! 🎮');
      return;
    }

    savePlayers(finalPlayers);
    onStart(finalPlayers);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-fuchsia-950/20 to-slate-950 p-6 flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 mt-8"
      >
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="text-center max-w-md mx-auto">
          <h1 className="text-5xl tracking-tight bg-gradient-to-r from-fuchsia-400 to-purple-400 bg-clip-text text-transparent mb-4 font-bold">
            Who's Playing?
          </h1>
          
          {/* Lazy Instructions - Moved to Top */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-2xl p-4 mb-8"
          >
            <div className="flex items-center justify-center gap-2 text-fuchsia-300 mb-1">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-semibold uppercase tracking-wider">Quick Setup Tip</span>
            </div>
            <p className="text-slate-300 text-sm">
              Too lazy to type? Just add the number of slots you need and hit <span className="text-white font-medium">Start</span> then follow the circle as <span className="text-fuchsia-300">Player 1, 2, 3...</span>
            </p>
          </motion.div>
        </div>
      </motion.div>

      {/* Player List */}
      <div className="flex-1 max-w-md mx-auto w-full space-y-3 mb-8">
        <AnimatePresence mode="popLayout">
          {players.map((player, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center shadow-lg shadow-fuchsia-500/20">
                  <span className="text-white font-bold">{index + 1}</span>
                </div>

                <input
                  type="text"
                  value={player}
                  onChange={(e) => updatePlayer(index, e.target.value)}
                  placeholder={`Player ${index + 1}`}
                  className="flex-1 bg-slate-800/40 border-2 border-slate-700/50 rounded-2xl px-5 py-4 text-white placeholder:text-slate-600 focus:border-fuchsia-500/50 focus:outline-none transition-all"
                  maxLength={20}
                />

                {players.length > 2 && (
                  <button
                    onClick={() => removePlayer(index)}
                    className="flex-shrink-0 w-10 h-10 rounded-full hover:bg-red-500/10 transition-colors flex items-center justify-center group"
                  >
                    <X className="w-5 h-5 text-slate-500 group-hover:text-red-400" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Add Player Button */}
        {players.length < 10 && (
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={addPlayer}
            className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-700/50 text-slate-400 hover:border-fuchsia-500/50 hover:text-fuchsia-400 transition-all flex items-center justify-center gap-2 group bg-slate-800/20"
          >
            <UserPlus className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            Add Another Player
          </motion.button>
        )}
      </div>

      {/* Footer Actions */}
      <div className="max-w-md mx-auto w-full pb-10">
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="text-center text-red-400 mb-4 font-medium"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={handleStart}
          className="w-full py-5 rounded-3xl bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white shadow-[0_0_30px_rgba(192,38,211,0.3)] hover:shadow-[0_0_40px_rgba(192,38,211,0.5)] active:scale-[0.97] transition-all flex items-center justify-center gap-3 group"
        >
          <Play className="w-6 h-6 fill-current group-hover:scale-110 transition-transform" />
          <span className="text-xl font-bold tracking-wide">Start Game</span>
        </button>
      </div>
    </div>
  );
}