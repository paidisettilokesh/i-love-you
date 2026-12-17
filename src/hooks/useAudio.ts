import { useCallback, useEffect, useRef, useState } from 'react';
import { ExperienceStage, siteConfig } from '../config/siteConfig';

// Gentle romantic progression in F major / D minor (frequencies in Hz)
// Fmaj7 -> C/E -> Dm9 -> Bbmaj7
const PROGRESSION: Array<{ pad: number[]; melody: number[] }> = [
  {
    pad: [174.61, 220.0, 261.63, 329.63], // F3, A3, C4, E4
    melody: [523.25, 659.25, 587.33, 440.0], // C5, E5, D5, A4
  },
  {
    pad: [164.81, 196.0, 261.63, 329.63], // E3, G3, C4, E4
    melody: [493.88, 523.25, 659.25, 392.0], // B4, C5, E5, G4
  },
  {
    pad: [146.83, 220.0, 261.63, 329.63], // D3, A3, C4, E4
    melody: [587.33, 523.25, 440.0, 523.25], // D5, C5, A4, C5
  },
  {
    pad: [116.54, 174.61, 220.0, 293.66], // Bb2, F3, A3, D4
    melody: [440.0, 523.25, 587.33, 440.0], // A4, C5, D5, A4
  },
];

export function useAudio(stage: ExperienceStage = 'invitation') {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(0.45);
  const [isSupported, setIsSupported] = useState(true);

  const stageRef = useRef<ExperienceStage>(stage);
  stageRef.current = stage;

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const reverbNodeRef = useRef<ConvolverNode | null>(null);
  const schedulerRef = useRef<number | null>(null);
  const stepRef = useRef(0);
  const isPlayingRef = useRef(false);
  const isMutedRef = useRef(false);
  const volumeRef = useRef(0.45);

  useEffect(() => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      setIsSupported(false);
    }
    return () => {
      if (schedulerRef.current) {
        window.clearInterval(schedulerRef.current);
      }
      if (ctxRef.current && ctxRef.current.state !== 'closed') {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const createImpulseResponse = (ctx: AudioContext, seconds = 2.8, decay = 2.4) => {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return impulse;
  };

  const ensureContext = useCallback(() => {
    if (!siteConfig.enableBackgroundMusic || !isSupported) return null;
    if (ctxRef.current) return ctxRef.current;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        setIsSupported(false);
        return null;
      }
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(ctx.destination);

      const convolver = ctx.createConvolver();
      convolver.buffer = createImpulseResponse(ctx);

      const reverbGain = ctx.createGain();
      reverbGain.gain.setValueAtTime(0.42, ctx.currentTime);
      convolver.connect(reverbGain);
      reverbGain.connect(master);

      ctxRef.current = ctx;
      masterGainRef.current = master;
      reverbNodeRef.current = convolver;
      return ctx;
    } catch {
      setIsSupported(false);
      return null;
    }
  }, [isSupported]);

  const playPianoNote = useCallback((freq: number, startTime: number, duration: number, peakGain = 0.09) => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    const reverb = reverbNodeRef.current;
    if (!ctx || !master || !reverb) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.18, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, startTime);
    filter.frequency.exponentialRampToValueAtTime(520, startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    gain.connect(reverb);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }, []);

  const playPadChord = useCallback((freqs: number[], startTime: number, duration: number) => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    const reverb = reverbNodeRef.current;
    if (!ctx || !master || !reverb) return;

    freqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.028, startTime + duration * 0.35);
      gain.gain.linearRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      gain.connect(reverb);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.08);
    });
  }, []);

  const scheduleBar = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx || !isPlayingRef.current) return;

    const chord = PROGRESSION[stepRef.current % PROGRESSION.length];
    const now = ctx.currentTime + 0.06;
    const barDuration = 4.4;
    const currentStage = stageRef.current;

    // Stage-based musical arrangement:
    // invitation: gentle atmospheric pad only
    // nameInput: soft piano notes + pad
    // transition: building strings & melody
    // rose: fullest romantic phrase
    // final: peaceful piano & ambient texture
    playPadChord(chord.pad, now, barDuration);

    if (currentStage !== 'invitation') {
      const noteCount = currentStage === 'nameInput' ? 2 : currentStage === 'final' ? 3 : 4;
      const peak = currentStage === 'rose' ? 0.085 : currentStage === 'transition' ? 0.075 : 0.06;
      chord.melody.slice(0, noteCount).forEach((note, idx) => {
        const offset = idx * 1.05;
        playPianoNote(note, now + offset, 2.7, peak);
      });
    }

    if (currentStage === 'transition' || currentStage === 'rose') {
      playPianoNote(chord.pad[0] * 0.5, now, 3.8, 0.065);
    }

    stepRef.current += 1;
  }, [playPadChord, playPianoNote]);

  const startMusic = useCallback(async () => {
    if (!siteConfig.enableBackgroundMusic || !isSupported) return;
    if (isPlayingRef.current) return;

    const ctx = ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    isPlayingRef.current = true;
    setIsPlaying(true);

    const master = masterGainRef.current;
    if (master) {
      const targetGain = isMutedRef.current ? 0.0001 : volumeRef.current;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
      master.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 1.8);
    }

    scheduleBar();
    if (schedulerRef.current) {
      window.clearInterval(schedulerRef.current);
    }
    schedulerRef.current = window.setInterval(() => {
      if (isPlayingRef.current) {
        scheduleBar();
      }
    }, 4350);
  }, [ensureContext, isSupported, scheduleBar]);

  const pauseMusic = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    isPlayingRef.current = false;
    setIsPlaying(false);

    if (schedulerRef.current) {
      window.clearInterval(schedulerRef.current);
      schedulerRef.current = null;
    }

    if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
    }
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlayingRef.current) {
      pauseMusic();
    } else {
      startMusic();
    }
  }, [pauseMusic, startMusic]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (ctx && master && isPlayingRef.current) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
      master.gain.linearRampToValueAtTime(nextMuted ? 0.0001 : volumeRef.current, ctx.currentTime + 0.35);
    }
  }, []);

  const setVolume = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(1, next));
    volumeRef.current = clamped;
    setVolumeState(clamped);

    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (ctx && master && isPlayingRef.current && !isMutedRef.current) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(Math.max(0.0001, clamped), ctx.currentTime + 0.15);
    }
  }, []);

  const playPetalChime = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx || !isPlayingRef.current || isMutedRef.current) return;
    const notes = [659.25, 783.99, 880.0, 1046.5];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    playPianoNote(freq, ctx.currentTime + 0.01, 1.4, 0.045);
  }, [playPianoNote]);

  return {
    isPlaying,
    isMuted,
    volume,
    isSupported,
    startMusic,
    pauseMusic,
    togglePlay,
    toggleMute,
    setVolume,
    playPetalChime,
  };
}
