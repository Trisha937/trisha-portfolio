import { motion } from 'framer-motion';

interface BorderBeamProps {
  duration?: number;
  className?: string;
}

/**
 * Magic UI-inspired animated light beam traveling continuously along a card's border.
 */
export function BorderBeam({ duration = 6, className = '' }: BorderBeamProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 rounded-[inherit] p-[1.5px] ${className}`}
      style={{
        WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
      }}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration, repeat: Infinity, ease: 'linear' }}
        className="absolute -inset-[100%]"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0deg 270deg, rgba(52, 211, 153, 0.95) 315deg, rgba(45, 212, 191, 0.9) 345deg, transparent 360deg)',
        }}
      />
    </div>
  );
}
