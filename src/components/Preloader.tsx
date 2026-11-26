import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Film-like intro curtain preloader with progress counter.
 */
export function Preloader() {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 1150;
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * 100));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setDone(true), 180);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.75, ease: [0.77, 0, 0.175, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#05060b] px-6 py-10 text-white"
        >
          <div className="font-mono-code flex w-full max-w-6xl items-center justify-between text-xs uppercase tracking-[0.25em] text-slate-400">
            <span>Trisha // Portfolio</span>
            <span>IGDTUW • New Delhi</span>
          </div>

          <div className="text-center">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-mono-code text-xs uppercase tracking-[0.3em] text-cyan-400"
            >
              Initializing Experience
            </motion.p>
            <h2 className="font-display mt-3 text-6xl font-extrabold tracking-tight sm:text-8xl">
              <span className="bg-gradient-to-r from-cyan-300 via-indigo-300 to-pink-300 bg-clip-text text-transparent">
                {String(count).padStart(2, '0')}
              </span>
              <span className="text-slate-600">%</span>
            </h2>
          </div>

          <div className="h-[2px] w-full max-w-md overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-pink-400"
              style={{ width: `${count}%` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
