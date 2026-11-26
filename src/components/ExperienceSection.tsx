import { motion } from 'framer-motion';
import { Briefcase, Sparkles } from 'lucide-react';
import { RESUME_DATA } from '../data/resume';
import { SpotlightCard } from './SpotlightCard';
import { DecryptedText } from './ui/DecryptedText';
import { TracingBeam } from './ui/TracingBeam';

export function ExperienceSection() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="mb-10">
        <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
          <DecryptedText text="03 / Journey" />
        </p>
        <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-5xl">
          Experience &amp; Leadership
        </h2>
      </div>

      <TracingBeam>
        <div className="relative space-y-6">
        {RESUME_DATA.experience.map((exp, idx) => (
          <motion.div
            key={exp.role + exp.period}
            initial={{ opacity: 0, x: -18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.1 }}
            className="relative pl-14 md:pl-18"
          >
            {/* Pulsing timeline node */}
            <span className="absolute top-7 left-2.5 flex h-5 w-5 items-center justify-center rounded-full border border-emerald-400 bg-slate-950 md:left-4.5">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
            </span>

            <SpotlightCard className="p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <Briefcase className="h-3.5 w-3.5" />
                    <span>{exp.type}</span>
                  </div>
                  <h3 className="font-display mt-3 text-xl font-bold text-white sm:text-2xl">
                    {exp.role}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-teal-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    {exp.organization}
                  </p>
                </div>
                <span className="font-mono-code rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200">
                  {exp.period}
                </span>
              </div>

              <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-slate-200">
                {exp.bullets.map((bullet) => (
                  <li key={bullet} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </motion.div>
        ))}
        </div>
      </TracingBeam>
    </section>
  );
}
