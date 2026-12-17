import React, { useState } from 'react';
import { Volume2, VolumeX, Play, Pause, Music } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

interface AudioControllerProps {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  isSupported: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onVolumeChange: (val: number) => void;
}

export const AudioController: React.FC<AudioControllerProps> = ({
  isPlaying,
  isMuted,
  volume,
  isSupported,
  onTogglePlay,
  onToggleMute,
  onVolumeChange,
}) => {
  const [showSlider, setShowSlider] = useState(false);

  if (!siteConfig.enableBackgroundMusic || !isSupported) {
    return null;
  }

  return (
    <div
      className="fixed right-4 top-4 z-40 flex items-center gap-1.5 sm:right-6 sm:top-6"
      onMouseEnter={() => setShowSlider(true)}
      onMouseLeave={() => setShowSlider(false)}
    >
      <div className="minimal-pill flex items-center gap-1.5 rounded-full px-3 py-2">
        <Music
          className={`h-3.5 w-3.5 text-[#D9B779] ${isPlaying && !isMuted ? 'animate-pulse' : 'opacity-60'}`}
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
          title={isPlaying ? 'Pause music' : 'Play music'}
          className="flex h-7 w-7 items-center justify-center rounded-full text-[#FFF4F5]/90 transition hover:bg-[#F5B7C9]/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B7C9]"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-0.5" />}
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          title={isMuted ? 'Unmute' : 'Mute'}
          className="flex h-7 w-7 items-center justify-center rounded-full text-[#FFF4F5]/90 transition hover:bg-[#F5B7C9]/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B7C9]"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="h-3.5 w-3.5 text-[#F5B7C9]/70" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
        </button>

        {showSlider && (
          <div className="hidden items-center pl-1 pr-1.5 sm:flex">
            <label htmlFor="audio-volume-slider" className="sr-only">
              Music volume
            </label>
            <input
              id="audio-volume-slider"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="h-1 w-16 cursor-pointer accent-[#E65C83]"
            />
          </div>
        )}
      </div>
    </div>
  );
};
