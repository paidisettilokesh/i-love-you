import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { getSessionIntroTaglines } from '../config/messages';

interface InvitationScreenProps {
  onDiscover: () => void;
  sessionNonce?: number;
  reducedMotion?: boolean;
}

export const InvitationScreen: React.FC<InvitationScreenProps> = ({
  onDiscover,
  sessionNonce = 0,
  reducedMotion = false,
}) => {
  const taglines = useMemo(() => getSessionIntroTaglines(sessionNonce), [sessionNonce]);
  const fallingPetals = useMemo(
    () =>
      Array.from({ length: reducedMotion ? 2 : 7 }, (_, i) => ({
        id: i,
        left: `${(i * 13.7 + 8) % 90}%`,
        delay: (i * 1.1) % 6,
        duration: 11 + (i % 4) * 2.2,
        size: 8 + (i % 3) * 3,
        rotate: (i % 2 === 0 ? 1 : -1) * (100 + (i * 35) % 160),
        opacity: 0.14 + (i % 3) * 0.05,
      })),
    [reducedMotion],
  );

  const floatingMotes = useMemo(
    () =>
      Array.from({ length: reducedMotion ? 4 : 12 }, (_, i) => ({
        id: i,
        left: `${(i * 14.3 + 6) % 94}%`,
        top: `${(i * 17.1 + 10) % 88}%`,
        delay: (i * 0.5) % 4,
        duration: 5 + (i % 3) * 1.5,
        size: 1.5 + (i % 2),
      })),
    [reducedMotion],
  );

  return (
    <motion.section
      key="invitation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98, filter: 'blur(6px)' }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-12"
      aria-label="Mysterious Invitation"
    >
      {/* Ambient glowing radial orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-[110px]"
          style={{ background: 'radial-gradient(circle, #A20F35 0%, #420B20 55%, transparent 100%)' }}
        />
        <div
          className="absolute bottom-1/4 left-1/4 h-[280px] w-[280px] rounded-full opacity-20 blur-[95px]"
          style={{ background: 'radial-gradient(circle, #E65C83 0%, transparent 75%)' }}
        />
      </div>

      {/* Subtle floating dust motes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {floatingMotes.map((m) => (
          <motion.span
            key={m.id}
            className="absolute rounded-full bg-[#F5B7C9]"
            style={{
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              boxShadow: '0 0 8px rgba(245, 183, 201, 0.6)',
            }}
            animate={
              reducedMotion
                ? { opacity: 0.35 }
                : {
                    y: [0, -18, 0],
                    opacity: [0.15, 0.65, 0.15],
                  }
            }
            transition={{
              duration: m.duration,
              delay: m.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Slowly falling rose petals */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {fallingPetals.map((p) => (
          <motion.div
            key={p.id}
            className="absolute -top-8"
            style={{
              left: p.left,
              width: p.size,
              height: p.size * 1.25,
              opacity: p.opacity,
              borderRadius: '65% 35% 60% 40% / 55% 45% 55% 45%',
              background: 'linear-gradient(145deg, #E65C83 0%, #A20F35 60%, #420B20 100%)',
              boxShadow: '0 2px 10px rgba(162, 15, 53, 0.35)',
            }}
            animate={
              reducedMotion
                ? { opacity: 0.18 }
                : {
                    y: ['0vh', '110vh'],
                    x: [0, 26, -18, 14],
                    rotate: [0, p.rotate],
                  }
            }
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}
      </div>

      {/* Center Content */}
      <div className="relative z-10 flex max-w-xl flex-col items-center text-center">
        {/* Small animated glowing rose emblem */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 flex flex-col items-center"
        >
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#F5B7C9]/20 bg-[#420B20]/40 shadow-[0_0_40px_rgba(162,15,53,0.45)]">
            <motion.svg
              viewBox="0 0 64 64"
              className="h-11 w-11"
              fill="none"
              animate={reducedMotion ? undefined : { scale: [1, 1.06, 1], rotate: [0, 2, -2, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M32 49C32 49 16 38.5 16 26C16 20 20.8 15.5 26.2 15.5C29.4 15.5 31.3 17.2 32 18.7C32.7 17.2 34.6 15.5 37.8 15.5C43.2 15.5 48 20 48 26C48 38.5 32 49 32 49Z"
                fill="url(#invRoseGrad)"
                stroke="#F5B7C9"
                strokeOpacity="0.65"
                strokeWidth="1.4"
              />
              <path
                d="M32 22C29.2 24.8 27.6 28.5 30.2 32.8C32.8 36.5 35.6 32.8 34.8 28.5C34.2 25.2 32 22 32 22Z"
                fill="#FFF4F5"
                fillOpacity="0.32"
              />
              <defs>
                <linearGradient id="invRoseGrad" x1="16" y1="15.5" x2="48" y2="49" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#E65C83" />
                  <stop offset="0.55" stopColor="#A20F35" />
                  <stop offset="1" stopColor="#420B20" />
                </linearGradient>
              </defs>
            </motion.svg>
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.35em] text-[#D9B779]/80">
            <Sparkles className="h-3 w-3" />
            BLOOM
          </span>
        </motion.div>

        {/* Staggered Poetic Lines */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35 }}
          className="font-serif text-2xl font-normal italic leading-relaxed text-[#FFF4F5]/90 sm:text-3xl md:text-4xl"
        >
          {taglines.lead}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.95 }}
          className="mt-5 font-serif text-xl font-normal leading-relaxed text-[#F5B7C9]/90 sm:text-2xl"
        >
          {taglines.bridge}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.5 }}
          className="mt-7 flex items-center gap-3"
        >
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#D9B779]/60" />
          <p className="text-sm font-light tracking-wide text-[#FFF4F5]/75 sm:text-base">
            {taglines.cue}
          </p>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#D9B779]/60" />
        </motion.div>

        {/* Primary CTA */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 2.0 }}
          className="mt-10"
        >
          <button
            type="button"
            onClick={onDiscover}
            className="minimal-cta-btn group relative inline-flex items-center gap-3 rounded-full px-8 py-3.5 text-sm font-medium tracking-wide text-[#FFF6F3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B9C5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#100B0E] sm:px-9 sm:text-base"
          >
            <span>Discover Your Surprise</span>
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </button>
        </motion.div>
      </div>
    </motion.section>
  );
};
