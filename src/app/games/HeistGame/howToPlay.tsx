import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Search, Lock, Gavel, X, Hash, AlertCircle } from 'lucide-react';

interface HowToPlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HowToPlayModal({ isOpen, onClose }: HowToPlayProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-lg bg-slate-900 border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
              <div>
                <h2 className="text-2xl font-black uppercase italic text-white leading-none">How to play</h2>
                <p className="text-[10px] text-blue-500 font-bold tracking-[0.2em] uppercase mt-1">Traitor amongst Chors</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <X className="text-slate-500" size={24} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-8 custom-scrollbar">
              
              {/* Objective */}
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <Lock className="text-blue-500" size={18} />
                  <h3 className="text-sm font-black uppercase tracking-widest text-white">The Goal</h3>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">
                  The <span className="text-white font-bold">Chors</span> must crack the Vault Code to escape. 
                  The <span className="text-blue-500 font-bold">Traitor</span> is a secret police informer hiding in the gang. They must sabotage the code and get the chors kicked out.
                </p>
              </section>

              {/* Roles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                  <Search className="text-yellow-500 mb-2" size={20} />
                  <h4 className="text-xs font-black uppercase text-white mb-1">The Chor</h4>
                  <p className="text-[11px] text-slate-400">Gets 1 secret digit. They must collaborate to build the sequence.</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                  <Shield className="text-blue-500 mb-2" size={20} />
                  <h4 className="text-xs font-black uppercase text-white mb-1">The Traitor</h4>
                  <p className="text-[11px] text-slate-400">Sees the whole code plus 1 <span className="text-red-500">Fake Digit</span> to mislead the group.</p>
                </div>
              </div>

              {/* The Rule */}
              <section className="bg-blue-600/10 p-4 rounded-2xl border border-blue-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <Hash className="text-blue-400" size={18} />
                  <h3 className="text-sm font-black uppercase tracking-widest text-blue-400">The Golden Rule</h3>
                </div>
                <p className="text-sm text-slate-300">
                  The Vault Code is <span className="text-white font-bold italic underline">always sorted ascending</span> (e.g., 2-4-5-8). 
                  Use this to catch the Traitor in a lie!
                </p>
              </section>

              {/* Steps */}
              <section className="space-y-4">
                <h3 className="text-sm font-black uppercase tracking-widest text-white">How to Play</h3>
                <div className="space-y-3">
                  {[
                    { icon: '1', text: 'Pass the phone around. Each player secretly sees their role and digit.' },
                    { icon: '2', text: 'Everyone says their digit out loud. The traitor claims a fake one.' },
                    { icon: '3', text: 'Agree on the code (smallest to largest) and enter it.' },
                    { icon: '4', text: 'Wrong code? Vote and kick out the player you suspect, then try again.' }
                  ].map((step, i) => (
                    <div key={i} className="flex gap-4 items-start">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-[10px] font-black text-blue-500">{step.icon}</span>
                      <p className="text-xs text-slate-400">{step.text}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Win Conditions */}
              <section className="pt-4 border-t border-white/5">
                <div className="flex items-center gap-2 mb-3">
                  <Gavel className="text-red-500" size={18} />
                  <h3 className="text-sm font-black uppercase tracking-widest text-white">Victory</h3>
                </div>
                <ul className="text-xs text-slate-400 space-y-2 list-disc ml-4">
                  <li><span className="text-white">Chors:</span> Enter the correct code OR kick out the Traitor.</li>
                  <li><span className="text-white">Traitor:</span> Last one standing (get every chor kicked out).</li>
                </ul>
              </section>

            </div>

            {/* Footer */}
            <div className="p-6 bg-slate-950/50">
              <button 
                onClick={onClose}
                className="w-full bg-white text-black py-4 rounded-xl font-black uppercase text-sm tracking-tighter hover:bg-slate-200 transition-colors"
              >
                Understood
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}