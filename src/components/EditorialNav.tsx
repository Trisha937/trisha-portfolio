import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RESUME_DATA } from '../data/resume';

interface EditorialNavProps {
  onNavigate: (id: string) => void;
  onOpenPalette: () => void;
}

const MENU_LINKS = [
  { label: 'Home', id: 'hero', num: '01' },
  { label: 'Education', id: 'about', num: '02' },
  { label: 'Selected Work', id: 'projects', num: '03' },
  { label: 'Tech Stack', id: 'skills', num: '04' },
  { label: 'Experience', id: 'experience', num: '05' },
  { label: 'Recognition', id: 'achievements', num: '06' },
  { label: 'Contact', id: 'contact', num: '07' },
];

export function EditorialNav({ onNavigate, onOpenPalette }: EditorialNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [overHero, setOverHero] = useState(true);

  useEffect(() => {
    const onScroll = () => {
      setOverHero(window.scrollY < window.innerHeight * 0.85);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (id: string) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-50 flex items-center justify-between px-5 py-5 transition-colors duration-300 sm:px-10 ${
          menuOpen
            ? 'text-white'
            : overHero
              ? 'text-white'
              : 'bg-[#f4f1ea]/85 text-[#141414] backdrop-blur-md'
        }`}
      >
        {/* Left geometric monogram */}
        <button
          type="button"
          onClick={() => handleLink('hero')}
          aria-label="Scroll to top"
          className="flex items-center gap-2.5"
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold transition-colors ${
              menuOpen || overHero ? 'bg-white text-[#071816]' : 'bg-[#141414] text-[#f4f1ea]'
            }`}
          >
            T
          </span>
        </button>

        {/* Center wordmark */}
        <span className="font-grotesk text-sm font-semibold tracking-tight sm:text-base">
          Trisha
        </span>

        {/* Right controls */}
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={onOpenPalette}
            className="font-mono-space hidden text-[11px] uppercase tracking-widest opacity-80 transition-opacity hover:opacity-100 sm:inline-block"
          >
            Ctrl+K
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="font-mono-space text-xs font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-75"
          >
            {menuOpen ? 'CLOSE' : 'MENU'}
          </button>
        </div>
      </header>

      {/* Full-screen editorial menu overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: '-4%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '-4%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#0b1312] px-6 pt-28 pb-10 text-white sm:px-14"
          >
            <nav className="my-auto max-w-4xl">
              <ul className="space-y-2 sm:space-y-3">
                {MENU_LINKS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleLink(item.id)}
                      className="group flex items-baseline gap-4 text-left"
                    >
                      <span className="font-mono-space text-xs text-emerald-400">{item.num}</span>
                      <span className="roll-link font-grotesk text-3xl font-bold tracking-tight sm:text-5xl">
                        <span className="roll-link-inner">
                          <span>{item.label}</span>
                          <span className="roll-link-copy text-emerald-300">{item.label}</span>
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-slate-300">
              <span>{RESUME_DATA.email}</span>
              <div className="flex gap-6 font-mono-space uppercase tracking-wider">
                <a
                  href={RESUME_DATA.github}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-emerald-300"
                >
                  GitHub
                </a>
                <a
                  href={RESUME_DATA.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-emerald-300"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
