import * as THREE from 'three';
import { PHONE_DIMS } from '../phone/VoidPhoneModel';

export type ViewportTier = 'desktop' | 'tablet' | 'mobile';
export type LightingProfileId = 'HERO' | 'MACRO_MATERIAL' | 'MACRO_OPTICS' | 'MACRO_IDENTITY' | 'DISPLAY' | 'STUDIO';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface CameraShot {
  position: Vec3Tuple;
  lookAt: Vec3Tuple;
}

export interface PhonePose {
  position: Vec3Tuple;
  rotation: Vec3Tuple;
  levitationAmp: number;
}

export interface LightingProfile {
  keyIntensity: number;
  fillIntensity: number;
  rimIntensity: number;
  exposure: number;
  envRotY: number;
}

export interface ActTimingSlot {
  approachStart: number;
  approachDuration: number;
  holdEnd: number;
}

/**
 * Exact 1-scroll section-aligned timing schedule (total length = 5.0).
 * Each act completes its APPROACH + REVEAL slightly ahead of its integer scroll stop
 * (0.0, 1.0, 2.0, 3.0, 4.0, 5.0) so every 1-scroll snap lands cleanly inside a calm HOLD window.
 */
export const ACT_SNAP_POINTS = [0, 0.2, 0.4, 0.6, 0.8, 1] as const;

export const ACT_TIMING = {
  totalDuration: 5.0,
  heroHoldEnd: 0.08,
  material: { approachStart: 0.08, approachDuration: 0.8, holdEnd: 1.08 } satisfies ActTimingSlot,
  optics: { approachStart: 1.08, approachDuration: 0.8, holdEnd: 2.08 } satisfies ActTimingSlot,
  identity: { approachStart: 2.08, approachDuration: 0.8, holdEnd: 3.08 } satisfies ActTimingSlot,
  displayProfile: { approachStart: 3.08, approachDuration: 0.4, holdEnd: 3.48 } satisfies ActTimingSlot,
  displayFront: { approachStart: 3.48, approachDuration: 0.44, holdEnd: 4.08 } satisfies ActTimingSlot,
  configurator: { approachStart: 4.08, approachDuration: 0.82, holdEnd: 5.0 } satisfies ActTimingSlot,
} as const;

export const CENTER_Y = PHONE_DIMS.height / 2;

// 50mm full-frame equivalent FOV replicated from StudioScene.ts (~27 deg)
export const STUDIO_50MM_FOV = THREE.MathUtils.radToDeg(2 * Math.atan(24 / (2 * 50)));

/**
 * Converts Kelvin temperature (3000K-9000K) to a realistic studio RGB color.
 */
export function kelvinToColor(kelvin: number): THREE.Color {
  const temp = Math.max(1000, Math.min(40000, kelvin)) / 100;
  let r: number;
  let g: number;
  let b: number;

  if (temp <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(temp) - 161.1195681661;
    b = temp <= 19 ? 0 : 138.5177312231 * Math.log(temp - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(temp - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(temp - 60, -0.0755148492);
    b = 255;
  }

  return new THREE.Color(
    THREE.MathUtils.clamp(r / 255, 0, 1),
    THREE.MathUtils.clamp(g / 255, 0, 1),
    THREE.MathUtils.clamp(b / 255, 0, 1)
  );
}

const KEY_AZ = THREE.MathUtils.degToRad(35);
const KEY_EL = THREE.MathUtils.degToRad(42);
const FILL_AZ = KEY_AZ - Math.PI * 0.62;
const RIM_AZ = KEY_AZ + Math.PI * 0.92;

/**
 * Exact three-point studio rig coordinates from StudioScene.ts.
 */
export const STUDIO_LIGHT_RIG = {
  keyPos: [
    Math.sin(KEY_AZ) * Math.cos(KEY_EL) * 28,
    CENTER_Y + Math.sin(KEY_EL) * 28,
    Math.cos(KEY_AZ) * Math.cos(KEY_EL) * 28,
  ] as [number, number, number],
  fillPos: [
    Math.sin(FILL_AZ) * 24,
    CENTER_Y + 4.5,
    Math.cos(FILL_AZ) * 24,
  ] as [number, number, number],
  rimPos: [
    Math.sin(RIM_AZ) * 24,
    CENTER_Y + 11,
    Math.cos(RIM_AZ) * 24,
  ] as [number, number, number],
  keyColor: kelvinToColor(5600),
  fillColor: kelvinToColor(6250),
  rimColor: kelvinToColor(6000),
};

/**
 * Three principal lighting profiles (HERO, MACRO variants, STUDIO) preserving realistic PBR response.
 */
export const LIGHTING_PROFILES: Record<LightingProfileId, LightingProfile> = {
  // HERO: Soft key, restrained fill, defined rim light
  HERO: {
    keyIntensity: 2.35,
    fillIntensity: 0.95,
    rimIntensity: 2.15,
    exposure: 1.04,
    envRotY: 0.0,
  },
  // MACRO_MATERIAL: Reduced fill for strong aluminum sculptural contrast against Pearl #E8E9E7
  MACRO_MATERIAL: {
    keyIntensity: 2.25,
    fillIntensity: 0.55,
    rimIntensity: 2.45,
    exposure: 1.0,
    envRotY: 0.42,
  },
  // MACRO_OPTICS: Strong specular rim contrast carving steel rings and iridescent crystal glass
  MACRO_OPTICS: {
    keyIntensity: 2.5,
    fillIntensity: 0.85,
    rimIntensity: 3.7,
    exposure: 1.01,
    envRotY: 1.05,
  },
  // MACRO_IDENTITY: Controlled exposure (0.84) + restrained key so mirror chrome V never clips to white
  MACRO_IDENTITY: {
    keyIntensity: 1.9,
    fillIntensity: 0.75,
    rimIntensity: 2.65,
    exposure: 0.84,
    envRotY: 1.65,
  },
  // DISPLAY: Balanced illumination so front OLED Always-On screen stays crisp and readable
  DISPLAY: {
    keyIntensity: 2.35,
    fillIntensity: 1.15,
    rimIntensity: 2.2,
    exposure: 1.05,
    envRotY: 2.95,
  },
  // STUDIO: Balanced three-point studio lighting for finish selection and 360 inspection
  STUDIO: {
    keyIntensity: 2.4,
    fillIntensity: 1.25,
    rimIntensity: 2.3,
    exposure: 1.05,
    envRotY: 0.16,
  },
};

export interface ActStagePreset {
  hero: { camera: CameraShot; phone: PhonePose };
  material: { camera: CameraShot; phone: PhonePose };
  optics: { camera: CameraShot; phone: PhonePose };
  identity: { camera: CameraShot; phone: PhonePose };
  displayProfile: { camera: CameraShot; phone: PhonePose };
  displayFront: { camera: CameraShot; phone: PhonePose };
  configurator: { camera: CameraShot; phone: PhonePose };
}

/**
 * Responsive camera & phone choreography presets for Desktop, Tablet, and Mobile.
 * Guarantees product prominence (~40-55% hero visual presence) and zero text/phone collision.
 */
export const STAGE_PRESETS: Record<ViewportTier, ActStagePreset> = {
  desktop: {
    // Act 01 — Editorial: phone right-dominant (cols 6-12), headline left (cols 1-5)
    hero: {
      camera: {
        position: { x: -2.6, y: 8.7, z: 46.5 },
        lookAt: { x: -0.6, y: CENTER_Y + 0.3, z: 0 },
      },
      phone: {
        position: { x: 6.2, y: -0.2, z: 0 },
        rotation: { x: 0.04, y: -0.34, z: 0.02 },
        levitationAmp: 0.6,
      },
    },
    // Act 02 — Macro Product (Pearl): monumental centered chassis, peripheral corner callouts
    material: {
      camera: {
        position: { x: -12.5, y: 9.2, z: 38.5 },
        lookAt: { x: 0.0, y: CENTER_Y + 0.2, z: 0 },
      },
      phone: {
        position: { x: 0.0, y: -0.2, z: 0 },
        rotation: { x: 0.04, y: 0.44, z: -0.02 },
        levitationAmp: 0.25,
      },
    },
    // Act 03 — Macro Product (Obsidian): extreme macro quad lenses LEFT, technical specs RIGHT
    optics: {
      camera: {
        position: { x: -0.6, y: 13.85, z: 15.8 },
        lookAt: { x: 1.05, y: 13.76, z: 0.45 },
      },
      phone: {
        position: { x: -1.4, y: 0, z: 0 },
        rotation: { x: 0.02, y: 0.14, z: 0 },
        levitationAmp: 0.1,
      },
    },
    // Act 04 — Quiet Editorial (Graphite): macro chrome V center-right, restrained copy lower-left
    identity: {
      camera: {
        position: { x: 2.0, y: 8.05, z: 16.4 },
        lookAt: { x: -0.75, y: 7.95, z: 0.45 },
      },
      phone: {
        position: { x: 2.5, y: 0, z: 0 },
        rotation: { x: -0.05, y: -0.26, z: 0.02 },
        levitationAmp: 0.14,
      },
    },
    // Act 05A — Natural side profile rotation (phone rotates smoothly under +Z studio key light)
    displayProfile: {
      camera: {
        position: { x: -3.5, y: 8.6, z: 45.0 },
        lookAt: { x: 0, y: CENTER_Y + 0.25, z: 0 },
      },
      phone: {
        position: { x: -2.2, y: -0.2, z: 0 },
        rotation: { x: 0, y: Math.PI * 0.5, z: 0 },
        levitationAmp: 0.3,
      },
    },
    // Act 05B — Macro Product (Obsidian): front OLED LEFT (cols 1-6), editorial numbers RIGHT (cols 8-12)
    displayFront: {
      camera: {
        position: { x: 3.2, y: 8.9, z: 44.5 },
        lookAt: { x: 0.9, y: CENTER_Y + 0.25, z: 0 },
      },
      phone: {
        position: { x: -6.0, y: -0.2, z: 0 },
        rotation: { x: 0.02, y: Math.PI - 0.18, z: 0 },
        levitationAmp: 0.28,
      },
    },
    // Act 06 — Product Studio: completes full 360° revolution into Back 3/4 LEFT turntable (cols 1-7)
    configurator: {
      camera: {
        position: { x: -4.2, y: 8.85, z: 46.5 },
        lookAt: { x: 0.9, y: CENTER_Y + 0.2, z: 0 },
      },
      phone: {
        position: { x: -6.2, y: 0.15, z: 0 },
        rotation: { x: 0.03, y: Math.PI * 2 + 0.34, z: 0 },
        levitationAmp: 0.45,
      },
    },
  },

  tablet: {
    hero: {
      camera: {
        position: { x: -2.0, y: 8.7, z: 52.5 },
        lookAt: { x: -0.4, y: CENTER_Y + 0.3, z: 0 },
      },
      phone: {
        position: { x: 5.4, y: -0.2, z: 0 },
        rotation: { x: 0.04, y: -0.32, z: 0.02 },
        levitationAmp: 0.5,
      },
    },
    material: {
      camera: {
        position: { x: -12.5, y: 9.2, z: 45.0 },
        lookAt: { x: 0, y: CENTER_Y + 0.2, z: 0 },
      },
      phone: {
        position: { x: 0, y: -0.2, z: 0 },
        rotation: { x: 0.04, y: 0.42, z: -0.02 },
        levitationAmp: 0.2,
      },
    },
    optics: {
      camera: {
        position: { x: -0.8, y: 13.85, z: 18.8 },
        lookAt: { x: 0.85, y: 13.76, z: 0.45 },
      },
      phone: {
        position: { x: -1.1, y: 0, z: 0 },
        rotation: { x: 0.02, y: 0.12, z: 0 },
        levitationAmp: 0.1,
      },
    },
    identity: {
      camera: {
        position: { x: 2.0, y: 8.05, z: 19.6 },
        lookAt: { x: -0.55, y: 7.95, z: 0.45 },
      },
      phone: {
        position: { x: 2.1, y: 0, z: 0 },
        rotation: { x: -0.05, y: -0.24, z: 0.02 },
        levitationAmp: 0.12,
      },
    },
    displayProfile: {
      camera: {
        position: { x: -3.0, y: 8.6, z: 51.0 },
        lookAt: { x: 0, y: CENTER_Y + 0.25, z: 0 },
      },
      phone: {
        position: { x: -1.8, y: -0.2, z: 0 },
        rotation: { x: 0, y: Math.PI * 0.5, z: 0 },
        levitationAmp: 0.25,
      },
    },
    displayFront: {
      camera: {
        position: { x: 2.8, y: 8.9, z: 50.5 },
        lookAt: { x: 0.75, y: CENTER_Y + 0.25, z: 0 },
      },
      phone: {
        position: { x: -5.2, y: -0.2, z: 0 },
        rotation: { x: 0.02, y: Math.PI - 0.16, z: 0 },
        levitationAmp: 0.24,
      },
    },
    configurator: {
      camera: {
        position: { x: -3.6, y: 8.85, z: 52.5 },
        lookAt: { x: 0.75, y: CENTER_Y + 0.2, z: 0 },
      },
      phone: {
        position: { x: -5.4, y: 0.15, z: 0 },
        rotation: { x: 0.03, y: Math.PI * 2 + 0.32, z: 0 },
        levitationAmp: 0.4,
      },
    },
  },

  mobile: {
    // Mobile: phone framed cleanly in upper ~44% of screen so full content card fits comfortably below
    hero: {
      camera: {
        position: { x: 0, y: 8.2, z: 66.0 },
        lookAt: { x: 0, y: 3.6, z: 0 },
      },
      phone: {
        position: { x: 0, y: 0.2, z: 0 },
        rotation: { x: 0.04, y: -0.24, z: 0.01 },
        levitationAmp: 0.35,
      },
    },
    material: {
      camera: {
        position: { x: -13.0, y: 8.4, z: 64.0 },
        lookAt: { x: 0, y: 3.6, z: 0 },
      },
      phone: {
        position: { x: 0, y: 0.2, z: 0 },
        rotation: { x: 0.03, y: 0.36, z: -0.01 },
        levitationAmp: 0.16,
      },
    },
    optics: {
      camera: {
        position: { x: -2.0, y: 13.4, z: 24.5 },
        lookAt: { x: -1.52, y: 11.4, z: 0.45 },
      },
      phone: {
        position: { x: 0, y: 0.2, z: 0 },
        rotation: { x: 0.02, y: 0.08, z: 0 },
        levitationAmp: 0.08,
      },
    },
    identity: {
      camera: {
        position: { x: 2.4, y: 7.8, z: 25.5 },
        lookAt: { x: 0, y: 5.8, z: 0.45 },
      },
      phone: {
        position: { x: 0, y: 0.2, z: 0 },
        rotation: { x: -0.04, y: -0.22, z: 0.01 },
        levitationAmp: 0.1,
      },
    },
    displayProfile: {
      camera: {
        position: { x: 0, y: 8.2, z: 64.0 },
        lookAt: { x: 0, y: 4.2, z: 0 },
      },
      phone: {
        position: { x: 0, y: 0.2, z: 0 },
        rotation: { x: 0, y: Math.PI * 0.5, z: 0 },
        levitationAmp: 0.18,
      },
    },
    displayFront: {
      camera: {
        position: { x: 0, y: 8.2, z: 66.0 },
        lookAt: { x: 0, y: 3.8, z: 0 },
      },
      phone: {
        position: { x: 0, y: 0.2, z: 0 },
        rotation: { x: 0.02, y: Math.PI - 0.12, z: 0 },
        levitationAmp: 0.18,
      },
    },
    // Act 06 Configurator: centered & prominent so retracting the panel reveals the full phone
    configurator: {
      camera: {
        position: { x: 0, y: 8.4, z: 54.0 },
        lookAt: { x: 0, y: 7.4, z: 0 },
      },
      phone: {
        position: { x: 0, y: 0.2, z: 0 },
        rotation: { x: 0.03, y: Math.PI * 2 + 0.26, z: 0 },
        levitationAmp: 0.35,
      },
    },
  },
};
