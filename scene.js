import * as THREE from 'three';
import { WinterMusicBox } from './audio.js';

const STORAGE_KEY = 'noel_2026_wishes';
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const MOODS = {
  hearth: {
    label: 'Midnight Hearth',
    skyTop: '#050d16',
    skyMid: '#0e2230',
    skyHorizon: '#23303d',
    auroraA: '#e0a95b',
    auroraB: '#4ea898',
    fog: '#0c1822',
    keyColor: '#ffe4b8',
    keyIntensity: 2.2,
    fillColor: '#6ea2c9',
    fillIntensity: 0.9,
    rimColor: '#e7b269',
    rimIntensity: 1.35,
    fairyTint: '#ffd98a',
    snowSpeed: 1.0,
    auroraStrength: 0.62,
  },
  aurora: {
    label: 'Nordic Aurora',
    skyTop: '#020b12',
    skyMid: '#06262f',
    skyHorizon: '#143c44',
    auroraA: '#3cf0bd',
    auroraB: '#49a6ff',
    fog: '#071f27',
    keyColor: '#d7f4ff',
    keyIntensity: 1.9,
    fillColor: '#36c9b8',
    fillIntensity: 1.25,
    rimColor: '#7af7d2',
    rimIntensity: 1.5,
    fairyTint: '#e3f9ff',
    snowSpeed: 1.25,
    auroraStrength: 1.25,
  },
  gala: {
    label: 'Champagne Gala',
    skyTop: '#0d0710',
    skyMid: '#241322',
    skyHorizon: '#3c2530',
    auroraA: '#f2b5a8',
    auroraB: '#e8c97a',
    fog: '#1b1019',
    keyColor: '#ffe6dc',
    keyIntensity: 2.35,
    fillColor: '#b785a8',
    fillIntensity: 0.95,
    rimColor: '#f3c38f',
    rimIntensity: 1.55,
    fairyTint: '#ffdec2',
    snowSpeed: 0.85,
    auroraStrength: 0.55,
  },
  dawn: {
    label: 'First Dawn',
    skyTop: '#162447',
    skyMid: '#434b74',
    skyHorizon: '#d99e91',
    auroraA: '#f7c5a8',
    auroraB: '#91c2f2',
    fog: '#2d324d',
    keyColor: '#ffdfc9',
    keyIntensity: 2.45,
    fillColor: '#9ab9e6',
    fillIntensity: 1.3,
    rimColor: '#ffbea3',
    rimIntensity: 1.3,
    fairyTint: '#fff0c9',
    snowSpeed: 0.72,
    auroraStrength: 0.35,
  },
};

/* ========================================================================
   Procedural Canvas Textures (Zero external image requests!)
   ======================================================================== */
function makeGlowTexture(inner = 'rgba(255,244,214,1)', mid = 'rgba(255,214,132,0.5)') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 1, 64, 64, 62);
  g.addColorStop(0, inner);
  g.addColorStop(0.28, mid);
  g.addColorStop(0.62, 'rgba(255,190,90,0.12)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSnowflakeTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,0.98)');
  g.addColorStop(0.45, 'rgba(232,244,255,0.68)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function makeSmokeTexture() {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(48, 48, 4, 48, 48, 46);
  g.addColorStop(0, 'rgba(235,240,248,0.45)');
  g.addColorStop(0.5, 'rgba(200,214,228,0.16)');
  g.addColorStop(1, 'rgba(200,214,228,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 96, 96);
  return new THREE.CanvasTexture(c);
}

function makeBrassBandTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d');

  // Rich brushed gold gradient
  const bg = ctx.createLinearGradient(0, 0, 0, 128);
  bg.addColorStop(0, '#a87d39');
  bg.addColorStop(0.22, '#e8c87e');
  bg.addColorStop(0.5, '#c79b4d');
  bg.addColorStop(0.8, '#edd190');
  bg.addColorStop(1, '#8c6429');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 128);

  // Subtle engraved borders & diamond-star motifs
  ctx.strokeStyle = 'rgba(65, 42, 12, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.lineTo(1024, 18);
  ctx.moveTo(0, 110);
  ctx.lineTo(1024, 110);
  ctx.stroke();

  ctx.fillStyle = 'rgba(68, 44, 14, 0.45)';
  for (let i = 0; i < 16; i++) {
    const x = i * 64 + 32;
    ctx.beginPath();
    ctx.moveTo(x, 42);
    ctx.lineTo(x + 9, 64);
    ctx.lineTo(x, 86);
    ctx.lineTo(x - 9, 64);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x - 32, 64, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTimberTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5a3926';
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal log planks
  const rows = 8;
  const h = 256 / rows;
  for (let i = 0; i < rows; i++) {
    const y = i * h;
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#3a2214');
    g.addColorStop(0.32, '#734a31');
    g.addColorStop(0.75, '#593722');
    g.addColorStop(1, '#2b180e');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, 256, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWindowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 72, 8, 64, 64, 80);
  g.addColorStop(0, '#fff7d4');
  g.addColorStop(0.5, '#ffbe55');
  g.addColorStop(1, '#d97828');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  // Timber mullions
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(0, 0, 128, 10);
  ctx.fillRect(0, 118, 128, 10);
  ctx.fillRect(0, 0, 10, 128);
  ctx.fillRect(118, 0, 10, 128);
  ctx.fillRect(59, 0, 10, 128);
  ctx.fillRect(0, 59, 128, 10);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStarFlareTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 2, 128, 128, 120);
  g.addColorStop(0, 'rgba(255,250,232,1)');
  g.addColorStop(0.18, 'rgba(255,220,130,0.68)');
  g.addColorStop(0.55, 'rgba(255,190,85,0.12)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Cross rays
  ctx.save();
  ctx.translate(128, 128);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 4);
    const rg = ctx.createLinearGradient(-120, 0, 120, 0);
    rg.addColorStop(0, 'rgba(255,230,160,0)');
    rg.addColorStop(0.5, i % 2 === 0 ? 'rgba(255,244,210,0.75)' : 'rgba(255,226,148,0.45)');
    rg.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(-120, i % 2 === 0 ? -3.5 : -2, 240, i % 2 === 0 ? 7 : 4);
  }
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ========================================================================
   Main Bootstrap
   ======================================================================== */
const canvas = document.getElementById('scene-canvas');
const musicBox = new WinterMusicBox();

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch {
  document.getElementById('webgl-fallback').hidden = false;
  throw new Error('WebGL not available');
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(MOODS.hearth.fog, 0.026);

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 140);
camera.position.set(0.6, 4.1, 14.8);

/* Textures shared across assets */
const glowTex = makeGlowTexture();
const snowTex = makeSnowflakeTexture();
const smokeTex = makeSmokeTexture();
const flareTex = makeStarFlareTexture();
const brassBandTex = makeBrassBandTexture();
const timberTex = makeTimberTexture();
const windowTex = makeWindowTexture();

/* ========================================================================
   1. Custom GLSL Twilight Sky Dome + Billowing Aurora Borealis
   ======================================================================== */
const skyUniforms = {
  uTime: { value: 0 },
  uTop: { value: new THREE.Color(MOODS.hearth.skyTop) },
  uMid: { value: new THREE.Color(MOODS.hearth.skyMid) },
  uHorizon: { value: new THREE.Color(MOODS.hearth.skyHorizon) },
  uAuroraA: { value: new THREE.Color(MOODS.hearth.auroraA) },
  uAuroraB: { value: new THREE.Color(MOODS.hearth.auroraB) },
  uAuroraStrength: { value: MOODS.hearth.auroraStrength },
};

const skyDome = new THREE.Mesh(
  new THREE.SphereGeometry(68, 40, 28),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = normalize(wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uAuroraA;
      uniform vec3 uAuroraB;
      uniform float uAuroraStrength;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main() {
        vec3 d = normalize(vWorldPos);
        float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);

        vec3 col = mix(uHorizon, uMid, smoothstep(0.42, 0.68, h));
        col = mix(col, uTop, smoothstep(0.62, 0.98, h));

        // Soft undulating aurora ribbons across the upper twilight sky
        float skyMask = smoothstep(0.02, 0.22, d.y) * smoothstep(0.95, 0.28, d.y);
        float wave1 = sin(d.x * 4.1 + uTime * 0.16 + noise(vec2(d.x * 3.0, d.z * 2.0 + uTime * 0.08)) * 3.2);
        float ribbon1 = exp(-abs(wave1) * 3.8) * skyMask;

        float wave2 = sin(d.z * 3.3 - uTime * 0.13 + d.x * 2.0 + noise(vec2(d.z * 2.5, uTime * 0.06)) * 2.6);
        float ribbon2 = exp(-abs(wave2) * 4.1) * skyMask;

        float curtainFade = 0.58 + 0.42 * sin(d.x * 8.0 + uTime * 0.32);
        vec3 aurora = uAuroraA * ribbon1 * curtainFade + uAuroraB * ribbon2 * (1.0 - curtainFade * 0.35);
        col += aurora * uAuroraStrength * 0.72;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
);
scene.add(skyDome);

/* Twinkling distant starfield */
const starCount = 650;
const starPos = new Float32Array(starCount * 3);
const starPhase = new Float32Array(starCount);
for (let i = 0; i < starCount; i++) {
  const r = 34 + Math.random() * 24;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(0.14 + Math.random() * 0.86); // upper dome
  starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.cos(phi) - 2.0;
  starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  starPhase[i] = Math.random() * Math.PI * 2;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({
  size: 0.42,
  map: snowTex,
  color: '#fff6de',
  transparent: true,
  opacity: 0.85,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
scene.add(new THREE.Points(starGeo, starMat));

/* ========================================================================
   2. Lighting Rig
   ======================================================================== */
const hemiLight = new THREE.HemisphereLight('#c8e4ff', '#1e2c3a', 0.65);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(MOODS.hearth.keyColor, MOODS.hearth.keyIntensity);
keyLight.position.set(7.5, 11.5, 8.5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.near = 2;
keyLight.shadow.camera.far = 30;
const s = 6.5;
keyLight.shadow.camera.left = -s;
keyLight.shadow.camera.right = s;
keyLight.shadow.camera.top = s;
keyLight.shadow.camera.bottom = -s;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(MOODS.hearth.fillColor, MOODS.hearth.fillIntensity);
fillLight.position.set(-8, 6, 5);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(MOODS.hearth.rimColor, MOODS.hearth.rimIntensity);
rimLight.position.set(-4, 7.5, -9);
scene.add(rimLight);

/* Warm hearth point light inside cabin & crown starlight */
const cabinLight = new THREE.PointLight('#ffad4a', 5.2, 8.5, 1.5);
cabinLight.position.set(2.05, 0.75, 1.35);
scene.add(cabinLight);

const treeCoreLight = new THREE.PointLight('#ffd480', 3.4, 9, 1.6);
treeCoreLight.position.set(-0.55, 2.2, 0.1);
scene.add(treeCoreLight);

/* ========================================================================
   3. World Root & Turned Walnut + Brass Music-Box Pedestal
   ======================================================================== */
const world = new THREE.Group();
world.position.set(0, -1.65, 0);
scene.add(world);

// Sculpted walnut base profile
const basePts = [
  new THREE.Vector2(0.0, -1.55),
  new THREE.Vector2(4.45, -1.55),
  new THREE.Vector2(4.65, -1.4),
  new THREE.Vector2(4.5, -1.16),
  new THREE.Vector2(4.2, -0.96),
  new THREE.Vector2(4.15, -0.25),
  new THREE.Vector2(4.36, -0.08),
  new THREE.Vector2(4.25, 0.04),
  new THREE.Vector2(0.0, 0.04),
];
const walnutBase = new THREE.Mesh(
  new THREE.LatheGeometry(basePts, 64),
  new THREE.MeshStandardMaterial({ color: '#2b1912', roughness: 0.42, metalness: 0.15 })
);
walnutBase.receiveShadow = true;
walnutBase.castShadow = true;
world.add(walnutBase);

// Brushed brass filigree collar band
const brassBand = new THREE.Mesh(
  new THREE.CylinderGeometry(4.19, 4.19, 0.56, 64, 1, true),
  new THREE.MeshStandardMaterial({
    map: brassBandTex,
    roughness: 0.28,
    metalness: 0.85,
  })
);
brassBand.position.y = -0.62;
world.add(brassBand);

// Upper and lower gilded trim rings
const brassTrimMat = new THREE.MeshStandardMaterial({ color: '#e3be72', roughness: 0.22, metalness: 0.92 });
for (const [y, r, tube] of [[0.04, 4.26, 0.07], [-0.32, 4.21, 0.04], [-0.92, 4.22, 0.05]]) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 14, 72), brassTrimMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = y;
  world.add(ring);
}

// Undulating snowfield mound cap
const snowGeo = new THREE.CylinderGeometry(4.06, 4.15, 0.42, 64, 6);
const posAttr = snowGeo.attributes.position;
for (let i = 0; i < posAttr.count; i++) {
  const x = posAttr.getX(i);
  const y = posAttr.getY(i);
  const z = posAttr.getZ(i);
  if (y > 0.05) {
    const dist = Math.hypot(x, z);
    const wave =
      Math.sin(x * 0.9) * Math.cos(z * 0.8) * 0.09 +
      Math.max(0, 1.0 - dist / 4.2) * 0.16;
    posAttr.setY(i, y + wave);
  }
}
snowGeo.computeVertexNormals();
const snowMat = new THREE.MeshStandardMaterial({
  color: '#eef5fb',
  roughness: 0.72,
  metalness: 0.05,
});
const snowFloor = new THREE.Mesh(snowGeo, snowMat);
snowFloor.position.y = 0.02;
snowFloor.receiveShadow = true;
world.add(snowFloor);

// Frozen mirror skating pond reflecting the warm tree lights
const pond = new THREE.Mesh(
  new THREE.CircleGeometry(1.18, 40),
  new THREE.MeshStandardMaterial({
    color: '#95cce0',
    roughness: 0.11,
    metalness: 0.52,
    emissive: '#1e4254',
    emissiveIntensity: 0.35,
  })
);
pond.rotation.x = -Math.PI / 2;
pond.scale.set(1.25, 0.85, 1);
pond.position.set(0.35, 0.29, 2.08);
pond.receiveShadow = true;
world.add(pond);

/* ========================================================================
   4. Showstopper Sculpted Fir Christmas Tree
   ======================================================================== */
const treeGroup = new THREE.Group();
treeGroup.position.set(-0.62, 0.28, -0.15);
treeGroup.scale.setScalar(0.82); // keeps crown star comfortably inside the crystal snow globe dome
world.add(treeGroup);

// Bark trunk
const trunk = new THREE.Mesh(
  new THREE.CylinderGeometry(0.11, 0.24, 1.45, 12),
  new THREE.MeshStandardMaterial({ color: '#452c1c', roughness: 0.92 })
);
trunk.position.y = 0.72;
trunk.castShadow = true;
treeGroup.add(trunk);

// Feathered pine branch bough tiers (14 spiraling lush whorls!)
const pineDark = new THREE.MeshStandardMaterial({ color: '#143d2d', roughness: 0.82 });
const pineMid = new THREE.MeshStandardMaterial({ color: '#1c533c', roughness: 0.78 });
const pineTipSnow = new THREE.MeshStandardMaterial({ color: '#e9f2f7', roughness: 0.78 });

const tierCount = 13;
const baublePositions = [];
for (let t = 0; t < tierCount; t++) {
  const frac = t / (tierCount - 1); // 0 bottom -> 1 top
  const y = 0.62 + frac * 3.72;
  const radius = (1.88 * (1 - frac * 0.84)) + 0.14;
  const branchCount = Math.max(5, Math.round(13 - frac * 7));
  const tierRot = t * 0.61;

  for (let b = 0; b < branchCount; b++) {
    const angle = tierRot + (b / branchCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
    const len = radius * (0.86 + Math.random() * 0.24);
    const width = 0.42 * (1 - frac * 0.48);

    const branchGeo = new THREE.ConeGeometry(width, len, 6);
    branchGeo.scale(1.0, 1.0, 0.46);
    const branch = new THREE.Mesh(branchGeo, (t + b) % 2 === 0 ? pineDark : pineMid);

    // Orient bough pointing outward & drooping gently
    const dir = new THREE.Vector3(Math.cos(angle), -0.34 - (1 - frac) * 0.12, Math.sin(angle)).normalize();
    branch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    branch.position.set(
      Math.cos(angle) * len * 0.46,
      y - len * 0.12,
      Math.sin(angle) * len * 0.46
    );
    branch.castShadow = true;
    branch.receiveShadow = true;
    treeGroup.add(branch);

    // Snow cap pillow resting near the outer bough tip
    if (b % 2 === 0 || frac > 0.65) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(width * 0.52, 8, 6), pineTipSnow);
      cap.scale.set(1.1, 0.34, 0.72);
      cap.position.set(
        Math.cos(angle) * len * 0.68,
        y - len * 0.15 + 0.08,
        Math.sin(angle) * len * 0.68
      );
      treeGroup.add(cap);
    }

    // Store outer tip points for baubles
    if (t < tierCount - 1 && (b + t) % 2 === 0) {
      baublePositions.push({
        x: Math.cos(angle + 0.18) * (len * 0.84),
        y: y - len * 0.26,
        z: Math.sin(angle + 0.18) * (len * 0.84),
        frac,
      });
    }
  }
}

// Top vertical spire tip
const topSpire = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.95, 8), pineMid);
topSpire.position.y = 4.45;
treeGroup.add(topSpire);

// Spiraling satin gold ribbon garland
const garlandPts = [];
const turns = 4.2;
for (let i = 0; i <= 110; i++) {
  const f = i / 110;
  const a = f * Math.PI * 2 * turns;
  const r = (1.76 * (1 - f * 0.88)) + 0.12;
  const y = 0.66 + f * 3.68 + Math.sin(a * 2.0) * 0.06;
  garlandPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
}
const garlandCurve = new THREE.CatmullRomCurve3(garlandPts);
const garlandMesh = new THREE.Mesh(
  new THREE.TubeGeometry(garlandCurve, 120, 0.032, 8, false),
  new THREE.MeshStandardMaterial({
    color: '#efc97c',
    metalness: 0.9,
    roughness: 0.25,
    emissive: '#6e4e18',
    emissiveIntensity: 0.35,
  })
);
treeGroup.add(garlandMesh);

// Handcrafted glass baubles with tiny brass caps
const baublePalette = ['#b82938', '#e5bd6f', '#1c7c5c', '#e6e8ec', '#c94c5b'];
const baubleMats = baublePalette.map(
  (color) =>
    new THREE.MeshStandardMaterial({
      color,
      metalness: 0.82,
      roughness: 0.14,
      emissive: color,
      emissiveIntensity: 0.12,
    })
);
const baubleGeo = new THREE.SphereGeometry(0.11, 14, 14);
const capGeo = new THREE.CylinderGeometry(0.032, 0.038, 0.045, 8);
baublePositions.forEach((p, i) => {
  const scale = 1.15 - p.frac * 0.38;
  const orb = new THREE.Mesh(baubleGeo, baubleMats[i % baubleMats.length]);
  orb.position.set(p.x, p.y, p.z);
  orb.scale.setScalar(scale);
  treeGroup.add(orb);

  const cap = new THREE.Mesh(capGeo, brassTrimMat);
  cap.position.set(p.x, p.y + 0.11 * scale, p.z);
  cap.scale.setScalar(scale);
  treeGroup.add(cap);
});

// 165 Twinkling Spiral Fairy Lights + Glow Halo Sprites
const fairyLights = [];
const fairySpriteMat = new THREE.SpriteMaterial({
  map: glowTex,
  color: MOODS.hearth.fairyTint,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const bulbGeo = new THREE.SphereGeometry(0.032, 8, 8);
const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff3d1' });

const fairyCount = 155;
for (let i = 0; i < fairyCount; i++) {
  const f = i / fairyCount;
  const a = f * Math.PI * 2 * 6.5 + 0.8;
  const r = (1.84 * (1 - f * 0.88)) + 0.1;
  const y = 0.62 + f * 3.74;
  const x = Math.cos(a) * r;
  const z = Math.sin(a) * r;

  const bulb = new THREE.Mesh(bulbGeo, bulbMat);
  bulb.position.set(x, y, z);
  treeGroup.add(bulb);

  const sprite = new THREE.Sprite(fairySpriteMat.clone());
  sprite.position.set(x, y, z);
  const baseScale = 0.25 + Math.random() * 0.1;
  sprite.scale.setScalar(baseScale);
  treeGroup.add(sprite);

  fairyLights.push({
    sprite,
    baseScale,
    phase: Math.random() * Math.PI * 2,
    speed: 1.4 + Math.random() * 2.4,
  });
}

// Sculpted 3D Multi-Pointed Star of Bethlehem crowning the tree
const starShape = new THREE.Shape();
const outerR = 0.44;
const innerR = 0.16;
for (let i = 0; i < 10; i++) {
  const r = i % 2 === 0 ? outerR : innerR;
  const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
  const x = Math.cos(a) * r;
  const y = Math.sin(a) * r;
  if (i === 0) starShape.moveTo(x, y);
  else starShape.lineTo(x, y);
}
starShape.closePath();

const starGroup = new THREE.Group();
starGroup.position.set(0, 5.18, 0);
const starMesh = new THREE.Mesh(
  new THREE.ExtrudeGeometry(starShape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  }),
  new THREE.MeshStandardMaterial({
    color: '#ffe5a3',
    metalness: 0.9,
    roughness: 0.16,
    emissive: '#f5b84b',
    emissiveIntensity: 1.35,
  })
);
starMesh.position.z = -0.055;
starGroup.add(starMesh);

const starFlare = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: flareTex,
    color: '#ffe8b0',
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
);
starFlare.scale.set(2.15, 2.15, 1);
starGroup.add(starFlare);

const starLight = new THREE.PointLight('#ffda82', 4.5, 9, 1.5);
starGroup.add(starLight);
treeGroup.add(starGroup);

/* ========================================================================
   5. Illuminated Alpine Timber Cabin + Chimney Smoke
   ======================================================================== */
const cabinGroup = new THREE.Group();
cabinGroup.position.set(1.98, 0.25, -0.35);
cabinGroup.rotation.y = -0.58;
world.add(cabinGroup);

// Stone foundation
const foundation = new THREE.Mesh(
  new THREE.BoxGeometry(1.75, 0.24, 1.48),
  new THREE.MeshStandardMaterial({ color: '#5c5957', roughness: 0.95 })
);
foundation.position.y = 0.12;
foundation.castShadow = true;
foundation.receiveShadow = true;
cabinGroup.add(foundation);

// Timber walls
const walls = new THREE.Mesh(
  new THREE.BoxGeometry(1.62, 1.04, 1.36),
  new THREE.MeshStandardMaterial({ map: timberTex, roughness: 0.85 })
);
walls.position.y = 0.74;
walls.castShadow = true;
walls.receiveShadow = true;
cabinGroup.add(walls);

// Pitched gable roof with thick snow blanket
const roofShape = new THREE.Shape();
roofShape.moveTo(-1.08, 0);
roofShape.lineTo(0, 0.96);
roofShape.lineTo(1.08, 0);
roofShape.closePath();

const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 1.76, bevelEnabled: false });
roofGeo.translate(0, 0, -0.88);
const roofWood = new THREE.Mesh(
  roofGeo,
  new THREE.MeshStandardMaterial({ color: '#3b2419', roughness: 0.85 })
);
roofWood.position.y = 1.2;
roofWood.castShadow = true;
cabinGroup.add(roofWood);

// Snow blanket layer right on top of the gable
const snowRoofGeo = new THREE.ExtrudeGeometry(
  new THREE.Shape([
    new THREE.Vector2(-1.14, 0.04),
    new THREE.Vector2(0, 1.06),
    new THREE.Vector2(1.14, 0.04),
    new THREE.Vector2(1.02, -0.02),
    new THREE.Vector2(0, 0.88),
    new THREE.Vector2(-1.02, -0.02),
  ]),
  { depth: 1.84, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 }
);
snowRoofGeo.translate(0, 0, -0.92);
const snowRoof = new THREE.Mesh(snowRoofGeo, snowMat);
snowRoof.position.y = 1.22;
snowRoof.castShadow = true;
cabinGroup.add(snowRoof);

// Stone chimney
const chimney = new THREE.Mesh(
  new THREE.BoxGeometry(0.32, 0.96, 0.32),
  new THREE.MeshStandardMaterial({ color: '#6b6763', roughness: 0.95 })
);
chimney.position.set(0.45, 1.88, -0.3);
chimney.castShadow = true;
cabinGroup.add(chimney);

const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.38), snowMat);
chimneyCap.position.set(0.45, 2.38, -0.3);
cabinGroup.add(chimneyCap);

// Glowing golden mullioned windows
const winMat = new THREE.MeshBasicMaterial({ map: windowTex });
const frontWin = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.42), winMat);
frontWin.position.set(-0.36, 0.84, 0.69);
cabinGroup.add(frontWin);

const sideWin1 = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.38), winMat);
sideWin1.position.set(-0.82, 0.84, 0.12);
sideWin1.rotation.y = -Math.PI / 2;
cabinGroup.add(sideWin1);

const sideWin2 = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.38), winMat);
sideWin2.position.set(0.82, 0.84, -0.05);
sideWin2.rotation.y = Math.PI / 2;
cabinGroup.add(sideWin2);

// Front door + festive miniature wreath
const door = new THREE.Mesh(
  new THREE.BoxGeometry(0.36, 0.64, 0.05),
  new THREE.MeshStandardMaterial({ color: '#5c261c', roughness: 0.72 })
);
door.position.set(0.34, 0.56, 0.69);
cabinGroup.add(door);

const wreath = new THREE.Mesh(
  new THREE.TorusGeometry(0.09, 0.032, 8, 18),
  new THREE.MeshStandardMaterial({ color: '#1b5a3c', roughness: 0.85 })
);
wreath.position.set(0.34, 0.72, 0.73);
cabinGroup.add(wreath);

// Rising curling smoke puffs from chimney
const smokePuffs = [];
for (let i = 0; i < 12; i++) {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: smokeTex,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    })
  );
  cabinGroup.add(s);
  smokePuffs.push({
    sprite: s,
    age: i / 12,
    driftX: (Math.random() - 0.5) * 0.35,
    driftZ: (Math.random() - 0.5) * 0.28,
  });
}

/* ========================================================================
   6. Hand-Wrapped Gift Boxes + Corner Brass Lanterns + Baby Pines
   ======================================================================== */
function makeGift(w, h, d, boxColor, ribbonColor, x, z, rotY) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.48, metalness: 0.12 })
  );
  box.position.y = h / 2;
  box.castShadow = true;
  box.receiveShadow = true;
  g.add(box);

  const ribMat = new THREE.MeshStandardMaterial({ color: ribbonColor, roughness: 0.25, metalness: 0.78 });
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, h + 0.02, 0.065), ribMat);
  r1.position.y = h / 2;
  g.add(r1);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.065, h + 0.02, d + 0.02), ribMat);
  r2.position.y = h / 2;
  g.add(r2);

  // Twin sculpted loop bow on top
  for (const sgn of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 16), ribMat);
    loop.position.set(sgn * 0.055, h + 0.055, 0);
    loop.rotation.z = sgn * 0.55;
    loop.rotation.y = 0.25;
    g.add(loop);
  }

  g.position.set(x, 0.29, z);
  g.rotation.y = rotY;
  world.add(g);
}

makeGift(0.56, 0.42, 0.56, '#9e2635', '#ecd088', -1.55, 1.02, 0.35);
makeGift(0.42, 0.32, 0.48, '#1b5a46', '#f2e0ad', -0.98, 1.38, -0.4);
makeGift(0.48, 0.54, 0.44, '#e6dcc8', '#b83242', -2.02, 0.48, 0.85);
makeGift(0.38, 0.28, 0.38, '#c79948', '#8f1f2c', -0.35, 1.24, 0.15);
makeGift(0.52, 0.36, 0.42, '#223f5c', '#e6c680', 0.42, -1.32, 0.6);
makeGift(0.34, 0.46, 0.34, '#a63344', '#f2e6cf', -1.2, -1.45, -0.2);

// Glowing miniature brass path lanterns
const lanterns = [];
function makeLantern(x, z) {
  const lg = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.55, 8), brassTrimMat);
  post.position.y = 0.275;
  lg.add(post);

  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.065, 0.17, 6),
    new THREE.MeshBasicMaterial({ color: '#ffe5a3' })
  );
  glass.position.y = 0.62;
  lg.add(glass);

  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.1, 6), brassTrimMat);
  hat.position.y = 0.74;
  lg.add(hat);

  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: '#ffcf73',
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sprite.position.y = 0.62;
  sprite.scale.set(0.68, 0.68, 1);
  lg.add(sprite);

  lg.position.set(x, 0.26, z);
  world.add(lg);
  lanterns.push({ sprite, phase: Math.random() * Math.PI * 2 });
}

makeLantern(1.42, 0.92);
makeLantern(1.92, 1.48);
makeLantern(-2.35, 1.55);
makeLantern(-1.45, 2.25);

// Small flanking alpine pine saplings for storybook depth
function makeSapling(x, z, scale) {
  const sg = new THREE.Group();
  const st = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.08, 0.4, 8),
    new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.9 })
  );
  st.position.y = 0.2;
  sg.add(st);
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(
      new THREE.ConeGeometry(0.5 - i * 0.11, 0.65 - i * 0.08, 7),
      i === 2 ? pineTipSnow : pineDark
    );
    c.position.y = 0.46 + i * 0.34;
    c.castShadow = true;
    sg.add(c);
  }
  sg.scale.setScalar(scale);
  sg.position.set(x, 0.22, z);
  world.add(sg);
}

makeSapling(-2.85, -0.75, 0.9);
makeSapling(-2.2, -2.0, 1.15);
makeSapling(1.25, -2.45, 1.0);
makeSapling(2.95, 1.05, 0.68);

/* ========================================================================
   7. Orbiting Golden Sleigh & Stardust Comet Trail
   ======================================================================== */
const sleighGroup = new THREE.Group();
const runnerMat = new THREE.MeshStandardMaterial({ color: '#f0cc7f', metalness: 0.92, roughness: 0.2 });
const sleighBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.46, 0.2, 0.28),
  new THREE.MeshStandardMaterial({ color: '#a82232', metalness: 0.35, roughness: 0.38 })
);
sleighBody.position.y = 0.16;
sleighGroup.add(sleighBody);

const sleighBack = new THREE.Mesh(
  new THREE.BoxGeometry(0.14, 0.28, 0.28),
  new THREE.MeshStandardMaterial({ color: '#a82232', metalness: 0.35, roughness: 0.38 })
);
sleighBack.position.set(-0.2, 0.28, 0);
sleighBack.rotation.z = 0.28;
sleighGroup.add(sleighBack);

for (const sz of [-0.14, 0.14]) {
  const runner = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.68, 8), runnerMat);
  runner.rotation.z = Math.PI / 2;
  runner.position.set(0.03, 0.03, sz);
  sleighGroup.add(runner);
}

const sleighBeacon = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: flareTex,
    color: '#ffe5a3',
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
);
sleighBeacon.position.set(0.32, 0.2, 0);
sleighBeacon.scale.set(0.9, 0.9, 1);
sleighGroup.add(sleighBeacon);
world.add(sleighGroup);

// Stardust comet trail following sleigh
const trailLen = 38;
const trailPos = new Float32Array(trailLen * 3);
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
const trailMat = new THREE.PointsMaterial({
  size: 0.22,
  map: glowTex,
  color: '#ffd985',
  transparent: true,
  opacity: 0.78,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
world.add(new THREE.Points(trailGeo, trailMat));

/* ========================================================================
   8. Toggleable Museum Crystal Snow Globe Dome (Fresnel GLSL Shader)
   ======================================================================== */
const domeUniforms = {
  uOpacity: { value: 1.0 },
  uColor: { value: new THREE.Color('#d8f0ff') },
};
const domeMesh = new THREE.Mesh(
  new THREE.SphereGeometry(4.42, 48, 36, 0, Math.PI * 2, 0, Math.PI * 0.56),
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: domeUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform vec3 uColor;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float ndotv = clamp(dot(vNormal, vViewDir), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 3.2);
        // Subtle museum-glass curved reflection highlight
        float spec = pow(max(dot(reflect(-normalize(vec3(0.45, 0.72, 0.55)), vNormal), vViewDir), 0.0), 34.0);
        float alpha = (fresnel * 0.34 + spec * 0.52 + 0.025) * uOpacity;
        vec3 col = mix(uColor, vec3(1.0, 0.96, 0.88), spec * 0.85);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  })
);
domeMesh.position.y = 0.04;
domeMesh.scale.set(1.0, 1.24, 1.0); // classic tall museum snow-globe dome enclosing entire star & flare
world.add(domeMesh);

/* ========================================================================
   9. Multi-Layer Interactive Snowfall & Blizzard Vortex
   ======================================================================== */
const snowCount = 1300;
const snowPos = new Float32Array(snowCount * 3);
const snowVel = new Float32Array(snowCount);
const snowDrift = new Float32Array(snowCount);
for (let i = 0; i < snowCount; i++) {
  const r = Math.random() * 13.5;
  const a = Math.random() * Math.PI * 2;
  snowPos[i * 3] = Math.cos(a) * r;
  snowPos[i * 3 + 1] = -2.2 + Math.random() * 11.5;
  snowPos[i * 3 + 2] = Math.sin(a) * r;
  snowVel[i] = 0.48 + Math.random() * 0.88;
  snowDrift[i] = Math.random() * Math.PI * 2;
}
const snowGeoPoints = new THREE.BufferGeometry();
snowGeoPoints.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snowPoints = new THREE.Points(
  snowGeoPoints,
  new THREE.PointsMaterial({
    size: 0.145,
    map: snowTex,
    color: '#ffffff',
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  })
);
scene.add(snowPoints);

/* ========================================================================
   10. Sparkle Celebration Burst Pool
   ======================================================================== */
const sparkCount = 90;
const sparkPos = new Float32Array(sparkCount * 3);
const sparkVelocities = [];
for (let i = 0; i < sparkCount; i++) {
  sparkVelocities.push(new THREE.Vector3());
  sparkPos[i * 3 + 1] = -99;
}
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
const sparkMat = new THREE.PointsMaterial({
  size: 0.28,
  map: glowTex,
  color: '#ffe092',
  transparent: true,
  opacity: 0,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
scene.add(new THREE.Points(sparkGeo, sparkMat));
let sparkLife = 0;

function triggerSparkleBurst() {
  sparkLife = 1.0;
  sparkMat.opacity = 1.0;
  for (let i = 0; i < sparkCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.0 + Math.random() * 4.2;
    sparkPos[i * 3] = -0.5;
    sparkPos[i * 3 + 1] = 2.6;
    sparkPos[i * 3 + 2] = 0;
    sparkVelocities[i].set(
      Math.cos(angle) * speed,
      1.6 + Math.random() * 3.8,
      Math.sin(angle) * speed
    );
  }
  sparkGeo.attributes.position.needsUpdate = true;
}

/* ========================================================================
   11. Interactive Floating 3D Wish Lanterns (localStorage persisted!)
   ======================================================================== */
const wishLanterns = [];
const lanternGeo = new THREE.SphereGeometry(0.14, 14, 14);

function loadWishes() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveWishes(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

let wishes = loadWishes();
if (wishes.length === 0) {
  wishes = [
    { text: 'Warm lights, gentle snow & bright mornings ahead.', color: '#f0cb82' },
    { text: 'Peace and laughter in every home tonight.', color: '#5ad1a8' },
  ];
}

function spawnWishOrb(wish, idx, fromGround = false) {
  const grp = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: wish.color });
  const orb = new THREE.Mesh(lanternGeo, mat);
  grp.add(orb);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: wish.color,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  halo.scale.set(0.82, 0.82, 1);
  grp.add(halo);

  const targetRadius = 2.95 + (idx % 4) * 0.45;
  const targetY = 3.25 + (idx % 5) * 0.48;
  const angle = (idx * 1.9 + Math.random() * 0.5) % (Math.PI * 2);

  world.add(grp);
  wishLanterns.push({
    grp,
    angle,
    speed: 0.14 + (idx % 3) * 0.04,
    radius: targetRadius,
    y: fromGround ? 0.6 : targetY,
    targetY,
    bobPhase: Math.random() * Math.PI * 2,
  });
}

function rebuildWishListUI() {
  const ul = document.getElementById('wish-list');
  const count = document.getElementById('wish-count');
  const clearBtn = document.getElementById('btn-clear-wishes');
  count.textContent = wishes.length;
  clearBtn.hidden = wishes.length === 0;
  ul.innerHTML = '';
  for (const w of wishes.slice().reverse()) {
    const li = document.createElement('li');
    const dot = document.createElement('span');
    dot.className = 'wish-dot';
    dot.style.background = w.color;
    dot.style.boxShadow = `0 0 8px ${w.color}`;
    const txt = document.createElement('span');
    txt.textContent = w.text;
    li.append(dot, txt);
    ul.appendChild(li);
  }
}

wishes.forEach((w, i) => spawnWishOrb(w, i, false));
rebuildWishListUI();

/* ========================================================================
   12. UI Controls & Live State
   ======================================================================== */
let currentMood = MOODS.hearth;
let snowMultiplier = 1.0;
let shakeEnergy = 0;
let domeEnabled = true;
let domeOpacityTarget = 1.0;

const toastEl = document.getElementById('toast');
let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2600);
}

// Mood switcher
const targetColors = {
  skyTop: new THREE.Color(MOODS.hearth.skyTop),
  skyMid: new THREE.Color(MOODS.hearth.skyMid),
  skyHorizon: new THREE.Color(MOODS.hearth.skyHorizon),
  auroraA: new THREE.Color(MOODS.hearth.auroraA),
  auroraB: new THREE.Color(MOODS.hearth.auroraB),
  fog: new THREE.Color(MOODS.hearth.fog),
  key: new THREE.Color(MOODS.hearth.keyColor),
  fill: new THREE.Color(MOODS.hearth.fillColor),
  rim: new THREE.Color(MOODS.hearth.rimColor),
  fairy: new THREE.Color(MOODS.hearth.fairyTint),
};

document.querySelectorAll('.mood-card').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.mood;
    const mood = MOODS[key];
    if (!mood) return;
    currentMood = mood;
    document.querySelectorAll('.mood-card').forEach((b) => b.classList.toggle('active', b === btn));
    targetColors.skyTop.set(mood.skyTop);
    targetColors.skyMid.set(mood.skyMid);
    targetColors.skyHorizon.set(mood.skyHorizon);
    targetColors.auroraA.set(mood.auroraA);
    targetColors.auroraB.set(mood.auroraB);
    targetColors.fog.set(mood.fog);
    targetColors.key.set(mood.keyColor);
    targetColors.fill.set(mood.fillColor);
    targetColors.rim.set(mood.rimColor);
    targetColors.fairy.set(mood.fairyTint);
    musicBox.playBell(659.25, 1.1, 0.14);
    showToast(`Atmosphere: ${mood.label}`);
  });
});

// Snowfall intensity slider
const snowSlider = document.getElementById('snow-intensity');
const snowOutput = document.getElementById('snow-output');
snowSlider.addEventListener('input', () => {
  snowMultiplier = Number(snowSlider.value);
  snowOutput.textContent = snowMultiplier < 0.8 ? 'Gentle' : snowMultiplier < 1.5 ? 'Calm' : 'Flurry';
});

// Globe dome toggle
const domeBtn = document.getElementById('btn-dome');
domeBtn.addEventListener('click', () => {
  domeEnabled = !domeEnabled;
  domeOpacityTarget = domeEnabled ? 1.0 : 0.0;
  domeBtn.setAttribute('aria-pressed', String(domeEnabled));
  showToast(domeEnabled ? 'Crystal snow globe dome on' : 'Open-air winter clearing');
});

// Shake blizzard button
document.getElementById('btn-shake').addEventListener('click', () => {
  shakeEnergy = 1.0;
  musicBox.playShakeSfx();
  showToast('Blizzard swirl triggered!');
});

// Music box toggle
const audioBtn = document.getElementById('btn-audio');
const audioLabel = document.getElementById('audio-label');
const heroAudioBtn = document.getElementById('btn-hero-audio');
function updateAudioUI(playing) {
  audioBtn.setAttribute('aria-pressed', String(playing));
  audioLabel.textContent = playing ? 'Playing' : 'Music';
  heroAudioBtn.textContent = playing ? 'Pause Music Box' : 'Play Music Box';
}
audioBtn.addEventListener('click', () => {
  const playing = musicBox.toggle();
  updateAudioUI(playing);
  showToast(playing ? 'Music box playing' : 'Music box paused');
});
heroAudioBtn.addEventListener('click', () => {
  const playing = musicBox.toggle();
  updateAudioUI(playing);
});

// Wish form submission
document.getElementById('wish-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('wish-input');
  const text = input.value.trim();
  if (!text) return;
  const color = document.querySelector('input[name="wishColor"]:checked').value;
  const wish = { text, color };
  wishes.push(wish);
  if (wishes.length > 14) wishes = wishes.slice(-14);
  saveWishes(wishes);
  spawnWishOrb(wish, wishes.length - 1, true);
  rebuildWishListUI();
  input.value = '';
  triggerSparkleBurst();
  musicBox.playChimeBurst();
  showToast('Your wish lantern is rising into the sky!');
});

document.getElementById('btn-clear-wishes').addEventListener('click', () => {
  wishes = [];
  saveWishes(wishes);
  for (const l of wishLanterns) world.remove(l.grp);
  wishLanterns.length = 0;
  rebuildWishListUI();
  showToast('Cleared wish lanterns');
});

// Greeting card builder
const cardInput = document.getElementById('card-name');
const cardText = document.getElementById('card-text');
const copyStatus = document.getElementById('copy-status');
function buildGreetingMessage(name) {
  const prefix = name ? `Dear ${name}, ` : '';
  return `${prefix}wishing you warm lights, quiet snow, and a year ahead that feels genuinely bright. Merry Christmas 2026!`;
}
cardInput.addEventListener('input', () => {
  cardText.textContent = buildGreetingMessage(cardInput.value.trim());
});
document.getElementById('card-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = buildGreetingMessage(cardInput.value.trim());
  cardText.textContent = msg;
  triggerSparkleBurst();
  shakeEnergy = Math.max(shakeEnergy, 0.55);
  musicBox.playChimeBurst();
  try {
    await navigator.clipboard.writeText(msg);
    copyStatus.textContent = 'Copied to clipboard — ready to share!';
  } catch {
    copyStatus.textContent = 'Greeting ready above (copy it manually).';
  }
});

/* Scroll chapter indicator & camera choreography */
const dots = Array.from(document.querySelectorAll('.dot-link'));
const CHAPTER_VIEWS = [
  // [pos, look] — frames the snow globe cleanly opposite each chapter's text panel!
  { pos: new THREE.Vector3(-1.85, 4.1, 14.8), look: new THREE.Vector3(-1.65, 1.65, 0.0) }, // Hero (globe right, copy left)
  { pos: new THREE.Vector3(2.4, 4.9, 12.2), look: new THREE.Vector3(-1.4, 2.35, -0.1) }, // Wish Sky (globe right, panel left)
  { pos: new THREE.Vector3(-4.0, 3.6, 12.4), look: new THREE.Vector3(1.5, 2.1, -0.1) }, // Twelve Lights (globe left, panel right)
  { pos: new THREE.Vector3(2.8, 2.6, 11.4), look: new THREE.Vector3(-1.2, 1.35, 0.0) }, // Keepsake (globe right, panel left)
];

let scrollProgress = 0;
function updateScroll() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  const idx = Math.min(3, Math.round(scrollProgress * 3));
  dots.forEach((d, i) => d.classList.toggle('active', i === idx));
}
window.addEventListener('scroll', updateScroll, { passive: true });
updateScroll();

/* Pointer drag-to-orbit + gentle parallax */
let isDragging = false;
let lastX = 0;
let lastY = 0;
let orbitYaw = 0;
let targetYaw = 0;
let orbitPitch = 0;
let targetPitch = 0;
let parallaxX = 0;
let parallaxY = 0;

canvas.addEventListener('pointerdown', (e) => {
  isDragging = true;
  lastX = e.clientX;
  lastY = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  parallaxX = (e.clientX / window.innerWidth - 0.5) * 2;
  parallaxY = (e.clientY / window.innerHeight - 0.5) * 2;
  if (!isDragging) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;
  targetYaw += dx * 0.0065;
  targetPitch = Math.max(-0.28, Math.min(0.45, targetPitch + dy * 0.004));
});
window.addEventListener('pointerup', () => {
  isDragging = false;
});

/* Resize handling (responsive FOV so mobile sees whole globe cleanly!) */
function applySize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.fov = w < 640 ? 54 : w < 960 ? 46 : 40;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}
window.addEventListener('resize', applySize);
applySize();

/* Real date-aware footer pill */
const nowDate = new Date();
const countdownPill = document.getElementById('countdown-pill');
if (nowDate.getMonth() === 11 && nowDate.getDate() === 25) {
  countdownPill.textContent = 'Merry Christmas 2026!';
} else {
  const nextXmas = new Date(nowDate.getFullYear(), 11, 25);
  if (nowDate > nextXmas) nextXmas.setFullYear(nextXmas.getFullYear() + 1);
  const days = Math.ceil((nextXmas - nowDate) / (1000 * 60 * 60 * 24));
  countdownPill.textContent = `${days} day${days === 1 ? '' : 's'} to Christmas`;
}

/* ========================================================================
   13. Animation Loop
   ======================================================================== */
const clock = new THREE.Clock();
const tmpPos = new THREE.Vector3();
const tmpLook = new THREE.Vector3();
const fairyBaseColor = new THREE.Color(MOODS.hearth.fairyTint);

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  skyUniforms.uTime.value = t;

  // Smooth mood transitions
  const lerpK = 1 - Math.exp(-dt * 2.4);
  skyUniforms.uTop.value.lerp(targetColors.skyTop, lerpK);
  skyUniforms.uMid.value.lerp(targetColors.skyMid, lerpK);
  skyUniforms.uHorizon.value.lerp(targetColors.skyHorizon, lerpK);
  skyUniforms.uAuroraA.value.lerp(targetColors.auroraA, lerpK);
  skyUniforms.uAuroraB.value.lerp(targetColors.auroraB, lerpK);
  skyUniforms.uAuroraStrength.value = THREE.MathUtils.lerp(
    skyUniforms.uAuroraStrength.value,
    currentMood.auroraStrength,
    lerpK
  );
  scene.fog.color.lerp(targetColors.fog, lerpK);
  keyLight.color.lerp(targetColors.key, lerpK);
  keyLight.intensity = THREE.MathUtils.lerp(keyLight.intensity, currentMood.keyIntensity, lerpK);
  fillLight.color.lerp(targetColors.fill, lerpK);
  fillLight.intensity = THREE.MathUtils.lerp(fillLight.intensity, currentMood.fillIntensity, lerpK);
  rimLight.color.lerp(targetColors.rim, lerpK);
  rimLight.intensity = THREE.MathUtils.lerp(rimLight.intensity, currentMood.rimIntensity, lerpK);
  fairyBaseColor.lerp(targetColors.fairy, lerpK);

  // Globe dome fade
  domeUniforms.uOpacity.value = THREE.MathUtils.lerp(domeUniforms.uOpacity.value, domeOpacityTarget, 1 - Math.exp(-dt * 5));
  domeMesh.visible = domeUniforms.uOpacity.value > 0.01;

  // Gentle auto-orbit + drag damping
  if (!isDragging && !prefersReducedMotion) {
    targetYaw += dt * 0.095;
  }
  orbitYaw = THREE.MathUtils.lerp(orbitYaw, targetYaw, 1 - Math.exp(-dt * 5.2));
  orbitPitch = THREE.MathUtils.lerp(orbitPitch, targetPitch, 1 - Math.exp(-dt * 5.2));

  // Scroll camera interpolation across 4 chapters
  const seg = scrollProgress * (CHAPTER_VIEWS.length - 1);
  const i0 = Math.floor(seg);
  const i1 = Math.min(CHAPTER_VIEWS.length - 1, i0 + 1);
  const alpha = seg - i0;
  const smoothA = alpha * alpha * (3 - 2 * alpha);

  tmpPos.lerpVectors(CHAPTER_VIEWS[i0].pos, CHAPTER_VIEWS[i1].pos, smoothA);
  tmpLook.lerpVectors(CHAPTER_VIEWS[i0].look, CHAPTER_VIEWS[i1].look, smoothA);

  // On mobile, center horizontally and lift the globe into the upper sky cleanly above the copy
  if (window.innerWidth < 780) {
    tmpPos.x = 0.0;
    tmpPos.z *= 1.24;
    tmpPos.y = 4.6;
    tmpLook.set(0.0, -0.55, 0.0);
  }

  // Gentle pointer parallax
  camera.position.set(
    tmpPos.x + parallaxX * 0.45,
    tmpPos.y - parallaxY * 0.25 + orbitPitch * 2.2,
    tmpPos.z
  );
  camera.lookAt(tmpLook);

  // Rotate snow-globe stage subtly (plus tiny shake tremor!)
  world.rotation.y = orbitYaw;
  if (shakeEnergy > 0.01) {
    world.position.x = Math.sin(t * 42) * shakeEnergy * 0.14;
    world.rotation.z = Math.cos(t * 36) * shakeEnergy * 0.025;
    shakeEnergy = Math.max(0, shakeEnergy - dt * 0.42);
  } else {
    world.position.x = 0;
    world.rotation.z = 0;
  }

  // Twinkling fairy lights wave
  for (let i = 0; i < fairyLights.length; i++) {
    const fl = fairyLights[i];
    const pulse = 0.72 + Math.sin(t * fl.speed + fl.phase) * 0.34;
    fl.sprite.scale.setScalar(fl.baseScale * pulse);
    fl.sprite.material.color.copy(fairyBaseColor);
  }

  // Lanterns & hearth warmth flicker
  cabinLight.intensity = 5.0 + Math.sin(t * 6.3) * 0.35 + Math.cos(t * 11.1) * 0.2;
  lanterns.forEach((l) => {
    const p = 0.85 + Math.sin(t * 4.5 + l.phase) * 0.15;
    l.sprite.scale.set(0.68 * p, 0.68 * p, 1);
  });

  // Crown star gentle shimmer
  starGroup.rotation.y = t * 0.45;
  const sp = 2.0 + Math.sin(t * 2.4) * 0.28;
  starFlare.scale.set(sp, sp, 1);

  // Chimney smoke curls rising gently
  for (const puff of smokePuffs) {
    puff.age = (puff.age + dt * 0.22) % 1;
    const a = puff.age;
    puff.sprite.position.set(
      0.45 + Math.sin(t * 0.8 + a * 6.0) * 0.14 + puff.driftX * a,
      2.48 + a * 1.95,
      -0.3 + puff.driftZ * a
    );
    const sz = 0.18 + a * 0.62;
    puff.sprite.scale.set(sz, sz, 1);
    puff.sprite.material.opacity = Math.sin(a * Math.PI) * 0.42;
  }

  // Orbiting Golden Sleigh + Stardust Comet Trail (cleanly outside the taller 4.42x1.24 glass dome!)
  const sleighAngle = t * 0.44;
  const sr = 5.35;
  const sx = Math.cos(sleighAngle) * sr;
  const sz = Math.sin(sleighAngle) * sr * 0.88;
  const sy = 4.35 + Math.sin(sleighAngle * 2.0) * 0.44;
  sleighGroup.position.set(sx, sy, sz);
  sleighGroup.rotation.y = -sleighAngle + Math.PI / 2;
  sleighGroup.rotation.z = Math.cos(sleighAngle * 2.0) * 0.12;

  for (let i = 0; i < trailLen; i++) {
    const ba = sleighAngle - i * 0.048;
    trailPos[i * 3] = Math.cos(ba) * sr;
    trailPos[i * 3 + 1] = 4.35 + Math.sin(ba * 2.0) * 0.44 - i * 0.012;
    trailPos[i * 3 + 2] = Math.sin(ba) * sr * 0.88;
  }
  trailGeo.attributes.position.needsUpdate = true;

  // Floating 3D Wish Lanterns rising into orbit
  for (const l of wishLanterns) {
    l.angle += dt * l.speed;
    l.y = THREE.MathUtils.lerp(l.y, l.targetY, 1 - Math.exp(-dt * 1.1));
    l.grp.position.set(
      Math.cos(l.angle) * l.radius,
      l.y + Math.sin(t * 1.5 + l.bobPhase) * 0.14,
      Math.sin(l.angle) * l.radius
    );
  }

  // Multi-layer falling snow (+ swirl vortex when shaken!)
  const snowArr = snowGeoPoints.attributes.position.array;
  const speedBoost = currentMood.snowSpeed * snowMultiplier + shakeEnergy * 3.8;
  for (let i = 0; i < snowCount; i++) {
    let x = snowArr[i * 3];
    let y = snowArr[i * 3 + 1];
    let z = snowArr[i * 3 + 2];

    y -= snowVel[i] * speedBoost * dt * 1.15;
    if (shakeEnergy > 0.02) {
      const ang = dt * shakeEnergy * 2.6;
      const nx = x * Math.cos(ang) - z * Math.sin(ang);
      const nz = x * Math.sin(ang) + z * Math.cos(ang);
      x = nx;
      z = nz;
      y += Math.sin(t * 5 + snowDrift[i]) * shakeEnergy * dt * 2.1;
    } else {
      x += Math.sin(t * 0.55 + snowDrift[i]) * 0.25 * dt;
    }

    if (y < -2.4) {
      y = 9.0 + Math.random() * 1.8;
      const r = Math.random() * 13.5;
      const a = Math.random() * Math.PI * 2;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
    }
    snowArr[i * 3] = x;
    snowArr[i * 3 + 1] = y;
    snowArr[i * 3 + 2] = z;
  }
  snowGeoPoints.attributes.position.needsUpdate = true;

  // Sparkle burst animation
  if (sparkLife > 0) {
    sparkLife = Math.max(0, sparkLife - dt * 0.65);
    sparkMat.opacity = sparkLife;
    for (let i = 0; i < sparkCount; i++) {
      sparkPos[i * 3] += sparkVelocities[i].x * dt;
      sparkPos[i * 3 + 1] += sparkVelocities[i].y * dt;
      sparkPos[i * 3 + 2] += sparkVelocities[i].z * dt;
      sparkVelocities[i].y -= 3.8 * dt;
    }
    sparkGeo.attributes.position.needsUpdate = true;
  }

  renderer.render(scene, camera);
}

animate();
