import * as THREE from 'three';
import { createVoidPhoneMaterials, type VoidPhoneMaterialSet } from './PhoneMaterials';

export const PHONE_DIMS = {
  width: 7.6,
  height: 16.2,
  depth: 0.88,
  cornerRadius: 0.25,
} as const;

export interface VoidPhoneInstance {
  group: THREE.Group;
  materials: VoidPhoneMaterialSet;
}

/**
 * Creates a rounded rectangle THREE.Shape centered at (cx, cy).
 */
function createRoundedRectShape(
  w: number,
  h: number,
  r: number,
  cx = 0,
  cy = 0
): THREE.Shape {
  const s = new THREE.Shape();
  const x = cx - w / 2;
  const y = cy - h / 2;
  const radius = Math.min(r, w / 2, h / 2);

  s.moveTo(x + radius, y);
  s.lineTo(x + w - radius, y);
  s.quadraticCurveTo(x + w, y, x + w, y + radius);
  s.lineTo(x + w, y + h - radius);
  s.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  s.lineTo(x + radius, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  return s;
}

/**
 * Creates a rounded rectangle THREE.Path (counter-clockwise for holes) centered at (cx, cy).
 */
function createBackFrameCutoutHole(): THREE.Path {
  const hw = PHONE_DIMS.width / 2 - 0.30; // ~3.50
  const hh = PHONE_DIMS.height / 2 - 0.30; // ~7.80
  const r = 0.14;

  // Trace clockwise or counter-clockwise hole matching the industrial stepped notches
  // seen in images/phone-void-base.jpeg along the left and right inner edges.
  const p = new THREE.Path();
  // Start bottom-left, go counter-clockwise around the interior recess
  p.moveTo(-hw + r, -hh);
  p.lineTo(hw - r, -hh);
  p.quadraticCurveTo(hw, -hh, hw, -hh + r);

  // Right inner edge with upper armor notch step-in (matches phone-void-base.jpeg)
  p.lineTo(hw, 1.55);
  p.lineTo(hw - 0.19, 1.82);
  p.lineTo(hw - 0.19, 3.85);
  p.lineTo(hw, 4.12);
  p.lineTo(hw, hh - r);
  p.quadraticCurveTo(hw, hh, hw - r, hh);

  // Top edge -> flows smoothly around camera island right/bottom contour
  p.lineTo(0.45, hh);
  p.quadraticCurveTo(0.32, hh, 0.32, hh - 0.22);
  p.lineTo(0.32, 7.18);
  // Curved outer transition wrapping around camera island
  p.quadraticCurveTo(0.68, 6.72, 0.68, 5.75);
  p.lineTo(0.68, 4.65);
  p.quadraticCurveTo(0.68, 3.38, -0.58, 3.38);
  p.lineTo(-hw + 0.18, 3.38);
  p.quadraticCurveTo(-hw, 3.38, -hw, 3.16);

  // Left inner edge with lower armor notch step-in
  p.lineTo(-hw, -0.45);
  p.lineTo(-hw + 0.19, -0.72);
  p.lineTo(-hw + 0.19, -2.75);
  p.lineTo(-hw, -3.02);
  p.lineTo(-hw, -hh + r);
  p.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  return p;
}

/**
 * Normalizes planar UVs of an XY-extruded geometry to [0..1] over given bounds.
 */
function applyPlanarUVs(
  geometry: THREE.BufferGeometry,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number
): void {
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const spanX = maxX - minX;
  const spanY = maxY - minY;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x - minX) / spanX, (y - minY) / spanY);
  }
  uv.needsUpdate = true;
}

/**
 * Scales extruded geometry UVs nicely for seamless brushed aluminum tiling.
 */
function scaleUVs(geometry: THREE.BufferGeometry, scaleX: number, scaleY: number): void {
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * scaleX, uv.getY(i) * scaleY);
  }
  uv.needsUpdate = true;
}

/**
 * Builds the iconic beveled 3D mirror-chrome "V" emblem from phone-void-base.jpeg.
 * Features the bold outer inverted V silhouette, central hollow triangular cutout,
 * and sharp top-center geometric split notch.
 */
function createChromeVLogoMesh(material: THREE.Material): THREE.Mesh {
  const s = new THREE.Shape();
  // Exact geometric proportions traced from phone-void-base.jpeg
  // Outer top-left -> top-left serif -> inner top-left -> inner apex -> inner top-right -> top-right serif -> outer top-right -> outer apex
  s.moveTo(-1.14, 1.08);
  s.lineTo(-0.24, 1.08);
  s.lineTo(-0.07, 0.72);
  s.lineTo(-0.52, 0.72);
  s.lineTo(0.0, -0.26);
  s.lineTo(0.52, 0.72);
  s.lineTo(0.07, 0.72);
  s.lineTo(0.24, 1.08);
  s.lineTo(1.14, 1.08);
  s.lineTo(0.045, -1.08);
  s.lineTo(-0.045, -1.08);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.052,
    bevelEnabled: true,
    bevelThickness: 0.036,
    bevelSize: 0.026,
    bevelSegments: 4,
    curveSegments: 12,
  });
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, material);
  mesh.name = 'ChromeLogoV';
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Builds a single recessed CNC Torx T2 steel screw (Material #5: #6E7378).
 */
function createTorxScrew(materials: VoidPhoneMaterialSet): THREE.Group {
  const g = new THREE.Group();

  // Outer chamfered socket rim
  const rimGeo = new THREE.RingGeometry(0.115, 0.155, 24);
  const rim = new THREE.Mesh(rimGeo, materials.steelRingsAndScrews);
  rim.position.z = 0.002;
  g.add(rim);

  // Dark countersunk moat
  const moatGeo = new THREE.CylinderGeometry(0.122, 0.122, 0.025, 24);
  moatGeo.rotateX(Math.PI / 2);
  const moat = new THREE.Mesh(moatGeo, materials.portInteriorDark);
  moat.position.z = -0.005;
  g.add(moat);

  // Slightly domed steel screw head
  const headGeo = new THREE.CylinderGeometry(0.102, 0.112, 0.032, 24);
  headGeo.rotateX(Math.PI / 2);
  const head = new THREE.Mesh(headGeo, materials.steelRingsAndScrews);
  head.position.z = 0.006;
  g.add(head);

  // 6-lobe Torx star socket recess
  const star = new THREE.Shape();
  const lobes = 6;
  const rOut = 0.058;
  const rIn = 0.034;
  for (let i = 0; i < lobes * 2; i++) {
    const angle = (i / (lobes * 2)) * Math.PI * 2;
    const rad = i % 2 === 0 ? rOut : rIn;
    const sx = Math.cos(angle) * rad;
    const sy = Math.sin(angle) * rad;
    if (i === 0) star.moveTo(sx, sy);
    else star.lineTo(sx, sy);
  }
  star.closePath();

  const socketGeo = new THREE.ShapeGeometry(star);
  const socket = new THREE.Mesh(socketGeo, materials.portInteriorDark);
  socket.position.z = 0.024;
  g.add(socket);

  return g;
}

/**
 * Builds a multi-element flagship camera lens module using:
 * - Outer bright chamfered aluminum ring
 * - Inner machined steel ring (Material #5)
 * - Recessed matte black optical barrel & baffle
 * - Inner AR-coated optical element
 * - Outer protective crystal lens (Material #4: #111315, R 0.02, T 0.95, IOR 1.52, Iridescence 0.3)
 */
function createCameraLensModule(
  materials: VoidPhoneMaterialSet,
  apertureRadius: number
): THREE.Group {
  const g = new THREE.Group();
  const R = 0.78;

  // 1. Outer bright machined aluminum chamfer ring (Lathe profile rotated to face +Z)
  const outerProfile = [
    new THREE.Vector2(R - 0.10, 0.0),
    new THREE.Vector2(R + 0.03, 0.0),
    new THREE.Vector2(R + 0.03, 0.05),
    new THREE.Vector2(R - 0.015, 0.135),
    new THREE.Vector2(R - 0.085, 0.155),
    new THREE.Vector2(R - 0.115, 0.125),
    new THREE.Vector2(R - 0.115, 0.0),
  ];
  const outerGeo = new THREE.LatheGeometry(outerProfile, 48);
  outerGeo.rotateX(Math.PI / 2);
  const outerRing = new THREE.Mesh(outerGeo, materials.aluminumChamfer);
  outerRing.castShadow = true;
  outerRing.receiveShadow = true;
  g.add(outerRing);

  // 2. Inner dark CNC steel ring (Material #5: #6E7378, M 0.95, R 0.20)
  const steelProfile = [
    new THREE.Vector2(R - 0.24, 0.01),
    new THREE.Vector2(R - 0.105, 0.01),
    new THREE.Vector2(R - 0.105, 0.135),
    new THREE.Vector2(R - 0.14, 0.148),
    new THREE.Vector2(R - 0.22, 0.115),
    new THREE.Vector2(R - 0.24, 0.06),
  ];
  const steelGeo = new THREE.LatheGeometry(steelProfile, 48);
  steelGeo.rotateX(Math.PI / 2);
  const steelRing = new THREE.Mesh(steelGeo, materials.steelLensRing);
  steelRing.castShadow = true;
  steelRing.receiveShadow = true;
  g.add(steelRing);

  // 3. Recessed dark optical chamber housing
  const barrelGeo = new THREE.CylinderGeometry(R - 0.21, R - 0.21, 0.16, 40);
  barrelGeo.rotateX(Math.PI / 2);
  const barrel = new THREE.Mesh(barrelGeo, materials.opticalBarrelDark);
  barrel.position.z = 0.015;
  g.add(barrel);

  // Stepped inner baffle ring (adds realistic camera depth)
  const baffleGeo = new THREE.TorusGeometry(apertureRadius + 0.11, 0.032, 16, 36);
  const baffle = new THREE.Mesh(baffleGeo, materials.steelRingsAndScrews);
  baffle.position.z = 0.072;
  g.add(baffle);

  // Fine inner aperture ring
  const innerRimGeo = new THREE.TorusGeometry(apertureRadius + 0.025, 0.018, 12, 32);
  const innerRim = new THREE.Mesh(innerRimGeo, materials.steelRingsAndScrews);
  innerRim.position.z = 0.088;
  g.add(innerRim);

  // 4. Inner AR-coated optical lens dome (gives signature cyan/emerald optical reflection)
  const innerLensGeo = new THREE.SphereGeometry(
    apertureRadius * 1.15,
    32,
    18,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.36
  );
  innerLensGeo.rotateX(Math.PI / 2);
  const innerLens = new THREE.Mesh(innerLensGeo, materials.innerOpticalGlass);
  innerLens.position.z = 0.085 - apertureRadius * 0.92;
  g.add(innerLens);

  // Deep central dark sensor pupil behind inner lens
  const pupilGeo = new THREE.CircleGeometry(apertureRadius * 0.45, 24);
  const pupil = new THREE.Mesh(pupilGeo, materials.portInteriorDark);
  pupil.position.z = 0.074;
  g.add(pupil);

  // 5. Outer protective crystal lens (Material #4 exact spec)
  const crystalGeo = new THREE.CylinderGeometry(R - 0.135, R - 0.135, 0.028, 48);
  crystalGeo.rotateX(Math.PI / 2);
  const crystal = new THREE.Mesh(crystalGeo, materials.crystalLens);
  crystal.position.z = 0.128;
  g.add(crystal);

  return g;
}

/**
 * Builds a pill-shaped metallic side button with subtle rounded ends and recessed surround.
 */
function createSidePillButton(
  height: number,
  width: number,
  protrusion: number,
  material: THREE.Material,
  recessMaterial: THREE.Material,
  sideSign: 1 | -1
): THREE.Group {
  const g = new THREE.Group();
  const r = width / 2;

  // Hairline recess surround on the aluminum rail
  const recessShape = createRoundedRectShape(width + 0.05, height + 0.06, r + 0.025);
  const recessGeo = new THREE.ShapeGeometry(recessShape, 12);
  recessGeo.rotateY(sideSign > 0 ? Math.PI / 2 : -Math.PI / 2);
  const recess = new THREE.Mesh(recessGeo, recessMaterial);
  recess.position.x = sideSign * 0.002;
  g.add(recess);

  // Extruded pill button cap
  const btnShape = createRoundedRectShape(width, height, r);
  const btnGeo = new THREE.ExtrudeGeometry(btnShape, {
    depth: protrusion,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 12,
  });
  btnGeo.rotateY(sideSign > 0 ? Math.PI / 2 : -Math.PI / 2);
  const btn = new THREE.Mesh(btnGeo, material);
  btn.position.x = sideSign * -0.015;
  btn.castShadow = true;
  btn.receiveShadow = true;
  g.add(btn);

  return g;
}

/**
 * Constructs the complete VOID V2 3D Phone model matching images/phone-void-base.jpeg,
 * images/phone-void-faces.jpeg, and images/phone-void-materials.jpeg.
 *
 * Orientation:
 * - Back (+Z), Front OLED Screen (-Z)
 * - Centered on X=0, Z=0; bottom edge rests cleanly at Y=0.
 */
export function createVoidPhoneModel(): VoidPhoneInstance {
  const materials = createVoidPhoneMaterials();
  const root = new THREE.Group();
  root.name = 'VoidPhoneV2Root';

  const body = new THREE.Group();
  body.name = 'VoidPhoneV2Body';
  body.position.y = PHONE_DIMS.height / 2;
  root.add(body);

  const W = PHONE_DIMS.width;
  const H = PHONE_DIMS.height;
  const D = PHONE_DIMS.depth;
  const R = PHONE_DIMS.cornerRadius;

  // =========================================================================
  // 1. MAIN UNIBODY BRUSHED ALUMINUM CHASSIS (Material #1)
  // =========================================================================
  const bevelT = 0.055;
  const bevelS = 0.055;
  const chassisShape = createRoundedRectShape(W - bevelS * 2, H - bevelS * 2, R);
  const chassisCoreDepth = D - bevelT * 2;
  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: chassisCoreDepth,
    bevelEnabled: true,
    bevelThickness: bevelT,
    bevelSize: bevelS,
    bevelSegments: 4,
    curveSegments: 24,
  });
  chassisGeo.translate(0, 0, -chassisCoreDepth / 2);
  scaleUVs(chassisGeo, 0.16, 0.16);
  chassisGeo.computeVertexNormals();

  const chassisMesh = new THREE.Mesh(chassisGeo, materials.chassisAluminum);
  chassisMesh.name = 'ChassisUnibody';
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  body.add(chassisMesh);

  // =========================================================================
  // 2. RAISED BACK PERIMETER ARMOR FRAME (+Z, Material #1)
  // =========================================================================
  const outerFrameShape = createRoundedRectShape(W - 0.13, H - 0.13, R - 0.03);
  outerFrameShape.holes.push(createBackFrameCutoutHole());
  const backFrameGeo = new THREE.ExtrudeGeometry(outerFrameShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 20,
  });
  scaleUVs(backFrameGeo, 0.16, 0.16);
  backFrameGeo.computeVertexNormals();

  const backFrameMesh = new THREE.Mesh(backFrameGeo, materials.chassisAluminum);
  backFrameMesh.name = 'BackPerimeterArmorFrame';
  backFrameMesh.position.z = D / 2 - 0.004;
  backFrameMesh.castShadow = true;
  backFrameMesh.receiveShadow = true;
  body.add(backFrameMesh);

  // Subtle recessed dark hairline gasket between frame and technical back panel
  const gasketShape = createRoundedRectShape(W - 0.44, H - 0.44, 0.17);
  const gasketGeo = new THREE.ShapeGeometry(gasketShape, 20);
  const gasketMesh = new THREE.Mesh(gasketGeo, materials.portInteriorDark);
  gasketMesh.position.z = D / 2 + 0.004;
  body.add(gasketMesh);

  // =========================================================================
  // 3. TECHNICAL BACK PANEL (+Z, Material #3)
  // =========================================================================
  const panelShape = createRoundedRectShape(W - 0.52, H - 0.52, 0.16);
  const panelGeo = new THREE.ShapeGeometry(panelShape, 24);
  applyPlanarUVs(panelGeo, -W / 2, W / 2, -H / 2, H / 2);

  const backPanelMesh = new THREE.Mesh(panelGeo, materials.technicalBackPanel);
  backPanelMesh.name = 'TechnicalBackPanel';
  backPanelMesh.position.z = D / 2 + 0.008;
  backPanelMesh.receiveShadow = true;
  body.add(backPanelMesh);

  // =========================================================================
  // 4. CAMERA ISLAND PLATEAU & QUAD OPTICAL SYSTEM (+Z, Top-Left)
  // =========================================================================
  const camGroup = new THREE.Group();
  camGroup.name = 'CameraModuleAssembly';
  const islandCX = -1.52;
  const islandCY = 5.66;
  const islandW = 3.82;
  const islandH = 4.02;
  const islandR = 0.86;

  // Outer smooth stepped base collar (blends island smoothly into back frame)
  const collarShape = createRoundedRectShape(islandW + 0.24, islandH + 0.24, islandR + 0.10, islandCX, islandCY);
  const collarGeo = new THREE.ExtrudeGeometry(collarShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.055,
    bevelSegments: 5,
    curveSegments: 24,
  });
  scaleUVs(collarGeo, 0.2, 0.2);
  const collarMesh = new THREE.Mesh(collarGeo, materials.chassisAluminum);
  collarMesh.position.z = D / 2 + 0.004;
  collarMesh.castShadow = true;
  collarMesh.receiveShadow = true;
  camGroup.add(collarMesh);

  // Main raised metallic camera island plateau
  const islandShape = createRoundedRectShape(islandW, islandH, islandR, islandCX, islandCY);
  const islandGeo = new THREE.ExtrudeGeometry(islandShape, {
    depth: 0.115,
    bevelEnabled: true,
    bevelThickness: 0.042,
    bevelSize: 0.045,
    bevelSegments: 5,
    curveSegments: 24,
  });
  scaleUVs(islandGeo, 0.2, 0.2);
  const islandMesh = new THREE.Mesh(islandGeo, materials.chassisAluminum);
  islandMesh.position.z = D / 2 + 0.025;
  islandMesh.castShadow = true;
  islandMesh.receiveShadow = true;
  camGroup.add(islandMesh);

  // Fine perimeter recess ring framing the island top deck
  const islandDeckZ = D / 2 + 0.182;
  const deckShape = createRoundedRectShape(islandW - 0.14, islandH - 0.14, islandR - 0.07, islandCX, islandCY);
  const deckGeo = new THREE.ShapeGeometry(deckShape, 24);
  const deckMesh = new THREE.Mesh(deckGeo, materials.chassisAluminum);
  deckMesh.position.z = islandDeckZ + 0.001;
  deckMesh.receiveShadow = true;
  camGroup.add(deckMesh);

  // Quad 2x2 Camera Lenses
  const lensOffsetX = 0.94;
  const lensOffsetY = 0.97;
  const lensSpecs: Array<{ x: number; y: number; aperture: number }> = [
    { x: islandCX - lensOffsetX, y: islandCY + lensOffsetY, aperture: 0.34 }, // Top-Left Main Wide
    { x: islandCX + lensOffsetX, y: islandCY + lensOffsetY, aperture: 0.29 }, // Top-Right Telephoto
    { x: islandCX - lensOffsetX, y: islandCY - lensOffsetY, aperture: 0.32 }, // Bottom-Left Ultrawide
    { x: islandCX + lensOffsetX, y: islandCY - lensOffsetY, aperture: 0.27 }, // Bottom-Right Periscope/Macro
  ];

  for (const spec of lensSpecs) {
    const lens = createCameraLensModule(materials, spec.aperture);
    lens.position.set(spec.x, spec.y, islandDeckZ);
    camGroup.add(lens);
  }

  // Center Quad-LED Flash
  {
    const flashGroup = new THREE.Group();
    flashGroup.position.set(islandCX, islandCY, islandDeckZ);

    const flashRimGeo = new THREE.TorusGeometry(0.32, 0.036, 16, 36);
    const flashRim = new THREE.Mesh(flashRimGeo, materials.aluminumChamfer);
    flashRim.position.z = 0.018;
    flashGroup.add(flashRim);

    const flashHousingGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.03, 32);
    flashHousingGeo.rotateX(Math.PI / 2);
    const flashHousing = new THREE.Mesh(flashHousingGeo, materials.steelRingsAndScrews);
    flashHousing.position.z = 0.005;
    flashGroup.add(flashHousing);

    const flashLensGeo = new THREE.CylinderGeometry(0.285, 0.285, 0.025, 32);
    flashLensGeo.rotateX(Math.PI / 2);
    const flashLens = new THREE.Mesh(flashLensGeo, materials.flashDiffuser);
    flashLens.position.z = 0.016;
    flashGroup.add(flashLens);

    camGroup.add(flashGroup);
  }

  // Rear Laser AF / Microphone Dot (between right-column lenses, matching phone-void-base.jpeg)
  {
    const dotX = islandCX + 1.60;
    const dotY = islandCY;
    const dotRimGeo = new THREE.RingGeometry(0.068, 0.095, 20);
    const dotRim = new THREE.Mesh(dotRimGeo, materials.steelRingsAndScrews);
    dotRim.position.set(dotX, dotY, islandDeckZ + 0.004);
    camGroup.add(dotRim);

    const dotHoleGeo = new THREE.CircleGeometry(0.068, 20);
    const dotHole = new THREE.Mesh(dotHoleGeo, materials.portInteriorDark);
    dotHole.position.set(dotX, dotY, islandDeckZ + 0.005);
    camGroup.add(dotHole);
  }

  body.add(camGroup);

  // =========================================================================
  // 5. CENTRAL MIRROR-CHROME "V" LOGO (+Z, Material #2)
  // =========================================================================
  const logoV = createChromeVLogoMesh(materials.chromeLogoV);
  logoV.position.set(0.0, 0.16, D / 2 + 0.008);
  body.add(logoV);

  // =========================================================================
  // 6. 9 PRECISION RECESSED STEEL TORX SCREWS (+Z, Material #5)
  // Exact positions mapped from images/phone-void-base.jpeg
  // =========================================================================
  const screwPositions: Array<[number, number]> = [
    [0.64, 7.64],   // Top-center-right (next to camera island)
    [3.24, 7.64],   // Top-right corner
    [-3.37, 3.04],  // Upper-left edge (below camera island)
    [-3.37, -6.52], // Lower-left chin edge
    [-3.24, -7.62], // Bottom-left corner
    [3.37, -6.18],  // Lower-right chin edge
    [3.24, -7.62],  // Bottom-right corner
    [-0.72, -7.54], // Bottom-center-left
    [0.72, -7.54],  // Bottom-center-right
  ];

  const screwsGroup = new THREE.Group();
  screwsGroup.name = 'SteelTorxScrews';
  for (const [sx, sy] of screwPositions) {
    const screw = createTorxScrew(materials);
    screw.position.set(sx, sy, D / 2 + 0.009);
    screwsGroup.add(screw);
  }
  body.add(screwsGroup);

  // =========================================================================
  // 7. FRONT OLED DISPLAY, BEZEL & SELFIE CAMERA (-Z, phone-void-faces.jpeg View 2)
  // =========================================================================
  const frontGroup = new THREE.Group();
  frontGroup.name = 'FrontDisplayAssembly';

  // Glossy black front cover glass bezel inset cleanly inside aluminum frame
  const bezelShape = createRoundedRectShape(W - 0.34, H - 0.34, R - 0.05);
  const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 20,
  });
  bezelGeo.rotateY(Math.PI); // face -Z
  const bezelMesh = new THREE.Mesh(bezelGeo, materials.frontBezelGlass);
  bezelMesh.position.z = -D / 2 + 0.014;
  frontGroup.add(bezelMesh);

  // Active OLED display panel (faces -Z, UVs mapped cleanly left-to-right when viewed from front)
  const screenW = W - 0.56;
  const screenH = H - 0.56;
  const screenShape = createRoundedRectShape(screenW, screenH, 0.14);
  const screenGeo = new THREE.ShapeGeometry(screenShape, 20);
  applyPlanarUVs(screenGeo, -screenW / 2, screenW / 2, -screenH / 2, screenH / 2);
  screenGeo.rotateY(Math.PI);

  const screenMesh = new THREE.Mesh(screenGeo, materials.oledDisplay);
  screenMesh.name = 'FrontOledDisplay';
  screenMesh.position.z = -D / 2 - 0.009;
  frontGroup.add(screenMesh);

  // Top-center punch-hole selfie camera
  {
    const selfieY = H / 2 - 0.80;
    const selfieRimGeo = new THREE.RingGeometry(0.105, 0.145, 24);
    selfieRimGeo.rotateY(Math.PI);
    const selfieRim = new THREE.Mesh(selfieRimGeo, materials.steelRingsAndScrews);
    selfieRim.position.set(0, selfieY, -D / 2 - 0.011);
    frontGroup.add(selfieRim);

    const selfieGlassGeo = new THREE.CircleGeometry(0.105, 24);
    selfieGlassGeo.rotateY(Math.PI);
    const selfieGlass = new THREE.Mesh(selfieGlassGeo, materials.innerOpticalGlass);
    selfieGlass.position.set(0, selfieY, -D / 2 - 0.012);
    frontGroup.add(selfieGlass);
  }

  // Ultra-slim top earpiece speaker slit
  {
    const slitShape = createRoundedRectShape(1.18, 0.055, 0.025);
    const slitGeo = new THREE.ShapeGeometry(slitShape, 8);
    slitGeo.rotateY(Math.PI);
    const slit = new THREE.Mesh(slitGeo, materials.portInteriorDark);
    slit.position.set(0, H / 2 - 0.24, -D / 2 - 0.011);
    frontGroup.add(slit);
  }

  body.add(frontGroup);

  // =========================================================================
  // 8. ANTENNA DIELECTRIC BANDS (All 4 Frame Rails)
  // =========================================================================
  const antennaGroup = new THREE.Group();
  antennaGroup.name = 'AntennaBands';
  const bandThick = 0.115;
  const bandSpanZ = D - 0.10;

  // Left (-X) and Right (+X) rail antenna bands
  for (const sx of [-1, 1] as const) {
    for (const ay of [6.48, -6.48]) {
      const geo = new THREE.BoxGeometry(0.018, bandThick, bandSpanZ);
      const band = new THREE.Mesh(geo, materials.antennaBand);
      band.position.set(sx * (W / 2 - 0.004), ay, 0);
      antennaGroup.add(band);
    }
  }
  // Top (+Y) and Bottom (-Y) rail antenna bands
  for (const sy of [-1, 1] as const) {
    for (const ax of [-2.28, 2.28]) {
      const geo = new THREE.BoxGeometry(bandThick, 0.018, bandSpanZ);
      const band = new THREE.Mesh(geo, materials.antennaBand);
      band.position.set(ax, sy * (H / 2 - 0.004), 0);
      antennaGroup.add(band);
    }
  }
  body.add(antennaGroup);

  // =========================================================================
  // 9. SIDE CONTROLS (Knurled Action Slider + Volume/Power Pill Buttons)
  // Matches phone-void-faces.jpeg Views 2, 3, and 4
  // =========================================================================
  const buttonsGroup = new THREE.Group();
  buttonsGroup.name = 'SideButtons';

  // -X Rail (Front-Right edge / Back-Left edge): Knurled Slider + 2 Pill Buttons
  // Recessed housing for knurled action slider
  {
    const sliderY = 3.28;
    const housingShape = createRoundedRectShape(0.32, 1.24, 0.16);
    const housingGeo = new THREE.ShapeGeometry(housingShape, 12);
    housingGeo.rotateY(-Math.PI / 2);
    const housing = new THREE.Mesh(housingGeo, materials.steelRingsAndScrews);
    housing.position.set(-W / 2 - 0.002, sliderY, 0);
    buttonsGroup.add(housing);

    const knurledSlider = createSidePillButton(
      0.86,
      0.24,
      0.085,
      materials.knurledAluminum,
      materials.portInteriorDark,
      -1
    );
    knurledSlider.position.set(-W / 2, sliderY, 0);
    buttonsGroup.add(knurledSlider);
  }

  // Upper pill button on -X rail
  const upperBtn = createSidePillButton(
    1.56,
    0.25,
    0.075,
    materials.chassisAluminum,
    materials.portInteriorDark,
    -1
  );
  upperBtn.position.set(-W / 2, 1.05, 0);
  buttonsGroup.add(upperBtn);

  // Lower pill button on -X rail
  const lowerBtn = createSidePillButton(
    1.46,
    0.25,
    0.075,
    materials.chassisAluminum,
    materials.portInteriorDark,
    -1
  );
  lowerBtn.position.set(-W / 2, -0.82, 0);
  buttonsGroup.add(lowerBtn);

  // +X Rail (Front-Left edge / Back-Right edge): Secondary Action / Power Button
  const rightSideBtn = createSidePillButton(
    1.62,
    0.24,
    0.072,
    materials.chassisAluminum,
    materials.portInteriorDark,
    1
  );
  rightSideBtn.position.set(W / 2, 1.15, 0);
  buttonsGroup.add(rightSideBtn);

  body.add(buttonsGroup);

  // =========================================================================
  // 10. BOTTOM & TOP PORTS (USB-C, 5-Hole Speaker Grille, SIM Tray, Mics)
  // Matches phone-void-faces.jpeg View 4
  // =========================================================================
  const portsGroup = new THREE.Group();
  portsGroup.name = 'PortsAndGrilles';
  const bottomY = -H / 2;

  // USB-C Port (center bottom)
  {
    const usbOuterShape = createRoundedRectShape(1.00, 0.36, 0.17);
    const usbOuterGeo = new THREE.ShapeGeometry(usbOuterShape, 16);
    usbOuterGeo.rotateX(Math.PI / 2);
    const usbOuter = new THREE.Mesh(usbOuterGeo, materials.steelRingsAndScrews);
    usbOuter.position.set(0, bottomY - 0.002, 0);
    portsGroup.add(usbOuter);

    const usbSlotShape = createRoundedRectShape(0.86, 0.25, 0.12);
    const usbSlotGeo = new THREE.ShapeGeometry(usbSlotShape, 16);
    usbSlotGeo.rotateX(Math.PI / 2);
    const usbSlot = new THREE.Mesh(usbSlotGeo, materials.portInteriorDark);
    usbSlot.position.set(0, bottomY - 0.004, 0);
    portsGroup.add(usbSlot);

    // Internal USB-C tongue pin (visible inside the recessed stadium port)
    const tongueGeo = new THREE.BoxGeometry(0.58, 0.004, 0.055);
    const tongue = new THREE.Mesh(tongueGeo, materials.steelRingsAndScrews);
    tongue.position.set(0, bottomY - 0.0055, 0);
    portsGroup.add(tongue);
  }

  // 5-Hole Speaker Grille (bottom left, -X side)
  for (let i = 0; i < 5; i++) {
    const gx = -2.02 + i * 0.24;
    const holeRimGeo = new THREE.RingGeometry(0.072, 0.095, 16);
    holeRimGeo.rotateX(Math.PI / 2);
    const holeRim = new THREE.Mesh(holeRimGeo, materials.steelRingsAndScrews);
    holeRim.position.set(gx, bottomY - 0.002, 0);
    portsGroup.add(holeRim);

    const holeGeo = new THREE.CircleGeometry(0.072, 16);
    holeGeo.rotateX(Math.PI / 2);
    const hole = new THREE.Mesh(holeGeo, materials.portInteriorDark);
    hole.position.set(gx, bottomY - 0.004, 0);
    portsGroup.add(hole);
  }

  // Primary Microphone Pinhole (right of USB-C)
  {
    const micGeo = new THREE.CircleGeometry(0.058, 16);
    micGeo.rotateX(Math.PI / 2);
    const mic = new THREE.Mesh(micGeo, materials.portInteriorDark);
    mic.position.set(0.95, bottomY - 0.004, 0);
    portsGroup.add(mic);
  }

  // SIM Card Tray + Eject Pinhole (bottom right, +X side)
  {
    const simX = 1.78;
    const simOutline = createRoundedRectShape(1.18, 0.25, 0.12);
    const simInner = createRoundedRectShape(1.12, 0.19, 0.09);
    simOutline.holes.push(simInner);
    const simSeamGeo = new THREE.ShapeGeometry(simOutline, 16);
    simSeamGeo.rotateX(Math.PI / 2);
    const simSeam = new THREE.Mesh(simSeamGeo, materials.steelRingsAndScrews);
    simSeam.position.set(simX, bottomY - 0.003, 0);
    portsGroup.add(simSeam);

    const ejectGeo = new THREE.CircleGeometry(0.048, 16);
    ejectGeo.rotateX(Math.PI / 2);
    const eject = new THREE.Mesh(ejectGeo, materials.portInteriorDark);
    eject.position.set(simX + 0.44, bottomY - 0.004, 0);
    portsGroup.add(eject);
  }

  // Secondary Top Microphone Pinhole (+Y)
  {
    const topMicGeo = new THREE.CircleGeometry(0.058, 16);
    topMicGeo.rotateX(-Math.PI / 2);
    const topMic = new THREE.Mesh(topMicGeo, materials.portInteriorDark);
    topMic.position.set(-1.12, H / 2 + 0.004, 0);
    portsGroup.add(topMic);
  }

  body.add(portsGroup);

  return { group: root, materials };
}
