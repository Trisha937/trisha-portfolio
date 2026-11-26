import { motion } from 'framer-motion';

const ITEMS = [
  'GEN-AI & PROMPT ENGINEERING',
  'RAG SYSTEMS & FAISS',
  'LLAMA 3.1 + GROQ',
  'HINDI VOICE NLP',
  'FASTAPI & STREAMLIT',
  'FLIPKART GRID 8.0 SEMI-FINALIST',
  'TOP 25 WWT HACKATHON',
];

export function MarqueeStrip() {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div className="relative z-10 overflow-hidden border-y border-white/10 bg-slate-950/60 py-4 backdrop-blur-md">
      <motion.div
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
        className="flex w-max items-center gap-8 whitespace-nowrap"
      >
        {repeated.map((text, idx) => (
          <div key={`${text}-${idx}`} className="flex items-center gap-8">
            <span className="font-mono-code text-xs font-semibold tracking-[0.22em] text-slate-300 sm:text-sm">
              {text}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
          </div>
        ))}
      </motion.div>
    </div>
  );
}
