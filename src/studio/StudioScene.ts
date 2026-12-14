import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createStudioSoftboxEnvironment } from './StudioEnvironment';
import { createVoidPhoneModel, PHONE_DIMS, type VoidPhoneInstance } from '../phone/VoidPhoneModel';
import { type PhoneColorId, type PhoneColorSpec } from '../phone/PhoneMaterials';

export type CameraViewId =
  | 'back'
  | 'back34'
  | 'front34'
  | 'side'
  | 'bottom'
  | 'macroCamera'
  | 'macroLogo';

export type BackdropMode = 'white' | 'neutral' | 'dark';
export type LightingPresetId = 'official' | 'dramatic' | 'warm' | 'cyber';

export interface LightingState {
  envIntensity: number;
  exposure: number;
  keyIntensity: number;
  keyAngle: number;
  keyElevation: number;
  fillIntensity: number;
  rimIntensity: number;
  colorTemp: number;
  envRotationDeg: number;
  focalLengthMm: number;
}

interface CameraPreset {
  position: THREE.Vector3;
  target: THREE.Vector3;
  phoneRotation?: THREE.Euler;
  phoneYOffset?: number;
}

/**
 * Converts Kelvin color temperature (3000K - 9000K) to a realistic RGB studio light color.
 */
function kelvinToColor(kelvin: number): THREE.Color {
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

/**
 * Creates a soft elliptical studio contact shadow texture directly beneath the phone.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.scale(1.0, 0.34);

  const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, size * 0.48);
  grad.addColorStop(0.0, 'rgba(18, 22, 28, 0.44)');
  grad.addColorStop(0.32, 'rgba(18, 22, 28, 0.24)');
  grad.addColorStop(0.68, 'rgba(18, 22, 28, 0.06)');
  grad.addColorStop(1.0, 'rgba(18, 22, 28, 0.0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.48, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a seamless 360-degree infinity photography cyclorama bowl so orbiting
 * to any angle (front, back, profile, bottom) always shows a clean, edge-free studio sweep.
 */
function createCycloramaGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  // Flat studio floor from center (r=0) out to r=24
  pts.push(new THREE.Vector2(0.01, 0));
  pts.push(new THREE.Vector2(24, 0));

  // Smooth quarter-circle infinity cove sweep curving gently upward (radius = 28)
  const coveR = 28;
  const steps = 28;
  for (let i = 1; i <= steps; i++) {
    const t = (i / steps) * (Math.PI / 2);
    const r = 24 + Math.sin(t) * coveR;
    const y = coveR - Math.cos(t) * coveR;
    pts.push(new THREE.Vector2(r, y));
  }

  // Tall seamless perimeter wall
  pts.push(new THREE.Vector2(24 + coveR, 68));

  const geo = new THREE.LatheGeometry(pts, 72);
  // Flip triangle winding so the inside of the studio cyclorama faces inward
  const idx = geo.index!;
  for (let i = 0; i < idx.count; i += 3) {
    const b = idx.getX(i + 1);
    const c = idx.getX(i + 2);
    idx.setX(i + 1, c);
    idx.setX(i + 2, b);
  }
  idx.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export class StudioScene {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly controls: OrbitControls;
  public readonly phone: VoidPhoneInstance;

  private readonly container: HTMLElement;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly fillLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly cycloramaMat: THREE.MeshStandardMaterial;
  private readonly shadowCatcherMat: THREE.ShadowMaterial;
  private readonly contactShadowMesh: THREE.Mesh;
  private readonly contactShadowMat: THREE.MeshBasicMaterial;
  private readonly studioFog: THREE.Fog;

  private readonly phoneStage: THREE.Group;
  private readonly baseOrbitDistance = 28.5;
  private currentZoom = 1.0;
  private onZoomChange?: (zoom: number) => void;

  // Smooth camera & stage transition state
  private animActive = false;
  private animProgress = 1;
  private readonly animDuration = 0.72;
  private readonly camStartPos = new THREE.Vector3();
  private readonly camEndPos = new THREE.Vector3();
  private readonly targetStart = new THREE.Vector3();
  private readonly targetEnd = new THREE.Vector3();
  private readonly phoneStartQuat = new THREE.Quaternion();
  private readonly phoneEndQuat = new THREE.Quaternion();
  private phoneStartY = 0;
  private phoneEndY = 0;

  private autoRotate = false;
  private clock = new THREE.Clock();
  private rafId = 0;

  public lightingState: LightingState = {
    envIntensity: 1.2,
    exposure: 1.05,
    keyIntensity: 2.4,
    keyAngle: 35,
    keyElevation: 42,
    fillIntensity: 1.25,
    rimIntensity: 1.9,
    colorTemp: 5600,
    envRotationDeg: 0,
    focalLengthMm: 50,
  };

  private readonly presets: Record<CameraViewId, CameraPreset> = {
    back: {
      position: new THREE.Vector3(0, 8.2, 28.5),
      target: new THREE.Vector3(0, 8.1, 0),
      phoneRotation: new THREE.Euler(0, 0, 0),
      phoneYOffset: 0,
    },
    back34: {
      position: new THREE.Vector3(-12.5, 9.2, 25.0),
      target: new THREE.Vector3(0, 8.1, 0),
      phoneRotation: new THREE.Euler(0, 0, 0),
      phoneYOffset: 0,
    },
    front34: {
      position: new THREE.Vector3(-12.2, 9.4, -24.8),
      target: new THREE.Vector3(0, 8.1, 0),
      phoneRotation: new THREE.Euler(0, 0, 0),
      phoneYOffset: 0,
    },
    side: {
      position: new THREE.Vector3(-27.5, 8.2, 1.8),
      target: new THREE.Vector3(0, 8.1, 0),
      phoneRotation: new THREE.Euler(0, 0, 0),
      phoneYOffset: 0,
    },
    bottom: {
      position: new THREE.Vector3(-8.5, 4.2, 24.5),
      target: new THREE.Vector3(0, 8.6, 0),
      phoneRotation: new THREE.Euler(-0.46, 0.24, 0.22),
      phoneYOffset: 2.4,
    },
    macroCamera: {
      position: new THREE.Vector3(-2.6, 13.8, 10.6),
      target: new THREE.Vector3(-1.52, 13.76, 0.45),
      phoneRotation: new THREE.Euler(0, 0, 0),
      phoneYOffset: 0,
    },
    macroLogo: {
      position: new THREE.Vector3(2.2, 8.3, 9.8),
      target: new THREE.Vector3(0, 8.26, 0.45),
      phoneRotation: new THREE.Euler(0, 0, 0),
      phoneYOffset: 0,
    },
  };

  constructor(container: HTMLElement, onZoomChange?: (zoom: number) => void) {
    this.container = container;
    this.onZoomChange = onZoomChange;

    // 1. WebGL Renderer with ACESFilmic Tone Mapping (Material #6 Spec)
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.lightingState.exposure;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // 2. Scene + HDRI Softbox Studio Environment
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#f4f6f8');
    this.studioFog = new THREE.Fog('#f4f6f8', 48, 115);
    this.scene.fog = this.studioFog;

    const envTexture = createStudioSoftboxEnvironment(this.renderer);
    this.scene.environment = envTexture;
    this.scene.environmentIntensity = 1.0;

    // 3. Camera (50mm full-frame equivalent photography lens)
    const aspect = container.clientWidth / Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(27, aspect, 0.2, 220);
    this.setFocalLength(this.lightingState.focalLengthMm);
    this.camera.position.copy(this.presets.back.position);

    // 4. OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(this.presets.back.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = true;
    this.controls.minDistance = 6.5;
    this.controls.maxDistance = 62;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.rotateSpeed = 0.72;
    this.controls.zoomSpeed = 0.9;
    this.controls.addEventListener('start', () => {
      this.animActive = false;
    });
    this.controls.addEventListener('change', () => {
      this.syncZoomFromCamera();
    });

    // 5. Seamless Photography Cyclorama Floor + Soft Shadow Catcher
    const cycGeo = createCycloramaGeometry();
    this.cycloramaMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#f5f7f9'),
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.25,
    });
    const cycMesh = new THREE.Mesh(cycGeo, this.cycloramaMat);
    cycMesh.receiveShadow = true;
    this.scene.add(cycMesh);

    // Dedicated soft shadow catcher overlay on floor
    const shadowPlaneGeo = new THREE.PlaneGeometry(46, 46);
    shadowPlaneGeo.rotateX(-Math.PI / 2);
    this.shadowCatcherMat = new THREE.ShadowMaterial({
      opacity: 0.16,
      color: new THREE.Color('#141920'),
    });
    const shadowCatcher = new THREE.Mesh(shadowPlaneGeo, this.shadowCatcherMat);
    shadowCatcher.position.y = 0.006;
    shadowCatcher.receiveShadow = true;
    this.scene.add(shadowCatcher);

    // Soft studio contact shadow directly under phone base
    const contactGeo = new THREE.PlaneGeometry(13.5, 13.5);
    contactGeo.rotateX(-Math.PI / 2);
    this.contactShadowMat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
    });
    this.contactShadowMesh = new THREE.Mesh(contactGeo, this.contactShadowMat);
    this.contactShadowMesh.position.y = 0.012;
    this.scene.add(this.contactShadowMesh);

    // 6. Photography Studio 3-Point Lighting Rig
    this.hemiLight = new THREE.HemisphereLight('#ffffff', '#d8dde3', 0.55);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight('#ffffff', this.lightingState.keyIntensity);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 4;
    this.keyLight.shadow.camera.far = 65;
    const sc = 15;
    this.keyLight.shadow.camera.left = -sc;
    this.keyLight.shadow.camera.right = sc;
    this.keyLight.shadow.camera.top = sc + 4;
    this.keyLight.shadow.camera.bottom = -sc + 4;
    this.keyLight.shadow.bias = -0.0003;
    this.keyLight.shadow.normalBias = 0.025;
    this.keyLight.shadow.radius = 4.5;
    this.keyLight.target.position.set(0, PHONE_DIMS.height / 2, 0);
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.fillLight = new THREE.DirectionalLight('#eef4ff', this.lightingState.fillIntensity);
    this.fillLight.position.set(-22, 11, 16);
    this.fillLight.target.position.set(0, PHONE_DIMS.height / 2, 0);
    this.scene.add(this.fillLight);
    this.scene.add(this.fillLight.target);

    this.rimLight = new THREE.DirectionalLight('#f7fbff', this.lightingState.rimIntensity);
    this.rimLight.position.set(-14, 18, -22);
    this.rimLight.target.position.set(0, PHONE_DIMS.height / 2, 0);
    this.scene.add(this.rimLight);
    this.scene.add(this.rimLight.target);

    // 7. VOID V2 3D Phone Model on Studio Stage
    this.phoneStage = new THREE.Group();
    this.phoneStage.name = 'PhoneStudioStage';
    this.phone = createVoidPhoneModel();
    this.phoneStage.add(this.phone.group);
    this.scene.add(this.phoneStage);

    this.applyLightingState();

    window.addEventListener('resize', this.handleResize);
    this.animate();
  }

  private handleResize = (): void => {
    const w = this.container.clientWidth;
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  /**
   * Updates all studio lights, HDRI envMapIntensity, ACESFilmic exposure, and Kelvin color temp.
   */
  public applyLightingState(partial?: Partial<LightingState>): void {
    if (partial) {
      Object.assign(this.lightingState, partial);
    }
    const s = this.lightingState;

    // HDRI Softbox intensity (Material #6 default 1.2)
    this.phone.materials.setEnvMapIntensity(s.envIntensity);
    this.renderer.toneMappingExposure = s.exposure;

    // Key light spherical orbit positioning
    const dist = 28;
    const az = THREE.MathUtils.degToRad(s.keyAngle);
    const el = THREE.MathUtils.degToRad(s.keyElevation);
    const centerY = PHONE_DIMS.height / 2;
    this.keyLight.position.set(
      Math.sin(az) * Math.cos(el) * dist,
      centerY + Math.sin(el) * dist,
      Math.cos(az) * Math.cos(el) * dist
    );
    this.keyLight.intensity = s.keyIntensity;

    // Fill light placed gracefully opposite the key light
    const fillAz = az - Math.PI * 0.62;
    this.fillLight.position.set(
      Math.sin(fillAz) * 24,
      centerY + 4.5,
      Math.cos(fillAz) * 24
    );
    this.fillLight.intensity = s.fillIntensity;

    // Rim light positioned opposite-back for crisp aluminum edge separation
    const rimAz = az + Math.PI * 0.92;
    this.rimLight.position.set(
      Math.sin(rimAz) * 24,
      centerY + 11,
      Math.cos(rimAz) * 24
    );
    this.rimLight.intensity = s.rimIntensity;

    // Kelvin temperature tint
    const baseTempCol = kelvinToColor(s.colorTemp);
    this.keyLight.color.copy(baseTempCol);
    // Fill light slightly cooler for professional photographic color contrast
    const fillCol = kelvinToColor(Math.min(9000, s.colorTemp + 650));
    this.fillLight.color.copy(fillCol);
    this.rimLight.color.copy(kelvinToColor(Math.min(9000, s.colorTemp + 400)));

    // Rotate HDRI Softbox reflections smoothly
    this.scene.environmentRotation.y = THREE.MathUtils.degToRad(s.envRotationDeg);

    // Optical focal length
    this.setFocalLength(s.focalLengthMm);
  }

  public setFocalLength(focalMm: number): void {
    this.lightingState.focalLengthMm = focalMm;
    // Standard 35mm full-frame sensor height = 24mm
    const vFovRad = 2 * Math.atan(24 / (2 * focalMm));
    this.camera.fov = THREE.MathUtils.radToDeg(vFovRad);
    this.camera.updateProjectionMatrix();
  }

  public setBackdrop(mode: BackdropMode): void {
    if (mode === 'white') {
      this.scene.background = new THREE.Color('#f5f7f9');
      this.studioFog.color.set('#f5f7f9');
      this.cycloramaMat.color.set('#f6f8fa');
      this.cycloramaMat.roughness = 0.92;
      this.shadowCatcherMat.opacity = 0.16;
      this.contactShadowMat.opacity = 0.78;
      this.hemiLight.groundColor.set('#dce1e8');
      this.hemiLight.intensity = 0.55;
    } else if (mode === 'neutral') {
      this.scene.background = new THREE.Color('#cdd2d9');
      this.studioFog.color.set('#cdd2d9');
      this.cycloramaMat.color.set('#cfd4db');
      this.cycloramaMat.roughness = 0.86;
      this.shadowCatcherMat.opacity = 0.24;
      this.contactShadowMat.opacity = 0.88;
      this.hemiLight.groundColor.set('#9ea5ae');
      this.hemiLight.intensity = 0.45;
    } else {
      this.scene.background = new THREE.Color('#101318');
      this.studioFog.color.set('#101318');
      this.cycloramaMat.color.set('#141820');
      this.cycloramaMat.roughness = 0.55;
      this.shadowCatcherMat.opacity = 0.48;
      this.contactShadowMat.opacity = 0.95;
      this.hemiLight.groundColor.set('#1a202a');
      this.hemiLight.intensity = 0.22;
    }
  }

  public applyLightingPreset(preset: LightingPresetId): LightingState {
    if (preset === 'official') {
      this.applyLightingState({
        envIntensity: 1.2,
        exposure: 1.05,
        keyIntensity: 2.4,
        keyAngle: 35,
        keyElevation: 42,
        fillIntensity: 1.25,
        rimIntensity: 1.9,
        colorTemp: 5600,
        envRotationDeg: 0,
      });
    } else if (preset === 'dramatic') {
      this.applyLightingState({
        envIntensity: 1.35,
        exposure: 0.96,
        keyIntensity: 3.4,
        keyAngle: -68,
        keyElevation: 32,
        fillIntensity: 0.4,
        rimIntensity: 3.8,
        colorTemp: 5900,
        envRotationDeg: 48,
      });
    } else if (preset === 'warm') {
      this.applyLightingState({
        envIntensity: 1.15,
        exposure: 1.06,
        keyIntensity: 2.8,
        keyAngle: 48,
        keyElevation: 36,
        fillIntensity: 1.1,
        rimIntensity: 2.1,
        colorTemp: 3900,
        envRotationDeg: 22,
      });
    } else {
      this.applyLightingState({
        envIntensity: 1.45,
        exposure: 1.02,
        keyIntensity: 2.6,
        keyAngle: -32,
        keyElevation: 48,
        fillIntensity: 1.4,
        rimIntensity: 3.1,
        colorTemp: 7600,
        envRotationDeg: 115,
      });
    }
    return { ...this.lightingState };
  }

  public setCameraPreset(viewId: CameraViewId): void {
    const preset = this.presets[viewId];
    this.camStartPos.copy(this.camera.position);
    this.camEndPos.copy(preset.position);
    this.targetStart.copy(this.controls.target);
    this.targetEnd.copy(preset.target);

    this.phoneStartQuat.copy(this.phone.group.quaternion);
    this.phoneEndQuat.setFromEuler(preset.phoneRotation ?? new THREE.Euler(0, 0, 0));
    this.phoneStartY = this.phone.group.position.y;
    this.phoneEndY = preset.phoneYOffset ?? 0;

    this.animProgress = 0;
    this.animActive = true;
  }

  public setZoom(zoomFactor: number): void {
    const clamped = THREE.MathUtils.clamp(zoomFactor, 0.5, 3.0);
    this.currentZoom = clamped;
    this.animActive = false;

    const dir = new THREE.Vector3().subVectors(this.camera.position, this.controls.target);
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1);
    dir.normalize();

    const targetDist = THREE.MathUtils.clamp(
      this.baseOrbitDistance / clamped,
      this.controls.minDistance,
      this.controls.maxDistance
    );
    this.camera.position.copy(this.controls.target).addScaledVector(dir, targetDist);
    this.controls.update();
  }

  public stepZoom(delta: number): number {
    const next = THREE.MathUtils.clamp(this.currentZoom + delta, 0.5, 3.0);
    this.setZoom(next);
    return this.currentZoom;
  }

  private syncZoomFromCamera(): void {
    const dist = this.camera.position.distanceTo(this.controls.target);
    const derived = THREE.MathUtils.clamp(this.baseOrbitDistance / Math.max(dist, 0.1), 0.5, 3.0);
    if (Math.abs(derived - this.currentZoom) > 0.005) {
      this.currentZoom = derived;
      this.onZoomChange?.(derived);
    }
  }

  public setAutoRotate(enabled: boolean): void {
    this.autoRotate = enabled;
  }

  public setAodEnabled(enabled: boolean): void {
    this.phone.materials.setAodEnabled(enabled);
  }

  public setPhoneColor(colorId: PhoneColorId): PhoneColorSpec {
    return this.phone.materials.setColorVariant(colorId);
  }

  public capturePhotoDataUrl(): string {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
  }

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);

    if (this.animActive) {
      this.animProgress = Math.min(1, this.animProgress + dt / this.animDuration);
      // Smooth cubic ease-out
      const t = 1 - Math.pow(1 - this.animProgress, 3);

      this.camera.position.lerpVectors(this.camStartPos, this.camEndPos, t);
      this.controls.target.lerpVectors(this.targetStart, this.targetEnd, t);
      this.phone.group.quaternion.slerpQuaternions(this.phoneStartQuat, this.phoneEndQuat, t);
      this.phone.group.position.y = THREE.MathUtils.lerp(this.phoneStartY, this.phoneEndY, t);

      // Soften contact shadow smoothly when phone elevates for bottom port inspection
      const liftFactor = THREE.MathUtils.clamp(1 - this.phone.group.position.y / 4.2, 0.25, 1);
      this.contactShadowMesh.scale.setScalar(1 + this.phone.group.position.y * 0.08);
      this.contactShadowMat.opacity = 0.78 * liftFactor;

      if (this.animProgress >= 1) {
        this.animActive = false;
      }
      this.syncZoomFromCamera();
    }

    if (this.autoRotate) {
      this.phoneStage.rotation.y += dt * 0.42;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
