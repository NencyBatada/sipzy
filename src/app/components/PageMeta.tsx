import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE = 'https://sipzy.vercel.app';

// Per-page titles and descriptions for search engines and browser tabs.
const META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Sipzy – Free Party Games Online | Sip & Dare, Spyfall, Dumb Charades',
    description: 'Free party games on one phone: Sip & Dare drinking game, Spyfall, Truth or Truth, Imposter, Dumb Charades and more. No app or sign-up needed.',
  },
  '/sip-and-dare': {
    title: 'Sip & Dare – Free Drinking Dare Game | Sipzy',
    description: 'Take turns doing dares or take a sip. A free drinking dare game for parties with mild, medium and wild levels. Play on one phone.',
  },
  '/spyfall': {
    title: 'Spyfall Online – Free Spy Party Game | Sipzy',
    description: 'Everyone knows the secret word except the spy. Play Spyfall free on one phone with 3–20 players.',
  },
  '/truth-or-truth': {
    title: 'Truth or Truth – Free Truth Questions Game | Sipzy',
    description: 'Honest truth questions from soft to extreme. A free party game for friends and couples.',
  },
  '/imposter': {
    title: 'Imposter Game – Traitor amongst Chors | Sipzy',
    description: 'Crack the vault code together and catch the traitor. A free social deduction party game for 4–10 players on one phone.',
  },
  '/dumb-charades': {
    title: 'Dumb Charades Online – Bollywood Movies Drinking Game | Sipzy',
    description: 'Play Bollywood dumb charades in teams with a timer, Easy to Hard movies, scores and drinking rules. Free, on one phone.',
  },
  '/spicy-dares': {
    title: 'Intimacy Dares for Couples (21+) | Sipzy',
    description: 'Spicy dares for adult couples, 21+ only.',
  },
  '/privacy': {
    title: 'Privacy Policy | Sipzy',
    description: 'How Sipzy party games use local storage, Google Sheets and Monetag ads.',
  },
};

function setTag(selector: string, attr: string, value: string) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

export function PageMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const key = pathname.startsWith('/sip-and-dare') ? '/sip-and-dare' : pathname;
    const meta = META[key] ?? META['/'];
    document.title = meta.title;
    setTag('meta[name="description"]', 'content', meta.description);
    setTag('meta[property="og:title"]', 'content', meta.title);
    setTag('meta[property="og:description"]', 'content', meta.description);
    setTag('meta[property="og:url"]', 'content', SITE + key);
    setTag('link[rel="canonical"]', 'href', SITE + key);
  }, [pathname]);
  return null;
}
