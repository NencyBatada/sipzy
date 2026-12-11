import { Loader2, WifiOff } from 'lucide-react';

export function LoadingScreen({ label = 'Loading…', accent = 'text-purple-500' }: { label?: string; accent?: string }) {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4 text-center p-6" role="status">
      <Loader2 className={`w-10 h-10 animate-spin ${accent}`} />
      <p className="text-slate-400 text-sm">{label}</p>
    </div>
  );
}

export function LoadError({ onRetry, onHome, what = 'questions' }: { onRetry: () => void; onHome: () => void; what?: string }) {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-5 text-center p-6 text-white">
      <WifiOff className="w-10 h-10 text-slate-500" />
      <div>
        <p className="text-lg font-bold">Couldn't load the {what}</p>
        <p className="text-slate-400 text-sm mt-1">Check your internet connection and try again.</p>
      </div>
      <button onClick={onRetry} className="bg-white text-black px-8 py-3 rounded-xl font-black uppercase">Try again</button>
      <button onClick={onHome} className="text-slate-500 text-sm font-bold uppercase tracking-widest">Home</button>
    </div>
  );
}
