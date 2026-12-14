import * as THREE from 'three';

/**
 * Deterministic pseudo-random generator for reproducible procedural textures.
 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Converts a grayscale heightmap canvas into a tangent-space NormalMap texture.
 */
function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  wrap = false
): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d')!;
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = w;
  normalCanvas.height = h;
  const dstCtx = normalCanvas.getContext('2d')!;
  const dstImg = dstCtx.createImageData(w, h);
  const dst = dstImg.data;

  const sample = (x: number, y: number): number => {
    const cx = wrap ? ((x % w) + w) % w : Math.max(0, Math.min(w - 1, x));
    const cy = wrap ? ((y % h) + h) % h : Math.max(0, Math.min(h - 1, y));
    return srcData[(cy * w + cx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;

      let nx = -dX;
      let ny = -dY;
      let nz = 1.0;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  dstCtx.putImageData(dstImg, 0, 0);
  const tex = new THREE.CanvasTexture(normalCanvas);
  if (wrap) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws the stylized geometric "VOID V2" wordmark using vector strokes/paths
 * so it matches the reference typography cleanly regardless of font loading.
 */
function drawVoidV2Wordmark(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  height: number,
  style: {
    fill: string | CanvasGradient;
    stroke?: string;
    strokeWidth?: number;
  }
): void {
  const h = height;
  const sw = h * 0.16; // stroke thickness
  const gap = h * 0.24;

  // Glyph widths
  const wV = h * 0.96;
  const wO = h * 1.04;
  const wI = sw * 1.15;
  const wD = h * 1.02;
  const wSpace = h * 0.55;
  const w2 = h * 0.98;

  const totalW = wV + gap + wO + gap + wI + gap + wD + wSpace + wV + gap + w2;
  let x = centerX - totalW / 2;
  const top = centerY - h / 2;
  const bot = centerY + h / 2;
  const mid = centerY;

  ctx.save();
  ctx.lineJoin = 'miter';
  ctx.lineCap = 'butt';

  const applyPaint = () => {
    ctx.fillStyle = style.fill;
    ctx.fill();
    if (style.stroke) {
      ctx.strokeStyle = style.stroke;
      ctx.lineWidth = style.strokeWidth ?? 1.5;
      ctx.stroke();
    }
  };

  const drawV = (gx: number) => {
    ctx.beginPath();
    ctx.moveTo(gx, top);
    ctx.lineTo(gx + sw * 1.25, top);
    ctx.lineTo(gx + wV / 2, bot - sw * 1.35);
    ctx.lineTo(gx + wV - sw * 1.25, top);
    ctx.lineTo(gx + wV, top);
    ctx.lineTo(gx + wV / 2 + sw * 0.55, bot);
    ctx.lineTo(gx + wV / 2 - sw * 0.55, bot);
    ctx.closePath();
    applyPaint();
  };

  // V
  drawV(x);
  x += wV + gap;

  // O (squircle / chamfered tech O)
  {
    const r = h * 0.24;
    ctx.beginPath();
    ctx.roundRect(x, top, wO, h, r);
    // Counter-clockwise inner hole
    const ix = x + sw * 1.15;
    const iy = top + sw * 1.05;
    const iw = wO - sw * 2.3;
    const ih = h - sw * 2.1;
    const ir = Math.max(2, r * 0.45);
    ctx.moveTo(ix + ir, iy);
    ctx.lineTo(ix, iy + ir);
    ctx.lineTo(ix, iy + ih - ir);
    ctx.lineTo(ix + ir, iy + ih);
    ctx.lineTo(ix + iw - ir, iy + ih);
    ctx.lineTo(ix + iw, iy + ih - ir);
    ctx.lineTo(ix + iw, iy + ir);
    ctx.lineTo(ix + iw - ir, iy);
    ctx.closePath();
    ctx.fillStyle = style.fill;
    ctx.fill('evenodd');
    if (style.stroke) {
      ctx.strokeStyle = style.stroke;
      ctx.lineWidth = style.strokeWidth ?? 1.5;
      ctx.stroke();
    }
  }
  x += wO + gap;

  // I
  {
    ctx.beginPath();
    ctx.rect(x, top, wI, h);
    applyPaint();
  }
  x += wI + gap;

  // D
  {
    const r = h * 0.38;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x + wD - r, top);
    ctx.quadraticCurveTo(x + wD, top, x + wD, top + r);
    ctx.lineTo(x + wD, bot - r);
    ctx.quadraticCurveTo(x + wD, bot, x + wD - r, bot);
    ctx.lineTo(x, bot);
    ctx.closePath();

    const ix = x + sw * 1.18;
    const iy = top + sw * 1.05;
    const iw = wD - sw * 2.35;
    const ih = h - sw * 2.1;
    const ir = r * 0.55;
    ctx.moveTo(ix, iy);
    ctx.lineTo(ix, iy + ih);
    ctx.lineTo(ix + iw - ir, iy + ih);
    ctx.quadraticCurveTo(ix + iw, iy + ih, ix + iw, iy + ih - ir);
    ctx.lineTo(ix + iw, iy + ir);
    ctx.quadraticCurveTo(ix + iw, iy, ix + iw - ir, iy);
    ctx.closePath();

    ctx.fillStyle = style.fill;
    ctx.fill('evenodd');
    if (style.stroke) {
      ctx.strokeStyle = style.stroke;
      ctx.lineWidth = style.strokeWidth ?? 1.5;
      ctx.stroke();
    }
  }
  x += wD + wSpace;

  // V (second)
  drawV(x);
  x += wV + gap;

  // 2 (crisp geometric tech 2)
  {
    const t = sw * 1.08;
    const r = h * 0.16;
    ctx.beginPath();
    ctx.moveTo(x + r, top);
    ctx.lineTo(x + w2 - r, top);
    ctx.quadraticCurveTo(x + w2, top, x + w2, top + r);
    ctx.lineTo(x + w2, mid - t * 0.25);
    ctx.quadraticCurveTo(x + w2, mid + t * 0.48, x + w2 - r, mid + t * 0.48);
    ctx.lineTo(x + t * 1.15, mid + t * 0.48);
    ctx.lineTo(x + t * 1.15, bot - t);
    ctx.lineTo(x + w2, bot - t);
    ctx.lineTo(x + w2, bot);
    ctx.lineTo(x, bot);
    ctx.lineTo(x, mid - t * 0.05);
    ctx.quadraticCurveTo(x, mid - t * 0.55, x + r, mid - t * 0.55);
    ctx.lineTo(x + w2 - t * 1.15, mid - t * 0.55);
    ctx.lineTo(x + w2 - t * 1.15, top + t);
    ctx.lineTo(x, top + t);
    ctx.lineTo(x, top + r);
    ctx.quadraticCurveTo(x, top, x + r, top);
    ctx.closePath();
    applyPaint();
  }

  ctx.restore();
}

/**
 * 1. Brushed Aluminum Normal + Roughness maps (for Chasis Aluminio Cepillado)
 */
export function createBrushedAluminumMaps(): {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const rand = mulberry32(4207);

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  // Base roughness multiplier near 0.95 so material.roughness=0.28 stays faithful
  rCtx.fillStyle = '#efefef';
  rCtx.fillRect(0, 0, size, size);

  // Fine vertical brushed aluminum micro-streaks (wrapping cleanly)
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 35 + rand() * 190;
    const lw = 0.5 + rand() * 1.3;
    const delta = Math.floor((rand() - 0.5) * 46);
    const v = Math.max(85, Math.min(170, 128 + delta));
    const rv = Math.max(205, Math.min(255, 236 - Math.floor(delta * 0.65)));

    hCtx.strokeStyle = `rgba(${v},${v},${v},0.42)`;
    hCtx.lineWidth = lw;
    hCtx.beginPath();
    hCtx.moveTo(x, y);
    hCtx.lineTo(x, y + len);
    hCtx.stroke();
    if (y + len > size) {
      hCtx.beginPath();
      hCtx.moveTo(x, y - size);
      hCtx.lineTo(x, y + len - size);
      hCtx.stroke();
    }

    rCtx.strokeStyle = `rgba(${rv},${rv},${rv},0.45)`;
    rCtx.lineWidth = lw;
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.lineTo(x, y + len);
    rCtx.stroke();
    if (y + len > size) {
      rCtx.beginPath();
      rCtx.moveTo(x, y - size);
      rCtx.lineTo(x, y + len - size);
      rCtx.stroke();
    }
  }

  // Subtle horizontal micro-polish variation
  for (let x = 0; x < size; x += 2) {
    const band = Math.floor(128 + (rand() - 0.5) * 18);
    hCtx.fillStyle = `rgba(${band},${band},${band},0.18)`;
    hCtx.fillRect(x, 0, 2, size);
  }

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 1.35, true);
  normalMap.repeat.set(2, 4);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 4);
  roughnessMap.anisotropy = 8;
  roughnessMap.needsUpdate = true;

  return { normalMap, roughnessMap };
}

/**
 * 2. Concentric CNC machined steel normal map for camera rings
 */
export function createRadialSteelNormalMap(): THREE.CanvasTexture {
  const size = 512;
  const cx = size / 2;
  const cy = size / 2;
  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const ctx = heightCanvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let r = 8; r < size * 0.49; r += 2) {
    const shade = 128 + Math.round(Math.sin(r * 1.45) * 26);
    ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  return heightCanvasToNormalTexture(heightCanvas, 0.9, false);
}

export type PhoneColorId = 'silver' | 'black' | 'blue' | 'gold';

interface BackPanelPalette {
  baseTop: string;
  baseMid: string;
  baseBot: string;
  colTop: string;
  colBot: string;
  stripeFill: string;
  rightPanelTint: string;
  lowerCenterTint: string;
  chinTop: string;
  chinMid: string;
  chinBot: string;
  grooveDark: string;
  grooveHighlight: string;
  chinSeamDark: string;
  chinSeamHighlight: string;
  glyphColor: string;
  logoStops: [string, string, string, string];
  logoStroke: string;
  logoShadow: string;
  taglineColor: string;
}

const BACK_PANEL_PALETTES: Record<PhoneColorId, BackPanelPalette> = {
  // 1. Plata (Exact match to phone-void-base.jpeg & phone-void-materials.jpeg)
  silver: {
    baseTop: '#f4f6f8',
    baseMid: '#ebeff2',
    baseBot: '#dce0e5',
    colTop: '#c8cdd3',
    colBot: '#bcc2c8',
    stripeFill: '#c9ced4',
    rightPanelTint: 'rgba(182, 188, 196, 0.24)',
    lowerCenterTint: 'rgba(190, 196, 204, 0.16)',
    chinTop: '#cfd4da',
    chinMid: '#d6dbe0',
    chinBot: '#c3c8ce',
    grooveDark: 'rgba(95, 102, 110, 0.52)',
    grooveHighlight: 'rgba(255, 255, 255, 0.65)',
    chinSeamDark: 'rgba(72, 78, 86, 0.78)',
    chinSeamHighlight: 'rgba(255, 255, 255, 0.75)',
    glyphColor: 'rgba(246, 249, 252, 0.82)',
    logoStops: ['#f7f9fb', '#dfe4e9', '#8d939a', '#626870'],
    logoStroke: 'rgba(62, 68, 74, 0.65)',
    logoShadow: 'rgba(55, 60, 66, 0.45)',
    taglineColor: '#3d4248',
  },
  // 2. Negro Obsidiana (2nd phone in phone-void-colors.jpeg)
  black: {
    baseTop: '#f0f2f5',
    baseMid: '#d8dce2',
    baseBot: '#bfc4cc',
    colTop: '#858a92',
    colBot: '#70757d',
    stripeFill: '#7d828a',
    rightPanelTint: 'rgba(65, 70, 78, 0.28)',
    lowerCenterTint: 'rgba(70, 75, 84, 0.22)',
    chinTop: '#c4c9d0',
    chinMid: '#cfd4dc',
    chinBot: '#aeb4bc',
    grooveDark: 'rgba(18, 20, 24, 0.82)',
    grooveHighlight: 'rgba(225, 232, 242, 0.34)',
    chinSeamDark: 'rgba(10, 12, 16, 0.92)',
    chinSeamHighlight: 'rgba(215, 222, 234, 0.38)',
    glyphColor: 'rgba(210, 218, 228, 0.55)',
    logoStops: ['#ffffff', '#dce2ea', '#9da4ae', '#707680'],
    logoStroke: 'rgba(22, 25, 30, 0.78)',
    logoShadow: 'rgba(0, 0, 0, 0.65)',
    taglineColor: '#a8b0bc',
  },
  // 3. Azul Cobalto (3rd phone in phone-void-colors.jpeg)
  blue: {
    baseTop: '#f2f7fc',
    baseMid: '#e2ecf6',
    baseBot: '#cedced',
    colTop: '#95b2d2',
    colBot: '#7f9ec2',
    stripeFill: '#8eadcf',
    rightPanelTint: 'rgba(75, 112, 152, 0.25)',
    lowerCenterTint: 'rgba(85, 122, 162, 0.18)',
    chinTop: '#c5d7ea',
    chinMid: '#d0e0f0',
    chinBot: '#b2c8e0',
    grooveDark: 'rgba(24, 52, 86, 0.68)',
    grooveHighlight: 'rgba(225, 242, 255, 0.52)',
    chinSeamDark: 'rgba(18, 42, 72, 0.85)',
    chinSeamHighlight: 'rgba(225, 242, 255, 0.60)',
    glyphColor: 'rgba(235, 246, 255, 0.78)',
    logoStops: ['#eef6ff', '#c8dcf2', '#6c8eb4', '#426184'],
    logoStroke: 'rgba(22, 46, 76, 0.72)',
    logoShadow: 'rgba(16, 36, 62, 0.52)',
    taglineColor: '#1f3b5c',
  },
  // 4. Oro Champán (4th phone in phone-void-colors.jpeg)
  gold: {
    baseTop: '#faf6ee',
    baseMid: '#f2eadc',
    baseBot: '#e4d8c3',
    colTop: '#c8b89a',
    colBot: '#baa786',
    stripeFill: '#c8b89b',
    rightPanelTint: 'rgba(168, 146, 108, 0.22)',
    lowerCenterTint: 'rgba(176, 154, 114, 0.16)',
    chinTop: '#dfd2ba',
    chinMid: '#e6dac4',
    chinBot: '#cfc0a4',
    grooveDark: 'rgba(108, 90, 56, 0.56)',
    grooveHighlight: 'rgba(255, 250, 238, 0.68)',
    chinSeamDark: 'rgba(86, 70, 42, 0.78)',
    chinSeamHighlight: 'rgba(255, 250, 238, 0.74)',
    glyphColor: 'rgba(255, 252, 244, 0.85)',
    logoStops: ['#fffcf5', '#efe2c6', '#a48d62', '#7a653e'],
    logoStroke: 'rgba(88, 72, 44, 0.62)',
    logoShadow: 'rgba(72, 58, 34, 0.42)',
    taglineColor: '#4c3e26',
  },
};

/**
 * Generates the albedo map for the technical back panel in any of the 4 official VOID V2 colors.
 */
export function createBackPanelAlbedoMap(colorId: PhoneColorId = 'silver'): THREE.CanvasTexture {
  const pal = BACK_PANEL_PALETTES[colorId];
  const W = 1024;
  const H = 2200;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = W;
  albedoCanvas.height = H;
  const ctx = albedoCanvas.getContext('2d')!;

  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  baseGrad.addColorStop(0, pal.baseTop);
  baseGrad.addColorStop(0.45, pal.baseMid);
  baseGrad.addColorStop(1, pal.baseBot);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  const px = (u: number) => u * W;
  const py = (v: number) => v * H;

  const stripeLeft = px(0.052);
  const stripeRight = px(0.295);
  const stripeTop = py(0.285);
  const stripeTransitionY = py(0.665);
  const chinSeamY = py(0.876);

  // Subtle vertical brushed sheen on dark/colored finishes (visible on Obsidian Black in phone-void-colors.jpeg)
  if (colorId !== 'silver') {
    const sheenRand = mulberry32(4109);
    for (let i = 0; i < 950; i++) {
      const bx = sheenRand() * W;
      const by = sheenRand() * chinSeamY;
      const blen = 90 + sheenRand() * 340;
      const alpha = colorId === 'black' ? 0.045 : 0.025;
      ctx.fillStyle = sheenRand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.fillRect(bx, by, 1.4, blen);
    }
  }

  // Solid satin-darker vertical column on lower left
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(stripeLeft, stripeTransitionY + px(0.085));
  ctx.lineTo(stripeRight, stripeTransitionY - px(0.16));
  ctx.lineTo(stripeRight, chinSeamY);
  ctx.lineTo(stripeLeft, chinSeamY);
  ctx.closePath();
  const colGrad = ctx.createLinearGradient(0, stripeTransitionY, 0, chinSeamY);
  colGrad.addColorStop(0, pal.colTop);
  colGrad.addColorStop(1, pal.colBot);
  ctx.fillStyle = colGrad;
  ctx.fill();
  ctx.restore();

  // 11 Diagonal Frosted Hatched Stripes on Left Column
  ctx.save();
  ctx.beginPath();
  ctx.rect(stripeLeft, stripeTop, stripeRight - stripeLeft, stripeTransitionY - stripeTop + px(0.07));
  ctx.clip();

  const stripePitch = py(0.033);
  const stripeThickness = py(0.0155);
  for (let sy = stripeTop - py(0.04); sy < stripeTransitionY + py(0.1); sy += stripePitch) {
    const dx = stripeRight - stripeLeft + 30;
    const dy = -dx * 0.96;
    ctx.beginPath();
    ctx.moveTo(stripeLeft - 15, sy);
    ctx.lineTo(stripeLeft - 15 + dx, sy + dy);
    ctx.lineTo(stripeLeft - 15 + dx, sy + dy + stripeThickness);
    ctx.lineTo(stripeLeft - 15, sy + stripeThickness);
    ctx.closePath();
    ctx.fillStyle = pal.stripeFill;
    ctx.fill();
  }
  ctx.restore();

  // Subtle right-side stepped armor panel shade
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(px(0.79), py(0.258));
  ctx.lineTo(px(0.955), py(0.258));
  ctx.lineTo(px(0.955), chinSeamY);
  ctx.lineTo(px(0.845), chinSeamY);
  ctx.lineTo(px(0.845), py(0.648));
  ctx.lineTo(px(0.718), py(0.585));
  ctx.lineTo(px(0.718), py(0.415));
  ctx.lineTo(px(0.79), py(0.378));
  ctx.closePath();
  ctx.fillStyle = pal.rightPanelTint;
  ctx.fill();
  ctx.restore();

  // Subtle lower-center panel tint
  ctx.fillStyle = pal.lowerCenterTint;
  ctx.fillRect(px(0.395), py(0.678), px(0.45), chinSeamY - py(0.678));

  // Lower Chin Nameplate Region
  const chinGrad = ctx.createLinearGradient(0, chinSeamY, 0, H);
  chinGrad.addColorStop(0, pal.chinTop);
  chinGrad.addColorStop(0.5, pal.chinMid);
  chinGrad.addColorStop(1, pal.chinBot);
  ctx.fillStyle = chinGrad;
  ctx.fillRect(0, chinSeamY, W, H - chinSeamY);

  const rand = mulberry32(9912);
  for (let i = 0; i < 650; i++) {
    const cy = chinSeamY + rand() * (H - chinSeamY);
    const a = 0.03 + rand() * 0.05;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(30,34,40,${a})`;
    ctx.fillRect(0, cy, W, 1.5);
  }

  // Engraved Tech Circuit & Panel Seam Lines
  const drawEngravedPath = (
    points: Array<[number, number]>,
    width = 2.6,
    depthDark = pal.grooveDark,
    highlight = pal.grooveHighlight
  ) => {
    const trace = (ox = 0, oy = 0) => {
      ctx.beginPath();
      points.forEach(([u, v], idx) => {
        const x = px(u) + ox;
        const y = py(v) + oy;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    ctx.save();
    ctx.strokeStyle = highlight;
    ctx.lineWidth = width;
    ctx.lineJoin = 'miter';
    trace(1.5, 1.5);

    ctx.strokeStyle = depthDark;
    ctx.lineWidth = width;
    trace(0, 0);
    ctx.restore();
  };

  drawEngravedPath([[0.655, 0.03], [0.655, 0.148], [0.665, 0.148]], 2.2);
  drawEngravedPath([[0.54, 0.198], [0.658, 0.198], [0.79, 0.258], [0.955, 0.258]], 2.6);
  drawEngravedPath([[0.045, 0.365], [0.395, 0.365]], 2.5);
  drawEngravedPath([[0.395, 0.285], [0.395, 0.678]], 2.5);
  drawEngravedPath([[0.79, 0.258], [0.79, 0.378], [0.718, 0.415], [0.718, 0.585], [0.845, 0.648], [0.845, 0.876]], 2.6);
  drawEngravedPath([[0.776, 0.378], [0.776, 0.368], [0.79, 0.368]], 2.0);
  drawEngravedPath([[0.892, 0.485], [0.892, 0.876]], 2.2);
  drawEngravedPath([[0.395, 0.678], [0.845, 0.678]], 2.6);
  drawEngravedPath([[0.662, 0.678], [0.662, 0.876]], 2.4);
  drawEngravedPath([[0.295, 0.755], [0.348, 0.755], [0.465, 0.876]], 2.4);
  drawEngravedPath([[0.845, 0.71], [0.955, 0.765]], 2.1);
  drawEngravedPath([[0.035, 0.876], [0.965, 0.876]], 4.2, pal.chinSeamDark, pal.chinSeamHighlight);

  // Micro-glyph `=.`
  ctx.save();
  ctx.fillStyle = pal.glyphColor;
  ctx.fillRect(px(0.273), py(0.826), px(0.032), py(0.0032));
  ctx.fillRect(px(0.273), py(0.833), px(0.028), py(0.0032));
  ctx.beginPath();
  ctx.arc(px(0.312), py(0.835), px(0.0055), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Bottom Branding: "VOID V2" & tagline
  const wordmarkY = py(0.916);
  const wordmarkH = py(0.0235);

  const logoGrad = ctx.createLinearGradient(px(0.30), wordmarkY - wordmarkH, px(0.70), wordmarkY + wordmarkH);
  logoGrad.addColorStop(0.0, pal.logoStops[0]);
  logoGrad.addColorStop(0.45, pal.logoStops[1]);
  logoGrad.addColorStop(0.58, pal.logoStops[2]);
  logoGrad.addColorStop(1.0, pal.logoStops[3]);

  drawVoidV2Wordmark(ctx, px(0.5) + 1.5, wordmarkY + 2, wordmarkH, {
    fill: pal.logoShadow,
  });
  drawVoidV2Wordmark(ctx, px(0.5), wordmarkY, wordmarkH, {
    fill: logoGrad,
    stroke: pal.logoStroke,
    strokeWidth: 1.6,
  });

  ctx.save();
  ctx.font = `600 ${Math.round(py(0.0072))}px "Inter", "Segoe UI", Arial, sans-serif`;
  ctx.fillStyle = pal.taglineColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tagline = 'DESIGNED BY VOID • HIGH-PERFORMANCE 5G';
  const chars = tagline.split('');
  const spacing = 1.6;
  const totalTextW =
    chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) + spacing * (chars.length - 1);
  let tx = px(0.5) - totalTextW / 2;
  for (const ch of chars) {
    const cw = ctx.measureText(ch).width;
    ctx.fillText(ch, tx + cw / 2, py(0.941));
    tx += cw + spacing;
  }
  ctx.restore();

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  map.needsUpdate = true;
  return map;
}

/**
 * 3. Technical Back Panel Albedo, Normal & Roughness Maps
 * Faithfully reproduces every line, stripe, panel block, micro-glyph, and VOID V2 branding
 * from phone-void-base.jpeg, phone-void-materials.jpeg, and phone-void-colors.jpeg.
 */
export function createBackPanelTextures(colorId: PhoneColorId = 'silver'): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const W = 1024;
  const H = 2200;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = W;
  heightCanvas.height = H;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const rCtx = roughCanvas.getContext('2d')!;

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, W, H);

  rCtx.fillStyle = '#dcdcdc';
  rCtx.fillRect(0, 0, W, H);

  const px = (u: number) => u * W;
  const py = (v: number) => v * H;

  const stripeLeft = px(0.052);
  const stripeRight = px(0.295);
  const stripeTop = py(0.285);
  const stripeTransitionY = py(0.665);
  const chinSeamY = py(0.876);

  // Lower-left frosted satin column roughness
  rCtx.save();
  rCtx.beginPath();
  rCtx.moveTo(stripeLeft, stripeTransitionY + px(0.085));
  rCtx.lineTo(stripeRight, stripeTransitionY - px(0.16));
  rCtx.lineTo(stripeRight, chinSeamY);
  rCtx.lineTo(stripeLeft, chinSeamY);
  rCtx.closePath();
  rCtx.fillStyle = '#f8f8f8';
  rCtx.fill();
  rCtx.restore();

  // 11 Diagonal Frosted Hatched Stripes height + roughness
  rCtx.save();
  rCtx.beginPath();
  rCtx.rect(stripeLeft, stripeTop, stripeRight - stripeLeft, stripeTransitionY - stripeTop + px(0.07));
  rCtx.clip();

  hCtx.save();
  hCtx.beginPath();
  hCtx.rect(stripeLeft, stripeTop, stripeRight - stripeLeft, stripeTransitionY - stripeTop + px(0.07));
  hCtx.clip();

  const stripePitch = py(0.033);
  const stripeThickness = py(0.0155);
  for (let sy = stripeTop - py(0.04); sy < stripeTransitionY + py(0.1); sy += stripePitch) {
    const dx = stripeRight - stripeLeft + 30;
    const dy = -dx * 0.96;

    const drawBand = (target: CanvasRenderingContext2D, fill: string) => {
      target.beginPath();
      target.moveTo(stripeLeft - 15, sy);
      target.lineTo(stripeLeft - 15 + dx, sy + dy);
      target.lineTo(stripeLeft - 15 + dx, sy + dy + stripeThickness);
      target.lineTo(stripeLeft - 15, sy + stripeThickness);
      target.closePath();
      target.fillStyle = fill;
      target.fill();
    };

    drawBand(rCtx, '#ffffff');
    drawBand(hCtx, '#787878');
  }

  rCtx.restore();
  hCtx.restore();

  // Chin plate brushed roughness
  rCtx.fillStyle = '#f2f2f2';
  rCtx.fillRect(0, chinSeamY, W, H - chinSeamY);

  // Engraved Seam Grooves in Heightmap
  const drawHeightPath = (
    points: Array<[number, number]>,
    width = 2.6,
    heightShade = '#484848'
  ) => {
    hCtx.save();
    hCtx.strokeStyle = heightShade;
    hCtx.lineWidth = width * 1.3;
    hCtx.lineJoin = 'miter';
    hCtx.beginPath();
    points.forEach(([u, v], idx) => {
      const x = px(u);
      const y = py(v);
      if (idx === 0) hCtx.moveTo(x, y);
      else hCtx.lineTo(x, y);
    });
    hCtx.stroke();
    hCtx.restore();
  };

  drawHeightPath([[0.655, 0.03], [0.655, 0.148], [0.665, 0.148]], 2.2);
  drawHeightPath([[0.54, 0.198], [0.658, 0.198], [0.79, 0.258], [0.955, 0.258]], 2.6);
  drawHeightPath([[0.045, 0.365], [0.395, 0.365]], 2.5);
  drawHeightPath([[0.395, 0.285], [0.395, 0.678]], 2.5);
  drawHeightPath([[0.79, 0.258], [0.79, 0.378], [0.718, 0.415], [0.718, 0.585], [0.845, 0.648], [0.845, 0.876]], 2.6);
  drawHeightPath([[0.776, 0.378], [0.776, 0.368], [0.79, 0.368]], 2.0);
  drawHeightPath([[0.892, 0.485], [0.892, 0.876]], 2.2);
  drawHeightPath([[0.395, 0.678], [0.845, 0.678]], 2.6);
  drawHeightPath([[0.662, 0.678], [0.662, 0.876]], 2.4);
  drawHeightPath([[0.295, 0.755], [0.348, 0.755], [0.465, 0.876]], 2.4);
  drawHeightPath([[0.845, 0.71], [0.955, 0.765]], 2.1);
  drawHeightPath([[0.035, 0.876], [0.965, 0.876]], 4.2, '#282828');

  // Emboss VOID V2 wordmark into heightmap
  drawVoidV2Wordmark(hCtx, px(0.5), py(0.916), py(0.0235), {
    fill: '#b8b8b8',
  });

  const map = createBackPanelAlbedoMap(colorId);

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 2.1, false);
  normalMap.anisotropy = 16;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 16;
  roughnessMap.needsUpdate = true;

  return { map, normalMap, roughnessMap };
}

/**
 * 4. Front OLED Display Texture (Always-On Display matching phone-void-faces.jpeg View 2)
 */
export function createFrontScreenTextures(): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const W = 1024;
  const H = 2200;

  const mapCanvas = document.createElement('canvas');
  mapCanvas.width = W;
  mapCanvas.height = H;
  const ctx = mapCanvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = W;
  emCanvas.height = H;
  const eCtx = emCanvas.getContext('2d')!;

  // Deep obsidian OLED screen with ultra-subtle top-left sheen
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0a0c0f');
  bg.addColorStop(0.5, '#050608');
  bg.addColorStop(1, '#08090c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, W, H);

  const drawAOD = (target: CanvasRenderingContext2D, brightness: number) => {
    const alphaMain = brightness;
    const alphaSub = brightness * 0.72;
    const centerY = H * 0.255;

    // Subtle HUD ticks matching phone-void-faces.jpeg View 2
    target.save();
    target.fillStyle = `rgba(185, 195, 208, ${alphaSub * 0.65})`;
    target.fillRect(W * 0.20, H * 0.208, W * 0.018, 3);
    target.fillRect(W * 0.78, H * 0.308, W * 0.018, 3);

    target.font = '600 18px "Inter", "Segoe UI", Arial, sans-serif';
    target.textAlign = 'right';
    target.fillStyle = `rgba(185, 195, 208, ${alphaSub * 0.6})`;
    target.fillText('OUT •', W * 0.80, H * 0.212);
    target.restore();

    // VOID V2 AOD Wordmark
    const wmGrad = target.createLinearGradient(W * 0.22, centerY - 25, W * 0.78, centerY + 25);
    wmGrad.addColorStop(0, `rgba(218, 224, 232, ${alphaMain})`);
    wmGrad.addColorStop(0.55, `rgba(175, 183, 194, ${alphaMain * 0.9})`);
    wmGrad.addColorStop(1, `rgba(140, 148, 160, ${alphaMain * 0.85})`);
    drawVoidV2Wordmark(target, W * 0.5, centerY, H * 0.025, {
      fill: wmGrad,
    });

    // Subtext
    target.save();
    target.font = '500 20px "Inter", "Segoe UI", Arial, sans-serif';
    target.fillStyle = `rgba(165, 174, 186, ${alphaSub})`;
    target.textAlign = 'center';
    target.textBaseline = 'middle';
    target.fillText('DESIGNED BY VOID • HIGH-PERFORMANCE 5G', W * 0.5, H * 0.285);
    target.restore();
  };

  drawAOD(ctx, 0.92);
  drawAOD(eCtx, 0.82);

  const map = new THREE.CanvasTexture(mapCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  map.needsUpdate = true;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 16;
  emissiveMap.needsUpdate = true;

  return { map, emissiveMap };
}

/**
 * 5. Quad-LED Flash Fresnel Diffuser Texture
 */
export function createFlashTextures(): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
} {
  const size = 256;
  const cx = size / 2;
  const cy = size / 2;

  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const hc = document.createElement('canvas');
  hc.width = size;
  hc.height = size;
  const hCtx = hc.getContext('2d')!;

  // Warm-white / pearl quad-LED background
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.48);
  g.addColorStop(0, '#fff9ec');
  g.addColorStop(0.5, '#f2e8d4');
  g.addColorStop(0.82, '#d8d2c5');
  g.addColorStop(1, '#9a9b9e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  // Subtle 4 warm/cool LED emitter pads underneath Fresnel optics
  const offsets = [
    [-26, -26, '#fff6df'],
    [26, -26, '#f6eedb'],
    [-26, 26, '#f4ebd4'],
    [26, 26, '#fff5dc'],
  ] as const;
  for (const [ox, oy, col] of offsets) {
    const lg = ctx.createRadialGradient(cx + ox, cy + oy, 2, cx + ox, cy + oy, 36);
    lg.addColorStop(0, col);
    lg.addColorStop(1, 'rgba(230,220,200,0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(cx + ox, cy + oy, 36, 0, Math.PI * 2);
    ctx.fill();
  }

  // Concentric Fresnel diffuser rings + fine radial facets
  for (let r = 10; r < size * 0.46; r += 9) {
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    hCtx.strokeStyle = '#c8c8c8';
    hCtx.lineWidth = 3;
    hCtx.beginPath();
    hCtx.arc(cx, cy, r, 0, Math.PI * 2);
    hCtx.stroke();
  }

  for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) {
    hCtx.strokeStyle = 'rgba(180,180,180,0.45)';
    hCtx.lineWidth = 1.5;
    hCtx.beginPath();
    hCtx.moveTo(cx, cy);
    hCtx.lineTo(cx + Math.cos(a) * size * 0.48, cy + Math.sin(a) * size * 0.48);
    hCtx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const normalMap = heightCanvasToNormalTexture(hc, 2.2, false);
  return { map, normalMap };
}

/**
 * 6. Diamond-Knurled Action Button Normal Map (seen in phone-void-faces.jpeg Views 2, 3, 4)
 */
export function createKnurlNormalMap(): THREE.CanvasTexture {
  const size = 256;
  const hc = document.createElement('canvas');
  hc.width = size;
  hc.height = size;
  const ctx = hc.getContext('2d')!;

  ctx.fillStyle = '#505050';
  ctx.fillRect(0, 0, size, size);

  const step = 16;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const cx = x + step / 2;
      const cy = y + step / 2;
      const g = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, step * 0.65);
      g.addColorStop(0, '#f5f5f5');
      g.addColorStop(0.55, '#a8a8a8');
      g.addColorStop(1, '#303030');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(x + step, cy);
      ctx.lineTo(cx, y + step);
      ctx.lineTo(x, cy);
      ctx.closePath();
      ctx.fill();
    }
  }

  const normalMap = heightCanvasToNormalTexture(hc, 3.0, true);
  normalMap.repeat.set(1.2, 2.6);
  return normalMap;
}
