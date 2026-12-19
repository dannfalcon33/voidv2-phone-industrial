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
 * Step 4 of the First-Section Opening Choreography:
 * After the background light beam (Step 1), header drop (Step 2), and Hero text (Step 3),
 * the 3D VOID V2 glides in from RIGHT -> LEFT while spinning smoothly into its Hero pose,
 * accompanied by a controlled rim-light and key-light bloom.
 */
export function playHeroPhoneEntrance(
  introGroup: THREE.Group,
  targets: LightingChoreographyTargets,
  isMobile: boolean,
  reducedMotion: boolean
): gsap.core.Timeline | null {
  if (reducedMotion || window.scrollY > 40) {
    introGroup.position.set(0, 0, 0);
    introGroup.rotation.set(0, 0, 0);
    introGroup.scale.setScalar(1);
    return null;
  }

  const hero = LIGHTING_PROFILES.HERO;
  const startOffsetX = isMobile ? 20 : 28;
  const startSpinY = Math.PI * 1.75;

  // Stage phone cleanly off-screen to the right during Steps 1-3
  introGroup.position.set(startOffsetX, 0, 0);
  introGroup.rotation.set(0, startSpinY, -0.08);
  introGroup.scale.setScalar(0.9);
  targets.keyLight.intensity = 0.55;
  targets.fillLight.intensity = 0.2;
  targets.rimLight.intensity = 0.4;

  const intro = gsap.timeline();

  // Step 4 begins at 1.98s right as Hero text/CTA settle
  const STEP4_START = 1.98;

  intro
    .to(
      introGroup.position,
      { x: 0, duration: 1.25, ease: 'power3.out' },
      STEP4_START
    )
    .to(
      introGroup.rotation,
      { y: 0, z: 0, duration: 1.32, ease: 'power3.out' },
      STEP4_START
    )
    .to(
      introGroup.scale,
      { x: 1, y: 1, z: 1, duration: 1.15, ease: 'power2.out' },
      STEP4_START
    )
    .to(
      targets.rimLight,
      { intensity: 3.1, duration: 0.48, ease: 'power2.out' },
      STEP4_START + 0.08
    )
    .to(
      targets.rimLight,
      { intensity: hero.rimIntensity, duration: 0.68, ease: 'power2.inOut' },
      STEP4_START + 0.56
    )
    .to(
      targets.keyLight,
      { intensity: hero.keyIntensity, duration: 0.95, ease: 'power3.out' },
      STEP4_START + 0.14
    )
    .to(
      targets.fillLight,
      { intensity: hero.fillIntensity, duration: 0.85, ease: 'power2.out' },
      STEP4_START + 0.24
    );

  return intro;
}
