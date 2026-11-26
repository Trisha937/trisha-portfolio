import { motion } from 'framer-motion';
import { Award, Briefcase, ChevronLeft, ChevronRight, Code2, FolderGit2, GraduationCap, Home, Mail } from 'lucide-react';

export interface PageDef {
  id: string;
  label: string;
  icon: typeof Home;
}

export const PAGES: PageDef[] = [
  { id: 'hero', label: 'Home', icon: Home },
  { id: 'about', label: 'Education', icon: GraduationCap },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'achievements', label: 'Awards', icon: Award },
  { id: 'contact', label: 'Contact', icon: Mail },
];

interface FloatingDockProps {
  activePage: string;
  onSelectPage: (pageId: string) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function FloatingDock({ activePage, onSelectPage, onPrev, onNext }: FloatingDockProps) {
  return (
    <div className="pointer-events-none fixed right-0 bottom-5 left-0 z-40 flex justify-center px-4">
      <div className="surface-card pointer-events-auto flex items-center gap-1 rounded-2xl px-2.5 py-2">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous page"
          className="rounded-xl p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {PAGES.map((page) => {
          const Icon = page.icon;
          const isActive = activePage === page.id;
          return (
            <button
              key={page.id}
              type="button"
              onClick={() => onSelectPage(page.id)}
              title={page.label}
              className={`relative flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors sm:px-3 ${
                isActive ? 'text-slate-950' : 'text-slate-200 hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="dockPill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300"
                />
              )}
              <Icon className="relative z-10 h-4 w-4 shrink-0" />
              <span className="relative z-10 hidden lg:inline">{page.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onNext}
          aria-label="Next page"
          className="rounded-xl p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
