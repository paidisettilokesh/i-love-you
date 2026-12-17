import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { getCuratedPetalMessages } from '../config/messages';
import { ActivePetalNote } from '../hooks/useExperienceState';

interface MessageRevealProps {
  visitorName: string;
  sessionNonce?: number;
  activePetalNote: ActivePetalNote | null;
  onDismissPetalNote: () => void;
}

export const MessageReveal: React.FC<MessageRevealProps> = ({
  visitorName,
  sessionNonce = 0,
  activePetalNote,
  onDismissPetalNote,
}) => {
  const carouselMessages = useMemo(
    () => getCuratedPetalMessages(visitorName, undefined, sessionNonce),
    [visitorName, sessionNonce],
  );
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % carouselMessages.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [carouselMessages.length]);

  return (
    <div className="pointer-events-none flex flex-col items-center px-4 text-center">
      {activePetalNote ? (
        <motion.div
          key={`petal-${activePetalNote.petalIndex}`}
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6 }}
          className="minimal-pill pointer-events-auto relative flex max-w-md items-center gap-3 rounded-2xl border-[#D9C39A]/30 px-5 py-3 text-left"
        >
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.22em] text-[#D9B779]">
              Petal Whisper
            </span>
            <p className="mt-0.5 font-serif text-base italic text-[#FFF4F5] sm:text-lg">
              “{activePetalNote.message}”
            </p>
          </div>
          <button
            type="button"
            onClick={onDismissPetalNote}
            aria-label="Close petal message"
            className="rounded-full p-1 text-[#F5B7C9]/70 transition hover:bg-[#F5B7C9]/15 hover:text-[#FFF4F5]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      ) : (
        <div className="min-h-[3.2rem] max-w-lg">
          <AnimatePresence mode="wait">
            <motion.p
              key={index}
              initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-lg italic text-[#F5B7C9]/90 drop-shadow-[0_2px_12px_rgba(9,5,9,0.95)] sm:text-xl"
            >
              {carouselMessages[index]}
            </motion.p>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
