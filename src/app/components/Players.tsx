import { useState } from 'react';
import { Users, X, UserPlus, Pencil } from 'lucide-react';
import { getPlayers, savePlayers } from '../lib/players';

const MAX = 20;

/** Full-screen editor for the shared player list. */
export function PlayersEditor({ onClose }: { onClose: (names: string[]) => void }) {
  const [names, setNames] = useState<string[]>(() => {
    const saved = getPlayers();
    return saved.length ? saved : ['', '', ''];
  });

  const save = () => {
    const clean = names.map((n) => n.trim()).filter(Boolean);
    savePlayers(clean);
    onClose(clean);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur flex flex-col items-center p-6 overflow-y-auto text-white" role="dialog" aria-label="Edit players">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-black">Who's playing?</h2>
          <button onClick={save} aria-label="Close" className="p-2 text-slate-400"><X /></button>
        </div>
        <p className="text-slate-400 text-sm mb-5">Add everyone once. Every game will use these names.</p>
        <div className="space-y-2">
          {names.map((n, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={n}
                autoFocus={i === 0 && !n}
                placeholder={`Player ${i + 1}`}
                aria-label={`Player ${i + 1} name`}
                onChange={(e) => setNames((p) => p.map((x, j) => (j === i ? e.target.value.slice(0, 16) : x)))}
                onKeyDown={(e) => { if (e.key === 'Enter' && i === names.length - 1 && n.trim() && names.length < MAX) setNames((p) => [...p, '']); }}
                className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-4 py-3 font-bold focus:border-purple-500 focus:outline-none"
              />
              <button onClick={() => setNames((p) => p.filter((_, j) => j !== i))} aria-label={`Remove player ${i + 1}`} className="px-3 text-slate-500"><X size={18} /></button>
            </div>
          ))}
        </div>
        {names.length < MAX && (
          <button onClick={() => setNames((p) => [...p, ''])} className="mt-3 w-full border border-dashed border-white/20 rounded-xl py-3 text-slate-300 font-bold flex items-center justify-center gap-2">
            <UserPlus size={18} /> Add player
          </button>
        )}
        <button onClick={save} className="mt-6 w-full bg-white text-black py-4 rounded-2xl font-black uppercase">Save players</button>
      </div>
    </div>
  );
}

/** Home-page card showing the current group, with a button to edit it. */
export function PlayersCard() {
  const [names, setNames] = useState(getPlayers);
  const [editing, setEditing] = useState(false);

  return (
    <>
      <button
        onClick={() => setEditing(true)}
        className="w-full max-w-2xl mx-auto mb-6 flex items-center gap-4 rounded-3xl border border-white/10 bg-white/5 p-4 text-left"
      >
        <div className="w-12 h-12 shrink-0 rounded-2xl bg-purple-500/20 flex items-center justify-center"><Users className="text-purple-300" /></div>
        <div className="flex-1 min-w-0">
          {names.length ? (
            <>
              <p className="text-white font-bold">{names.length} players</p>
              <p className="text-slate-400 text-sm truncate">{names.join(', ')}</p>
            </>
          ) : (
            <>
              <p className="text-white font-bold">Add your players first</p>
              <p className="text-slate-400 text-sm">Type names once, every game uses them</p>
            </>
          )}
        </div>
        <span className="shrink-0 flex items-center gap-1 rounded-full bg-white/10 px-3 py-2 text-xs font-bold text-white">
          {names.length ? <><Pencil size={12} /> Edit</> : <><UserPlus size={12} /> Add</>}
        </span>
      </button>
      {editing && <PlayersEditor onClose={(n) => { setNames(n); setEditing(false); }} />}
    </>
  );
}
