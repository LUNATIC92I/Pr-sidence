'use client';
import { MotionConfig } from 'framer-motion';

/** Respecte prefers-reduced-motion pour toutes les animations Framer Motion. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={{ ease: [0.22, 1, 0.36, 1] }}>{children}</MotionConfig>;
}
