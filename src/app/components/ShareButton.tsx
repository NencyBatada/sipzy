import { Share2 } from 'lucide-react';

const SITE = 'https://sipzy.vercel.app';

/**
 * Share the site (or a specific game) with friends.
 * Uses the phone's share sheet when available, otherwise opens WhatsApp.
 */
export function ShareButton({ path = '/', text = 'Try these party games with me! 🎉', label = 'Share with friends', className = '' }: {
  path?: string; text?: string; label?: string; className?: string;
}) {
  const url = SITE + path;
  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'Party Games', text, url }); } catch { /* user closed the sheet */ }
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank', 'noopener');
  };
  return (
    <button onClick={share} className={`inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-white ${className}`}>
      <Share2 size={16} /> {label}
    </button>
  );
}
