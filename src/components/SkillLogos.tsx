import { useState } from 'react';
import { BrainCircuit, Code2, Cpu, Layers, Sparkles } from 'lucide-react';

interface BrandConfig {
  url?: string;
  bg: string;
  fallback?: () => React.ReactNode;
}

const BRAND_LOGOS: Record<string, BrandConfig> = {
  Python: {
    url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg',
    bg: 'bg-sky-500/10 border-sky-400/25',
  },
  'C++': {
    url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg',
    bg: 'bg-blue-500/10 border-blue-400/25',
  },
  HTML: {
    url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg',
    bg: 'bg-orange-500/10 border-orange-400/25',
  },
  CSS: {
    url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg',
    bg: 'bg-blue-500/10 border-blue-400/25',
  },
  'Tailwind CSS': {
    url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg',
    bg: 'bg-cyan-500/10 border-cyan-400/25',
  },
  JavaScript: {
    url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg',
    bg: 'bg-yellow-500/10 border-yellow-400/25',
  },
  Streamlit: {
    url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/streamlit/streamlit-original.svg',
    bg: 'bg-rose-500/10 border-rose-400/25',
  },
  FastAPI: {
    url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg',
    bg: 'bg-emerald-500/10 border-emerald-400/25',
  },
  MySQL: {
    url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg',
    bg: 'bg-sky-500/10 border-sky-400/25',
  },
  SQLite3: {
    url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/sqlite/sqlite-original.svg',
    bg: 'bg-teal-500/10 border-teal-400/25',
  },
  Git: {
    url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg',
    bg: 'bg-orange-500/10 border-orange-400/25',
  },
  GitHub: {
    url: 'https://cdn.simpleicons.org/github/ffffff',
    bg: 'bg-white/10 border-white/25',
  },
  Figma: {
    url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg',
    bg: 'bg-pink-500/10 border-pink-400/25',
  },
  Canva: {
    url: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/canva/canva-original.svg',
    bg: 'bg-cyan-500/10 border-cyan-400/25',
  },
  'Hugging Face': {
    url: 'https://cdn.simpleicons.org/huggingface/FFD21E',
    bg: 'bg-amber-500/10 border-amber-400/25',
  },
  'Generative AI': {
    bg: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300',
    fallback: () => <Sparkles className="h-5 w-5" />,
  },
  NLP: {
    bg: 'bg-teal-500/15 border-teal-400/35 text-teal-300',
    fallback: () => <BrainCircuit className="h-5 w-5" />,
  },
  'Prompt Engineering': {
    bg: 'bg-cyan-500/15 border-cyan-400/35 text-cyan-300',
    fallback: () => <Sparkles className="h-5 w-5" />,
  },
  DSA: {
    bg: 'bg-indigo-500/15 border-indigo-400/35 text-indigo-300',
    fallback: () => <Cpu className="h-5 w-5" />,
  },
  OOP: {
    bg: 'bg-violet-500/15 border-violet-400/35 text-violet-300',
    fallback: () => <Layers className="h-5 w-5" />,
  },
};

export function SkillLogo({ name }: { name: string }) {
  const [imgError, setImgError] = useState(false);
  const cfg = BRAND_LOGOS[name] ?? {
    bg: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300',
    fallback: () => <Code2 className="h-5 w-5" />,
  };

  return (
    <div
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${cfg.bg} transition-transform duration-300 group-hover:scale-110`}
    >
      {cfg.url && !imgError ? (
        <img
          src={cfg.url}
          alt={`${name} logo`}
          onError={() => setImgError(true)}
          className="h-6 w-6 object-contain"
          loading="lazy"
        />
      ) : cfg.fallback ? (
        cfg.fallback()
      ) : (
        <Code2 className="h-5 w-5 text-emerald-300" />
      )}
    </div>
  );
}
