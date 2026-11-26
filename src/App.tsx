import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, ArrowUpRight, Check, Copy, ImagePlus, Send } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { AxonParticleField } from './components/AxonParticleField';
import { GithubIcon, LinkedinIcon } from './components/BrandIcons';
import { SkillLogo } from './components/SkillLogos';
import { DecryptedText } from './components/ui/DecryptedText';
import { MagneticButton } from './components/ui/MagneticButton';
import { NumberTicker } from './components/ui/NumberTicker';
import { RESUME_DATA } from './data/resume';

function ProjectPhoto({ src, alt }: { src?: string; alt: string }) {
  const [missing, setMissing] = useState(false);

  if (src && !missing) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setMissing(true)}
        className="aspect-video w-full bg-[#09090c] object-contain transition-transform duration-500 hover:scale-[1.02]"
      />
    );
  }

  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center bg-[#09090c] p-4 text-center">
      <ImagePlus className="h-6 w-6 text-[#b89cff]" />
      <p className="font-display mt-2 text-sm font-bold text-white">{alt}</p>
      <p className="font-mono-tech mt-1 text-[10px] text-[#8a8a8a]">
        Add photo: public{src || '/images/project.jpg'}
      </p>
    </div>
  );
}

interface StudyCard {
  id: string;
  image?: string;
  left: string;
  right: string;
  tags: string[];
  targetSection: string;
  href?: string;
}

const CARDS: StudyCard[] = [
  {
    id: 'edufocus',
    image: '/images/edufocus.jpg',
    left: 'EduFocus\nRAG Assistant',
    right: 'Llama 3.1 / FAISS\n2026',
    tags: ['All', 'Gen-AI', 'RAG', 'Python', 'FAISS'],
    targetSection: 'projects',
    href: 'https://github.com/Trisha937/EduFocus',
  },
  {
    id: 'snapskill',
    image: '/images/snapskill.jpg',
    left: 'SnapSkill\nAI Resume & ATS',
    right: 'NLP / Prompt Eng\n2025',
    tags: ['All', 'Gen-AI', 'NLP', 'Python', 'Web'],
    targetSection: 'projects',
    href: 'https://github.com/Trisha937/SnapSkill',
  },
  {
    id: 'herguide',
    image: '/images/herguide.jpg',
    left: 'HerGuide\nHindi Voice AI',
    right: 'Top 25 WWT India\n2025',
    tags: ['All', 'NLP', 'Python', 'Hackathons'],
    targetSection: 'projects',
    href: 'https://github.com/Trisha937/HerGuide',
  },
];

const TAGS = [
  'All',
  'Gen-AI',
  'RAG',
  'NLP',
  'Python',
  'Web',
  'FastAPI',
  'FAISS',
  'Hackathons',
  'IGDTUW',
];

const SECTION_IDS = ['hero', 'profile', 'projects', 'skills', 'achievements', 'connect'];

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const [activeTag, setActiveTag] = useState('All');
  const [activeCounter, setActiveCounter] = useState('01');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [timeStr, setTimeStr] = useState('--:--');
  const [roleIndex, setRoleIndex] = useState(0);
  const [activeAward, setActiveAward] = useState(0);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % RESUME_DATA.heroRoles.length);
    }, 2600);
    return () => clearInterval(id);
  }, []);

  const visibleCards =
    activeTag === 'All' ? CARDS : CARDS.filter((c) => c.tags.includes(activeTag));

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = SECTION_IDS.indexOf(entry.target.id);
            if (idx !== -1) setActiveCounter(String(idx + 1).padStart(2, '0'));
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px' },
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
      );
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.15 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(label);
      toast.success(`${label} COPIED`);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast.error(`COULD NOT COPY ${label}`);
    }
  };

  return (
    <div className="relative min-h-screen bg-black text-[#dddddd]">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0a0a0a',
            border: '1px solid #2a2a2a',
            color: '#dddddd',
            fontFamily: '"SF Mono", Menlo, Consolas, monospace',
            fontSize: '12px',
          },
        }}
      />

      {/* Fixed 262,144-Particle GPU Fluid Background */}
      <AxonParticleField />

      {/* Fixed Top-left Brand & Top-right Section Counter */}
      <div className="pointer-events-none fixed top-6 right-6 left-6 z-30 flex items-center justify-between">
        <button
          type="button"
          onClick={() => scrollToSection('hero')}
          className="axon-blend pointer-events-auto flex items-center gap-3.5 text-left"
        >
          <svg width="40" height="40" viewBox="0 0 64 64" aria-hidden="true">
            <rect width="64" height="64" rx="14" fill="#050508" />
            <rect x="2" y="2" width="60" height="60" rx="12" fill="none" stroke="#2e2e36" strokeWidth="2" />
            <path fill="#ffffff" d="M16 18h28v7.5H33.8V47h-7.6V25.5H16V18z" />
            <circle cx="46" cy="44" r="4.5" fill="#b89cff" />
          </svg>
          <div>
            <div className="text-[20px] leading-none text-white">{RESUME_DATA.name}</div>
            <div className="mt-0.5 text-[11px] text-[#8a8a8a]">Gen-AI &amp; Full-Stack</div>
          </div>
        </button>

        <div className="pointer-events-auto flex items-center gap-3">
          <nav className="hidden items-center gap-5 text-[11px] text-[#8a8a8a] md:flex">
            {[
              { label: '01_PROFILE', id: 'profile' },
              { label: '02_PROJECTS', id: 'projects' },
              { label: '03_STACK', id: 'skills' },
              { label: '04_AWARDS', id: 'achievements' },
              { label: '05_CONNECT', id: 'connect' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="transition-colors hover:text-[#aa88ff]"
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="grid h-[44px] w-[44px] place-items-center rounded-full border border-[#2a2a2a] bg-[#0a0a0a] text-[14px] text-white">
            {activeCounter}
          </div>
        </div>
      </div>

      {/* Main Scrollable Content Layer */}
      <main className="relative z-10">
        {/* SECTION 1: AXON HERO */}
        <section
          id="hero"
          className="relative flex min-h-screen w-full flex-col justify-between px-6 pt-28 pb-8 lg:flex-row lg:items-center lg:pt-24"
        >
          {/* Left column: Tag chips + 4 looping video cards */}
          <div className="w-full max-w-[330px] lg:self-start lg:pt-4">
            <div className="mb-5 flex flex-wrap gap-1.5">
              {TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(tag)}
                  className={`axon-chip ${activeTag === tag ? 'active' : ''}`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="max-h-[58vh] overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {visibleCards.map((card) => (
                <div
                  key={card.id}
                  className="axon-card"
                  role="button"
                  tabIndex={0}
                  onClick={() => scrollToSection(card.targetSection)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') scrollToSection(card.targetSection);
                  }}
                >
                  <div className="axon-thumb">
                    <img
                      src={card.image}
                      alt={card.left}
                      className="h-full w-full bg-[#09090c] object-contain"
                    />
                  </div>
                  <div className="axon-meta">
                    <span className="axon-meta-left">{card.left}</span>
                    <span className="axon-meta-right">{card.right}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column: Large, sharp-cornered AXON editorial intro */}
          <div className="mt-10 w-full max-w-[620px] border border-[#2a2a2a] bg-black/82 p-8 backdrop-blur-sm lg:mt-0 lg:mr-8 sm:p-10">
            <div className="mb-6 flex flex-col gap-5 border-b border-[#2a2a2a] pb-6 sm:flex-row sm:items-center">
              <div className="h-28 w-28 shrink-0 overflow-hidden border border-[#2a2a2a] bg-[#0a0a0a] p-1 sm:h-32 sm:w-32">
                <img
                  src="/images/trisha.jpg"
                  alt="Trisha"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div>
                <h1 className="leading-none">
                  <span className="font-serif-italic block text-2xl font-normal text-[#c4c4cc] sm:text-3xl">
                    Hi, I&apos;m
                  </span>
                  <span className="font-display mt-1 block text-5xl font-extrabold tracking-tight text-white sm:text-6xl">
                    {RESUME_DATA.name}
                    <span className="text-[#b89cff]">.</span>
                  </span>
                </h1>
                <div className="mt-2 flex h-7 items-center overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={RESUME_DATA.heroRoles[roleIndex]}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.3 }}
                      className="font-mono-tech text-sm font-bold text-[#b89cff] sm:text-base"
                    >
                      &gt; {RESUME_DATA.heroRoles[roleIndex]}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <p className="text-base leading-relaxed font-medium text-[#f3f3f6] sm:text-[17px]">
              {RESUME_DATA.bio}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-[#2a2a2a] pt-6">
              <MagneticButton strength={0.22}>
                <button
                  type="button"
                  onClick={() => scrollToSection('projects')}
                  className="font-mono-tech inline-flex items-center gap-2 bg-[#e6e6e6] px-5 py-3 text-xs font-bold text-black transition-colors hover:bg-[#b89cff]"
                >
                  <span>EXPLORE_PROJECTS</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </MagneticButton>
              <MagneticButton strength={0.22}>
                <button
                  type="button"
                  onClick={() => scrollToSection('connect')}
                  className="font-mono-tech inline-flex items-center gap-2 border border-[#2a2a2a] bg-[#0a0a0a] px-5 py-3 text-xs font-bold text-white transition-colors hover:border-[#b89cff] hover:text-[#b89cff]"
                >
                  <span>CONTACT_ME</span>
                </button>
              </MagneticButton>
            </div>
          </div>

          {/* Bottom scroll indicator */}
          <button
            type="button"
            onClick={() => scrollToSection('profile')}
            className="axon-blend absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[11px] text-[#aa88ff] transition-opacity hover:opacity-75 lg:inline-flex"
          >
            <span>[SCROLL_TO_EXPLORE]</span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
          </button>
        </section>

        {/* SECTION 2: PROFILE & EDUCATION */}
        <motion.section
          id="profile"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-6xl border-t border-[#2a2a2a] px-6 py-24"
        >
          <p className="font-mono-tech mb-8 text-xs font-bold text-[#b89cff]">
            <DecryptedText text="[01 // PROFILE_&_EDUCATION]" />
          </p>

          <div className="grid grid-cols-1 items-center gap-10 border border-[#2a2a2a] bg-black/75 p-6 backdrop-blur-sm md:grid-cols-12 md:p-10">
            <div className="md:col-span-4">
              <div className="overflow-hidden border border-[#2a2a2a] bg-[#0a0a0a] p-2">
                <img
                  src="/images/trisha.jpg"
                  alt="Trisha"
                  className="aspect-[4/4.5] w-full object-cover object-top grayscale transition-all duration-500 hover:grayscale-0"
                />
              </div>
            </div>

            <div className="space-y-6 md:col-span-8">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#2a2a2a] pb-4">
                <div>
                  <h2 className="text-2xl text-white">
                    {RESUME_DATA.education[0].institution}
                  </h2>
                  <p className="mt-1 text-[#aa88ff]">{RESUME_DATA.education[0].degree}</p>
                </div>
                <span className="border border-[#2a2a2a] bg-[#0a0a0a] px-3 py-1 text-xs text-white">
                  {RESUME_DATA.education[0].period}
                </span>
              </div>

              <p className="text-justify leading-relaxed text-[#dddddd]">{RESUME_DATA.bio}</p>

              <div className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-3">
                <div className="border border-[#2a2a2a] bg-[#0a0a0a] p-4">
                  <span className="text-[10px] text-[#8a8a8a]">CUMULATIVE_GPA</span>
                  <p className="mt-1 text-2xl text-[#b89cff]">
                    <NumberTicker value={8.59} decimals={2} />
                  </p>
                </div>
                <div className="border border-[#2a2a2a] bg-[#0a0a0a] p-4">
                  <span className="text-[10px] text-[#8a8a8a]">LOCATION</span>
                  <p className="mt-1 text-sm text-white">NEW DELHI, IN</p>
                </div>
                <div className="col-span-2 border border-[#2a2a2a] bg-[#0a0a0a] p-4 sm:col-span-1">
                  <span className="text-[10px] text-[#8a8a8a]">STATUS</span>
                  <p className="mt-1 text-sm text-[#aa88ff]">OPEN_TO_WORK</p>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* SECTION 3: SELECTED PROJECTS */}
        <motion.section
          id="projects"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-6xl border-t border-[#2a2a2a] px-6 py-24"
        >
          <p className="font-mono-tech mb-8 text-xs font-bold text-[#b89cff]">
            <DecryptedText text="[02 // SELECTED_PROJECTS]" />
          </p>

          <div className="space-y-8">
            {RESUME_DATA.projects.map((project, idx) => (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="grid grid-cols-1 gap-8 border border-[#2a2a2a] bg-black/75 p-6 backdrop-blur-sm transition-colors hover:border-[#aa88ff]/60 lg:grid-cols-12"
                >
                  <div className="lg:col-span-5">
                    <div className="overflow-hidden border border-[#2a2a2a] bg-[#09090c]">
                      <ProjectPhoto src={project.imageUrl} alt={project.title} />
                    </div>
                  </div>

                  <div className="flex flex-col justify-between lg:col-span-7">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2a2a2a] pb-3">
                        <span className="font-mono-tech text-[11px] font-bold text-[#b89cff]">
                          0{idx + 1} // {project.category}
                        </span>
                        <span className="font-mono-tech text-[11px] text-[#8a8a8a]">
                          {project.year}
                        </span>
                      </div>

                      <h3 className="font-display mt-4 text-2xl font-extrabold text-white sm:text-3xl">
                        {project.title}
                      </h3>
                      <p className="font-serif-italic mt-1 text-lg text-[#b89cff]">
                        {project.subtitle}
                      </p>

                      <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#f3f3f6] sm:text-[15px]">
                        {project.bullets.map((b) => (
                          <li key={b} className="flex gap-2.5">
                            <span className="text-[#aa88ff]">&gt;</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#2a2a2a] pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className="bg-[#1c1c1c] px-2.5 py-1 text-[11px] text-[#cfcfcf]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {project.githubUrl && (
                        <MagneticButton strength={0.2}>
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 bg-[#e6e6e6] px-4 py-2 text-[11px] font-bold text-black transition-colors hover:bg-[#aa88ff]"
                          >
                            <span>GITHUB_REPO</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </MagneticButton>
                      )}
                    </div>
                  </div>
                </motion.article>
            ))}
          </div>
        </motion.section>

        {/* SECTION 4: TECH STACK & EXPERIENCE */}
        <motion.section
          id="skills"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-6xl border-t border-[#2a2a2a] px-6 py-24"
        >
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Tech Stack Logos */}
            <div className="lg:col-span-7">
              <p className="font-mono-tech mb-8 text-xs font-bold text-[#b89cff]">
                <DecryptedText text="[03 // TECH_STACK]" />
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {RESUME_DATA.skills.flatMap((g) =>
                  g.items.map((item) => (
                    <div
                      key={item}
                      className="group flex items-center gap-3 border border-[#2a2a2a] bg-black/75 p-3 backdrop-blur-sm transition-colors hover:border-[#aa88ff]/60"
                    >
                      <SkillLogo name={item} />
                      <div className="min-w-0">
                        <p className="truncate text-xs text-white">{item}</p>
                        <p className="truncate text-[10px] text-[#8a8a8a]">{g.category}</p>
                      </div>
                    </div>
                  )),
                )}
              </div>
            </div>

            {/* Experience */}
            <div className="lg:col-span-5">
              <p className="font-mono-tech mb-8 text-xs font-bold text-[#b89cff]">
                <DecryptedText text="[03B // EXPERIENCE]" />
              </p>
              <div className="space-y-6">
                {RESUME_DATA.experience.map((exp) => (
                  <div
                    key={exp.role}
                    className="border border-[#2a2a2a] bg-black/75 p-6 backdrop-blur-sm"
                  >
                    <span className="text-[11px] text-[#aa88ff]">{exp.period}</span>
                    <h3 className="mt-2 text-base text-white">{exp.role}</h3>
                    <p className="mt-0.5 text-xs text-[#8a8a8a]">{exp.organization}</p>
                    <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#f3f3f6]">
                      {exp.bullets.map((b) => (
                        <li key={b} className="flex gap-2">
                          <span className="text-[#aa88ff]">&gt;</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        {/* SECTION 5: HACKATHONS & CERTIFICATES — Interactive Split Index */}
        <motion.section
          id="achievements"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-6xl border-t border-[#2a2a2a] px-6 py-24"
        >
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tech text-xs font-bold text-[#b89cff]">
                <DecryptedText text="[04 // HACKATHONS_&_CERTIFICATES]" />
              </p>
              <h2 className="font-display mt-2 text-3xl font-extrabold text-white sm:text-5xl">
                Honours &amp;{' '}
                <span className="font-serif-italic font-normal text-[#b89cff]">Recognition</span>
              </h2>
            </div>
            <p className="font-mono-tech text-xs text-[#8a8a8a]">
              SELECT AN ENTRY TO INSPECT CERTIFICATE
            </p>
          </div>

          <div className="grid grid-cols-1 border border-[#2a2a2a] bg-black/82 backdrop-blur-sm lg:grid-cols-12">
            {/* Left: Interactive numbered list */}
            <div className="divide-y divide-[#2a2a2a] border-b border-[#2a2a2a] lg:col-span-6 lg:border-r lg:border-b-0">
              {RESUME_DATA.achievements.map((item, idx) => {
                const isSelected = activeAward === idx;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onMouseEnter={() => setActiveAward(idx)}
                    onClick={() => setActiveAward(idx)}
                    className={`flex w-full items-center justify-between gap-4 border-l-2 px-6 py-6 text-left transition-colors ${
                      isSelected
                        ? 'border-l-[#b89cff] bg-[#0e0e14]'
                        : 'border-l-transparent hover:bg-[#08080c]'
                    }`}
                  >
                    <div className="flex items-baseline gap-4">
                      <span
                        className={`font-mono-tech text-xs ${
                          isSelected ? 'text-[#b89cff]' : 'text-[#8a8a8a]'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                          {item.title}
                        </h3>
                        <p className="font-mono-tech mt-1 text-xs text-[#8a8a8a]">{item.event}</p>
                      </div>
                    </div>
                    <span
                      className={`font-mono-tech shrink-0 px-2.5 py-1 text-[10px] ${
                        isSelected
                          ? 'bg-[#b89cff] font-bold text-black'
                          : 'bg-[#1c1c1c] text-[#cfcfcf]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right: Live Detail & Certificate Verification Panel */}
            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between border-b border-[#2a2a2a] pb-4">
                  <span className="font-mono-tech text-xs font-bold text-[#b89cff]">
                    ENTRY // 0{activeAward + 1} OF 0{RESUME_DATA.achievements.length}
                  </span>
                  <span className="font-mono-tech text-xs text-[#8a8a8a]">VERIFIED_RECORD</span>
                </div>

                <h3 className="font-display mt-6 text-2xl font-extrabold text-white sm:text-3xl">
                  {RESUME_DATA.achievements[activeAward].title}
                </h3>
                <p className="font-serif-italic mt-1 text-xl text-[#b89cff]">
                  {RESUME_DATA.achievements[activeAward].event}
                </p>
                <p className="mt-4 text-base leading-relaxed text-[#f3f3f6]">
                  {RESUME_DATA.achievements[activeAward].description}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#2a2a2a] pt-6">
                {RESUME_DATA.achievements[activeAward].certificateUrl && (
                  <a
                    href={RESUME_DATA.achievements[activeAward].certificateUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono-tech inline-flex items-center gap-2 bg-[#e6e6e6] px-5 py-3 text-xs font-bold text-black transition-colors hover:bg-[#b89cff]"
                  >
                    <span>VIEW_CERTIFICATE</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveAward(
                        (i) =>
                          (i - 1 + RESUME_DATA.achievements.length) %
                          RESUME_DATA.achievements.length,
                      )
                    }
                    className="font-mono-tech border border-[#2a2a2a] px-3 py-2 text-xs text-white hover:border-[#b89cff] hover:text-[#b89cff]"
                  >
                    PREV
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveAward((i) => (i + 1) % RESUME_DATA.achievements.length)
                    }
                    className="font-mono-tech border border-[#2a2a2a] px-3 py-2 text-xs text-white hover:border-[#b89cff] hover:text-[#b89cff]"
                  >
                    NEXT
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* SECTION 6: CONNECT — Sharp Interactive Editorial Terminal */}
        <footer
          id="connect"
          className="mx-auto max-w-6xl border-t border-[#2a2a2a] px-6 pt-24 pb-16"
        >
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tech text-xs font-bold text-[#b89cff]">
                <DecryptedText text="[05 // CONNECT]" />
              </p>
              <h2 className="font-display mt-2 text-3xl font-extrabold text-white sm:text-5xl">
                Get In{' '}
                <span className="font-serif-italic font-normal text-[#b89cff]">Touch</span>
              </h2>
            </div>
            <p className="font-mono-tech text-xs text-[#8a8a8a]">
              INDIA · {timeStr} GMT+5:30 · OPEN FOR WORK
            </p>
          </div>

          <div className="grid grid-cols-1 border border-[#2a2a2a] bg-black/82 backdrop-blur-sm lg:grid-cols-12">
            {/* Left: Interactive Web3Forms Message Terminal */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const data = new FormData(form);
                const accessKey = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

                if (!accessKey) {
                  const subject = encodeURIComponent(
                    `Portfolio Inquiry from ${String(data.get('name') || 'Visitor')}`,
                  );
                  const body = encodeURIComponent(
                    `Name: ${String(data.get('name') || '')}\nEmail: ${String(data.get('email') || '')}\n\n${String(data.get('message') || '')}`,
                  );
                  window.location.href = `mailto:${RESUME_DATA.email}?subject=${subject}&body=${body}`;
                  toast.info('ADD VITE_WEB3FORMS_KEY IN .ENV FOR DIRECT SEND — OPENING MAILTO');
                  return;
                }

                setSending(true);
                try {
                  const res = await fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify({
                      access_key: accessKey,
                      name: String(data.get('name') || ''),
                      email: String(data.get('email') || ''),
                      message: String(data.get('message') || ''),
                      subject: `Portfolio Inquiry from ${String(data.get('name') || 'Visitor')}`,
                    }),
                  });
                  const json = (await res.json()) as { success?: boolean; message?: string };
                  if (json.success) {
                    toast.success('MESSAGE DISPATCHED TO TRISHA!');
                    form.reset();
                  } else {
                    toast.error(json.message || 'FAILED TO SEND MESSAGE');
                  }
                } catch {
                  toast.error('NETWORK ERROR — PLEASE TRY EMAIL DIRECTLY');
                } finally {
                  setSending(false);
                }
              }}
              className="space-y-5 border-b border-[#2a2a2a] p-7 sm:p-9 lg:col-span-7 lg:border-r lg:border-b-0"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="font-mono-tech mb-2 block text-xs font-bold text-[#b89cff]">
                    &gt; YOUR_NAME
                  </label>
                  <input
                    name="name"
                    type="text"
                    required
                    placeholder="Alex Sharma"
                    className="w-full border border-[#2a2a2a] bg-[#07070b] px-4 py-3 text-sm text-white placeholder-[#71717a] outline-none transition-colors focus:border-[#b89cff]"
                  />
                </div>
                <div>
                  <label className="font-mono-tech mb-2 block text-xs font-bold text-[#b89cff]">
                    &gt; YOUR_EMAIL
                  </label>
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="alex@example.com"
                    className="w-full border border-[#2a2a2a] bg-[#07070b] px-4 py-3 text-sm text-white placeholder-[#71717a] outline-none transition-colors focus:border-[#b89cff]"
                  />
                </div>
              </div>

              <div>
                <label className="font-mono-tech mb-2 block text-xs font-bold text-[#b89cff]">
                  &gt; MESSAGE
                </label>
                <textarea
                  name="message"
                  rows={4}
                  required
                  placeholder="Tell me about your project, internship, or collaboration idea..."
                  className="w-full resize-none border border-[#2a2a2a] bg-[#07070b] px-4 py-3 text-sm text-white placeholder-[#71717a] outline-none transition-colors focus:border-[#b89cff]"
                />
              </div>

              <MagneticButton strength={0.2}>
                <button
                  type="submit"
                  disabled={sending}
                  className="font-mono-tech inline-flex items-center gap-2 bg-[#e6e6e6] px-6 py-3 text-xs font-bold text-black transition-colors hover:bg-[#b89cff] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{sending ? 'DISPATCHING...' : 'DISPATCH_MESSAGE'}</span>
                </button>
              </MagneticButton>
            </form>

            {/* Right: Direct Copy Channels & Social Links */}
            <div className="flex flex-col justify-between divide-y divide-[#2a2a2a] lg:col-span-5">
              <button
                type="button"
                onClick={() => copyText(RESUME_DATA.email, 'EMAIL')}
                className="flex w-full items-center justify-between p-6 text-left transition-colors hover:bg-[#0c0c12]"
              >
                <div>
                  <span className="font-mono-tech block text-[11px] text-[#8a8a8a]">
                    DIRECT_EMAIL (CLICK TO COPY)
                  </span>
                  <span className="mt-1 block text-base font-bold text-white">
                    {RESUME_DATA.email}
                  </span>
                </div>
                {copiedKey === 'EMAIL' ? (
                  <Check className="h-4 w-4 text-[#b89cff]" />
                ) : (
                  <Copy className="h-4 w-4 text-[#8a8a8a]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => copyText(RESUME_DATA.phone, 'PHONE')}
                className="flex w-full items-center justify-between p-6 text-left transition-colors hover:bg-[#0c0c12]"
              >
                <div>
                  <span className="font-mono-tech block text-[11px] text-[#8a8a8a]">
                    PHONE (CLICK TO COPY)
                  </span>
                  <span className="mt-1 block text-base font-bold text-white">
                    {RESUME_DATA.phone}
                  </span>
                </div>
                {copiedKey === 'PHONE' ? (
                  <Check className="h-4 w-4 text-[#b89cff]" />
                ) : (
                  <Copy className="h-4 w-4 text-[#8a8a8a]" />
                )}
              </button>

              <div className="grid grid-cols-2 divide-x divide-[#2a2a2a]">
                <a
                  href={RESUME_DATA.github}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono-tech flex items-center justify-center gap-2 p-6 text-xs font-bold text-white transition-colors hover:bg-[#0c0c12] hover:text-[#b89cff]"
                >
                  <GithubIcon className="h-4 w-4" />
                  <span>GITHUB</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={RESUME_DATA.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono-tech flex items-center justify-center gap-2 p-6 text-xs font-bold text-white transition-colors hover:bg-[#0c0c12] hover:text-[#b89cff]"
                >
                  <LinkedinIcon className="h-4 w-4" />
                  <span>LINKEDIN</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="flex items-center justify-between p-6">
                <span className="font-mono-tech text-xs text-[#8a8a8a]">
                  © 2026 {RESUME_DATA.name}
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSection('hero')}
                  className="font-mono-tech inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-[#b89cff]"
                >
                  <span>BACK_TO_TOP</span>
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
