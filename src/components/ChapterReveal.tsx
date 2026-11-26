import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface ChapterRevealProps {
  children: ReactNode;
}

/**
 * Scroll-linked spatial depth transition wrapper for portfolio chapters.
 */
export function ChapterReveal({ children }: ChapterRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.35, 0.85, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [40, 0]);

  return (
    <motion.div ref={ref} style={{ scale, opacity, y }} className="will-change-transform">
      {children}
    </motion.div>
  );
}
