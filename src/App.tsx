import React, { Suspense, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { InvitationScreen } from './components/InvitationScreen';
import { NameInput } from './components/NameInput';
import { CinematicTransition } from './components/CinematicTransition';
import { AudioController } from './components/AudioController';
import { CursorTrail } from './components/CursorTrail';
import { InteractionControls } from './components/InteractionControls';
import { MessageReveal } from './components/MessageReveal';
import { FinalMessage } from './components/FinalMessage';
import { useAudio } from './hooks/useAudio';
import { useDeviceCapabilities } from './hooks/useDeviceCapabilities';
import { useExperienceState } from './hooks/useExperienceState';
import { RosePetalConfig } from './three/geometry/createRoseStructure';

const LazyRoseScene = React.lazy(() =>
  import('./components/RoseScene').then((m) => ({ default: m.RoseScene })),
);

export function App() {
  const capabilities = useDeviceCapabilities();
  const {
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
  } = useExperienceState();
  const audio = useAudio(stage);

  const handleDiscover = () => {
    // Start gentle background music only after explicit user interaction
    audio.startMusic();
    goToNameInput();
  };

  // Automatically reveal the Stage 5 final message shortly after the rose finishes blooming
  useEffect(() => {
    if (stage !== 'rose') return;
    const timer = window.setTimeout(() => {
      revealFinalMessage();
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [stage, revealFinalMessage]);

  const handleSelectPetal = (petal: RosePetalConfig) => {
    audio.playPetalChime();
    setActivePetalNote({
      message: petal.message,
      petalIndex: petal.id,
    });
  };

  const is3DActive = stage === 'transition' || stage === 'rose' || stage === 'final';

  return (
    <main className="bloom-radial-bg relative min-h-screen w-full overflow-x-hidden text-[#FFF6F3]">
      {/* Subtle Romantic Cursor Trail */}
      <CursorTrail stage={stage} reducedMotion={capabilities.prefersReducedMotion} />

      {/* Persistent Audio Controller */}
      <AudioController
        isPlaying={audio.isPlaying}
        isMuted={audio.isMuted}
        volume={audio.volume}
        isSupported={audio.isSupported}
        onTogglePlay={audio.togglePlay}
        onToggleMute={audio.toggleMute}
        onVolumeChange={audio.setVolume}
      />

      {/* Stage 1 & Stage 2 */}
      <AnimatePresence mode="wait">
        {stage === 'invitation' && (
          <InvitationScreen
            key="stage-invitation"
            onDiscover={handleDiscover}
            sessionNonce={sessionNonce}
            reducedMotion={capabilities.prefersReducedMotion}
          />
        )}

        {stage === 'nameInput' && (
          <NameInput
            key="stage-name-input"
            onSubmitName={submitName}
            sessionNonce={sessionNonce}
            reducedMotion={capabilities.prefersReducedMotion}
          />
        )}
      </AnimatePresence>

      {/* Stage 3, 4 & 5: 3D Typographic Rose Experience */}
      {is3DActive && (
        <div className="relative flex min-h-screen w-full flex-col">
          {/* Interactive 3D Canvas */}
          <div
            className={`relative w-full transition-all duration-700 ${
              stage === 'final' ? 'h-[58vh] min-h-[380px] sm:h-[62vh]' : 'h-screen'
            }`}
          >
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <p className="font-serif text-lg italic text-[#F5B7C9]/80">
                    Preparing your rose...
                  </p>
                </div>
              }
            >
              <LazyRoseScene
                visitorName={visitorName}
                stage={stage}
                isPaused={isPaused}
                particlesEnabled={particlesEnabled}
                replayNonce={replayNonce}
                cameraResetNonce={cameraResetNonce}
                macroZoomNonce={macroZoomNonce}
                selectedPetalId={activePetalNote?.petalIndex ?? null}
                onSelectPetal={handleSelectPetal}
                onAssemblyComplete={completeTransition}
                capabilities={capabilities}
              />
            </Suspense>

            {/* Stage 3 Overlay */}
            <AnimatePresence>
              {stage === 'transition' && (
                <CinematicTransition visitorName={visitorName} sessionNonce={sessionNonce} />
              )}
            </AnimatePresence>

            {/* Stage 4 & 5 Floating Message Carousel / Petal Whisper & Controls */}
            {(stage === 'rose' || stage === 'final') && (
              <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex flex-col items-center gap-3">
                <MessageReveal
                  visitorName={visitorName}
                  sessionNonce={sessionNonce}
                  activePetalNote={activePetalNote}
                  onDismissPetalNote={() => setActivePetalNote(null)}
                />
                <div className="pointer-events-auto">
                  <InteractionControls
                    isPaused={isPaused}
                    particlesEnabled={particlesEnabled}
                    onTogglePause={togglePause}
                    onResetCamera={resetCamera}
                    onZoomToPetals={zoomToPetals}
                    onReplay={replayFormation}
                    onToggleParticles={toggleParticles}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Stage 5: Final Personalized Message */}
          {stage === 'final' && (
            <section
              aria-label="Final Personalized Message"
              className="relative z-20 flex flex-1 items-start justify-center bg-gradient-to-b from-transparent via-[#090509]/85 to-[#090509] pt-2"
            >
              <FinalMessage
                visitorName={visitorName}
                sessionNonce={sessionNonce}
                onRestart={restartExperience}
              />
            </section>
          )}
        </div>
      )}
    </main>
  );
}

export default App;
