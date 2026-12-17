import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Share2, Check, RotateCcw, Download } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { getHiddenSurpriseNote } from '../config/messages';
import { extractMonogram } from '../three/systems/nameBloom';

interface FinalMessageProps {
  visitorName: string;
  sessionNonce?: number;
  onRestart: () => void;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[i] + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currentY);
  return currentY;
}

export const FinalMessage: React.FC<FinalMessageProps> = ({
  visitorName,
  sessionNonce = 0,
  onRestart,
}) => {
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const monogram = useMemo(() => extractMonogram(visitorName), [visitorName]);
  const hiddenNote = useMemo(
    () => getHiddenSurpriseNote(visitorName, sessionNonce),
    [visitorName, sessionNonce],
  );

  const handleSaveKeepsake = () => {
    const webglCanvas = document.querySelector('canvas[data-engine]') as HTMLCanvasElement | null;
    const width = 1080;
    const height = 1350;
    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    // Studio deep charcoal backdrop
    const bg = ctx.createRadialGradient(width / 2, height * 0.36, 40, width / 2, height * 0.42, 620);
    bg.addColorStop(0, '#2B0C18');
    bg.addColorStop(0.55, '#160B11');
    bg.addColorStop(1, '#100B0E');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle champagne inner frame
    ctx.strokeStyle = 'rgba(217, 195, 154, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(44, 44, width - 88, height - 88);

    // Draw the live 3D rose snapshot centered in the upper studio area
    if (webglCanvas && webglCanvas.width > 0 && webglCanvas.height > 0) {
      const targetH = 740;
      const aspect = webglCanvas.width / webglCanvas.height;
      const targetW = targetH * aspect;
      const dx = (width - targetW) / 2;
      const dy = 110;
      ctx.save();
      ctx.beginPath();
      ctx.rect(48, 48, width - 96, 820);
      ctx.clip();
      ctx.drawImage(webglCanvas, dx, dy, targetW, targetH);
      ctx.restore();

      // Soft bottom fade into text area
      const fade = ctx.createLinearGradient(0, 720, 0, 900);
      fade.addColorStop(0, 'rgba(16, 11, 14, 0)');
      fade.addColorStop(1, '#100B0E');
      ctx.fillStyle = fade;
      ctx.fillRect(48, 720, width - 96, 180);
    }

    // Monogram & Visitor Name
    ctx.textAlign = 'center';
    ctx.fillStyle = '#D9C39A';
    ctx.font = '500 26px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${monogram}  ·  ${visitorName.toUpperCase()}`, width / 2, 935);

    // Main romantic quote
    ctx.fillStyle = '#FFF6F3';
    ctx.font = '500 42px "Cormorant Garamond", Georgia, serif';
    const lastY = wrapCanvasText(
      ctx,
      `A thousand roses are beautiful, ${visitorName}, but your smile will always be my favourite.`,
      width / 2,
      1020,
      width - 200,
      58,
    );

    // Signature
    ctx.fillStyle = '#E8B9C5';
    ctx.font = 'italic 400 34px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`With love, ${siteConfig.senderName} ❤️`, width / 2, lastY + 86);

    // Subtle footer watermark
    ctx.fillStyle = 'rgba(217, 195, 154, 0.45)';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('B L O O M', width / 2, height - 76);

    const link = document.createElement('a');
    const safeFile = visitorName.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'rose';
    link.download = `bloom-${safeFile}.png`;
    link.href = out.toDataURL('image/png');
    link.click();

    setSaved(true);
    window.setTimeout(() => setSaved(false), 2600);
  };

  const handleShare = async () => {
    const cleanUrl = `${window.location.origin}${window.location.pathname}`;
    const shareData = {
      title: `${siteConfig.projectName} — Something Special Awaits You`,
      text: 'Someone has prepared a personalized 3D romantic surprise for you.',
      url: cleanUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
    } catch {
      // User cancelled or share failed; fall back to clipboard
    }

    try {
      await navigator.clipboard.writeText(cleanUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-auto mx-auto w-full max-w-2xl px-5 pb-8 pt-2 text-center"
    >
      <div className="minimal-surface rounded-3xl px-6 py-7 sm:px-10 sm:py-8">
        {/* Subtle personalized monogram + name */}
        <div className="mx-auto mb-4 inline-flex items-center gap-2.5 text-xs tracking-[0.26em] text-[#D9C39A]/85">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#D9C39A]/35 font-serif text-[11px] font-medium text-[#D9C39A]">
            {monogram}
          </span>
          <span className="uppercase">{visitorName}</span>
        </div>

        {/* Exact Final Romantic Line */}
        <h2 className="font-serif text-2xl font-medium leading-relaxed text-[#FFF6F3] sm:text-3xl">
          A thousand roses are beautiful,{' '}
          <span className="champagne-shimmer-text">{visitorName}</span>, but your smile will
          always be my favourite.
        </h2>

        <p className="mt-4 font-serif text-lg italic text-[#E8B9C5] sm:text-xl">
          With love, {siteConfig.senderName} ❤️
        </p>

        {/* Optional Hidden Surprise */}
        {siteConfig.enableHiddenSurprise && (
          <div className="mt-5">
            {!surpriseOpen ? (
              <button
                type="button"
                onClick={() => setSurpriseOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#D9C39A]/30 bg-[#D9C39A]/5 px-4 py-2 text-xs font-medium tracking-wide text-[#D9C39A] transition hover:bg-[#D9C39A]/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9C39A]"
              >
                <Gift className="h-3.5 w-3.5" />
                <span>There&apos;s one more little surprise...</span>
              </button>
            ) : (
              <AnimatePresence>
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mx-auto mt-2 max-w-md rounded-2xl border border-[#D9C39A]/25 bg-[#100B0E]/60 px-5 py-3.5 text-xs italic leading-relaxed text-[#FFF6F3]/90 sm:text-sm"
                >
                  “{hiddenNote}”
                  <span className="mt-1.5 block text-right not-italic text-[#D9C39A]">
                    With affection, {siteConfig.senderName} ❤️
                  </span>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        )}

        {/* Save Keepsake, Replay & Share Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={handleSaveKeepsake}
            className="inline-flex items-center gap-2 rounded-full border border-[#D9C39A]/35 bg-[#D9C39A]/10 px-4 py-2.5 text-xs font-medium text-[#D9C39A] transition hover:bg-[#D9C39A]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9C39A]"
          >
            {saved ? <Check className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
            <span>{saved ? 'Keepsake Saved' : 'Save Keepsake'}</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-2 rounded-full border border-[#E8B9C5]/20 bg-[#FFF6F3]/5 px-4 py-2.5 text-xs font-medium text-[#FFF6F3] transition hover:border-[#E8B9C5]/45 hover:bg-[#FFF6F3]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B9C5]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Experience It Again</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 rounded-full border border-[#C8758B]/35 bg-[#4A1428]/45 px-4 py-2.5 text-xs font-medium text-[#FFF6F3] transition hover:bg-[#9F294A]/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8758B]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#D9C39A]" /> : <Share2 className="h-3.5 w-3.5" />}
            <span>{copied ? 'Link Copied' : 'Share'}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};
