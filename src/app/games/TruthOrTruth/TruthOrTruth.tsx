import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, RefreshCcw, ChevronLeft } from 'lucide-react';
import { fetchSheet } from '../../lib/sheet';
import { LoadingScreen, LoadError } from '../../components/LoadState';
import { APP_CONFIG } from '../../../config';

type Difficulty = 'Soft' | 'Spicy' | 'Extreme';

export function TruthOrTruth({ onHome }: { onHome: () => void }) {
  const [questions, setQuestions] = useState<Record<Difficulty, string[]>>({
    Soft: [],
    Spicy: [],
    Extreme: []
  });
  const [level, setLevel] = useState<Difficulty | null>(null);
  const [index, setIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    loadTruths();
  }, []);

  const parseCSV = (text: string) => {
    const rows = text.split(/\r?\n/).filter(row => row.trim() !== '');
    const categorized: Record<Difficulty, string[]> = { Soft: [], Spicy: [], Extreme: [] };

    rows.slice(1).forEach(row => {
      const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
      const category = cols[0]?.replace(/^"|"$/g, '').trim(); 
      const content = cols[1]?.replace(/^"|"$/g, '').trim();

      if (content) {
        if (category === 'Extreme') categorized.Extreme.push(content);
        else if (category === 'Spicy') categorized.Spicy.push(content);
        else categorized.Soft.push(content);
      }
    });
    return categorized;
  };

  const loadTruths = async () => {
    setIsLoading(true);
    setLoadError(false);
    try {
      const text = await fetchSheet(APP_CONFIG.TRUTH_SHEET_URL);
      const data = parseCSV(text);
      setQuestions(data);
    } catch (error) {
      console.error("Error loading truths:", error);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };

  // CHANGE: Increments index sequentially and loops back to 0 at the end
  const nextTruth = () => {
    if (level && questions[level].length > 0) {
      setIndex((prevIndex) => (prevIndex + 1) % questions[level].length);
    }
  };

  if (isLoading) return <LoadingScreen label="Loading questions…" accent="text-cyan-500" />;
  if (loadError) return <LoadError onRetry={loadTruths} onHome={onHome} />;

  // 1. Level Picker
  if (!level) {
    return (
      <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-center gap-6">
        <h2 className="text-3xl font-bold text-white mb-4">Select Level</h2>
        {(['Soft', 'Spicy', 'Extreme'] as Difficulty[]).map((lvl) => (
          <button
            key={lvl}
            onClick={() => { 
              setLevel(lvl); 
              setIndex(0); // Always start at the first question when picking a level
            }}
            className="w-full max-w-xs py-5 rounded-2xl font-bold text-xl border border-white/10 bg-white/5 text-white hover:bg-cyan-500 hover:text-slate-950 transition-all"
          >
            {lvl} ({questions[lvl].length})
          </button>
        ))}
        <button onClick={onHome} className="mt-4 text-slate-500 underline flex items-center gap-2">
           <Home size={18}/> Exit Game
        </button>
      </div>
    );
  }

  // 2. Gameplay
  const currentLevelQuestions = questions[level];
  const currentText = currentLevelQuestions[index] || "No more truths in this level!";

  return (
    <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-between">
      <div className="w-full flex justify-between items-center">
        <button onClick={() => setLevel(null)} className="p-2 text-slate-400 font-bold flex items-center">
          <ChevronLeft /> Level
        </button>
        <span className={`font-bold uppercase text-sm ${
          level === 'Extreme' ? 'text-red-500' : 'text-cyan-400'
        }`}>{level} Mode</span>
        <div className="w-10" />
      </div>

      <div className="w-full max-w-sm">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${level}-${index}`}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="aspect-[4/5] bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2rem] p-8 flex flex-col items-center justify-center text-center border-2 border-cyan-500/30 shadow-2xl shadow-cyan-900/20"
          >
            {/* Added a question counter for better UX in sequential mode */}
            <span className="mb-4 text-xs font-mono text-cyan-500/50 uppercase tracking-widest">
              Question {index + 1} / {currentLevelQuestions.length}
            </span>
            <p className="text-2xl text-white font-medium italic">"{currentText}"</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <button
        onClick={nextTruth}
        className="w-full max-w-sm bg-cyan-500 text-slate-950 py-4 rounded-2xl font-bold active:scale-95 transition-transform flex items-center justify-center gap-2"
      >
        <RefreshCcw size={20} /> Next Truth
      </button>
    </div>
  );
}