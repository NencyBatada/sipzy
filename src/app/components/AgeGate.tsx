import { useState, type ReactNode } from 'react';
import { Flame } from 'lucide-react';

const KEY = 'age_confirmed_21';

/** Asks once per device before showing 21+ content. */
export function AgeGate({ children, onDecline }: { children: ReactNode; onDecline: () => void }) {
  const [ok, setOk] = useState(() => localStorage.getItem(KEY) === 'yes');
  if (ok) return <>{children}</>;

  const confirm = () => {
    localStorage.setItem(KEY, 'yes');
    setOk(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-6 p-6 text-center text-white">
      <Flame className="text-red-500 w-12 h-12" />
      <div className="max-w-sm">
        <h1 className="text-3xl font-black uppercase tracking-tighter">Adults only (21+)</h1>
        <p className="text-slate-400 mt-3">
          This game contains intimate and sexual dares meant for consenting adult couples.
          Please confirm you are 21 or older.
        </p>
      </div>
      <div className="w-full max-w-sm space-y-3">
        <button onClick={confirm} className="w-full bg-red-600 py-5 rounded-2xl font-black uppercase tracking-tighter text-lg">
          I'm 21 or older
        </button>
        <button onClick={onDecline} className="w-full border border-white/15 py-4 rounded-2xl font-bold text-slate-300">
          I'm under 21, take me back
        </button>
      </div>
    </div>
  );
}
