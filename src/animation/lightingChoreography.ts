import * as THREE from 'three';
import gsap from 'gsap';
import { ACT_TIMING, LIGHTING_PROFILES, type LightingProfile } from './choreographyConfig';

export interface LightingChoreographyTargets {
  keyLight: THREE.DirectionalLight;
  fillLight: THREE.DirectionalLight;
  rimLight: THREE.DirectionalLight;
  exposure: { value: number };
  envRot: { y: number };
}

/**
 * Coordinates the three-point studio lighting rig, HDRI environment rotation sweeps,
 * and ACESFilmic toneMappingExposure across HERO, MACRO, and STUDIO lighting profiles.
 */
export function bindLightingChoreography(
  tl: gsap.core.Timeline,
  targets: LightingChoreographyTargets
): void {
  const { keyLight, fillLight, rimLight, exposure, envRot } = targets;

  const applyProfileImmediate = (p: LightingProfile) => {
    keyLight.intensity = p.keyIntensity;
    fillLight.intensity = p.fillIntensity;
    rimLight.intensity = p.rimIntensity;
    exposure.value = p.exposure;
    envRot.y = p.envRotY;
  };

  const tweenProfile = (p: LightingProfile, start: number, duration: number) => {
    tl.to(keyLight, { intensity: p.keyIntensity, duration, ease: 'power2.inOut' }, start);
    tl.to(fillLight, { intensity: p.fillIntensity, duration, ease: 'power2.inOut' }, start);
    tl.to(rimLight, { intensity: p.rimIntensity, duration, ease: 'power2.inOut' }, start);
    tl.to(exposure, { value: p.exposure, duration, ease: 'power2.inOut' }, start);
    tl.to(envRot, { y: p.envRotY, duration, ease: 'power2.inOut' }, start);
  };

  // Act 01 HERO Profile
  applyProfileImmediate(LIGHTING_PROFILES.HERO);

  // Act 02 MACRO_MATERIAL + controlled HDRI sweep during HOLD to showcase brushed aluminum grain
  tweenProfile(
    LIGHTING_PROFILES.MACRO_MATERIAL,
    ACT_TIMING.material.approachStart,
    ACT_TIMING.material.approachDuration
  );
  tl.to(
    envRot,
    {
      y: LIGHTING_PROFILES.MACRO_MATERIAL.envRotY + 0.32,
      duration: ACT_TIMING.material.holdEnd - (ACT_TIMING.material.approachStart + ACT_TIMING.material.approachDuration),
      ease: 'none',
    },
    ACT_TIMING.material.approachStart + ACT_TIMING.material.approachDuration
  );

  // Act 03 MACRO_OPTICS (heightened rim contrast for steel lens rings & crystal optics)
  tweenProfile(
    LIGHTING_PROFILES.MACRO_OPTICS,
    ACT_TIMING.optics.approachStart,
    ACT_TIMING.optics.approachDuration
  );

  // Act 04 MACRO_IDENTITY (exposure 0.84 + slow HDRI sweep across mirror chrome V during HOLD)
  tweenProfile(
    LIGHTING_PROFILES.MACRO_IDENTITY,
    ACT_TIMING.identity.approachStart,
    ACT_TIMING.identity.approachDuration
  );
  tl.to(
    envRot,
    {
      y: LIGHTING_PROFILES.MACRO_IDENTITY.envRotY + 0.65,
      duration: ACT_TIMING.identity.holdEnd - (ACT_TIMING.identity.approachStart + ACT_TIMING.identity.approachDuration),
      ease: 'none',
    },
    ACT_TIMING.identity.approachStart + ACT_TIMING.identity.approachDuration
  );

  // Act 05 DISPLAY (balanced lighting for front OLED clarity)
  tweenProfile(
    LIGHTING_PROFILES.DISPLAY,
    ACT_TIMING.displayProfile.approachStart,
    ACT_TIMING.displayProfile.approachDuration + ACT_TIMING.displayFront.approachDuration
  );

  // Act 06 STUDIO (balanced 3-point product studio for finish inspection)
  tweenProfile(
    LIGHTING_PROFILES.STUDIO,
    ACT_TIMING.configurator.approachStart,
    ACT_TIMING.configurator.approachDuration
  );
}

/**
 * Plays the Act 01 cinematic lighting reveal (silhouette -> rim highlight -> full chassis reveal)
 * right after the preloader clears, without interfering with ScrollTrigger when scrolled.
 */
export function playHeroLightingReveal(
  targets: LightingChoreographyTargets,
  reducedMotion: boolean
): gsap.core.Timeline | null {
  if (reducedMotion || window.scrollY > 40) return null;

  const hero = LIGHTING_PROFILES.HERO;
  const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });

  intro
    .fromTo(targets.rimLight, { intensity: 0.2 }, { intensity: 3.1, duration: 0.55 }, 0)
    .to(targets.rimLight, { intensity: hero.rimIntensity, duration: 0.65 }, 0.55)
    .fromTo(targets.keyLight, { intensity: 0.25 }, { intensity: hero.keyIntensity, duration: 0.95 }, 0.28)
    .fromTo(targets.fillLight, { intensity: 0.15 }, { intensity: hero.fillIntensity, duration: 0.85 }, 0.35);

  return intro;
}
