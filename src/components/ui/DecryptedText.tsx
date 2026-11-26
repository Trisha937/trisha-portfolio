import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/•';

interface DecryptedTextProps {
  text: string;
  className?: string;
}

/**
 * React Bits-inspired decrypted text reveal on scroll-into-view.
 */
export function DecryptedText({ text, className = '' }: DecryptedTextProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.6 });
  const [output, setOutput] = useState(text);

  useEffect(() => {
    if (!isInView) return;
    let iteration = 0;
    const interval = window.setInterval(() => {
      setOutput(
        text
          .split('')
          .map((ch, idx) => {
            if (ch === ' ') return ' ';
            if (idx < iteration) return text[idx];
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join(''),
      );
      iteration += 0.75;
      if (iteration >= text.length) {
        setOutput(text);
        window.clearInterval(interval);
      }
    }, 28);

    return () => window.clearInterval(interval);
  }, [isInView, text]);

  return (
    <span ref={ref} className={className}>
      {output}
    </span>
  );
}
