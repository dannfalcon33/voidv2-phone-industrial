import { useEffect, useState } from 'react';
import { VoidLogoMark } from './VoidLogoMark';

interface PreloaderProps {
  isReady: boolean;
}

export function Preloader({ isReady }: PreloaderProps) {
  const [progress, setProgress] = useState(24);
  const [dismissed, setDismissed] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  useEffect(() => {
    if (isReady) {
      setProgress(100);
      // Fast, disciplined reveal — no artificial preloader delay
      const fadeTimer = window.setTimeout(() => setDismissed(true), 120);
      const unmountTimer = window.setTimeout(() => setUnmounted(true), 640);
      return () => {
        window.clearTimeout(fadeTimer);
        window.clearTimeout(unmountTimer);
      };
    }

    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 92) return prev;
        return Math.min(92, prev + Math.max(3, Math.round((92 - prev) * 0.28)));
      });
    }, 70);

    return () => window.clearInterval(interval);
  }, [isReady]);

  if (unmounted) return null;

  return (
    <div
      className={`preloader ${dismissed ? 'preloader--hidden' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Cargando VOID V2"
    >
      <div className="preloader__inner">
        <div className="preloader__emblem">
          <VoidLogoMark size={112} className="preloader__logo-svg" />
          <span className="preloader__wordmark">VOID</span>
        </div>

        <div className="preloader__bar-track">
          <div
            className="preloader__bar-fill"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
      </div>
    </div>
  );
}
