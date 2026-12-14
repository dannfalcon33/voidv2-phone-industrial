import * as THREE from 'three';
import { ACT_TIMING, type ActStagePreset, type PhonePose } from './choreographyConfig';

interface PhoneChoreographyTargets {
  phoneGroup: THREE.Group;
  levitationAmp: { value: number };
}

/**
 * Coordinates VOID V2 smartphone positioning, intentional rotations, and levitation
 * dampening across all 6 narrative acts with explicit HOLD phases for visual inspection.
 */
export function bindPhoneChoreography(
  tl: gsap.core.Timeline,
  targets: PhoneChoreographyTargets,
  preset: ActStagePreset,
  reducedMotion: boolean
): void {
  const { phoneGroup, levitationAmp } = targets;

  const setPose = (pose: PhonePose) => {
    phoneGroup.position.set(pose.position.x, pose.position.y, pose.position.z);
    phoneGroup.rotation.set(pose.rotation.x, pose.rotation.y, pose.rotation.z);
    levitationAmp.value = reducedMotion ? 0 : pose.levitationAmp;
  };

  const tweenPose = (pose: PhonePose, start: number, duration: number, ease = 'power2.inOut') => {
    tl.to(phoneGroup.position, { ...pose.position, duration, ease }, start);
    tl.to(phoneGroup.rotation, { ...pose.rotation, duration, ease }, start);
    tl.to(levitationAmp, { value: reducedMotion ? 0 : pose.levitationAmp, duration, ease }, start);
  };

  // Act 01 Hero pose
  setPose(preset.hero.phone);

  // Act 02 Material macro pose + subtle micro-turn during HOLD to reveal brushed chamfers
  tweenPose(preset.material.phone, ACT_TIMING.material.approachStart, ACT_TIMING.material.approachDuration);
  tl.to(
    phoneGroup.rotation,
    {
      y: preset.material.phone.rotation.y + 0.08,
      duration: ACT_TIMING.material.holdEnd - (ACT_TIMING.material.approachStart + ACT_TIMING.material.approachDuration),
      ease: 'none',
    },
    ACT_TIMING.material.approachStart + ACT_TIMING.material.approachDuration
  );

  // Act 03 Optical macro pose (rock-steady HOLD for lens readability)
  tweenPose(
    preset.optics.phone,
    ACT_TIMING.optics.approachStart,
    ACT_TIMING.optics.approachDuration,
    'power3.inOut'
  );

  // Act 04 Signature Chrome V pose (~15° angled so reflections never clip)
  tweenPose(
    preset.identity.phone,
    ACT_TIMING.identity.approachStart,
    ACT_TIMING.identity.approachDuration
  );

  // Act 05A Profile pass -> Act 05B Front OLED reveal
  tweenPose(
    preset.displayProfile.phone,
    ACT_TIMING.displayProfile.approachStart,
    ACT_TIMING.displayProfile.approachDuration,
    'power2.in'
  );
  tweenPose(
    preset.displayFront.phone,
    ACT_TIMING.displayFront.approachStart,
    ACT_TIMING.displayFront.approachDuration,
    'power2.out'
  );

  // Act 06 Product Studio Configurator pose
  tweenPose(
    preset.configurator.phone,
    ACT_TIMING.configurator.approachStart,
    ACT_TIMING.configurator.approachDuration
  );
}
