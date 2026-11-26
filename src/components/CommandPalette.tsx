import { useEffect } from 'react';
import { Command } from 'cmdk';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Briefcase,
  Code2,
  Copy,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Home,
  Mail,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import { RESUME_DATA } from '../data/resume';
import { GithubIcon, LinkedinIcon } from './BrandIcons';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectPage: (pageId: string) => void;
}

export function CommandPalette({ open, onOpenChange, onSelectPage }: CommandPaletteProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  const navigate = (pageId: string) => {
    onOpenChange(false);
    onSelectPage(pageId);
  };

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied to clipboard!`);
    } catch {
      toast.error(`Could not copy ${label}`);
    }
    onOpenChange(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onOpenChange(false)}
          className="fixed inset-0 z-[95] flex items-start justify-center bg-black/75 px-4 pt-24 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-lg overflow-hidden rounded-2xl border border-emerald-400/35 shadow-2xl shadow-emerald-500/15"
          >
            <Command className="w-full bg-transparent text-white">
              <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
                <Search className="h-4 w-4 text-emerald-300" />
                <Command.Input
                  autoFocus
                  placeholder="Jump to section, project, or action..."
                  className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none"
                />
                <kbd className="font-mono-code rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-300">
                  ESC
                </kbd>
              </div>

              <Command.List className="max-h-80 overflow-y-auto p-2">
                <Command.Empty className="py-6 text-center text-xs text-slate-400">
                  No matching commands found.
                </Command.Empty>

                <Command.Group
                  heading="Navigate"
                  className="font-mono-code px-2 py-1.5 text-[10px] uppercase tracking-wider text-emerald-300"
                >
                  {[
                    { id: 'hero', label: 'Home / Intro', icon: Home },
                    { id: 'about', label: 'Education (IGDTUW)', icon: GraduationCap },
                    { id: 'skills', label: 'Technical Skills', icon: Code2 },
                    { id: 'experience', label: 'Experience & Leadership', icon: Briefcase },
                    { id: 'projects', label: 'Projects Carousel', icon: FolderGit2 },
                    { id: 'achievements', label: 'Achievements & Certificates', icon: Award },
                    { id: 'contact', label: 'Contact & Message', icon: Mail },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <Command.Item
                        key={item.id}
                        value={item.label}
                        onSelect={() => navigate(item.id)}
                        className="font-sans flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-200 aria-selected:bg-emerald-400/15 aria-selected:text-emerald-200"
                      >
                        <Icon className="h-4 w-4 text-emerald-300" />
                        <span>{item.label}</span>
                      </Command.Item>
                    );
                  })}
                </Command.Group>

                <Command.Group
                  heading="Projects on GitHub"
                  className="font-mono-code mt-1 px-2 py-1.5 text-[10px] uppercase tracking-wider text-emerald-300"
                >
                  {RESUME_DATA.projects.map((p) => (
                    <Command.Item
                      key={p.id}
                      value={`${p.title} github repo`}
                      onSelect={() => {
                        if (p.githubUrl) window.open(p.githubUrl, '_blank', 'noreferrer');
                        onOpenChange(false);
                      }}
                      className="font-sans flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm text-slate-200 aria-selected:bg-emerald-400/15 aria-selected:text-emerald-200"
                    >
                      <span className="flex items-center gap-3">
                        <GithubIcon className="h-4 w-4 text-emerald-300" />
                        <span>{p.title} — GitHub</span>
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group
                  heading="Quick Actions"
                  className="font-mono-code mt-1 px-2 py-1.5 text-[10px] uppercase tracking-wider text-emerald-300"
                >
                  <Command.Item
                    value="copy email"
                    onSelect={() => copyText(RESUME_DATA.email, 'Email')}
                    className="font-sans flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-200 aria-selected:bg-emerald-400/15 aria-selected:text-emerald-200"
                  >
                    <Copy className="h-4 w-4 text-emerald-300" />
                    <span>Copy Email ({RESUME_DATA.email})</span>
                  </Command.Item>
                  <Command.Item
                    value="copy phone"
                    onSelect={() => copyText(RESUME_DATA.phone, 'Phone number')}
                    className="font-sans flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-200 aria-selected:bg-emerald-400/15 aria-selected:text-emerald-200"
                  >
                    <Copy className="h-4 w-4 text-emerald-300" />
                    <span>Copy Phone ({RESUME_DATA.phone})</span>
                  </Command.Item>
                  <Command.Item
                    value="open linkedin"
                    onSelect={() => {
                      window.open(RESUME_DATA.linkedin, '_blank', 'noreferrer');
                      onOpenChange(false);
                    }}
                    className="font-sans flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-200 aria-selected:bg-emerald-400/15 aria-selected:text-emerald-200"
                  >
                    <LinkedinIcon className="h-4 w-4 text-emerald-300" />
                    <span>Open LinkedIn Profile</span>
                  </Command.Item>
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
