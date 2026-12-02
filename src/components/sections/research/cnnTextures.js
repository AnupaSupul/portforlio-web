import * as THREE from 'three';

/**
 * Seeded deterministic PRNG for reproducible scientific textures across renders.
 */
const mulberry32 = (seed) => {
  let a = seed;
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/**
 * Stage 01: Realistic botanical Brown Spot Rice Leaf (Helminthosporium oryzae) macro specimen texture.
 * Renders diagonal Oryza sativa leaf blade with parallel venation and characteristic dark-brown
 * necrotic spots surrounded by yellow chlorotic halos.
 */
export const createRiceLeafTexture = () => {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Deep organic dark-olive foliage backdrop
  const bg = ctx.createRadialGradient(size * 0.48, size * 0.52, 60, size * 0.5, size * 0.5, size * 0.72);
  bg.addColorStop(0, '#1f2e0d');
  bg.addColorStop(0.55, '#101906');
  bg.addColorStop(1, '#060903');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Out-of-focus secondary background blades for depth
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.translate(size * 0.25, size * 0.25);
  ctx.rotate(0.75);
  ctx.fillStyle = '#2d4512';
  ctx.beginPath();
  ctx.ellipse(0, 0, 120, 620, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Primary diagonal Rice Leaf blade (Oryza sativa)
  ctx.save();
  ctx.translate(size * 0.5, size * 0.5);
  ctx.rotate(Math.PI / 4.2);

  // Leaf silhouette path (slender lanceolate monocot blade)
  ctx.beginPath();
  ctx.moveTo(0, -680);
  ctx.bezierCurveTo(185, -340, 210, 160, 110, 680);
  ctx.lineTo(-110, 680);
  ctx.bezierCurveTo(-210, 160, -185, -340, 0, -680);
  ctx.closePath();
  ctx.clip();

  // Chlorophyll green-to-amber mottled gradient along leaf
  const leafGrad = ctx.createLinearGradient(-190, -400, 190, 400);
  leafGrad.addColorStop(0, '#4f7a1d');
  leafGrad.addColorStop(0.38, '#6e9c28');
  leafGrad.addColorStop(0.72, '#86ab2f');
  leafGrad.addColorStop(1, '#58781b');
  ctx.fillStyle = leafGrad;
  ctx.fillRect(-260, -720, 520, 1440);

  // Longitudinal parallel veins typical of Poaceae / Rice leaves
  for (let vx = -195; vx <= 195; vx += 14) {
    ctx.strokeStyle = vx === 0 ? 'rgba(218, 240, 165, 0.72)' : 'rgba(40, 68, 12, 0.28)';
    ctx.lineWidth = vx === 0 ? 7 : 2;
    ctx.beginPath();
    ctx.moveTo(vx * 0.55, -700);
    ctx.quadraticCurveTo(vx * 1.06, 0, vx * 0.75, 700);
    ctx.stroke();
  }

  // Soft chlorotic yellowing stress areas
  const rand = mulberry32(4219);
  for (let i = 0; i < 14; i++) {
    const lx = (rand() - 0.5) * 290;
    const ly = (rand() - 0.5) * 980;
    const lr = 48 + rand() * 75;
    const yGrad = ctx.createRadialGradient(lx, ly, 4, lx, ly, lr);
    yGrad.addColorStop(0, 'rgba(196, 184, 52, 0.42)');
    yGrad.addColorStop(1, 'rgba(130, 160, 40, 0)');
    ctx.fillStyle = yGrad;
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Characteristic Helminthosporium oryzae (Brown Spot) oval necrotic lesions with yellow halos
  const lesions = [
    [-68, -260, 28, 48, 0.12],
    [52, -210, 22, 42, -0.08],
    [-28, -115, 34, 60, 0.05],
    [82, -70, 26, 46, 0.14],
    [-85, 32, 30, 52, -0.1],
    [34, 18, 38, 66, 0.04],
    [-18, 155, 25, 44, -0.05],
    [76, 145, 32, 54, 0.08],
    [-64, 265, 29, 48, 0.07],
    [26, 295, 22, 38, -0.12],
    [98, -155, 16, 28, 0.02],
    [-108, -95, 18, 32, -0.06],
    [45, -335, 19, 34, 0.08],
    [-45, 385, 21, 36, -0.04],
  ];

  lesions.forEach(([x, y, rx, ry, rot]) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    // Outer chlorotic yellow-orange halo
    const halo = ctx.createRadialGradient(0, 0, rx * 0.35, 0, 0, ry * 1.42);
    halo.addColorStop(0, 'rgba(222, 166, 44, 0.85)');
    halo.addColorStop(0.55, 'rgba(182, 134, 28, 0.45)');
    halo.addColorStop(1, 'rgba(110, 140, 30, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 1.5, ry * 1.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Inner dark reddish-brown fungal lesion
    const spot = ctx.createRadialGradient(0, -ry * 0.1, 2, 0, 0, ry * 0.98);
    spot.addColorStop(0, '#8d5336'); // greyish-brown center
    spot.addColorStop(0.45, '#5b220d'); // dark reddish-brown ring
    spot.addColorStop(0.88, '#3b1205');
    spot.addColorStop(1, 'rgba(90, 34, 12, 0)');
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.92, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });

  ctx.restore();

  // Subtle top-to-bottom dark corner studio vignette inside frame
  const vig = ctx.createRadialGradient(size / 2, size / 2, size * 0.25, size / 2, size / 2, size * 0.68);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(5, 4, 3, 0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};

/**
 * Stage 02: Convolution Filter Plane (translucent purple glass + edge filters + orange kernel highlights).
 */
export const createConvolutionPlaneTexture = (planeIdx) => {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = size;
  emissiveCanvas.height = size;
  const eCtx = emissiveCanvas.getContext('2d');

  // Deep translucent purple/indigo substrate
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, 'rgba(55, 25, 82, 0.72)');
  grad.addColorStop(0.55, 'rgba(34, 16, 56, 0.66)');
  grad.addColorStop(1, 'rgba(22, 10, 38, 0.76)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  // Fine receptive field lattice grid
  ctx.strokeStyle = 'rgba(186, 130, 255, 0.14)';
  ctx.lineWidth = 1;
  const step = planeIdx % 2 === 0 ? 32 : 24;
  for (let i = step; i < size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Diagonal directional leaf contour traces (representing learned Gabor / Sobel kernels)
  const rand = mulberry32(900 + planeIdx * 137);
  ctx.save();
  ctx.strokeStyle = 'rgba(216, 180, 254, 0.34)';
  ctx.lineWidth = 2.5;
  for (let k = 0; k < 14; k++) {
    const offset = -220 + k * 34;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.7 + offset);
    ctx.bezierCurveTo(
      size * 0.35,
      size * 0.45 + offset * 0.6,
      size * 0.65,
      size * 0.55 + offset * 0.4,
      size,
      size * 0.25 + offset
    );
    ctx.stroke();
  }
  ctx.restore();

  // Extracted lesion anomaly clusters glowing warm amber-orange
  for (let b = 0; b < 5; b++) {
    const cx = 110 + rand() * 292;
    const cy = 110 + rand() * 292;
    const r = 38 + rand() * 48;

    const cGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    cGlow.addColorStop(0, 'rgba(255, 138, 51, 0.72)');
    cGlow.addColorStop(0.5, 'rgba(192, 92, 240, 0.38)');
    cGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    const eGlow = eCtx.createRadialGradient(cx, cy, 2, cx, cy, r * 0.9);
    eGlow.addColorStop(0, 'rgba(255, 110, 20, 0.95)');
    eGlow.addColorStop(0.5, 'rgba(170, 60, 20, 0.35)');
    eGlow.addColorStop(1, 'rgba(0,0,0,0)');
    eCtx.fillStyle = eGlow;
    eCtx.beginPath();
    eCtx.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
    eCtx.fill();
  }

  // Crisp subtle violet-orange perimeter frame inside texture
  ctx.strokeStyle = 'rgba(255, 130, 50, 0.42)';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, size - 8, size - 8);

  eCtx.strokeStyle = 'rgba(255, 95, 15, 0.48)';
  eCtx.lineWidth = 4;
  eCtx.strokeRect(4, 4, size - 8, size - 8);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 4;

  return { map, emissiveMap };
};

/**
 * Stage 03: Deep Activation Feature Maps (intense purple background + bright orange CAM lesion heatmaps).
 */
export const createFeatureMapTexture = (planeIdx) => {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = size;
  emissiveCanvas.height = size;
  const eCtx = emissiveCanvas.getContext('2d');

  ctx.fillStyle = 'rgba(28, 12, 48, 0.80)';
  ctx.fillRect(0, 0, size, size);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  const rand = mulberry32(2300 + planeIdx * 311);

  // Violet structural background noise
  for (let i = 0; i < 12; i++) {
    const vx = rand() * size;
    const vy = rand() * size;
    const vr = 60 + rand() * 80;
    const vg = ctx.createRadialGradient(vx, vy, 8, vx, vy, vr);
    vg.addColorStop(0, 'rgba(139, 92, 246, 0.36)');
    vg.addColorStop(1, 'rgba(46, 16, 101, 0)');
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.arc(vx, vy, vr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Intense orange-gold learned activation hotspots
  const blobCount = 5 + (planeIdx % 3);
  for (let b = 0; b < blobCount; b++) {
    const bx = 95 + rand() * (size - 190);
    const by = 95 + rand() * (size - 190);
    const br = 45 + rand() * 68;

    const cg = ctx.createRadialGradient(bx, by, 4, bx, by, br);
    cg.addColorStop(0, 'rgba(255, 210, 120, 0.96)');
    cg.addColorStop(0.35, 'rgba(255, 106, 0, 0.86)');
    cg.addColorStop(0.75, 'rgba(168, 45, 92, 0.35)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();

    const eg = eCtx.createRadialGradient(bx, by, 4, bx, by, br);
    eg.addColorStop(0, '#FFB866');
    eg.addColorStop(0.45, '#FF5500');
    eg.addColorStop(1, '#000000');
    eCtx.fillStyle = eg;
    eCtx.beginPath();
    eCtx.arc(bx, by, br, 0, Math.PI * 2);
    eCtx.fill();
  }

  ctx.strokeStyle = 'rgba(255, 118, 40, 0.5)';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, size - 8, size - 8);

  eCtx.strokeStyle = 'rgba(255, 85, 0, 0.55)';
  eCtx.lineWidth = 4;
  eCtx.strokeRect(4, 4, size - 8, size - 8);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 4;

  return { map, emissiveMap };
};

/**
 * Stage 04: Downsampled Spatial Pooling Texture (discrete pooled tensor grid blocks).
 */
export const createPoolingTexture = (planeIdx) => {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const eCanvas = document.createElement('canvas');
  eCanvas.width = size;
  eCanvas.height = size;
  const eCtx = eCanvas.getContext('2d');

  ctx.fillStyle = 'rgba(25, 12, 46, 0.85)';
  ctx.fillRect(0, 0, size, size);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  const gridN = 6;
  const cell = size / gridN;
  const rand = mulberry32(4800 + planeIdx * 79);

  for (let gy = 0; gy < gridN; gy++) {
    for (let gx = 0; gx < gridN; gx++) {
      const val = rand();
      const pad = 4;
      if (val > 0.68) {
        ctx.fillStyle = `rgba(255, 118, 25, ${0.4 + val * 0.45})`;
        eCtx.fillStyle = `rgba(255, 95, 10, ${0.5 + val * 0.45})`;
      } else {
        ctx.fillStyle = `rgba(126, 72, 224, ${0.22 + val * 0.3})`;
        eCtx.fillStyle = 'rgba(0,0,0,0)';
      }
      ctx.fillRect(gx * cell + pad, gy * cell + pad, cell - pad * 2, cell - pad * 2);
      eCtx.fillRect(gx * cell + pad, gy * cell + pad, cell - pad * 2, cell - pad * 2);
    }
  }

  ctx.strokeStyle = 'rgba(255, 130, 50, 0.48)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, size - 4, size - 4);

  eCtx.strokeStyle = 'rgba(255, 90, 15, 0.5)';
  eCtx.lineWidth = 4;
  eCtx.strokeRect(2, 2, size - 4, size - 4);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(eCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 4;

  return { map, emissiveMap };
};

/**
 * Stage 05 Result Card: Crisp BROWN SPOT (Helminthosporium oryzae) scientific classification panel.
 */
export const createResultPanelTexture = () => {
  const w = 512;
  const h = 600;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const eCanvas = document.createElement('canvas');
  eCanvas.width = w;
  eCanvas.height = h;
  const eCtx = eCanvas.getContext('2d');

  // Deep obsidian charcoal frosted card body
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#160c09');
  bg.addColorStop(0.55, '#1d0f0a');
  bg.addColorStop(1, '#100806');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  const drawLeafEmblem = (targetCtx, isEmissive) => {
    targetCtx.save();
    targetCtx.translate(w / 2, 185);
    targetCtx.shadowColor = '#FF5500';
    targetCtx.shadowBlur = isEmissive ? 24 : 18;

    // Circular illuminated ring badge
    targetCtx.strokeStyle = isEmissive ? '#FF6A00' : '#FF8A33';
    targetCtx.lineWidth = 6;
    targetCtx.fillStyle = isEmissive ? '#240b02' : 'rgba(255, 85, 0, 0.14)';
    targetCtx.beginPath();
    targetCtx.arc(0, 0, 72, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.stroke();

    // Stylized botanical leaf icon inside ring
    targetCtx.rotate(-0.4);
    targetCtx.fillStyle = isEmissive ? '#FF6A00' : '#FF7A1A';
    targetCtx.strokeStyle = isEmissive ? '#FFAE66' : '#FFD4AE';
    targetCtx.lineWidth = 3.5;
    targetCtx.beginPath();
    targetCtx.moveTo(0, -44);
    targetCtx.bezierCurveTo(32, -20, 32, 22, 0, 44);
    targetCtx.bezierCurveTo(-32, 22, -32, -20, 0, -44);
    targetCtx.closePath();
    targetCtx.fill();
    targetCtx.stroke();

    // Leaf midrib vein
    targetCtx.beginPath();
    targetCtx.moveTo(0, -34);
    targetCtx.lineTo(0, 44);
    targetCtx.stroke();
    targetCtx.restore();
  };

  drawLeafEmblem(ctx, false);
  drawLeafEmblem(eCtx, true);

  // Disease Classification Label (No invented confidence score)
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 50px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BROWN SPOT', w / 2, 342);

  eCtx.fillStyle = '#733110';
  eCtx.font = '800 50px "Plus Jakarta Sans", system-ui, sans-serif';
  eCtx.textAlign = 'center';
  eCtx.textBaseline = 'middle';
  eCtx.fillText('BROWN SPOT', w / 2, 342);

  // Scientific binomial species name
  ctx.fillStyle = '#FED7AA';
  ctx.font = 'italic 500 32px "Plus Jakarta Sans", Georgia, serif';
  ctx.fillText('Helminthosporium', w / 2, 420);
  ctx.fillText('oryzae', w / 2, 464);

  eCtx.fillStyle = '#4A1F0A';
  eCtx.font = 'italic 500 32px "Plus Jakarta Sans", Georgia, serif';
  eCtx.fillText('Helminthosporium', w / 2, 420);
  eCtx.fillText('oryzae', w / 2, 464);

  // Subtle scientific divider tag
  ctx.strokeStyle = 'rgba(255, 106, 0, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 520);
  ctx.lineTo(w - 96, 520);
  ctx.stroke();

  ctx.fillStyle = '#FF8A33';
  ctx.font = '700 20px "Plus Jakarta Sans", monospace';
  ctx.fillText('PATHOLOGY OUTPUT CLASS', w / 2, 550);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const emissiveMap = new THREE.CanvasTexture(eCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 8;

  return { map, emissiveMap };
};

/**
 * Synchronous crisp floating label texture (zero remote font fetches).
 */
export const createStageLabelTexture = (title, subtitle = '', isBadge = false) => {
  const w = 640;
  const h = isBadge ? 96 : 168;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  if (isBadge) {
    ctx.fillStyle = '#FF8A33';
    ctx.font = '700 32px "Plus Jakarta Sans", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, w / 2, h / 2);
  } else {
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 50px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 12;
    ctx.fillText(title, w / 2, subtitle ? 56 : h / 2, 600);

    if (subtitle) {
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '500 32px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(subtitle, w / 2, 118, 600);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
};

/**
 * Generates high-resolution offline-safe specimen banner + macro lesion zoom inset DataURLs
 * matching Oryza sativa Brown Spot pathology (Helminthosporium oryzae) for Research hero artwork.
 */
export const createHeroSpecimenDataUrls = () => {
  // 1. Wide diagonal blade hero macro banner (960x540)
  const w = 960;
  const h = 540;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0B0706';
  ctx.fillRect(0, 0, w, h);

  // Subtle out-of-focus background rice leaves
  ctx.save();
  ctx.translate(w * 0.62, h * 0.42);
  ctx.rotate(-0.42);
  const bgLeaf = ctx.createLinearGradient(-400, -100, 400, 100);
  bgLeaf.addColorStop(0, '#1e3009');
  bgLeaf.addColorStop(0.6, '#365212');
  bgLeaf.addColorStop(1, '#121d04');
  ctx.fillStyle = bgLeaf;
  ctx.beginPath();
  ctx.ellipse(0, 60, 520, 68, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Prominent foreground infected rice blade sweeping diagonally
  ctx.save();
  ctx.translate(w * 0.54, h * 0.52);
  ctx.rotate(-0.46);
  ctx.beginPath();
  ctx.moveTo(-580, 0);
  ctx.bezierCurveTo(-240, -78, 220, -82, 580, -12);
  ctx.lineTo(580, 74);
  ctx.bezierCurveTo(220, 92, -240, 88, -580, 55);
  ctx.closePath();
  ctx.clip();

  const mainBlade = ctx.createLinearGradient(0, -85, 0, 85);
  mainBlade.addColorStop(0, '#5a881d');
  mainBlade.addColorStop(0.42, '#83ad2d');
  mainBlade.addColorStop(0.5, '#a8c958'); // central midrib highlight
  mainBlade.addColorStop(0.58, '#739c25');
  mainBlade.addColorStop(1, '#395b10');
  ctx.fillStyle = mainBlade;
  ctx.fillRect(-600, -110, 1200, 220);

  // Longitudinal veins
  for (let vy = -72; vy <= 72; vy += 10) {
    ctx.strokeStyle = Math.abs(vy) < 4 ? 'rgba(225, 244, 175, 0.7)' : 'rgba(30, 52, 8, 0.25)';
    ctx.lineWidth = Math.abs(vy) < 4 ? 4 : 1.5;
    ctx.beginPath();
    ctx.moveTo(-600, vy);
    ctx.lineTo(600, vy);
    ctx.stroke();
  }

  // Authentic elliptical Brown Spot lesions with yellow halos
  const spots = [
    [-260, -28, 32, 16, 0.05],
    [-145, 24, 38, 19, -0.04],
    [-40, -18, 44, 22, 0.03],
    [60, 22, 46, 24, -0.02],
    [165, -24, 36, 18, 0.06],
    [280, 12, 40, 20, -0.05],
    [390, -16, 30, 15, 0.04],
    [-340, 15, 28, 14, -0.03],
  ];
  spots.forEach(([sx, sy, rx, ry, rot]) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(rot);
    const halo = ctx.createRadialGradient(0, 0, rx * 0.25, 0, 0, rx * 1.45);
    halo.addColorStop(0, 'rgba(228, 174, 42, 0.9)');
    halo.addColorStop(0.55, 'rgba(182, 128, 22, 0.45)');
    halo.addColorStop(1, 'rgba(120, 150, 30, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 1.5, ry * 1.45, 0, 0, Math.PI * 2);
    ctx.fill();

    const core = ctx.createRadialGradient(0, 0, 2, 0, 0, rx * 0.95);
    core.addColorStop(0, '#965c3e');
    core.addColorStop(0.45, '#59200c');
    core.addColorStop(0.88, '#300e04');
    core.addColorStop(1, 'rgba(48, 14, 4, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.95, ry * 0.95, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();

  // Seamless dark fade along left & bottom edges for typography contrast
  const leftFade = ctx.createLinearGradient(0, 0, w * 0.6, 0);
  leftFade.addColorStop(0, '#0B0706');
  leftFade.addColorStop(0.45, 'rgba(11, 7, 6, 0.85)');
  leftFade.addColorStop(1, 'rgba(11, 7, 6, 0)');
  ctx.fillStyle = leftFade;
  ctx.fillRect(0, 0, w, h);

  const botFade = ctx.createLinearGradient(0, h * 0.65, 0, h);
  botFade.addColorStop(0, 'rgba(11, 7, 6, 0)');
  botFade.addColorStop(1, '#0B0706');
  ctx.fillStyle = botFade;
  ctx.fillRect(0, 0, w, h);

  // 2. Crisp zoomed-in macro lesion inset (256x256)
  const zc = document.createElement('canvas');
  zc.width = 256;
  zc.height = 256;
  const zCtx = zc.getContext('2d');
  zCtx.fillStyle = '#6f9624';
  zCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 10) {
    zCtx.strokeStyle = 'rgba(35, 58, 10, 0.28)';
    zCtx.lineWidth = 2;
    zCtx.beginPath();
    zCtx.moveTo(0, i);
    zCtx.lineTo(256, i);
    zCtx.stroke();
  }
  const zHalo = zCtx.createRadialGradient(128, 128, 18, 128, 128, 118);
  zHalo.addColorStop(0, 'rgba(232, 180, 48, 0.95)');
  zHalo.addColorStop(0.6, 'rgba(190, 140, 32, 0.55)');
  zHalo.addColorStop(1, 'rgba(110, 150, 36, 0)');
  zCtx.fillStyle = zHalo;
  zCtx.fillRect(0, 0, 256, 256);

  const zSpot = zCtx.createRadialGradient(128, 128, 6, 128, 128, 76);
  zSpot.addColorStop(0, '#9d6242');
  zSpot.addColorStop(0.45, '#59200c');
  zSpot.addColorStop(0.85, '#2b0b03');
  zSpot.addColorStop(1, 'rgba(43, 11, 3, 0)');
  zCtx.fillStyle = zSpot;
  zCtx.beginPath();
  zCtx.ellipse(128, 128, 78, 62, -0.25, 0, Math.PI * 2);
  zCtx.fill();

  return {
    bannerUrl: c.toDataURL('image/jpeg', 0.9),
    zoomUrl: zc.toDataURL('image/jpeg', 0.92),
  };
};
