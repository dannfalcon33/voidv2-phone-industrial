import * as THREE from 'three';

/**
 * Generates a high-dynamic-range procedural Softbox Photography Studio environment
 * via PMREMGenerator.
 *
 * Includes:
 * - Large overhead softbox diffuser canopy
 * - Left & right vertical strip softboxes with subtle color temperature contrast
 * - Dark studio negative-fill V-flats (essential for crisp mirror-chrome V reflections)
 * - Soft floor bounce card & rear studio cyclorama glow
 */
export function createStudioSoftboxEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#2a2d33');

  // Enclosing soft studio dome so metallic surfaces never sample pure black void
  const domeGeo = new THREE.SphereGeometry(40, 32, 24);
  const domeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#c8ced6'),
    side: THREE.BackSide,
  });
  envScene.add(new THREE.Mesh(domeGeo, domeMat));

  // Helper to place luminous softbox or dark negative-fill flag facing the origin
  const addStudioPanel = (
    w: number,
    h: number,
    pos: [number, number, number],
    colorHex: string,
    intensity: number
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({
      color: col,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };

  // 1. Overhead master softbox diffuser
  addStudioPanel(24, 18, [0, 22, 4], '#ffffff', 3.4);

  // 2. Hero Front-Left large softbox (creates crisp bright specular sweep across brushed aluminum)
  addStudioPanel(14, 24, [-18, 6, 16], '#fffcf7', 3.8);

  // 3. Secondary Front-Right fill softbox (cooler subtle sheen)
  addStudioPanel(12, 22, [19, 4, 15], '#eef5ff', 2.8);

  // 4. High Rear-Left & Rear-Right Rim Strip Softboxes (makes side chamfers and lenses gleam)
  addStudioPanel(7, 26, [-16, 8, -18], '#ffffff', 3.6);
  addStudioPanel(7, 26, [16, 8, -18], '#f2f7ff', 3.2);

  // 5. Crisp Front Horizon Strip Light (gives mirror-chrome V emblem its dramatic horizon split!)
  addStudioPanel(32, 3.8, [0, 3.5, 22], '#ffffff', 3.0);

  // 6. Negative-Fill Studio Flags (dark matte panels creating authentic high-contrast chrome reflections)
  addStudioPanel(9, 26, [-8, -1, 21], '#14171c', 1.0);
  addStudioPanel(7, 24, [11, -3, 20], '#1b1f26', 1.0);
  addStudioPanel(18, 8, [0, -10, 18], '#22262e', 1.0);
  addStudioPanel(12, 22, [-23, 0, -2], '#181c22', 1.0);
  addStudioPanel(12, 22, [23, 0, -2], '#1c2028', 1.0);

  // 7. Bright white studio floor bounce card
  addStudioPanel(38, 38, [0, -18, 0], '#dce1e8', 1.45);

  const renderTarget = pmrem.fromScene(envScene, 0.025);
  pmrem.dispose();

  return renderTarget.texture;
}
