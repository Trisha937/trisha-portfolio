import { AnimatePresence, motion } from 'framer-motion';

interface PageTransitionCurtainProps {
  activeLabel: string | null;
}

/**
 * Multi-layer curtain wipe overlay triggered during chapter-to-chapter navigation.
 */
export function PageTransitionCurtain({ activeLabel }: PageTransitionCurtainProps) {
  return (
    <AnimatePresence>
      {activeLabel && (
        <motion.div
          key={activeLabel}
          initial={{ scaleY: 0, transformOrigin: 'bottom' }}
          animate={{
            scaleY: [0, 1, 1, 0],
            transformOrigin: ['bottom', 'bottom', 'top', 'top'],
          }}
          transition={{
            duration: 0.78,
            times: [0, 0.35, 0.65, 1],
            ease: [0.77, 0, 0.175, 1],
          }}
          className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-gradient-to-br from-[#090d1c] via-[#0e152b] to-[#13102a]"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: [0, 1, 1, 0], y: [12, 0, 0, -12] }}
            transition={{ duration: 0.72, times: [0, 0.3, 0.7, 1] }}
            className="text-center"
          >
            <p className="font-mono-code text-xs uppercase tracking-[0.35em] text-cyan-400">
              Entering Chapter
            </p>
            <p className="font-display mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {activeLabel}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
