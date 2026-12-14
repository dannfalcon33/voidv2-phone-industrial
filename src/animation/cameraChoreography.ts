import * as THREE from 'three';
import { ACT_TIMING, type ActStagePreset, type CameraShot } from './choreographyConfig';

interface CameraChoreographyTargets {
  camera: THREE.Camera;
  lookAt: THREE.Vector3;
}

/**
 * Sets initial Act 01 camera framing and appends all 6 acts' cinematic camera moves
 * (dolly-in, lateral tracking, macro approach, profile pass, front reveal, studio pull-back)
 * with explicit HOLD plateaus onto the single master GSAP timeline.
 */
export function bindCameraChoreography(
  tl: gsap.core.Timeline,
  targets: CameraChoreographyTargets,
  preset: ActStagePreset
): void {
  const { camera, lookAt } = targets;

  const setShot = (shot: CameraShot) => {
    camera.position.set(shot.position.x, shot.position.y, shot.position.z);
    lookAt.set(shot.lookAt.x, shot.lookAt.y, shot.lookAt.z);
  };

  const tweenShot = (shot: CameraShot, start: number, duration: number, ease = 'power2.inOut') => {
    tl.to(camera.position, { ...shot.position, duration, ease }, start);
    tl.to(lookAt, { ...shot.lookAt, duration, ease }, start);
  };

  // Act 01 initial Hero framing + HOLD through heroHoldEnd
  setShot(preset.hero.camera);

  // Act 02 — Material Macro Approach -> HOLD (stable inspection window)
  tweenShot(preset.material.camera, ACT_TIMING.material.approachStart, ACT_TIMING.material.approachDuration);

  // Act 03 — Optical System Extreme Macro -> HOLD
  tweenShot(
    preset.optics.camera,
    ACT_TIMING.optics.approachStart,
    ACT_TIMING.optics.approachDuration,
    'power3.inOut'
  );

  // Act 04 — Signature Chrome V Emblem Macro -> HOLD
  tweenShot(
    preset.identity.camera,
    ACT_TIMING.identity.approachStart,
    ACT_TIMING.identity.approachDuration,
    'power2.inOut'
  );

  // Act 05A — Controlled Orbital Profile Pass
  tweenShot(
    preset.displayProfile.camera,
    ACT_TIMING.displayProfile.approachStart,
    ACT_TIMING.displayProfile.approachDuration,
    'power2.in'
  );

  // Act 05B — Front-Facing OLED Reveal -> HOLD
  tweenShot(
    preset.displayFront.camera,
    ACT_TIMING.displayFront.approachStart,
    ACT_TIMING.displayFront.approachDuration,
    'power2.out'
  );

  // Act 06 — Pull-Back to Product Studio Configurator -> HOLD
  tweenShot(
    preset.configurator.camera,
    ACT_TIMING.configurator.approachStart,
    ACT_TIMING.configurator.approachDuration,
    'power2.inOut'
  );

  // Explicit timeline tail pad so Act 06 settles cleanly at end of scroll
  tl.to({}, { duration: ACT_TIMING.configurator.holdEnd - (ACT_TIMING.configurator.approachStart + ACT_TIMING.configurator.approachDuration) }, ACT_TIMING.configurator.approachStart + ACT_TIMING.configurator.approachDuration);
}
