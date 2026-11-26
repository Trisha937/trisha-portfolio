import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

interface TracingBeamProps {
  children: ReactNode;
}

/**
 * Aceternity UI-inspired scroll-driven vertical tracing beam.
 */
export function TracingBeam({ children }: TracingBeamProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 65%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <div ref={containerRef} className="relative">
      {/* Track line */}
      <div className="pointer-events-none absolute top-4 bottom-4 left-5 w-[2px] rounded-full bg-white/10 md:left-7">
        <motion.div
          style={{ scaleY: smoothProgress, transformOrigin: 'top' }}
          className="h-full w-full rounded-full bg-gradient-to-b from-emerald-300 via-teal-300 to-cyan-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]"
        />
      </div>

      {children}
    </div>
  );
}
