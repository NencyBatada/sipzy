import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Loader2, ChevronLeft, Flame, Zap } from 'lucide-react';
import { PaymentScreen } from '../../components/PaymentScreen/PaymentScreen'; 
import { APP_CONFIG } from '../../../config';

export function SpicyDares({ onHome }: { onHome: () => void }) {
  const [freeDares, setFreeDares] = useState<string[]>([]);
  const [lockedDares, setLockedDares] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Load payment status from LocalStorage
  const [isPaid, setIsPaid] = useState(() => {
    return localStorage.getItem('is_spicy_dares_paid') === 'true';
  });

  useEffect(() => {
    loadDares();
  }, []);

  const parseCSV = (text: string) => {
    // Split text into rows and remove empty lines
    const rows = text.split(/\r?\n/).filter(row => row.trim() !== '');
    
    // We start from index 1 to skip the header row
    const allData = rows.slice(1).map(row => {
      // Regex to handle commas inside quotes correctly
      const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
      // CHANGE: We now grab cols[0] because Category column is gone
      return cols[0]?.replace(/^"|"$/g, '').trim() || "";
    }).filter(content => content !== "");

    return {
      free: allData.slice(0, 5),
      locked: allData.slice(5)
    };
  };

  const loadDares = async () => {
    try {
      if (!APP_CONFIG.SPICY_SHEET_URL) throw new Error('VITE_SPICY_SHEET_URL is not set');
      const response = await fetch(APP_CONFIG.SPICY_SHEET_URL);
      const text = await response.text();
      // A missing/wrong URL falls through to the SPA rewrite and returns index.html.
      if (!response.ok || /^\s*<(!doctype|html)/i.test(text)) throw new Error('Dares sheet did not return CSV');
      const { free, locked } = parseCSV(text);
      
      setFreeDares(free);
      setLockedDares(locked);
    } catch (error) {
      console.error("Error loading dares:", error);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    // Paywall trigger: Show payment screen after the 5th free dare
    if (!isPaid && index === 4) {
      setShowPayment(true);
    } else {
      const currentPoolSize = isPaid ? lockedDares.length : freeDares.length;
      setIndex((prev) => (prev + 1) % currentPoolSize);
    }
  };

  const handlePaymentSuccess = (txnId: string) => {
    localStorage.setItem('is_spicy_dares_paid', 'true');
    localStorage.setItem('spicy_txn_ref', txnId);
    setIsPaid(true);
    setShowPayment(false);
    setIndex(0); // Start fresh on the locked list
  };

  if (isLoading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <Loader2 className="w-10 h-10 text-red-500 animate-spin" />
    </div>
  );

  if (loadError || freeDares.length === 0) return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-6 p-6 text-center text-white">
      <p className="text-slate-400">Couldn't load dares. Please check your connection and try again.</p>
      <button onClick={() => { setLoadError(false); setIsLoading(true); loadDares(); }} className="bg-red-600 px-6 py-3 rounded-xl font-black uppercase">Retry</button>
      <button onClick={onHome} className="text-slate-500 text-xs font-bold uppercase tracking-widest">Home</button>
    </div>
  );

  if (showPayment) {
    return (
      <PaymentScreen 
        upiId="yourname@upi" 
        amount={50}
        onSuccess={handlePaymentSuccess}
        onCancel={() => setShowPayment(false)}
      />
    );
  }

  const currentDareText = isPaid ? lockedDares[index] : freeDares[index];

  return (
    <div className="min-h-screen bg-slate-950 p-6 flex flex-col items-center justify-between">
      <div className="w-full flex justify-between items-center">
        <button onClick={onHome} className="p-2 text-slate-500"><ChevronLeft /></button>
        <div className="flex flex-col items-center">
          <Flame className="text-red-500 w-6 h-6 animate-pulse" />
          <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">
            {isPaid ? 'Unlocked' : 'Free Preview'}
          </span>
        </div>
        <div className="text-[10px] font-mono text-slate-500">
           {index + 1} / {isPaid ? lockedDares.length : '5'}
        </div>
      </div>

      <div className="w-full max-w-sm">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${isPaid}-${index}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="aspect-[4/5] bg-gradient-to-br from-slate-900 via-slate-900 to-red-950/30 rounded-[3rem] p-10 flex flex-col items-center justify-center text-center border border-red-500/20 shadow-2xl"
          >
            <p className="text-2xl text-white font-medium italic leading-relaxed">
              "{currentDareText}"
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="w-full max-w-sm pb-10">
        <button
          onClick={handleNext}
          className="w-full bg-red-600 text-white py-5 rounded-[2rem] font-black text-xl shadow-xl shadow-red-900/40 active:scale-95 transition-all"
        >
          {(!isPaid && index === 4) ? 'UNLOCK 50+ DARES' : 'NEXT DARE'}
        </button>
      </div>
    </div>
  );
}