import { useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, Search, X } from 'lucide-react';
import { RESUME_DATA } from '../data/resume';
import { PAGES } from './FloatingDock';
import { MagneticButton } from './ui/MagneticButton';

interface NavbarProps {
  activePage: string;
  onSelectPage: (pageId: string) => void;
  onOpenPalette: () => void;
}

export function Navbar({ activePage, onSelectPage, onOpenPalette }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (pageId: string) => {
    setMobileOpen(false);
    onSelectPage(pageId);
  };

  return (
    <header className="fixed top-0 right-0 left-0 z-40">
      <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
        <nav className="surface-card flex items-center justify-between rounded-2xl px-5 py-3">
          <button
            type="button"
            onClick={() => handleSelect('hero')}
            className="font-display flex items-center gap-2.5 text-lg font-bold tracking-tight text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-300 text-sm font-extrabold text-slate-950">
              T
            </span>
            <span>
              {RESUME_DATA.name}
              <span className="text-emerald-300">.</span>
            </span>
          </button>

          <ul className="hidden items-center gap-1 md:flex">
            {PAGES.map((item) => {
              const isActive = activePage === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`relative rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                      isActive ? 'text-slate-950' : 'text-slate-200 hover:text-emerald-300'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navActivePill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="hidden items-center gap-2.5 md:flex">
            <button
              type="button"
              onClick={onOpenPalette}
              title="Quick Command Palette (Ctrl + K)"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-emerald-400/45 hover:text-emerald-200"
            >
              <Search className="h-3.5 w-3.5 text-emerald-300" />
              <kbd className="font-mono-code text-[10px] text-slate-300">Ctrl+K</kbd>
            </button>
            <MagneticButton>
              <button
                type="button"
                onClick={() => handleSelect('contact')}
                className="rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-950 transition-transform hover:scale-[1.03]"
              >
                Let&apos;s Talk
              </button>
            </MagneticButton>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg p-2 text-white hover:bg-white/10 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="surface-card mt-2 rounded-2xl p-3 md:hidden"
          >
            <ul className="grid grid-cols-2 gap-1.5">
              {PAGES.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold ${
                      activePage === item.id
                        ? 'bg-emerald-400 text-slate-950'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </div>
    </header>
  );
}
