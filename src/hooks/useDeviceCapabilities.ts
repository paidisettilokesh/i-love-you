import { useEffect, useState } from 'react';
import { siteConfig } from '../config/siteConfig';

export interface DeviceCapabilities {
  isMobile: boolean;
  isTablet: boolean;
  prefersReducedMotion: boolean;
  webglSupported: boolean;
  dpr: [number, number];
  textInstanceCount: number;
  ambientParticleCount: number;
  fallingPetalCount: number;
}

function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const [caps, setCaps] = useState<DeviceCapabilities>(() => {
    const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const isMobile = width < 640;
    const isTablet = width >= 640 && width < 1024;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    return {
      isMobile,
      isTablet,
      prefersReducedMotion,
      webglSupported: checkWebGLSupport(),
      dpr: isMobile ? [1, 1.25] : [1, 1.5],
      textInstanceCount: isMobile
        ? Math.min(1200, siteConfig.messageCount)
        : isTablet
          ? Math.min(1800, siteConfig.messageCount)
          : Math.min(2500, siteConfig.messageCount),
      ambientParticleCount: isMobile ? 45 : isTablet ? 70 : 100,
      fallingPetalCount: isMobile ? 6 : isTablet ? 10 : 14,
    };
  });

  useEffect(() => {
    const update = () => {
      const width = window.innerWidth;
      const isMobile = width < 640;
      const isTablet = width >= 640 && width < 1024;
      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

      setCaps((prev) => ({
        ...prev,
        isMobile,
        isTablet,
        prefersReducedMotion,
        dpr: isMobile ? [1, 1.25] : [1, 1.5],
        textInstanceCount: isMobile
          ? Math.min(1200, siteConfig.messageCount)
          : isTablet
            ? Math.min(1800, siteConfig.messageCount)
            : Math.min(2500, siteConfig.messageCount),
        ambientParticleCount: isMobile ? 45 : isTablet ? 70 : 100,
        fallingPetalCount: isMobile ? 6 : isTablet ? 10 : 14,
      }));
    };

    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    window.addEventListener('resize', update, { passive: true });
    mediaQuery?.addEventListener?.('change', update);

    return () => {
      window.removeEventListener('resize', update);
      mediaQuery?.removeEventListener?.('change', update);
    };
  }, []);

  return caps;
}
