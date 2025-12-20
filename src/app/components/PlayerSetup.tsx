import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserPlus, X, Play, ArrowLeft } from 'lucide-react';

interface PlayerSetupProps {
  onStart: (players: string[]) => void;
  onBack: () => void;
}

export function PlayerSetup({ onStart, onBack }: PlayerSetupProps) {
  const [players, setPlayers] = useState<string[]>(['']);
  const [error, setError] = useState('');

  const addPlayer = () => {
    if (players.length < 10) {
      setPlayers([...players, '']);
      setError('');
    }
  };

  const removePlayer = (index: number) => {
    if (players.length > 1) {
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
    const validPlayers = players.filter(p => p.trim() !== '');
    
    if (validPlayers.length < 2) {
      setError('Add at least 2 players to start! 🎮');
      return;
    }

    onStart(validPlayers);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-fuchsia-950/20 to-slate-950 p-6 flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 mt-8"
      >
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="text-center">
          <h1 className="text-5xl tracking-tight bg-gradient-to-r from-fuchsia-400 to-purple-400 bg-clip-text text-transparent mb-3">
            Who's Playing?
          </h1>
          <p className="text-slate-400 text-lg">Add your squad</p>
        </div>
      </motion.div>

      {/* Player List */}
      <div className="flex-1 max-w-md mx-auto w-full space-y-3 mb-6">
        <AnimatePresence mode="popLayout">
          {players.map((player, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center shadow-lg shadow-fuchsia-500/50">
                  <span className="text-white">{index + 1}</span>
                </div>

                <input
                  type="text"
                  value={player}
                  onChange={(e) => updatePlayer(index, e.target.value)}
                  placeholder={index === 0 ? "First player's name" : "Another player"}
                  className="flex-1 bg-slate-800/50 border-2 border-slate-700 rounded-2xl px-5 py-4 text-white placeholder:text-slate-500 focus:border-fuchsia-500 focus:outline-none transition-colors"
                  maxLength={20}
                />

                {players.length > 1 && (
                  <button
                    onClick={() => removePlayer(index)}
                    className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-800/50 border-2 border-slate-700 flex items-center justify-center hover:border-red-500 hover:bg-red-500/10 transition-colors"
                  >
                    <X className="w-5 h-5 text-slate-400 hover:text-red-400" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Add Player Button */}
        {players.length < 10 && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={addPlayer}
            className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-700 text-slate-400 hover:border-fuchsia-500 hover:text-fuchsia-400 transition-all flex items-center justify-center gap-2 group"
          >
            <UserPlus className="w-5 h-5 group-hover:scale-110 transition-transform" />
            Add Player
          </motion.button>
        )}

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center text-red-400 py-2"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Start Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="max-w-md mx-auto w-full"
      >
        <button
          onClick={handleStart}
          className="w-full py-5 rounded-3xl bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white shadow-2xl shadow-fuchsia-500/50 hover:shadow-fuchsia-500/70 active:scale-95 transition-all flex items-center justify-center gap-3 group"
        >
          <Play className="w-6 h-6 group-hover:scale-110 transition-transform" />
          <span className="text-xl">Start the Party!</span>
        </button>

        <p className="text-center text-slate-500 text-sm mt-4">
          {players.filter(p => p.trim()).length} player{players.filter(p => p.trim()).length !== 1 ? 's' : ''} ready
        </p>
      </motion.div>
    </div>
  );
}
