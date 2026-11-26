import { motion } from 'framer-motion';
import { Award, GraduationCap, MapPin, Sparkles } from 'lucide-react';
import { RESUME_DATA } from '../data/resume';
import { SpotlightCard } from './SpotlightCard';
import { BorderBeam } from './ui/BorderBeam';
import { DecryptedText } from './ui/DecryptedText';
import { NumberTicker } from './ui/NumberTicker';

export function AboutSection() {
  const edu = RESUME_DATA.education[0];
  const gpaPercent = 85.9; // 8.59 / 10
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - gpaPercent / 100);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="mb-10">
        <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
          <DecryptedText text="01 / Background" />
        </p>
        <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-5xl">
          Education &amp; Foundation
        </h2>
      </div>

      {edu && (
        <SpotlightCard className="border-emerald-400/35 p-7 sm:p-10">
          <BorderBeam duration={9} />
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-400/15 text-emerald-300">
                  <GraduationCap className="h-6 w-6" />
                </span>
                {edu.highlight && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3.5 py-1 text-xs font-semibold text-emerald-200">
                    <Sparkles className="h-3.5 w-3.5" />
                    {edu.highlight}
                  </span>
                )}
                <span className="font-mono-code rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-slate-200">
                  {edu.period}
                </span>
              </div>

              <div>
                <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  {edu.institution}
                </h3>
                <p className="mt-1.5 text-base font-semibold text-emerald-300 sm:text-lg">
                  {edu.degree}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-emerald-300" />
                  New Delhi, India
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-emerald-300" />
                  Core Focus: DSA, OOP, Generative AI &amp; Web Systems
                </span>
              </div>
            </div>

            {/* Animated SVG GPA Ring Gauge */}
            <div className="flex shrink-0 items-center gap-5 rounded-2xl border border-emerald-400/30 bg-emerald-950/35 px-6 py-5">
              <div className="relative flex h-24 w-24 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="7"
                  />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="url(#gpaGradient)"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    whileInView={{ strokeDashoffset: dashOffset }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <defs>
                    <linearGradient id="gpaGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#34d399" />
                      <stop offset="100%" stopColor="#2dd4bf" />
                    </linearGradient>
                  </defs>
                </svg>
                <NumberTicker
                  value={8.59}
                  decimals={2}
                  className="font-display absolute text-xl font-bold text-white"
                />
              </div>
              <div>
                <span className="font-mono-code text-xs uppercase tracking-wider text-emerald-300">
                  Academic Standing
                </span>
                <p className="font-display mt-1 text-lg font-bold text-white">GPA 8.59 / 10</p>
                <p className="text-xs text-slate-300">B.Tech IT • IGDTUW</p>
              </div>
            </div>
          </div>
        </SpotlightCard>
      )}
    </section>
  );
}
