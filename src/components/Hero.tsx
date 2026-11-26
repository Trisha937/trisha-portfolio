import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Mail, MapPin, Sparkles } from 'lucide-react';
import { RESUME_DATA } from '../data/resume';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { PortraitFrame } from './PortraitFrame';
import { MagneticButton } from './ui/MagneticButton';

interface HeroProps {
  onSelectPage: (pageId: string) => void;
}

export function Hero({ onSelectPage }: HeroProps) {
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % RESUME_DATA.heroRoles.length);
    }, 2600);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col justify-center px-4 py-8 sm:px-6">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        {/* Left: Crisp, upfront white typography */}
        <div className="lg:col-span-7">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-950/60 px-4 py-1.5 text-xs font-semibold text-emerald-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
            <span>Gen-AI &amp; Full-Stack Developer</span>
          </div>

          <h1 className="font-display text-5xl leading-[1.06] font-bold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] sm:text-6xl lg:text-7xl">
            Hi, I&apos;m{' '}
            <span className="font-serif-accent bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text pr-2 text-6xl text-transparent sm:text-7xl lg:text-8xl">
              {RESUME_DATA.name}
            </span>
          </h1>

          {/* Kinetic rotating role */}
          <div className="mt-4 flex h-8 items-center overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.p
                key={RESUME_DATA.heroRoles[roleIndex]}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.32 }}
                className="font-mono-code text-base font-semibold text-emerald-300 sm:text-lg"
              >
                &gt; {RESUME_DATA.heroRoles[roleIndex]}
              </motion.p>
            </AnimatePresence>
          </div>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] sm:text-lg">
            {RESUME_DATA.bio}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <MagneticButton>
              <button
                type="button"
                onClick={() => onSelectPage('projects')}
                className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-300 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition-transform hover:scale-[1.03]"
              >
                <span>Explore Projects</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </MagneticButton>

            <MagneticButton>
              <button
                type="button"
                onClick={() => onSelectPage('contact')}
                className="surface-card inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-emerald-400/55"
              >
                <span>Contact Me</span>
              </button>
            </MagneticButton>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-5 text-sm font-semibold text-white/90">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-emerald-300" />
              {RESUME_DATA.location}
            </span>
            <a
              href={RESUME_DATA.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-emerald-300"
            >
              <GithubIcon className="h-4 w-4" />
              GitHub
            </a>
            <a
              href={RESUME_DATA.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-emerald-300"
            >
              <LinkedinIcon className="h-4 w-4" />
              LinkedIn
            </a>
            <a
              href={`mailto:${RESUME_DATA.email}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-emerald-300"
            >
              <Mail className="h-4 w-4" />
              Email
            </a>
          </div>
        </div>

        {/* Right: Clean 3D-tilting Portrait Card with zero text overlap */}
        <div className="lg:col-span-5">
          <PortraitFrame />
        </div>
      </div>
    </section>
  );
}
