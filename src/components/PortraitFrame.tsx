import { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { BorderBeam } from './ui/BorderBeam';

/**
 * Clean 3D-tilting Portrait Card with ZERO text overlapping the photo.
 * Loads `/images/trisha.jpg` from `public/images/trisha.jpg`.
 */
export function PortraitFrame() {
  const [imgMissing, setImgMissing] = useState(false);

  const cardX = useMotionValue(0);
  const cardY = useMotionValue(0);
  const rotateX = useSpring(useTransform(cardY, [-0.5, 0.5], [10, -10]), {
    stiffness: 200,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(cardX, [-0.5, 0.5], [-10, 10]), {
    stiffness: 200,
    damping: 22,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    cardX.set((e.clientX - rect.left) / rect.width - 0.5);
    cardY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    cardX.set(0);
    cardY.set(0);
  };

  return (
    <div style={{ perspective: 1100 }} className="flex w-full justify-center lg:justify-end">
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="surface-card surface-card-hover relative w-full max-w-[330px] overflow-hidden rounded-3xl p-3.5"
      >
        <BorderBeam duration={8} />
        {/* Photo container — completely unobstructed, zero overlaid text */}
        <div className="aspect-[4/4.3] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1020]">
          {!imgMissing ? (
            <img
              src="/images/trisha.jpg"
              alt="Trisha"
              onError={() => setImgMissing(true)}
              className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-sky-400/40 bg-sky-400/15">
                <span className="font-display text-4xl font-bold text-sky-300">T</span>
              </div>
              <p className="font-display mt-4 text-base font-semibold text-white">
                Your Photo Here
              </p>
              <p className="font-mono-code mt-1 text-[11px] text-sky-300">
                public/images/trisha.jpg
              </p>
            </div>
          )}
        </div>

        {/* Clean caption bar BELOW the photo */}
        <div className="mt-3.5 flex items-center justify-between px-1 pb-1">
          <div>
            <p className="font-display text-base font-bold text-white">Trisha</p>
            <p className="font-mono-code text-xs text-slate-300">B.Tech IT • IGDTUW &apos;28</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Sparkles className="h-3 w-3" />
            GPA 8.59
          </span>
        </div>
      </motion.div>
    </div>
  );
}
