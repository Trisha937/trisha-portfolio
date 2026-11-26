import { motion } from 'framer-motion';
import { Award, ExternalLink, Trophy } from 'lucide-react';
import { RESUME_DATA } from '../data/resume';
import { SpotlightCard } from './SpotlightCard';
import { DecryptedText } from './ui/DecryptedText';

export function AchievementsSection() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="mb-10">
        <p className="font-mono-code text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
          <DecryptedText text="05 / Recognition" />
        </p>
        <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-5xl">
          Achievements &amp; Hackathons
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {RESUME_DATA.achievements.map((item, idx) => (
          <motion.div
            key={item.title + item.event}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.08 }}
          >
            <SpotlightCard className="h-full p-6 sm:p-7">
              {/* Stylish oversized watermark rank number */}
              <span className="font-display pointer-events-none absolute top-3 right-5 text-6xl font-extrabold text-white/[0.04] select-none">
                0{idx + 1}
              </span>

              <div className="flex items-start gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/35 bg-gradient-to-br from-emerald-400/20 to-teal-400/10 text-emerald-300 shadow-lg shadow-emerald-500/10">
                  {idx === 0 ? <Trophy className="h-6 w-6" /> : <Award className="h-6 w-6" />}
                </div>

                <div className="min-w-0 flex-1">
                  <span className="font-mono-code inline-block rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3 py-0.5 text-[11px] font-semibold text-emerald-200">
                    {item.badge}
                  </span>
                  <h3 className="font-display mt-2.5 text-xl font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm font-semibold text-teal-300">{item.event}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">{item.description}</p>

                  {item.certificateUrl && (
                    <a
                      href={item.certificateUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-400/20 to-teal-400/15 border border-emerald-400/40 px-3.5 py-2 text-xs font-bold text-emerald-200 transition-all hover:from-emerald-400 hover:to-teal-300 hover:text-slate-950"
                    >
                      <span>View Certificate</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
