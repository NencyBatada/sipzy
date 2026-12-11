import { ChevronLeft } from 'lucide-react';

const UPDATED = '11 December 2026';
const CONTACT_URL = 'https://www.linkedin.com/in/nencybatada/';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="space-y-2">
    <h2 className="text-lg font-bold text-white">{title}</h2>
    <div className="space-y-2 text-slate-300 leading-relaxed">{children}</div>
  </section>
);

export function PrivacyPolicy({ onHome }: { onHome: () => void }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <button onClick={onHome} className="flex items-center gap-1 text-slate-400 text-sm font-bold">
          <ChevronLeft size={18} /> Back to games
        </button>
        <header>
          <h1 className="text-3xl font-black">Privacy Policy</h1>
          <p className="text-slate-500 text-sm mt-1">Last updated: {UPDATED}</p>
        </header>

        <p className="text-slate-300 leading-relaxed">
          Sipzy (sipzy.vercel.app) is a free collection of party games. This page explains what
          information is used when you play, and why.
        </p>

        <Section title="No accounts, no sign-up">
          <p>You don't need an account to play. We don't ask for your name, email, phone number or payment details.</p>
        </Section>

        <Section title="Information stored on your device">
          <p>
            To make the games work, some information is saved only in your browser's local storage on your own device:
            player and team names you type in, game progress and settings, which dares you've unlocked, and whether
            you've confirmed you are 21 or older. This is not sent to us. You can remove it at any time by clearing your
            browser's site data.
          </p>
        </Section>

        <Section title="Game content">
          <p>
            Questions, dares and movie lists are loaded from Google Sheets. When they load, Google receives standard
            request information such as your IP address. See{' '}
            <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google's privacy policy</a>.
          </p>
        </Section>

        <Section title="Advertising">
          <p>
            The site is free because it shows ads from Monetag. Monetag and its advertising partners may use cookies,
            device identifiers and your IP address to show ads, limit how often you see them, measure performance and
            prevent fraud. If you choose to allow push notifications, Monetag will send you advertising notifications;
            you can turn these off at any time in your browser's site settings.
          </p>
          <p>
            Learn more in{' '}
            <a className="underline" href="https://monetag.com/privacy-policy/" target="_blank" rel="noopener noreferrer">Monetag's privacy policy</a>.
            You can also limit ad tracking in your browser or device settings.
          </p>
        </Section>

        <Section title="Hosting">
          <p>
            The site is hosted on Vercel, which may keep basic server logs (such as IP address, browser type and pages
            requested) for security and reliability. See{' '}
            <a className="underline" href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">Vercel's privacy policy</a>.
          </p>
        </Section>

        <Section title="Age">
          <p>
            Some games include drinking or adult content and are meant for adults of legal drinking age in their country.
            The "Intimacy (21+)" game is only for adults aged 21 or older. The site is not intended for children, and we
            do not knowingly collect information from children.
          </p>
        </Section>

        <Section title="Your choices">
          <p>
            You can clear the site's data in your browser, block or reset cookies, use an ad blocker, and turn off
            notifications. The games will still work.
          </p>
        </Section>

        <Section title="Changes and contact">
          <p>
            We may update this policy; the date at the top shows the latest version. Questions? Contact us via{' '}
            <a className="underline" href={CONTACT_URL} target="_blank" rel="noopener noreferrer">LinkedIn</a>.
          </p>
        </Section>

        <p className="text-slate-500 text-sm pt-4 border-t border-white/10">
          Please drink responsibly. Never drink and drive.
        </p>
      </div>
    </div>
  );
}
