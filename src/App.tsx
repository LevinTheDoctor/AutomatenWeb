import { useState, useEffect, lazy, Suspense } from 'react';
import { BookOpen, Moon, Sun, Loader2 } from 'lucide-react';
import './App.css';

const BuilderTab = lazy(() => import('./components/builder/BuilderTab'));
const DocsTab = lazy(() => import('./components/docs/DocsTab'));
const PrivacyModal = lazy(() => import('./components/PrivacyModal'));

type Tab = 'builder' | 'docs';

function Logo({ className }: { className?: string }) {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <circle cx="9" cy="20" r="6" stroke="currentColor" strokeWidth="2.5" fill="none"/>
      <circle cx="23" cy="12" r="6" stroke="currentColor" strokeWidth="2.5" fill="none"/>
      <circle cx="23" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <path d="M14.5 17.5L17.5 14.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M17.5 14.5L15.5 14.5M17.5 14.5L17.5 16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('builder');
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [dark, setDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <div className="h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 overflow-hidden">
      {/* Header with Glassmorphism */}
      <header className="h-16 shrink-0 border-b border-slate-200/60 dark:border-slate-800/60 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md flex items-center px-4 gap-4 z-40">
        {/* Logo */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm border border-slate-200 dark:border-slate-700">
            <Logo className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="flex flex-col leading-tight hidden sm:flex">
            <span className="font-black text-sm tracking-tight">AutomatenWeb</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-tighter">Visual Theory</span>
          </div>
        </div>

        {/* Tab navigation */}
        <div className="flex-1 flex justify-center">
          <nav className="flex gap-1 bg-slate-100/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-1 border border-slate-200/50 dark:border-slate-700/50">
            <TabBtn
              active={tab === 'builder'}
              onClick={() => setTab('builder')}
              icon={<Logo className="w-3.5 h-3.5" />}
              label="Builder"
            />
            <TabBtn
              active={tab === 'docs'}
              onClick={() => setTab('docs')}
              icon={<BookOpen size={15} />}
              label="Theorie"
            />
          </nav>
        </div>

        {/* Dark mode toggle */}
        <button
          onClick={() => setDark(d => !d)}
          className="shrink-0 w-10 h-10 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95 text-slate-500 dark:text-slate-400 border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
        >
          {dark ? <Sun size={19} className="animate-in spin-in-90 duration-500" /> : <Moon size={19} className="animate-in zoom-in-50 duration-500" />}
        </button>
      </header>

      {/* Main content with Transition */}
      <main className="flex-1 overflow-hidden relative">
        <Suspense fallback={
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-50/50 dark:bg-slate-950/50 backdrop-blur-sm z-50">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
            <p className="text-xs font-medium text-slate-500 animate-pulse">Lade Editor...</p>
          </div>
        }>
          <div className="h-full animate-in fade-in slide-in-from-bottom-2 duration-500">
            {tab === 'builder' ? <BuilderTab /> : <DocsTab />}
          </div>
        </Suspense>
      </main>

      {/* Footer (Fixed at bottom) */}
      <footer className="h-10 shrink-0 border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm flex items-center px-6 z-40">
        <div className="flex-1 text-[10px] uppercase tracking-widest text-slate-400 dark:text-slate-600 font-bold">
          © 2026 AutomatenWeb · Levin Rüßmann
        </div>
        <button
          onClick={() => setPrivacyOpen(true)}
          className="text-[10px] font-bold text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors tracking-widest uppercase"
        >
          Datenschutz
        </button>
      </footer>

      <Suspense>
        <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
      </Suspense>
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        'flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold transition-all duration-200',
        active
          ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-md shadow-indigo-500/10 ring-1 ring-slate-200/50 dark:ring-slate-600/50'
          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-700/50',
      ].join(' ')}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
