import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowUpRight, Layers, Sparkles, X } from 'lucide-react';
import { GithubIcon } from './BrandIcons';
import { RESUME_DATA, type ProjectItem } from '../data/resume';
import { BorderBeam } from './ui/BorderBeam';
import { DecryptedText } from './ui/DecryptedText';
import { MagneticButton } from './ui/MagneticButton';

const ACCENT_MAP: Record<ProjectItem['accent'], { badge: string; glow: string }> = {
  cyan: {
    badge: 'border-emerald-400/40 bg-emerald-400/15 text-emerald-200',
    glow: 'from-emerald-400/20 via-teal-400/5 to-transparent',
  },
  violet: {
    badge: 'border-teal-400/40 bg-teal-400/15 text-teal-200',
    glow: 'from-teal-400/20 via-cyan-400/5 to-transparent',
  },
  rose: {
    badge: 'border-cyan-400/40 bg-cyan-400/15 text-cyan-200',
    glow: 'from-cyan-400/20 via-emerald-400/5 to-transparent',
  },
};

interface CarouselCardProps {
  project: ProjectItem;
  index: number;
  smoothPos: MotionValue<number>;
  isActive: boolean;
  onFocus: () => void;
  onInspect: () => void;
  onHoverActive: (hovering: boolean) => void;
}

function CarouselCard({
  project,
  index,
  smoothPos,
  isActive,
  onFocus,
  onInspect,
  onHoverActive,
}: CarouselCardProps) {
  const theme = ACCENT_MAP[project.accent];

  const diff = useTransform(smoothPos, (pos) => index - pos);
  const x = useTransform(diff, (d) => `${d * 78}%`);
  const scale = useTransform(diff, (d) => 1 - Math.min(1, Math.abs(d)) * 0.18);
  const rotateY = useTransform(diff, (d) => d * -14);
  const opacity = useTransform(diff, (d) => 1 - Math.min(1, Math.abs(d)) * 0.48);
  const zIndex = useTransform(diff, (d) => Math.round(20 - Math.abs(d) * 10));

  return (
    <motion.article
      style={{ x, scale, rotateY, opacity, zIndex, transformStyle: 'preserve-3d' }}
      onMouseEnter={() => {
        if (isActive) onHoverActive(true);
      }}
      onMouseLeave={() => {
        if (isActive) onHoverActive(false);
      }}
      onClick={() => {
        if (!isActive) onFocus();
      }}
      className={`surface-card absolute w-[88%] max-w-[490px] rounded-3xl p-6 transition-shadow duration-300 sm:p-8 ${
        isActive
          ? 'border border-emerald-400/55 shadow-[0_26px_75px_-12px_rgba(16,185,129,0.32),0_0_28px_rgba(45,212,191,0.16)]'
          : 'cursor-pointer border border-white/20 shadow-[0_24px_55px_-15px_rgba(0,0,0,0.85)] hover:border-emerald-300/40'
      }`}
    >
      {/* Animated BorderBeam on active card */}
      {isActive && <BorderBeam duration={7} />}

      {/* Top inner specular highlight */}
      <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-emerald-300/60 to-transparent" />

      {/* Soft internal gradient sheen */}
      <div
        className={`pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br ${theme.glow}`}
      />

      <div className="relative z-10 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`font-mono-code inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${theme.badge}`}
            >
              <Sparkles className="h-3 w-3" />
              {project.category}
            </span>
            <span className="font-mono-code text-xs font-semibold text-slate-300">
              {project.year}
            </span>
          </div>

          <h3 className="font-display mt-5 text-3xl font-bold text-white">{project.title}</h3>
          <p className="mt-1 text-sm font-semibold text-emerald-300">{project.subtitle}</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-200">{project.summary}</p>

          {project.metrics && (
            <div className="mt-4 flex flex-wrap gap-2">
              {project.metrics.map((metric) => (
                <span
                  key={metric}
                  className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200"
                >
                  {metric}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6">
          <div className="flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-200"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInspect();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 transition-colors hover:text-emerald-200"
            >
              <Layers className="h-4 w-4" />
              <span>View Architecture</span>
            </button>

            {project.githubUrl && (
              <MagneticButton strength={0.2}>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 px-3.5 py-2 text-xs font-bold text-slate-950 transition-transform hover:scale-[1.04]"
                >
                  <GithubIcon className="h-3.5 w-3.5" />
                  <span>GitHub Repo</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </MagneticButton>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function ProjectsSection() {
  const projects = RESUME_DATA.projects;
  const [activeIndex, setActiveIndex] = useState(1);
  const [hoveringActiveCard, setHoveringActiveCard] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const zoneTimerRef = useRef<number | null>(null);
  const pendingZoneRef = useRef<number | null>(null);

  const targetPos = useMotionValue(1);
  const smoothPos = useSpring(targetPos, { stiffness: 68, damping: 22, mass: 1.05 });

  const focusIndex = (idx: number) => {
    if (zoneTimerRef.current) {
      window.clearTimeout(zoneTimerRef.current);
      zoneTimerRef.current = null;
    }
    pendingZoneRef.current = null;
    targetPos.set(idx);
    setActiveIndex(idx);
  };

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    // Freeze rotation while cursor is interacting with the active card's buttons
    if (selectedProject || hoveringActiveCard) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;

    // Wide, comfortable center zone (24% - 76%) so stopping on the middle card is effortless
    const zoneIndex =
      relX < 0.24 ? 0 : relX > 0.76 ? projects.length - 1 : Math.min(1, projects.length - 1);

    if (zoneIndex === activeIndex) {
      if (zoneTimerRef.current) {
        window.clearTimeout(zoneTimerRef.current);
        zoneTimerRef.current = null;
        pendingZoneRef.current = null;
      }
      return;
    }

    if (pendingZoneRef.current !== zoneIndex) {
      if (zoneTimerRef.current) window.clearTimeout(zoneTimerRef.current);
      pendingZoneRef.current = zoneIndex;
      zoneTimerRef.current = window.setTimeout(() => {
        focusIndex(zoneIndex);
      }, 95);
    }
  };

  const handleStageMouseLeave = () => {
    if (zoneTimerRef.current) {
      window.clearTimeout(zoneTimerRef.current);
      zoneTimerRef.current = null;
      pendingZoneRef.current = null;
    }
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
            <DecryptedText text="04 / Selected Work" />
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-5xl">
            Technical Projects
          </h2>
        </div>

        {/* Project selector pills */}
        <div className="flex flex-wrap items-center gap-2">
          {projects.map((p, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => focusIndex(idx)}
                className={`relative rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isActive ? 'text-slate-950' : 'text-slate-200 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="projectTabPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300"
                  />
                )}
                <span className="relative z-10">
                  0{idx + 1} · {p.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Smooth cursor-driven 3D Coverflow Carousel */}
      <div
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
        className="relative flex min-h-[470px] items-center justify-center overflow-hidden py-6 sm:min-h-[450px]"
        style={{ perspective: 1400 }}
      >
        {projects.map((project, idx) => (
          <CarouselCard
            key={project.id}
            project={project}
            index={idx}
            smoothPos={smoothPos}
            isActive={idx === activeIndex}
            onFocus={() => focusIndex(idx)}
            onInspect={() => setSelectedProject(project)}
            onHoverActive={setHoveringActiveCard}
          />
        ))}
      </div>

      {/* Architecture Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 18 }}
              transition={{ duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="surface-card relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute top-5 right-5 rounded-xl border border-white/15 bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>

              <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-emerald-300">
                {selectedProject.category} • {selectedProject.year}
              </span>
              <h3 className="font-display mt-2 text-3xl font-bold text-white">
                {selectedProject.title}
              </h3>
              <p className="mt-1 text-base font-semibold text-teal-200">
                {selectedProject.subtitle}
              </p>

              {selectedProject.metrics && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {selectedProject.metrics.map((metric) => (
                    <span
                      key={metric}
                      className="rounded-xl border border-emerald-400/35 bg-emerald-400/15 px-3 py-1.5 text-xs font-semibold text-emerald-200"
                    >
                      {metric}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-6 space-y-3">
                <h4 className="font-mono-code text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Key Engineering Highlights
                </h4>
                <ul className="space-y-2.5 text-sm leading-relaxed text-slate-100">
                  {selectedProject.bullets.map((b) => (
                    <li key={b} className="flex gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-white/15 pt-5">
                <h4 className="font-mono-code mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Technologies Used
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 px-4 py-2.5 text-xs font-bold text-slate-950 transition-transform hover:scale-[1.03]"
                  >
                    <GithubIcon className="h-4 w-4" />
                    <span>View Project on GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
