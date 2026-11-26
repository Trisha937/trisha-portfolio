import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { RESUME_DATA } from '../data/resume';

/**
 * Recreates the signature scroll-driven transition from reference.mp4 (00:11 - 00:18):
 * 1. Daytime cloud sky
 * 2. 3D avatar pushing the black editorial banner across ("TRISHA" -> "LET'S MAKE IT SIMPLE.")
 * 3. Diagonal page-curl peel revealing the crisp white architectural grid canvas
 */
export function ScrollStoryBand() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Black banner reveal as the live 3D Character pushes across
  const bannerScaleX = useTransform(scrollYProgress, [0.15, 0.45], [0.25, 1]);
  const textSwap = useTransform(scrollYProgress, [0.45, 0.55], [0, 1]);
  const firstLabelOpacity = useTransform(textSwap, [0, 0.5], [1, 0]);
  const secondLabelOpacity = useTransform(textSwap, [0.5, 1], [0, 1]);

  // Diagonal Page-Curl peel at the end of the band
  const curlSize = useTransform(scrollYProgress, [0.62, 0.92], ['0%', '135%']);

  return (
    <section
      ref={containerRef}
      className="relative h-[180vh] w-full bg-gradient-to-b from-[#7dd3fc] via-[#bae6fd] to-[#e0f2fe]"
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
        {/* Soft drifting sky clouds */}
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(60% 45% at 25% 35%, rgba(255,255,255,0.85), transparent 70%), radial-gradient(50% 40% at 75% 60%, rgba(255,255,255,0.75), transparent 70%)',
          }}
        />

        {/* Black editorial banner revealed as character pushes across (00:14 - 00:16) */}
        <motion.div
          style={{ scaleX: bannerScaleX, transformOrigin: 'left center' }}
          className="relative z-10 flex h-24 w-[min(88vw,780px)] items-center justify-center overflow-hidden bg-[#111111] px-8 shadow-2xl sm:h-32"
        >
          <motion.span
            style={{ opacity: firstLabelOpacity }}
            className="font-display absolute text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
          >
            {RESUME_DATA.name.toUpperCase()} · IGDTUW
          </motion.span>
          <motion.span
            style={{ opacity: secondLabelOpacity }}
            className="font-display absolute text-2xl font-bold tracking-tight text-white sm:text-4xl"
          >
            Let&apos;s Make It <span className="font-serif-accent font-normal text-emerald-300">Simple.</span>
          </motion.span>
        </motion.div>

        {/* Diagonal Page-Curl Peel into the White Architectural Grid Canvas (00:17) */}
        <motion.div
          style={{
            clipPath: useTransform(
              curlSize,
              (s) => `polygon(100% 100%, calc(100% - ${s}) 100%, 100% calc(100% - ${s}))`,
            ),
          }}
          className="pointer-events-none absolute inset-0 z-30 bg-[#f8f7f3] shadow-[-20px_-20px_60px_rgba(0,0,0,0.25)]"
        />
      </div>
    </section>
  );
}
