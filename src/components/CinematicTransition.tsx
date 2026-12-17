import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { extractMonogram } from '../three/systems/nameBloom';
import { getTransitionTagline } from '../config/messages';

interface CinematicTransitionProps {
  visitorName: string;
  sessionNonce?: number;
}

export const CinematicTransition: React.FC<CinematicTransitionProps> = ({
  visitorName,
  sessionNonce = 0,
}) => {
  const monogram = useMemo(() => extractMonogram(visitorName), [visitorName]);
  const transitionLine = useMemo(
    () => getTransitionTagline(visitorName, sessionNonce),
    [visitorName, sessionNonce],
  );

  return (
    <motion.div
      key="cinematic-transition-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between px-6 py-12 text-center sm:py-16"
      aria-live="polite"
    >
      <div>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="font-serif text-xl italic tracking-wide text-[#FFF6F3]/95 drop-shadow-[0_2px_16px_rgba(16,11,14,0.9)] sm:text-2xl md:text-3xl"
        >
          {transitionLine}
        </motion.p>
        <motion.span
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 0.65, scaleX: 1 }}
          transition={{ duration: 1.4, delay: 0.5 }}
          className="mx-auto mt-3 block h-px w-28 bg-gradient-to-r from-transparent via-[#D9C39A] to-transparent"
        />
      </div>

      {/* Feature 1: The Name Bloom Monogram — appears briefly as glowing serif typography before dissolving into the rose */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: [0, 0.9, 0.9, 0], scale: [0.85, 1, 1.04, 1.15] }}
        transition={{ duration: 3.1, times: [0, 0.22, 0.65, 1], ease: 'easeInOut' }}
        className="flex flex-col items-center"
      >
        <span
          className="font-serif text-6xl font-light tracking-[0.18em] text-[#E8B9C5] sm:text-7xl"
          style={{ textShadow: '0 0 36px rgba(217, 195, 154, 0.42)' }}
        >
          {monogram}
        </span>
      </motion.div>

      <div className="h-6" />
    </motion.div>
  );
};
