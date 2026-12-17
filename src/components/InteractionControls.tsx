import React from 'react';
import {
  RotateCcw,
  Pause,
  Play,
  Sparkles,
  RefreshCw,
  ZoomIn,
} from 'lucide-react';

interface InteractionControlsProps {
  isPaused: boolean;
  particlesEnabled: boolean;
  onTogglePause: () => void;
  onResetCamera: () => void;
  onZoomToPetals: () => void;
  onReplay: () => void;
  onToggleParticles: () => void;
}

export const InteractionControls: React.FC<InteractionControlsProps> = ({
  isPaused,
  particlesEnabled,
  onTogglePause,
  onResetCamera,
  onZoomToPetals,
  onReplay,
  onToggleParticles,
}) => {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="minimal-pill flex flex-wrap items-center justify-center gap-1 rounded-full px-3 py-1.5 sm:gap-1.5 sm:px-4 sm:py-2">
        <button
          type="button"
          onClick={onZoomToPetals}
          aria-label="Zoom in to read petal messages"
          title="Read Petals"
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-[#E8B9C5] transition hover:bg-[#E8B9C5]/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B9C5]"
        >
          <ZoomIn className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Read Petals</span>
        </button>

        <span className="h-4 w-px bg-[#E8B9C5]/15" aria-hidden="true" />

        <button
          type="button"
          onClick={onResetCamera}
          aria-label="Reset camera view"
          title="Reset View"
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-[#FFF6F3]/90 transition hover:bg-[#E8B9C5]/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B9C5]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset View</span>
        </button>

        <span className="h-4 w-px bg-[#E8B9C5]/15" aria-hidden="true" />

        <button
          type="button"
          onClick={onTogglePause}
          aria-label={isPaused ? 'Resume animation' : 'Pause animation'}
          title={isPaused ? 'Resume' : 'Pause'}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-[#FFF6F3]/90 transition hover:bg-[#E8B9C5]/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B9C5]"
        >
          {isPaused ? <Play className="h-3.5 w-3.5 text-[#C8758B]" /> : <Pause className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
        </button>

        <span className="h-4 w-px bg-[#E8B9C5]/15" aria-hidden="true" />

        <button
          type="button"
          onClick={onReplay}
          aria-label="Replay rose formation"
          title="Replay Formation"
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-[#FFF6F3]/90 transition hover:bg-[#E8B9C5]/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B9C5]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Replay</span>
        </button>

        <span className="h-4 w-px bg-[#E8B9C5]/15" aria-hidden="true" />

        <button
          type="button"
          onClick={onToggleParticles}
          aria-label={particlesEnabled ? 'Hide particle effects' : 'Show particle effects'}
          title={particlesEnabled ? 'Particles On' : 'Particles Off'}
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B9C5] ${
            particlesEnabled
              ? 'bg-[#4A1428]/60 text-[#E8B9C5]'
              : 'text-[#FFF6F3]/65 hover:bg-[#E8B9C5]/15'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Particles</span>
        </button>
      </div>

      <p className="text-[11px] tracking-wide text-[#E8B9C5]/55">
        Drag to rotate • Scroll or pinch to zoom • Tap any petal
      </p>
    </div>
  );
};
