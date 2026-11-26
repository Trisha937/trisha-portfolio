import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * Recreates the Aurora Borealis transition band (reference.mp4 00:28 - 00:30).
 */
export function AuroraBand() {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const textX = useTransform(scrollYProgress, [0, 1], ['8%', '-8%']);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[65vh] items-center justify-center overflow-hidden bg-[#041010] px-6 py-24 text-white"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-85"
        style={{
          background:
            'radial-gradient(65% 65% at 25% 40%, rgba(16,185,129,0.42), transparent 65%), radial-gradient(60% 60% at 75% 55%, rgba(45,212,191,0.35), transparent 65%)',
        }}
      />

      <motion.div style={{ x: textX }} className="relative z-10 text-center">
        <p className="font-mono-space text-xs uppercase tracking-[0.25em] text-emerald-300">
          From Research to Production
        </p>
        <h2 className="font-display mt-3 text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
          From <span className="font-serif-accent font-normal text-emerald-300">IGDTUW</span> to
          National Finals
        </h2>
      </motion.div>
    </section>
  );
}
