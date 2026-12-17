import { useCallback, useState } from 'react';
import { ExperienceStage, siteConfig } from '../config/siteConfig';

export interface ActivePetalNote {
  message: string;
  petalIndex: number;
}

export function useExperienceState() {
  const [stage, setStage] = useState<ExperienceStage>('invitation');
  const [visitorName, setVisitorName] = useState<string>('');
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [particlesEnabled, setParticlesEnabled] = useState<boolean>(siteConfig.enableParticles);
  const [replayNonce, setReplayNonce] = useState<number>(0);
  const [sessionNonce, setSessionNonce] = useState<number>(() =>
    Math.floor(Math.random() * 10000),
  );
  const [cameraResetNonce, setCameraResetNonce] = useState<number>(0);
  const [macroZoomNonce, setMacroZoomNonce] = useState<number>(0);
  const [activePetalNote, setActivePetalNote] = useState<ActivePetalNote | null>(null);

  const goToNameInput = useCallback(() => {
    setStage('nameInput');
  }, []);

  const submitName = useCallback((name: string) => {
    setVisitorName(name);
    setActivePetalNote(null);
    setIsPaused(false);
    setStage('transition');
  }, []);

  const completeTransition = useCallback(() => {
    setStage('rose');
  }, []);

  const revealFinalMessage = useCallback(() => {
    setStage('final');
  }, []);

  const replayFormation = useCallback(() => {
    setActivePetalNote(null);
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
    setCameraResetNonce((n) => n + 1);
    setStage('transition');
  }, []);

  const restartExperience = useCallback(() => {
    setVisitorName('');
    setActivePetalNote(null);
    setIsPaused(false);
    setReplayNonce((n) => n + 1);
    setSessionNonce((n) => n + 1);
    setCameraResetNonce((n) => n + 1);
    setStage('invitation');
  }, []);

  const togglePause = useCallback(() => {
    setIsPaused((p) => !p);
  }, []);

  const toggleParticles = useCallback(() => {
    setParticlesEnabled((p) => !p);
  }, []);

  const resetCamera = useCallback(() => {
    setCameraResetNonce((n) => n + 1);
  }, []);

  const zoomToPetals = useCallback(() => {
    setMacroZoomNonce((n) => n + 1);
  }, []);

  return {
    stage,
    visitorName,
    isPaused,
    particlesEnabled,
    replayNonce,
    sessionNonce,
    cameraResetNonce,
    macroZoomNonce,
    activePetalNote,
    setActivePetalNote,
    goToNameInput,
    submitName,
    completeTransition,
    revealFinalMessage,
    replayFormation,
    restartExperience,
    togglePause,
    toggleParticles,
    resetCamera,
    zoomToPetals,
  };
}
