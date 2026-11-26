import { AnimatePresence, motion } from 'framer-motion';
import { Award, Briefcase, Check, Copy, ExternalLink, GraduationCap, Mail, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { RESUME_DATA } from '../data/resume';
import { GithubIcon, LinkedinIcon } from './BrandIcons';
import { SkillLogo } from './SkillLogos';

interface DossierDrawerProps {
  open: boolean;
  initialTab?: 'projects' | 'skills' | 'experience' | 'achievements' | 'contact';
  onClose: () => void;
}

export function DossierDrawer({
  open,
  initialTab = 'projects',
  onClose,
}: DossierDrawerProps) {
  const [tab, setTab] = useState(initialTab);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const copyVal = async (val: string, key: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      // ignore
    }
  };

  const tabs = [
    { id: 'projects', label: 'Projects' },
    { id: 'skills', label: 'Tech Stack' },
    { id: 'experience', label: 'Experience' },
    { id: 'achievements', label: 'Certificates' },
    { id: 'contact', label: 'Contact' },
  ] as const;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-md"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-2xl flex-col border-l border-[#f5efe2]/15 bg-[#0a0a08]/95 text-[#f5efe2] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#f5efe2]/15 px-6 py-5">
              <div className="flex items-center gap-3.5">
                <img
                  src="/images/trisha.jpg"
                  alt="Trisha"
                  className="h-11 w-11 rounded-full border border-[#f5efe2]/30 object-cover object-top"
                />
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#f5efe2]/60">
                    Portfolio Dossier
                  </p>
                  <h2 className="mt-0.5 text-lg font-medium tracking-tight text-[#f5efe2]">
                    {RESUME_DATA.name} — B.Tech IT, IGDTUW (GPA 8.59)
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dossier"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-white/10 px-6 py-3">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                    tab === t.id
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {tab === 'projects' && (
                <div className="space-y-5">
                  {RESUME_DATA.projects.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl border border-white/15 bg-white/[0.03] p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                          {p.category} • {p.year}
                        </span>
                        {p.githubUrl && (
                          <a
                            href={p.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-3 py-1 text-[11px] font-bold text-slate-950 transition-transform hover:scale-105"
                          >
                            <GithubIcon className="h-3.5 w-3.5" />
                            GitHub
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <h3 className="mt-2 text-lg font-bold text-white">{p.title}</h3>
                      <p className="text-xs font-medium text-teal-200">{p.subtitle}</p>
                      <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-200">
                        {p.bullets.map((b) => (
                          <li key={b} className="flex gap-2">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {p.stack.map((s) => (
                          <span
                            key={s}
                            className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'skills' && (
                <div className="space-y-6">
                  {RESUME_DATA.skills.map((group) => (
                    <div key={group.category}>
                      <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-emerald-300">
                        {group.category}
                      </h3>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {group.items.map((item) => (
                          <div
                            key={item}
                            className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"
                          >
                            <SkillLogo name={item} />
                            <span className="text-xs font-semibold text-white">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'experience' && (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/30 p-5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                      <GraduationCap className="h-4 w-4" />
                      Education
                    </div>
                    <h3 className="mt-2 text-base font-bold text-white">
                      {RESUME_DATA.education[0].institution}
                    </h3>
                    <p className="text-xs text-slate-200">
                      {RESUME_DATA.education[0].degree} • {RESUME_DATA.education[0].period} •{' '}
                      <strong className="text-emerald-300">
                        {RESUME_DATA.education[0].score}
                      </strong>
                    </p>
                  </div>

                  {RESUME_DATA.experience.map((exp) => (
                    <div
                      key={exp.role}
                      className="rounded-2xl border border-white/15 bg-white/[0.03] p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                          <Briefcase className="h-3.5 w-3.5" />
                          {exp.type}
                        </span>
                        <span className="text-[11px] text-slate-400">{exp.period}</span>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-white">{exp.role}</h3>
                      <p className="text-xs font-medium text-teal-200">{exp.organization}</p>
                      <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-200">
                        {exp.bullets.map((b) => (
                          <li key={b} className="flex gap-2">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'achievements' && (
                <div className="space-y-4">
                  {RESUME_DATA.achievements.map((a) => (
                    <div
                      key={a.title}
                      className="rounded-2xl border border-white/15 bg-white/[0.03] p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                            <Award className="h-3.5 w-3.5" />
                            {a.badge}
                          </span>
                          <h3 className="mt-1.5 text-base font-bold text-white">{a.title}</h3>
                          <p className="text-xs font-medium text-teal-200">{a.event}</p>
                        </div>
                        {a.certificateUrl && (
                          <a
                            href={a.certificateUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/15 px-3 py-1.5 text-[11px] font-bold text-emerald-200 transition-colors hover:bg-emerald-400 hover:text-slate-950"
                          >
                            Certificate
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        {a.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'contact' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/[0.03] p-4">
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-emerald-300" />
                      <span className="text-sm font-medium">{RESUME_DATA.email}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyVal(RESUME_DATA.email, 'email')}
                      className="rounded-lg bg-white/10 p-2 text-xs hover:bg-white/20"
                    >
                      {copied === 'email' ? (
                        <Check className="h-4 w-4 text-emerald-300" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/[0.03] p-4">
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-emerald-300" />
                      <span className="text-sm font-medium">{RESUME_DATA.phone}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyVal(RESUME_DATA.phone, 'phone')}
                      className="rounded-lg bg-white/10 p-2 text-xs hover:bg-white/20"
                    >
                      {copied === 'phone' ? (
                        <Check className="h-4 w-4 text-emerald-300" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <a
                      href={RESUME_DATA.github}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-3 text-xs font-bold uppercase tracking-wider hover:border-emerald-400/50"
                    >
                      <GithubIcon className="h-4 w-4" />
                      GitHub
                    </a>
                    <a
                      href={RESUME_DATA.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-3 text-xs font-bold uppercase tracking-wider hover:border-emerald-400/50"
                    >
                      <LinkedinIcon className="h-4 w-4" />
                      LinkedIn
                    </a>
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
