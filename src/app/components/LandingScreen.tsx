import { motion } from 'motion/react';
import { ShareButton } from './ShareButton';
import { PlayersCard } from './Players';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Gamepad2, Zap, Lock, ShieldAlert, Skull, Flame, Clapperboard } from 'lucide-react';

interface LandingScreenProps {
  onGameSelect: (game: string) => void;
}

export function LandingScreen({ onGameSelect }: LandingScreenProps) {
  const [loadingGameId, setLoadingGameId] = useState<string | null>(null);

  // No ad on game select for now: the old vignette zone (10355656) is dead.
  // Add an In-App Interstitial zone here later if wanted.
  const handleGameSelect = (gameId: string) => {
    onGameSelect(gameId);
  };

  const games = [
    {
      id: 'sip-dare',
      name: 'Sip & Dare',
      description: 'Take turns doing dares, or take a sip',
      icon: Zap,
      available: true,
      gradient: 'from-fuchsia-500 to-purple-600',
      glowColor: 'shadow-fuchsia-500/50',
    },
    {
      id: 'spy-game',
      name: 'Spyfall',
      description: 'Everyone knows the secret word except the spy',
      icon: ShieldAlert,
      available: true,
      gradient: 'from-yellow-500 to-green-600',
      glowColor: 'shadow-cyan-500/50',
    },
    {
      id: 'truth-truth',
      name: 'Truth or Truth',
      description: 'Answer honest questions, from soft to extreme',
      icon: Gamepad2,
      available: true,
      gradient: 'from-cyan-500 to-blue-600',
      glowColor: 'shadow-cyan-500/50',
    },
    {
      id: 'heist-game',
      name: "Imposter Game",
      description: 'Crack the code together and catch the liar',
      icon: Skull,
      available: true,
      gradient: 'from-gray-600 via-black-300 to-gray-900',
      glowColor: 'shadow-red-600/50',
    },
    {
      id: 'dumb-charades',
      name: 'Dumb Charades',
      description: 'Act out movies in teams, no talking allowed',
      icon: Clapperboard,
      available: true,
      gradient: 'from-amber-400 to-orange-600',
      glowColor: 'shadow-amber-500/50',
    },
    {
      id: 'spicy-dares',
      name: 'Intimacy (21+)',
      description: 'Spicy dares for couples',
      icon: Flame,
      available: true,
      gradient: 'from-rose-600 via-pink-700 to-white',
      glowColor: 'shadow-red-500/60',
    },
    {
      id: 'never-ever',
      name: 'Never Have I Ever',
      description: 'Reveal your secrets',
      icon: Gamepad2,
      available: false,
      gradient: 'from-lime-500 to-green-600',
      glowColor: 'shadow-lime-500/50',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-purple-950/20 to-slate-950 p-6 flex flex-col relative">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-8 mt-8"
      >
        <h1 className="text-5xl tracking-tight bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent mb-3">
          Party Games
        </h1>
        <p className="text-slate-400 text-lg">Choose your vibe</p>
      </motion.div>

      <PlayersCard />

      {/* Game Cards */}
      <div className="flex-1 flex flex-col gap-4 max-w-md mx-auto w-full mb-16">
        {games.map((game, index) => {
          const Icon = game.icon;

          return (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <button
                onClick={() => game.available && !loadingGameId && handleGameSelect(game.id)}
                disabled={!game.available || !!loadingGameId}
                className={`
    w-full p-6 rounded-3xl relative overflow-hidden
    transition-all duration-300
    ${game.available
                    ? loadingGameId === game.id
                      ? 'scale-95 opacity-80' // Feedback for the specific clicked card
                      : `bg-gradient-to-br ${game.gradient} shadow-2xl ${game.glowColor} active:scale-95 hover:scale-[1.02]`
                    : 'bg-slate-800/50 opacity-60 cursor-not-allowed'
                  }
  `}
              >
                {/* Glow Effect */}
                {game.available && (
                  <div className={`absolute inset-0 bg-gradient-to-br ${game.gradient} opacity-50 blur-xl`} />
                )}

                <div className="relative z-10 flex items-center gap-4">
                  <div className={`
                    p-4 rounded-2xl
                    ${game.available ? 'bg-white/20' : 'bg-slate-700/50'}
                  `}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>

                  <div className="flex-1 text-left">
                    <h2 className="text-white text-2xl mb-1">{game.name}</h2>
                    <p className={`text-sm ${game.available ? 'text-white/80' : 'text-slate-400'}`}>
                      {game.description}
                    </p>
                  </div>

                  {!game.available && (
                    <Lock className="w-6 h-6 text-slate-400" />
                  )}
                </div>

                {/* Featured Badges */}
                {game.id === 'sip-dare' && (
                  <div className="absolute top-3 right-3">
                    <span className="bg-yellow-400 text-slate-900 px-3 py-1 rounded-full text-xs tracking-wide">
                      FEATURED
                    </span>
                  </div>
                )}
                {game.id === 'spy-game' && (
                  <div className="absolute top-3 right-3">
                    <span className="bg-yellow-400 text-slate-900 px-3 py-1 rounded-full text-xs tracking-wide">
                      LOVED
                    </span>
                  </div>
                )}
              </button>
            </motion.div>
          );
        })}

        {/* Footer Text */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-4 text-slate-500 text-sm"
        >
          <ShareButton className="mb-4" />
          <p>More games coming soon! 🎉</p>
          <Link to="/privacy" className="inline-block mt-3 text-xs text-slate-500 underline">
            Privacy Policy
          </Link>
        </motion.div>
      </div>

      {/* Made By Badge */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="flex justify-center mt-6 mb-2"
      >
        <a
          href="https://www.linkedin.com/in/nencybatada/"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2 bg-slate-900/80 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full shadow-lg transition-all hover:bg-slate-800 hover:border-purple-500/50"
        >
          <span className="text-slate-400 text-xs">Made by</span>
          <span className="text-white text-xs font-medium group-hover:text-purple-400 transition-colors">
            Nency Batada
          </span>
        </a>
      </motion.div>
    </div>
  );
}