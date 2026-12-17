import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, ArrowRight } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { getSessionIntroTaglines, validateVisitorName } from '../config/messages';

interface NameInputProps {
  onSubmitName: (name: string) => void;
  sessionNonce?: number;
  reducedMotion?: boolean;
}

export const NameInput: React.FC<NameInputProps> = ({
  onSubmitName,
  sessionNonce = 0,
  reducedMotion = false,
}) => {
  const taglines = React.useMemo(() => getSessionIntroTaglines(sessionNonce), [sessionNonce]);
  const [rawName, setRawName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateVisitorName(rawName);
    if (!result.valid) {
      setError(result.error ?? 'Please enter your name.');
      return;
    }
    setError(null);
    onSubmitName(result.sanitized);
  };

  return (
    <motion.section
      key="nameInput"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-12"
      aria-label="Personalize Your Experience"
    >
      {/* Soft ambient glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[110px]"
          style={{ background: 'radial-gradient(circle, #A20F35 0%, #420B20 60%, transparent 100%)' }}
        />
      </div>

      <div className="minimal-surface relative z-10 w-full max-w-md rounded-3xl p-8 text-center sm:p-10">
        {/* Subtle animated heart icon */}
        <motion.div
          animate={reducedMotion ? undefined : { scale: [1, 1.1, 1] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#F5B7C9]/20 bg-[#A20F35]/20 shadow-[0_0_24px_rgba(230,92,131,0.3)]"
        >
          <Heart className="h-6 w-6 fill-[#E65C83]/80 text-[#F5B7C9]" />
        </motion.div>

        <h1 className="font-serif text-3xl font-medium leading-snug text-[#FFF4F5] sm:text-4xl">
          Before we begin, may I know your name?
        </h1>

        <p className="mt-3 text-sm font-light tracking-wide text-[#F5B7C9]/80 sm:text-base">
          {taglines.namePromptSubtitle}
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          <div className="relative">
            <label htmlFor="visitor-name-input" className="sr-only">
              Your name
            </label>
            <input
              id="visitor-name-input"
              type="text"
              value={rawName}
              onChange={(e) => {
                setRawName(e.target.value);
                if (error) setError(null);
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              maxLength={siteConfig.maxNameLength}
              placeholder="Enter your beautiful name..."
              autoComplete="given-name"
              autoFocus
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby={error ? 'name-error-msg' : undefined}
              className={`w-full rounded-2xl border bg-[#090509]/70 px-5 py-4 text-center text-base text-[#FFF4F5] placeholder-[#F5B7C9]/40 transition-all duration-300 focus:outline-none sm:text-lg ${
                error
                  ? 'border-[#E65C83] shadow-[0_0_18px_rgba(230,92,131,0.35)]'
                  : isFocused
                    ? 'border-[#D9B779]/75 shadow-[0_0_25px_rgba(217,183,121,0.22)]'
                    : 'border-[#F5B7C9]/20 hover:border-[#F5B7C9]/40'
              }`}
            />
          </div>

          {error && (
            <motion.p
              id="name-error-msg"
              role="alert"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs font-medium text-[#F5B7C9] sm:text-sm"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            className="minimal-cta-btn group inline-flex w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-4 text-sm font-medium tracking-wide text-[#FFF6F3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B9C5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#100B0E] sm:text-base"
          >
            <span>Create My Surprise</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </form>
      </div>
    </motion.section>
  );
};
