import { useState } from 'react';
import { motion } from 'framer-motion';
import { RESUME_DATA } from '../data/resume';
import { SkillLogo } from './SkillLogos';
import { DecryptedText } from './ui/DecryptedText';

export function SkillsSection() {
  const categories = ['All', ...RESUME_DATA.skills.map((g) => g.category)];
  const [activeCategory, setActiveCategory] = useState('All');

  const visibleSkills =
    activeCategory === 'All'
      ? RESUME_DATA.skills.flatMap((g) =>
          g.items.map((item) => ({ name: item, category: g.category })),
        )
      : RESUME_DATA.skills
          .filter((g) => g.category === activeCategory)
          .flatMap((g) => g.items.map((item) => ({ name: item, category: g.category })));

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
            <DecryptedText text="02 / Tech Stack" />
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-5xl">
            Technical Skills
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive ? 'text-slate-950' : 'text-slate-200 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="skillFilterPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Modern logo-based skill cards */}
      <motion.div
        layout
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
      >
        {visibleSkills.map((skill) => (
          <motion.div
            key={skill.name}
            layout
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28 }}
            whileHover={{ y: -5, scale: 1.03 }}
            className="surface-card surface-card-hover group relative flex items-center gap-3.5 overflow-hidden rounded-2xl p-4"
          >
            <div className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-emerald-300/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
            <SkillLogo name={skill.name} />
            <div className="min-w-0">
              <p className="font-display truncate text-sm font-bold text-white group-hover:text-emerald-200">
                {skill.name}
              </p>
              <p className="font-mono-code truncate text-[10px] text-slate-400">
                {skill.category}
              </p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
