import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createVoidPhoneModel } from '../phone/VoidPhoneModel';
import { type PhoneColorId } from '../phone/PhoneMaterials';
import { createStudioSoftboxEnvironment } from '../studio/StudioEnvironment';
import {
  ACT_SNAP_POINTS,
  CENTER_Y,
  LIGHTING_PROFILES,
  STAGE_PRESETS,
  STUDIO_50MM_FOV,
  STUDIO_LIGHT_RIG,
  type ViewportTier,
} from '../animation/choreographyConfig';
import { bindCameraChoreography } from '../animation/cameraChoreography';
import { bindPhoneChoreography } from '../animation/phoneChoreography';
import {
  bindLightingChoreography,
  playHeroPhoneEntrance,
} from '../animation/lightingChoreography';
import { bindAtmosphereChoreography } from '../animation/atmosphereChoreography';

gsap.registerPlugin(ScrollTrigger);

export interface PhoneExperienceProps {
  selectedColor: PhoneColorId;
  isSceneReady: boolean;
  dragRotYTargetRef: MutableRefObject<number>;
  /** Exposed container ref for future GSAP crossfade (e.g. exploded-view video section) */
  canvasWrapperRef: MutableRefObject<HTMLDivElement | null>;
  onSceneReady: () => void;
}

interface VoidStudioStageProps {
  selectedColor: PhoneColorId;
  isSceneReady: boolean;
  dragRotYTargetRef: MutableRefObject<number>;
  onSceneReady: () => void;
}

function VoidStudioStage({
  selectedColor,
  isSceneReady,
  dragRotYTargetRef,
  onSceneReady,
}: VoidStudioStageProps) {
  const { gl, scene, camera } = useThree();

  // Instantiate procedural VOID V2 phone model ONCE (Preservation Rule #1)
  const phone = useMemo(() => createVoidPhoneModel(), []);

  // Explicit directional light target centered on phone
  const lightTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0, CENTER_Y, 0);
    return obj;
  }, []);

  // Mutable Three.js refs — zero React state updates during scroll
  const phoneGroupRef = useRef<THREE.Group>(null);
  const introGroupRef = useRef<THREE.Group>(null);
  const dragGroupRef = useRef<THREE.Group>(null);
  const levitationGroupRef = useRef<THREE.Group>(null);

  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  const lookAtTargetRef = useRef(
    new THREE.Vector3(
      STAGE_PRESETS.desktop.hero.camera.lookAt.x,
      STAGE_PRESETS.desktop.hero.camera.lookAt.y,
      STAGE_PRESETS.desktop.hero.camera.lookAt.z
    )
  );
  const exposureRef = useRef({ value: LIGHTING_PROFILES.HERO.exposure });
  const envRotRef = useRef({ y: LIGHTING_PROFILES.HERO.envRotY });
  const levitationAmpRef = useRef({ value: STAGE_PRESETS.desktop.hero.phone.levitationAmp });
  const dragRotYCurrentRef = useRef(0);
  const isConfiguratorActiveRef = useRef(false);
  const readyFiredRef = useRef(false);

  // Transparent background + exact procedural HDRI Softbox environment
  useEffect(() => {
    scene.background = null;
    const envTexture = createStudioSoftboxEnvironment(gl);
    scene.environment = envTexture;
    scene.environmentIntensity = 1.0;
    phone.materials.setEnvMapIntensity(1.2);

    return () => {
      scene.environment = null;
      envTexture.dispose();
    };
  }, [gl, scene, phone]);

  // Attach explicit directional light targets matching StudioScene.ts
  useEffect(() => {
    if (keyLightRef.current) keyLightRef.current.target = lightTarget;
    if (fillLightRef.current) fillLightRef.current.target = lightTarget;
    if (rimLightRef.current) rimLightRef.current.target = lightTarget;
  }, [lightTarget]);

  // Real PBR colorway updates via PhoneMaterials.ts without rebuilding geometry
  useEffect(() => {
    phone.materials.setColorVariant(selectedColor);
  }, [phone, selectedColor]);

  // Single Master GSAP ScrollTrigger Choreography with 3 responsive tiers + Step 4 Hero phone entrance
  useEffect(() => {
    const phoneGroup = phoneGroupRef.current;
    const introGroup = introGroupRef.current;
    const keyLight = keyLightRef.current;
    const fillLight = fillLightRef.current;
    const rimLight = rimLightRef.current;
    if (!phoneGroup || !introGroup || !keyLight || !fillLight || !rimLight) return;

    const mm = gsap.matchMedia();
    let heroIntroTl: gsap.core.Timeline | null = null;

    const mountTierChoreography = (tier: ViewportTier, reducedMotion: boolean) => {
      const preset = STAGE_PRESETS[tier];

      // Track Configurator entry for smooth drag reset when scrolling backwards
      ScrollTrigger.create({
        trigger: '#section-configurator',
        start: 'top 60%',
        onEnter: () => {
          isConfiguratorActiveRef.current = true;
        },
        onLeaveBack: () => {
          isConfiguratorActiveRef.current = false;
        },
      });

      // Single master timeline: 1-scroll snap enabled on desktop only; free smooth scroll on responsive
      const enableSnap = tier === 'desktop' && !reducedMotion;
      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#scroll-narrative',
          start: 'top top',
          end: 'bottom bottom',
          scrub: reducedMotion ? 0.2 : tier === 'desktop' ? 0.85 : 0.65,
          snap: enableSnap
            ? {
                snapTo: [...ACT_SNAP_POINTS],
                duration: { min: 0.24, max: 0.52 },
                delay: 0.08,
                ease: 'power2.inOut',
                inertia: false,
              }
            : undefined,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (heroIntroTl && self.progress > 0.004) {
              heroIntroTl.progress(1).kill();
              heroIntroTl = null;
            }
          },
        },
      });

      bindCameraChoreography(
        masterTl,
        { camera, lookAt: lookAtTargetRef.current },
        preset
      );

      bindPhoneChoreography(
        masterTl,
        { phoneGroup, levitationAmp: levitationAmpRef.current },
        preset,
        reducedMotion
      );

      const lightTargets = {
        keyLight,
        fillLight,
        rimLight,
        exposure: exposureRef.current,
        envRot: envRotRef.current,
      };
      bindLightingChoreography(masterTl, lightTargets);
      bindAtmosphereChoreography(masterTl);

      // Step 4 Hero phone entrance: glides right -> left spinning into position once ready
      if (isSceneReady) {
        heroIntroTl = playHeroPhoneEntrance(
          introGroup,
          lightTargets,
          tier === 'mobile',
          reducedMotion
        );
      } else if (!reducedMotion && window.scrollY < 40) {
        introGroup.position.set(tier === 'mobile' ? 20 : 28, 0, 0);
        introGroup.rotation.set(0, Math.PI * 1.75, -0.08);
        introGroup.scale.setScalar(0.9);
      }
    };

    mm.add(
      {
        isDesktop: '(min-width: 1024px)',
        isTablet: '(min-width: 768px) and (max-width: 1023px)',
        isMobile: '(max-width: 767px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const cond = context.conditions;
        const tier: ViewportTier = cond?.isDesktop
          ? 'desktop'
          : cond?.isTablet
            ? 'tablet'
            : 'mobile';
        mountTierChoreography(tier, Boolean(cond?.reduceMotion));
      }
    );

    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(raf);
      heroIntroTl?.kill();
      mm.revert();
    };
  }, [camera, isSceneReady]);

  // Optimized 60fps loop: subtle levitation, damped horizontal drag, dynamic exposure,
  // HDRI rotation sweeps, and live camera.lookAt
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // 1. Restrained levitation isolated on dedicated child group (zero when reduced-motion)
    if (levitationGroupRef.current) {
      const amp = levitationAmpRef.current.value;
      if (amp > 0.001) {
        levitationGroupRef.current.position.y = Math.sin(t * 1.05) * 0.18 * amp;
        levitationGroupRef.current.rotation.z = Math.sin(t * 0.65) * 0.01 * amp;
        levitationGroupRef.current.rotation.x = Math.cos(t * 0.78) * 0.007 * amp;
      } else {
        levitationGroupRef.current.position.y = 0;
        levitationGroupRef.current.rotation.set(0, 0, 0);
      }
    }

    // 2. Smooth horizontal drag turntable in Act 06 (auto-centers cleanly when scrolling back up)
    if (!isConfiguratorActiveRef.current && Math.abs(dragRotYTargetRef.current) > 0.0005) {
      dragRotYTargetRef.current = THREE.MathUtils.lerp(
        dragRotYTargetRef.current,
        0,
        1 - Math.exp(-5.5 * dt)
      );
    }
    dragRotYCurrentRef.current = THREE.MathUtils.lerp(
      dragRotYCurrentRef.current,
      dragRotYTargetRef.current,
      1 - Math.exp(-9.0 * dt)
    );
    if (dragGroupRef.current) {
      dragGroupRef.current.rotation.y = dragRotYCurrentRef.current;
    }

    // 3. Apply GSAP-driven toneMappingExposure & HDRI reflection sweeps directly
    gl.toneMappingExposure = exposureRef.current.value;
    scene.environmentRotation.y = envRotRef.current.y;

    // 4. Maintain cinematic camera lookAt framing
    camera.lookAt(lookAtTargetRef.current);

    // 5. Signal first compiled WebGL frame ready to dismiss Preloader quickly
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      onSceneReady();
    }
  });

  return (
    <>
      <primitive object={lightTarget} />

      {/* Three-Point Studio Lighting Rig (replicated from StudioScene.ts) */}
      <hemisphereLight args={['#ffffff', '#1b212e', 0.42]} />

      <directionalLight
        ref={keyLightRef}
        position={STUDIO_LIGHT_RIG.keyPos}
        color={STUDIO_LIGHT_RIG.keyColor}
        intensity={LIGHTING_PROFILES.HERO.keyIntensity}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={4}
        shadow-camera-far={65}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={19}
        shadow-camera-bottom={-11}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
      />

      <directionalLight
        ref={fillLightRef}
        position={STUDIO_LIGHT_RIG.fillPos}
        color={STUDIO_LIGHT_RIG.fillColor}
        intensity={LIGHTING_PROFILES.HERO.fillIntensity}
      />

      <directionalLight
        ref={rimLightRef}
        position={STUDIO_LIGHT_RIG.rimPos}
        color={STUDIO_LIGHT_RIG.rimColor}
        intensity={LIGHTING_PROFILES.HERO.rimIntensity}
      />

      {/* 4-Layer Nested Hierarchy: GSAP Scroll -> Hero Intro Spin -> Drag Turntable -> Levitation -> Original VOID V2 */}
      <group ref={phoneGroupRef} name="GsapPhoneStage">
        <group ref={introGroupRef} name="HeroIntroEntranceStage">
          <group ref={dragGroupRef} name="InteractiveDragStage">
            <group ref={levitationGroupRef} name="LevitationStage">
              <primitive object={phone.group} />
            </group>
          </group>
        </group>
      </group>
    </>
  );
}

export function PhoneExperience({
  selectedColor,
  isSceneReady,
  dragRotYTargetRef,
  canvasWrapperRef,
  onSceneReady,
}: PhoneExperienceProps) {
  return (
    <div
      ref={canvasWrapperRef}
      className="canvas-backdrop"
      data-canvas-layer="3d"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.75]}
        shadows="percentage"
        camera={{
          fov: STUDIO_50MM_FOV,
          near: 0.2,
          far: 220,
          position: [
            STAGE_PRESETS.desktop.hero.camera.position.x,
            STAGE_PRESETS.desktop.hero.camera.position.y,
            STAGE_PRESETS.desktop.hero.camera.position.z,
          ],
        }}
        gl={{
          antialias: true,
          alpha: true,
          preserveDrawingBuffer: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: LIGHTING_PROFILES.HERO.exposure,
        }}
        onCreated={({ gl, scene }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.domElement.dataset.protected = 'true';
          scene.background = null;
        }}
      >
        <VoidStudioStage
          selectedColor={selectedColor}
          isSceneReady={isSceneReady}
          dragRotYTargetRef={dragRotYTargetRef}
          onSceneReady={onSceneReady}
        />
      </Canvas>
    </div>
  );
}
