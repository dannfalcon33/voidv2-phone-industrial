import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ACT_TIMING } from './choreographyConfig';

/**
 * Coordinates intentional surface palette transitions across the 6 VOID V2 narrative acts
 * using VOID's Industrial Luxury color system:
 * Obsidian (#08090B) -> Pearl (#E8E9E7) -> Obsidian (#08090B) -> Graphite (#15171B) -> Obsidian (#08090B) -> Studio (#0E1014)
 */
export function bindAtmosphereChoreography(tl: gsap.core.Timeline): void {
  const atmosphereEl = document.getElementById('atmosphere-bg');
  const heroHaloEl = document.getElementById('hero-halo');
  const configTintEl = document.getElementById('configurator-tint');
  const navbarEl = document.getElementById('void-navbar');

  if (atmosphereEl) gsap.set(atmosphereEl, { backgroundColor: '#08090B' });
  if (heroHaloEl) gsap.set(heroHaloEl, { opacity: 1 });
  if (configTintEl) gsap.set(configTintEl, { opacity: 0 });
  if (navbarEl) navbarEl.dataset.theme = 'dark';

  // Section-aware navbar theme switching over Act 02 Pearl surface (#E8E9E7)
  ScrollTrigger.create({
    trigger: '#section-chassis',
    start: 'top 64px',
    end: 'bottom 64px',
    onEnter: () => {
      if (navbarEl) navbarEl.dataset.theme = 'light';
    },
    onLeave: () => {
      if (navbarEl) navbarEl.dataset.theme = 'dark';
    },
    onEnterBack: () => {
      if (navbarEl) navbarEl.dataset.theme = 'light';
    },
    onLeaveBack: () => {
      if (navbarEl) navbarEl.dataset.theme = 'dark';
    },
  });

  if (atmosphereEl) {
    // Act 02: Pearl surface (#E8E9E7) highlighting brushed aluminum matter
    tl.to(
      atmosphereEl,
      { backgroundColor: '#E8E9E7', duration: 0.72, ease: 'power2.inOut' },
      ACT_TIMING.material.approachStart + 0.04
    );
    // Act 03: Obsidian (#08090B) dark optical chamber
    tl.to(
      atmosphereEl,
      { backgroundColor: '#08090B', duration: 0.72, ease: 'power2.inOut' },
      ACT_TIMING.optics.approachStart + 0.04
    );
    // Act 04: Graphite (#15171B) quiet signature gallery
    tl.to(
      atmosphereEl,
      { backgroundColor: '#15171B', duration: 0.72, ease: 'power2.inOut' },
      ACT_TIMING.identity.approachStart + 0.04
    );
    // Act 05: Obsidian (#08090B) pure dark display showcase
    tl.to(
      atmosphereEl,
      { backgroundColor: '#08090B', duration: 0.68, ease: 'power2.inOut' },
      ACT_TIMING.displayProfile.approachStart + 0.04
    );
    // Act 06: Deep Studio Obsidian-Graphite (#0E1014) for finish configurator
    tl.to(
      atmosphereEl,
      { backgroundColor: '#0E1014', duration: 0.72, ease: 'power2.inOut' },
      ACT_TIMING.configurator.approachStart + 0.06
    );
  }

  if (heroHaloEl) {
    tl.to(heroHaloEl, { opacity: 0, duration: 0.48, ease: 'power2.out' }, ACT_TIMING.material.approachStart);
  }

  if (configTintEl) {
    tl.to(
      configTintEl,
      { opacity: 1, duration: 0.62, ease: 'power2.out' },
      ACT_TIMING.configurator.approachStart + 0.14
    );
  }
}
