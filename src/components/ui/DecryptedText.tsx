import { useCallback, useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_';

interface DecryptedTextProps {
  text: string;
  className?: string;
}

/**
 * React Bits-style decrypted text reveal on scroll-into-view and on hover.
 */
export function DecryptedText({ text, className = '' }: DecryptedTextProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const [output, setOutput] = useState(text);
  const timerRef = useRef<number | null>(null);

  const runScramble = useCallback(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    let iteration = 0;
    timerRef.current = window.setInterval(() => {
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
      iteration += 0.85;
      if (iteration >= text.length) {
        setOutput(text);
        if (timerRef.current) window.clearInterval(timerRef.current);
      }
    }, 24);
  }, [text]);

  useEffect(() => {
    if (isInView) runScramble();
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isInView, runScramble]);

  return (
    <span ref={ref} onMouseEnter={runScramble} className={className}>
      {output}
    </span>
  );
}
