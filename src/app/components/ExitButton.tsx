import { X } from 'lucide-react';

/** Small "Exit" button shown at the top-left of in-game screens. Asks first, so a stray tap doesn't end the game. */
export function ExitButton({ onExit, confirmText = 'Leave this game? The current round will be lost.' }: { onExit: () => void; confirmText?: string | false }) {
  return (
    <button
      onClick={() => { if (confirmText === false || window.confirm(confirmText)) onExit(); }}
      aria-label="Exit game"
      className="self-start shrink-0 flex items-center gap-1 rounded-full bg-white/10 px-3 py-2 text-xs font-bold text-slate-300"
    >
      <X size={14} /> Exit
    </button>
  );
}
