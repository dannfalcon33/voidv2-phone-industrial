import * as THREE from 'three';
import {
  createBackPanelAlbedoMap,
  createBackPanelTextures,
  createBrushedAluminumMaps,
  createFlashTextures,
  createFrontScreenTextures,
  createKnurlNormalMap,
  createRadialSteelNormalMap,
  type PhoneColorId,
} from './PhoneTextures';

export type { PhoneColorId };

export interface PhoneColorSpec {
  id: PhoneColorId;
  label: string;
  chassisHex: string;
  chamferHex: string;
  knurledHex: string;
  logoVHex: string;
  backPanelHex: string;
  steelHex: string;
  antennaHex: string;
}

/**
 * The 4 official VOID V2 colorways shown in images/phone-void-colors.jpeg:
 * - silver: Exact PBR spec from phone-void-materials.jpeg
 * - black:  Negro Obsidiana (anodized charcoal aluminum + PVD black chrome V)
 * - blue:   Azul Cobalto (anodized cobalt blue aluminum + blue steel chrome V)
 * - gold:   Oro Champán (champagne gold aluminum + mirror gold chrome V)
 */
export const PHONE_COLOR_SPECS: Record<PhoneColorId, PhoneColorSpec> = {
  silver: {
    id: 'silver',
    label: 'Plata Titanio',
    chassisHex: '#C8CCD0',
    chamferHex: '#D8DCE0',
    knurledHex: '#B8BDC2',
    logoVHex: '#E8ECEF',
    backPanelHex: '#BFC4C9',
    steelHex: '#6E7378',
    antennaHex: '#787D83',
  },
  black: {
    id: 'black',
    label: 'Obsidiana',
    chassisHex: '#2E3136',
    chamferHex: '#484D54',
    knurledHex: '#25282D',
    logoVHex: '#8C929A',
    backPanelHex: '#26292E',
    steelHex: '#3D4147',
    antennaHex: '#181A1E',
  },
  blue: {
    id: 'blue',
    label: 'Azul Cobalto',
    chassisHex: '#3A6B9C',
    chamferHex: '#5C8EC0',
    knurledHex: '#305B86',
    logoVHex: '#84B4E0',
    backPanelHex: '#3B6E9E',
    steelHex: '#28496B',
    antennaHex: '#1F3F62',
  },
  gold: {
    id: 'gold',
    label: 'Oro Champán',
    chassisHex: '#D4BE92',
    chamferHex: '#E4D1A8',
    knurledHex: '#C0AA7E',
    logoVHex: '#EEDBB0',
    backPanelHex: '#CEB88C',
    steelHex: '#8E7B56',
    antennaHex: '#887552',
  },
};

export interface VoidPhoneMaterialSet {
  /** 1. Chasis Aluminio Cepillado (#C8CCD0, M 0.90, R 0.28, Normal+Rough) */
  chassisAluminum: THREE.MeshStandardMaterial;
  /** Polished chamfer variant of aluminum for bright outer lens rims */
  aluminumChamfer: THREE.MeshStandardMaterial;
  /** Knurled aluminum for side action slider */
  knurledAluminum: THREE.MeshStandardMaterial;
  /** 2. Logo V Cromo Espejo (#E8ECEF, M 1.00, R 0.05, CC 1.0) */
  chromeLogoV: THREE.MeshPhysicalMaterial;
  /** 3. Panel Trasero Técnico (#BFC4C9, M 0.35, R 0.18, CC 0.9, IOR 1.5) */
  technicalBackPanel: THREE.MeshPhysicalMaterial;
  /** 4. Lentes de Cristal (#111315, R 0.02, T 0.95, IOR 1.52, Irid 0.3) */
  crystalLens: THREE.MeshPhysicalMaterial;
  /** Inner anti-reflective coated optical element */
  innerOpticalGlass: THREE.MeshPhysicalMaterial;
  /** Deep optical housing interior */
  opticalBarrelDark: THREE.MeshStandardMaterial;
  /** 5. Aros y Tornillos Acero (#6E7378, M 0.95, R 0.20) */
  steelRingsAndScrews: THREE.MeshStandardMaterial;
  /** Radial CNC machined steel ring */
  steelLensRing: THREE.MeshStandardMaterial;
  /** Antenna dielectric inlay strips */
  antennaBand: THREE.MeshStandardMaterial;
  /** Port/grille recessed interior */
  portInteriorDark: THREE.MeshStandardMaterial;
  /** Quad-LED Flash diffuser lens */
  flashDiffuser: THREE.MeshPhysicalMaterial;
  /** Front OLED display with AOD */
  oledDisplay: THREE.MeshPhysicalMaterial;
  /** Front black display bezel glass */
  frontBezelGlass: THREE.MeshPhysicalMaterial;
  /** Helper to update envMapIntensity across all phone PBR materials */
  setEnvMapIntensity: (intensity: number) => void;
  /** Helper to toggle front AOD glow */
  setAodEnabled: (enabled: boolean) => void;
  /** Switches the phone across the 4 official colorways from phone-void-colors.jpeg */
  setColorVariant: (colorId: PhoneColorId) => PhoneColorSpec;
}

/**
 * Constructs the exact PBR material palette defined in images/phone-void-materials.jpeg:
 *
 * 1. Chasis Aluminio Cepillado (MeshStandardMaterial)
 *    Color: #C8CCD0 | Metalness: 0.90 | Roughness: 0.28 | Map: Normal + Roughness (cepillado)
 * 2. Logo V Cromo Espejo (MeshPhysicalMaterial)
 *    Color: #E8ECEF | Metalness: 1.00 | Roughness: 0.05 | Clearcoat: 1.0
 * 3. Panel Trasero Técnico (MeshPhysicalMaterial)
 *    Color: #BFC4C9 | Metalness: 0.35 | Roughness: 0.18 | Clearcoat: 0.9 | IOR: 1.5
 * 4. Lentes de Cristal (MeshPhysicalMaterial)
 *    Color: #111315 | Roughness: 0.02 | Transmission: 0.95 | IOR: 1.52 | Iridescence: 0.3
 * 5. Aros y Tornillos Acero (MeshStandardMaterial)
 *    Color: #6E7378 | Metalness: 0.95 | Roughness: 0.20
 * 6. Entorno e Iluminación
 *    HDRI Softbox Estudio | envMapIntensity: 1.2 | ToneMapping: ACESFilmic
 */
export function createVoidPhoneMaterials(): VoidPhoneMaterialSet {
  const DEFAULT_ENV_INTENSITY = 1.2;

  const brushed = createBrushedAluminumMaps();
  const backTex = createBackPanelTextures();
  const radialNormal = createRadialSteelNormalMap();
  const screenTex = createFrontScreenTextures();
  const flashTex = createFlashTextures();
  const knurlNormal = createKnurlNormalMap();

  // 1. Chasis Aluminio Cepillado (Exact Spec)
  const chassisAluminum = new THREE.MeshStandardMaterial({
    name: 'Chasis Aluminio Cepillado',
    color: new THREE.Color('#C8CCD0'),
    metalness: 0.90,
    roughness: 0.28,
    normalMap: brushed.normalMap,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughnessMap: brushed.roughnessMap,
    envMapIntensity: DEFAULT_ENV_INTENSITY,
  });

  // Bright machined chamfer edge (subtle higher polish on outer lens bevels)
  const aluminumChamfer = new THREE.MeshStandardMaterial({
    name: 'Aluminio Biselado',
    color: new THREE.Color('#D8DCE0'),
    metalness: 0.94,
    roughness: 0.16,
    normalMap: radialNormal,
    normalScale: new THREE.Vector2(0.18, 0.18),
    envMapIntensity: DEFAULT_ENV_INTENSITY,
  });

  // Knurled Action Slider button
  const knurledAluminum = new THREE.MeshStandardMaterial({
    name: 'Aluminio Moleteado',
    color: new THREE.Color('#B8BDC2'),
    metalness: 0.90,
    roughness: 0.30,
    normalMap: knurlNormal,
    normalScale: new THREE.Vector2(0.9, 0.9),
    envMapIntensity: DEFAULT_ENV_INTENSITY,
  });

  // 2. Logo V Cromo Espejo (Exact Spec)
  const chromeLogoV = new THREE.MeshPhysicalMaterial({
    name: 'Logo V Cromo Espejo',
    color: new THREE.Color('#E8ECEF'),
    metalness: 1.00,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: DEFAULT_ENV_INTENSITY * 1.15,
  });

  // 3. Panel Trasero Técnico (Exact Spec)
  const technicalBackPanel = new THREE.MeshPhysicalMaterial({
    name: 'Panel Trasero Técnico',
    color: new THREE.Color('#BFC4C9'),
    metalness: 0.35,
    roughness: 0.18,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    ior: 1.5,
    map: backTex.map,
    normalMap: backTex.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: backTex.roughnessMap,
    envMapIntensity: DEFAULT_ENV_INTENSITY,
  });

  // 4. Lentes de Cristal (Exact Spec)
  const crystalLens = new THREE.MeshPhysicalMaterial({
    name: 'Lentes de Cristal',
    color: new THREE.Color('#111315'),
    metalness: 0.0,
    roughness: 0.02,
    transmission: 0.95,
    thickness: 0.18,
    ior: 1.52,
    iridescence: 0.3,
    iridescenceIOR: 1.38,
    iridescenceThicknessRange: [180, 420],
    clearcoat: 1.0,
    clearcoatRoughness: 0.01,
    attenuationColor: new THREE.Color('#0c171b'),
    attenuationDistance: 0.6,
    envMapIntensity: DEFAULT_ENV_INTENSITY * 1.25,
  });

  // Inner curved optical lens element with subtle cyan/emerald AR coating sheen
  const innerOpticalGlass = new THREE.MeshPhysicalMaterial({
    name: 'Elemento Óptico Interno AR',
    color: new THREE.Color('#0a1519'),
    metalness: 0.15,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ior: 1.62,
    iridescence: 0.75,
    iridescenceIOR: 1.42,
    iridescenceThicknessRange: [240, 460],
    envMapIntensity: DEFAULT_ENV_INTENSITY * 1.35,
  });

  // Deep matte black optical barrel & baffle
  const opticalBarrelDark = new THREE.MeshStandardMaterial({
    name: 'Cámara Óptica Negra',
    color: new THREE.Color('#0c0e11'),
    metalness: 0.25,
    roughness: 0.62,
    envMapIntensity: DEFAULT_ENV_INTENSITY * 0.5,
  });

  // 5. Aros y Tornillos Acero (Exact Spec)
  const steelRingsAndScrews = new THREE.MeshStandardMaterial({
    name: 'Aros y Tornillos Acero',
    color: new THREE.Color('#6E7378'),
    metalness: 0.95,
    roughness: 0.20,
    envMapIntensity: DEFAULT_ENV_INTENSITY,
  });

  // Radial-machined steel camera inner ring (Exact #6E7378, M 0.95, R 0.20 + radial lathe normal)
  const steelLensRing = new THREE.MeshStandardMaterial({
    name: 'Aro Acero Lente',
    color: new THREE.Color('#6E7378'),
    metalness: 0.95,
    roughness: 0.20,
    normalMap: radialNormal,
    normalScale: new THREE.Vector2(0.28, 0.28),
    envMapIntensity: DEFAULT_ENV_INTENSITY,
  });

  // Antenna dielectric injection bands
  const antennaBand = new THREE.MeshStandardMaterial({
    name: 'Banda Antena',
    color: new THREE.Color('#787D83'),
    metalness: 0.15,
    roughness: 0.52,
    envMapIntensity: DEFAULT_ENV_INTENSITY * 0.7,
  });

  // Dark port interior (USB-C, speaker holes, mics)
  const portInteriorDark = new THREE.MeshStandardMaterial({
    name: 'Interior Puerto',
    color: new THREE.Color('#131518'),
    metalness: 0.4,
    roughness: 0.55,
    envMapIntensity: DEFAULT_ENV_INTENSITY * 0.4,
  });

  // Quad-LED Flash diffuser
  const flashDiffuser = new THREE.MeshPhysicalMaterial({
    name: 'Flash Quad-LED',
    color: new THREE.Color('#f7f2e7'),
    map: flashTex.map,
    normalMap: flashTex.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    metalness: 0.05,
    roughness: 0.16,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
    emissive: new THREE.Color('#fff1d4'),
    emissiveIntensity: 0.12,
    envMapIntensity: DEFAULT_ENV_INTENSITY,
  });

  // Front OLED Glass Display
  const oledDisplay = new THREE.MeshPhysicalMaterial({
    name: 'Pantalla OLED VOID V2',
    color: new THREE.Color('#ffffff'),
    map: screenTex.map,
    emissive: new THREE.Color('#dce4ef'),
    emissiveMap: screenTex.emissiveMap,
    emissiveIntensity: 0.55,
    metalness: 0.05,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ior: 1.52,
    envMapIntensity: DEFAULT_ENV_INTENSITY * 1.1,
  });

  // Front black bezel glass
  const frontBezelGlass = new THREE.MeshPhysicalMaterial({
    name: 'Marco Vidrio Frontal',
    color: new THREE.Color('#07080a'),
    metalness: 0.05,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ior: 1.52,
    envMapIntensity: DEFAULT_ENV_INTENSITY,
  });

  const allMaterials: Array<THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial> = [
    chassisAluminum,
    aluminumChamfer,
    knurledAluminum,
    chromeLogoV,
    technicalBackPanel,
    crystalLens,
    innerOpticalGlass,
    opticalBarrelDark,
    steelRingsAndScrews,
    steelLensRing,
    antennaBand,
    portInteriorDark,
    flashDiffuser,
    oledDisplay,
    frontBezelGlass,
  ];

  const multipliers = new Map<THREE.Material, number>([
    [chromeLogoV, 1.15],
    [crystalLens, 1.25],
    [innerOpticalGlass, 1.35],
    [opticalBarrelDark, 0.5],
    [antennaBand, 0.7],
    [portInteriorDark, 0.4],
    [oledDisplay, 1.1],
  ]);

  const backAlbedoCache: Partial<Record<PhoneColorId, THREE.CanvasTexture>> = {
    silver: backTex.map,
  };

  return {
    chassisAluminum,
    aluminumChamfer,
    knurledAluminum,
    chromeLogoV,
    technicalBackPanel,
    crystalLens,
    innerOpticalGlass,
    opticalBarrelDark,
    steelRingsAndScrews,
    steelLensRing,
    antennaBand,
    portInteriorDark,
    flashDiffuser,
    oledDisplay,
    frontBezelGlass,
    setEnvMapIntensity(intensity: number) {
      for (const mat of allMaterials) {
        const mult = multipliers.get(mat) ?? 1.0;
        mat.envMapIntensity = intensity * mult;
      }
    },
    setAodEnabled(enabled: boolean) {
      oledDisplay.emissiveIntensity = enabled ? 0.55 : 0.0;
      oledDisplay.map = enabled ? screenTex.map : null;
      oledDisplay.color.set(enabled ? '#ffffff' : '#060709');
      oledDisplay.needsUpdate = true;
    },
    setColorVariant(colorId: PhoneColorId): PhoneColorSpec {
      const spec = PHONE_COLOR_SPECS[colorId];
      chassisAluminum.color.set(spec.chassisHex);
      aluminumChamfer.color.set(spec.chamferHex);
      knurledAluminum.color.set(spec.knurledHex);
      chromeLogoV.color.set(spec.logoVHex);
      technicalBackPanel.color.set(spec.backPanelHex);
      steelRingsAndScrews.color.set(spec.steelHex);
      steelLensRing.color.set(spec.steelHex);
      antennaBand.color.set(spec.antennaHex);

      let albedo = backAlbedoCache[colorId];
      if (!albedo) {
        albedo = createBackPanelAlbedoMap(colorId);
        backAlbedoCache[colorId] = albedo;
      }
      technicalBackPanel.map = albedo;
      technicalBackPanel.needsUpdate = true;
      return spec;
    },
  };
}
