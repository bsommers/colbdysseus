// GLB loader (Meshy SuperColby, Parkway Pete, Melanie) + stylized procedural PBR fallbacks, bosses, landmarks, & props.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { COSMETICS, MODEL_YAW_OFFSET, MODELS } from '../core/defs.js';
import * as vfx3d from '../lib/vfx3d.js';

function makeMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.55,
    metalness: opts.metalness ?? 0.12,
    emissive: opts.emissive ?? '#000000',
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: Boolean(opts.transparent),
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
    vertexColors: Boolean(opts.vertexColors),
  });
}

function addPart(parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// ---- Procedural Stylized Character Builders ----
export function buildColbyFallback(cosmeticId = 'classic') {
  const cos = COSMETICS[cosmeticId] || COSMETICS.classic;
  const g = new THREE.Group();
  const fur = makeMat('#eb7c28', { roughness: 0.65 });
  const cream = makeMat('#fde8c8', { roughness: 0.7 });
  const top = makeMat(cos.topColor, { roughness: 0.5 });
  const cape = makeMat(cos.capeColor, { roughness: 0.45, side: THREE.DoubleSide });
  const gold = makeMat(cos.accentColor, { roughness: 0.35, metalness: 0.3, emissive: cos.accentColor, emissiveIntensity: 0.18 });
  const dark = makeMat('#1f2937');
  const eye = makeMat('#22c55e', { emissive: '#16a34a', emissiveIntensity: 0.4 });
  const wood = makeMat('#9a6234', { roughness: 0.7 });

  // Torso & round belly
  addPart(g, new THREE.CapsuleGeometry(0.32, 0.38, 6, 12), top, [0, 0.78, 0]);
  addPart(g, new THREE.SphereGeometry(0.31, 14, 12), cream, [0, 0.62, 0.1]);
  // Chest emblem (generic starburst diamond)
  addPart(g, new THREE.OctahedronGeometry(0.11, 0), gold, [0, 0.88, 0.28], [0, 0, Math.PI * 0.25]);

  // Head & cat ears
  addPart(g, new THREE.SphereGeometry(0.3, 14, 12), fur, [0, 1.28, 0.02]);
  addPart(g, new THREE.SphereGeometry(0.16, 10, 10), cream, [0, 1.21, 0.2]);
  addPart(g, new THREE.ConeGeometry(0.09, 0.18, 4), fur, [-0.18, 1.54, 0], [0, 0, 0.22]);
  addPart(g, new THREE.ConeGeometry(0.09, 0.18, 4), fur, [0.18, 1.54, 0], [0, 0, -0.22]);
  addPart(g, new THREE.SphereGeometry(0.045, 8, 8), eye, [-0.1, 1.32, 0.26]);
  addPart(g, new THREE.SphereGeometry(0.045, 8, 8), eye, [0.1, 1.32, 0.26]);

  // Limbs & white paws
  addPart(g, new THREE.CapsuleGeometry(0.09, 0.22, 4, 8), cream, [-0.15, 0.22, 0]);
  addPart(g, new THREE.CapsuleGeometry(0.09, 0.22, 4, 8), cream, [0.15, 0.22, 0]);
  const armL = addPart(g, new THREE.CapsuleGeometry(0.08, 0.24, 4, 8), top, [-0.36, 0.85, 0.05], [0, 0, 0.35]);
  const armR = addPart(g, new THREE.CapsuleGeometry(0.08, 0.24, 4, 8), top, [0.36, 0.85, 0.12], [-0.4, 0, -0.35]);

  // Oar held in right paw
  const oar = addPart(g, new THREE.CylinderGeometry(0.03, 0.03, 1.25, 8), wood, [0.42, 0.9, 0.42], [1.1, 0, 0]);
  addPart(oar, new THREE.BoxGeometry(0.18, 0.36, 0.04), wood, [0, 0.56, 0]);

  // Billowing cape & tail
  const capeMesh = addPart(g, new THREE.PlaneGeometry(0.76, 0.95, 2, 4), cape, [0, 0.72, -0.34], [0.22, Math.PI, 0]);
  const tail = addPart(g, new THREE.CylinderGeometry(0.05, 0.06, 0.58, 8), fur, [0, 0.45, -0.36], [-0.85, 0, 0]);
  addPart(tail, new THREE.SphereGeometry(0.06, 8, 8), cream, [0, -0.28, 0]);

  // Optional Harbor Bird Cap
  const capGroup = new THREE.Group();
  addPart(capGroup, new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), makeMat('#f97316'), [0, 1.44, 0]);
  addPart(capGroup, new THREE.CylinderGeometry(0.22, 0.22, 0.03, 10, 1, false, -0.7, 1.4), dark, [0, 1.44, 0.1]);
  capGroup.visible = Boolean(cos.cap);
  g.add(capGroup);

  g.userData.procedural = { capeMesh, tail, armL, armR, capGroup, top, cape, gold };
  return g;
}

export function buildPeteFallback() {
  const g = new THREE.Group();
  const fur = makeMat('#3a322d', { roughness: 0.75 });
  const armor = makeMat('#1f2937', { roughness: 0.4, metalness: 0.55 });
  const pink = makeMat('#e2959d', { roughness: 0.65 });
  const red = makeMat('#ef4444', { emissive: '#dc2626', emissiveIntensity: 0.85 });
  const crown = makeMat('#eab308', { roughness: 0.3, metalness: 0.75 });

  addPart(g, new THREE.CapsuleGeometry(0.32, 0.52, 6, 12), armor, [0, 0.85, 0.05], [0.18, 0, 0]);
  addPart(g, new THREE.SphereGeometry(0.26, 12, 10), fur, [0, 1.42, 0.16]);
  addPart(g, new THREE.ConeGeometry(0.14, 0.34, 8), fur, [0, 1.38, 0.42], [Math.PI * 0.5, 0, 0]);
  addPart(g, new THREE.SphereGeometry(0.11, 8, 8), pink, [-0.2, 1.62, 0.05]);
  addPart(g, new THREE.SphereGeometry(0.11, 8, 8), pink, [0.2, 1.62, 0.05]);
  addPart(g, new THREE.SphereGeometry(0.04, 6, 6), red, [-0.09, 1.46, 0.38]);
  addPart(g, new THREE.SphereGeometry(0.04, 6, 6), red, [0.09, 1.46, 0.38]);
  // Spiked crown prop
  addPart(g, new THREE.CylinderGeometry(0.16, 0.14, 0.12, 6), crown, [0, 1.68, 0.15]);
  addPart(g, new THREE.CapsuleGeometry(0.08, 0.35, 4, 8), fur, [-0.16, 0.28, 0]);
  addPart(g, new THREE.CapsuleGeometry(0.08, 0.35, 4, 8), fur, [0.16, 0.28, 0]);
  addPart(g, new THREE.CapsuleGeometry(0.08, 0.35, 4, 8), armor, [-0.36, 0.95, 0.15], [0.4, 0, 0.3]);
  addPart(g, new THREE.CapsuleGeometry(0.08, 0.35, 4, 8), armor, [0.36, 0.95, 0.15], [0.4, 0, -0.3]);
  addPart(g, new THREE.CylinderGeometry(0.03, 0.015, 0.95, 8), pink, [0, 0.35, -0.45], [-1.05, 0, 0]);
  return g;
}

export function buildMelanieFallback() {
  const g = new THREE.Group();
  const card = makeMat('#2563eb', { roughness: 0.65 });
  const blouse = makeMat('#fef3c7', { roughness: 0.7 });
  const pants = makeMat('#6b705c', { roughness: 0.7 });
  const hair = makeMat('#9ca3af', { roughness: 0.75 });
  const skin = makeMat('#f5d0b5', { roughness: 0.6 });
  const glass = makeMat('#111827', { roughness: 0.3 });
  const toilet = makeMat('#f8fafc', { roughness: 0.25 });

  addPart(g, new THREE.CapsuleGeometry(0.24, 0.45, 6, 10), card, [0, 0.92, 0]);
  addPart(g, new THREE.BoxGeometry(0.22, 0.42, 0.22), blouse, [0, 0.95, 0.12]);
  addPart(g, new THREE.CapsuleGeometry(0.11, 0.45, 4, 8), pants, [-0.13, 0.32, 0]);
  addPart(g, new THREE.CapsuleGeometry(0.11, 0.45, 4, 8), pants, [0.13, 0.32, 0]);
  addPart(g, new THREE.SphereGeometry(0.21, 12, 10), skin, [0, 1.44, 0.02]);
  addPart(g, new THREE.SphereGeometry(0.24, 12, 10), hair, [0, 1.5, -0.05]);
  addPart(g, new THREE.BoxGeometry(0.22, 0.05, 0.06), glass, [0, 1.46, 0.2]);
  // Tiny white toilet hat gag balanced on her hair per LadyMelanie.jpeg
  addPart(g, new THREE.CylinderGeometry(0.11, 0.08, 0.12, 10), toilet, [0, 1.72, 0]);
  addPart(g, new THREE.BoxGeometry(0.14, 0.16, 0.06), toilet, [0, 1.81, -0.07]);
  return g;
}

function buildQuadrupedKujo() {
  const g = new THREE.Group();
  const fawn = makeMat('#c89c68', { roughness: 0.65 });
  const muzzle = makeMat('#272220', { roughness: 0.7 });
  const cape = makeMat('#dc2626', { roughness: 0.45, side: THREE.DoubleSide });
  const collar = makeMat('#78350f', { roughness: 0.6 });

  addPart(g, new THREE.CapsuleGeometry(0.32, 0.75, 6, 12), fawn, [0, 0.72, 0], [Math.PI * 0.5, 0, 0]);
  addPart(g, new THREE.SphereGeometry(0.25, 12, 10), fawn, [0, 0.95, 0.58]);
  addPart(g, new THREE.BoxGeometry(0.2, 0.16, 0.22), muzzle, [0, 0.9, 0.78]);
  addPart(g, new THREE.ConeGeometry(0.06, 0.16, 4), muzzle, [-0.14, 1.18, 0.55]);
  addPart(g, new THREE.ConeGeometry(0.06, 0.16, 4), muzzle, [0.14, 1.18, 0.55]);
  addPart(g, new THREE.TorusGeometry(0.22, 0.04, 6, 14), collar, [0, 0.85, 0.36], [0.4, 0, 0]);
  addPart(g, new THREE.PlaneGeometry(0.65, 0.88), cape, [0, 1.05, -0.05], [-Math.PI * 0.42, 0, 0]);
  for (const [lx, lz] of [[-0.18, 0.35], [0.18, 0.35], [-0.18, -0.35], [0.18, -0.35]]) {
    addPart(g, new THREE.CapsuleGeometry(0.08, 0.38, 4, 8), fawn, [lx, 0.28, lz]);
  }
  return g;
}

function buildTripper() {
  const g = new THREE.Group();
  const fur = makeMat('#6b4c35', { roughness: 0.6 });
  const green = makeMat('#10b981', { roughness: 0.35, emissive: '#059669', emissiveIntensity: 0.5 });
  const dark = makeMat('#111827', { roughness: 0.5 });
  const white = makeMat('#f8fafc', { roughness: 0.45 });
  const glow = makeMat('#6ee7b7', { emissive: '#34d399', emissiveIntensity: 1.4 });

  addPart(g, new THREE.CapsuleGeometry(0.28, 0.5, 6, 10), green, [0, 0.9, 0]);
  addPart(g, new THREE.CapsuleGeometry(0.11, 0.42, 4, 8), dark, [-0.14, 0.32, 0]);
  addPart(g, new THREE.CapsuleGeometry(0.11, 0.42, 4, 8), dark, [0.14, 0.32, 0]);
  addPart(g, new THREE.SphereGeometry(0.24, 12, 10), fur, [0, 1.42, 0]);
  addPart(g, new THREE.BoxGeometry(0.32, 0.09, 0.14), green, [0, 1.44, 0.18]);
  addPart(g, new THREE.ConeGeometry(0.07, 0.16, 4), fur, [-0.14, 1.65, 0]);
  addPart(g, new THREE.ConeGeometry(0.07, 0.16, 4), fur, [0.14, 1.65, 0]);
  addPart(g, new THREE.TorusGeometry(0.09, 0.02, 6, 14), glow, [0, 1.0, 0.27]);
  addPart(g, new THREE.SphereGeometry(0.11, 8, 8), white, [0.38, 1.25, 0.25]);
  addPart(g, new THREE.TorusGeometry(0.13, 0.025, 6, 14), glow, [0.38, 1.25, 0.25]);
  return g;
}

export function buildEnemyMesh(archetype) {
  const g = new THREE.Group();
  if (archetype === 'pete') return buildPeteFallback();
  if (archetype === 'gantry_cyclops') {
    const rust = makeMat('#c2410c', { roughness: 0.5, metalness: 0.55 });
    const steel = makeMat('#475569', { roughness: 0.45, metalness: 0.65 });
    const lens = makeMat('#ef4444', { emissive: '#ff2d20', emissiveIntensity: 1.5 });
    addPart(g, new THREE.BoxGeometry(1.1, 1.5, 0.9), rust, [0, 1.15, 0]);
    addPart(g, new THREE.BoxGeometry(0.35, 0.85, 0.35), steel, [-0.35, 0.42, 0]);
    addPart(g, new THREE.BoxGeometry(0.35, 0.85, 0.35), steel, [0.35, 0.42, 0]);
    addPart(g, new THREE.CylinderGeometry(0.28, 0.28, 0.35, 14), lens, [0, 1.65, 0.48], [Math.PI * 0.5, 0, 0]);
    addPart(g, new THREE.BoxGeometry(0.24, 0.24, 1.2), rust, [0.65, 1.55, 0.35]);
    return g;
  }
  if (archetype === 'siren_tower') {
    const steel = makeMat('#64748b', { roughness: 0.4, metalness: 0.7 });
    const cyan = makeMat('#38bdf8', { emissive: '#0ea5e9', emissiveIntensity: 1.2 });
    addPart(g, new THREE.CylinderGeometry(0.18, 0.55, 2.2, 6), steel, [0, 1.1, 0]);
    addPart(g, new THREE.TorusGeometry(0.45, 0.05, 8, 18), cyan, [0, 1.75, 0], [Math.PI * 0.5, 0, 0]);
    addPart(g, new THREE.SphereGeometry(0.22, 10, 10), cyan, [0, 2.2, 0]);
    return g;
  }
  if (archetype === 'forge_sorceress') {
    const cloak = makeMat('#9a3412', { roughness: 0.6 });
    const glow = makeMat('#fb923c', { emissive: '#f97316', emissiveIntensity: 1.1 });
    const gold = makeMat('#facc15', { metalness: 0.7, roughness: 0.3 });
    addPart(g, new THREE.ConeGeometry(0.55, 1.45, 10), cloak, [0, 0.75, 0]);
    addPart(g, new THREE.SphereGeometry(0.24, 10, 10), glow, [0, 1.55, 0]);
    addPart(g, new THREE.CylinderGeometry(0.04, 0.04, 1.85, 8), gold, [0.45, 0.95, 0.2]);
    addPart(g, new THREE.OctahedronGeometry(0.16, 0), glow, [0.45, 1.9, 0.2]);
    return g;
  }
  if (archetype === 'marsh_ghost') {
    const spirit = makeMat('#5eead4', { transparent: true, opacity: 0.78, emissive: '#14b8a6', emissiveIntensity: 0.85 });
    addPart(g, new THREE.ConeGeometry(0.42, 1.35, 10), spirit, [0, 0.95, 0]);
    addPart(g, new THREE.SphereGeometry(0.25, 10, 10), spirit, [0, 1.55, 0]);
    return g;
  }
  if (archetype === 'suitor_gull') {
    const white = makeMat('#f1f5f9', { roughness: 0.55 });
    const grey = makeMat('#64748b', { roughness: 0.6 });
    const beak = makeMat('#f59e0b');
    addPart(g, new THREE.CapsuleGeometry(0.26, 0.4, 6, 10), white, [0, 0.75, 0]);
    addPart(g, new THREE.SphereGeometry(0.22, 10, 10), white, [0, 1.2, 0.08]);
    addPart(g, new THREE.ConeGeometry(0.08, 0.26, 6), beak, [0, 1.18, 0.32], [Math.PI * 0.5, 0, 0]);
    addPart(g, new THREE.BoxGeometry(0.95, 0.1, 0.35), grey, [0, 0.9, -0.05]);
    return g;
  }
  if (archetype === 'suitor_raccoon') {
    const coat = makeMat('#475569', { roughness: 0.75 });
    const mask = makeMat('#111827', { roughness: 0.5 });
    const lid = makeMat('#94a3b8', { metalness: 0.75, roughness: 0.3 });
    addPart(g, new THREE.CapsuleGeometry(0.3, 0.45, 6, 10), coat, [0, 0.75, 0]);
    addPart(g, new THREE.SphereGeometry(0.24, 10, 10), coat, [0, 1.25, 0.04]);
    addPart(g, new THREE.BoxGeometry(0.32, 0.09, 0.14), mask, [0, 1.28, 0.18]);
    addPart(g, new THREE.CylinderGeometry(0.38, 0.38, 0.06, 12), lid, [-0.4, 0.85, 0.22], [0, 0, Math.PI * 0.5]);
    return g;
  }
  // lotus_patron default
  const shirt = makeMat('#0d9488', { roughness: 0.7 });
  const skin = makeMat('#eab38f', { roughness: 0.6 });
  addPart(g, new THREE.CapsuleGeometry(0.28, 0.5, 6, 10), shirt, [0, 0.75, 0]);
  addPart(g, new THREE.SphereGeometry(0.22, 10, 10), skin, [0, 1.32, 0]);
  return g;
}

// ---- Waste Beast Boss Rig (Body + 6 Articulated Limb3D Chains) ----
export function buildWasteBeastRig() {
  const g = new THREE.Group();
  const lionFur = makeMat('#d97706', { roughness: 0.65 });
  const mane = makeMat('#451a03', { roughness: 0.8 });
  const heartMat = makeMat('#14b8a6', { emissive: '#2dd4bf', emissiveIntensity: 1.1, roughness: 0.25 });

  // Central Chimera Lion Body
  addPart(g, new THREE.CapsuleGeometry(1.5, 2.8, 8, 14), lionFur, [0, 1.85, 0], [Math.PI * 0.5, 0, 0]);
  addPart(g, new THREE.SphereGeometry(1.75, 14, 12), mane, [0, 2.2, -1.35]);
  const coreMesh = addPart(g, new THREE.OctahedronGeometry(0.95, 1), heartMat, [0, 1.8, 0]);
  for (const [lx, lz] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) {
    addPart(g, new THREE.CapsuleGeometry(0.35, 1.1, 6, 8), lionFur, [lx, 0.85, lz]);
  }

  // 6 Dynamic Limb3D segment pools & heads
  const neckMats = {
    lion_head: makeMat('#f59e0b', { roughness: 0.55 }),
    goat_pale: makeMat('#fef3c7', { roughness: 0.6 }),
    goat_dark: makeMat('#334155', { roughness: 0.6 }),
    snake_left: makeMat('#16a34a', { roughness: 0.45 }),
    snake_right: makeMat('#15803d', { roughness: 0.45 }),
    tail_whip: makeMat('#78350f', { roughness: 0.65 }),
  };
  const weakMat = makeMat('#facc15', { emissive: '#eab308', emissiveIntensity: 1.4 });
  const limbGroups = {};
  for (const [pid, mat] of Object.entries(neckMats)) {
    const lg = new THREE.Group();
    const segs = [];
    for (let i = 0; i < 8; i++) {
      const m = addPart(lg, new THREE.CylinderGeometry(0.5, 0.6, 1, 10), mat);
      segs.push(m);
    }
    const head = new THREE.Group();
    const skull = addPart(head, new THREE.SphereGeometry(0.68, 12, 10), mat);
    const bulb = addPart(head, new THREE.SphereGeometry(0.4, 10, 8), weakMat.clone(), [0, -0.35, 0.25]);
    if (pid.startsWith('goat')) {
      addPart(head, new THREE.ConeGeometry(0.14, 0.65, 6), makeMat('#cbd5e1'), [-0.28, 0.58, -0.1], [-0.3, 0, 0.25]);
      addPart(head, new THREE.ConeGeometry(0.14, 0.65, 6), makeMat('#cbd5e1'), [0.28, 0.58, -0.1], [-0.3, 0, -0.25]);
    } else if (pid === 'lion_head') {
      addPart(head, new THREE.TorusGeometry(0.66, 0.24, 8, 14), mane, [0, 0, -0.15]);
    }
    lg.add(head);
    g.add(lg);
    limbGroups[pid] = { group: lg, segs, head, skull, bulb };
  }

  return { group: g, coreMesh, heartMat, limbGroups };
}

// ---- Whirlpool Charybdis Animated Funnel Mesh ----
export function buildWhirlpoolWater() {
  const geo = new THREE.PlaneGeometry(42, 42, 44, 44);
  geo.rotateX(-Math.PI * 0.5);
  const count = geo.attributes.position.count;
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const mat = makeMat('#ffffff', { roughness: 0.2, metalness: 0.1, vertexColors: true, transparent: true, opacity: 0.92 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;

  const restPos = new Float32Array(geo.attributes.position.array);
  const cDeep = new THREE.Color('#04161e');
  const cMid = new THREE.Color('#1e6e7d');
  const cFoam = new THREE.Color('#dff7f7');
  const tmp = new THREE.Color();

  const maw = addPart(mesh, new THREE.TorusGeometry(2.1, 0.42, 10, 24), makeMat('#2dd4bf', { emissive: '#14b8a6', emissiveIntensity: 1.5 }), [0, -0.6, 0], [Math.PI * 0.5, 0, 0]);

  return {
    mesh,
    maw,
    update(waterDef, t) {
      if (!waterDef) return;
      const pos = geo.attributes.position;
      const col = geo.attributes.color;
      const vis = waterDef.visual;
      const fld = waterDef.field;
      const R = fld?.radius || 17;
      for (let i = 0; i < pos.count; i++) {
        const x = restPos[i * 3];
        const z = restPos[i * 3 + 2];
        const y = vfx3d.surfaceHeight(waterDef, x, z, t);
        pos.setY(i, y);

        const r = Math.hypot(x, z);
        const ang = Math.atan2(z, x);
        const swirl = vfx3d.swirlAngle(vis, fld, Math.min(r, R), t);
        const arm = 0.5 + 0.5 * Math.cos((vis.arms || 6) * (ang - swirl));
        const depthT = Math.min(1, r / R);
        tmp.copy(cDeep).lerp(cMid, depthT);
        if (r < R && arm > 0.72) tmp.lerp(cFoam, (arm - 0.72) * 2.4 * (vis.foam || 0.7));
        col.setXYZ(i, tmp.r, tmp.g, tmp.b);
      }
      pos.needsUpdate = true;
      col.needsUpdate = true;
      geo.computeVertexNormals();
      maw.rotation.z = t * 1.6;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}

export function buildWoodenSkiff() {
  const g = new THREE.Group();
  const hull = makeMat('#78350f', { roughness: 0.72 });
  const trim = makeMat('#d97706', { roughness: 0.5 });
  addPart(g, new THREE.BoxGeometry(1.6, 0.45, 3.0), hull, [0, 0.2, 0]);
  addPart(g, new THREE.ConeGeometry(0.85, 1.1, 4), trim, [0, 0.25, -1.9], [-Math.PI * 0.5, Math.PI * 0.25, 0]);
  return g;
}

export function buildGoldenEggDigester(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const gold = makeMat('#eab308', { roughness: 0.25, metalness: 0.78 });
  const steel = makeMat('#334155', { roughness: 0.45, metalness: 0.65 });
  addPart(g, new THREE.CylinderGeometry(2.3, 2.6, 2.2, 16), steel, [0, 1.1, 0]);
  const dome = addPart(g, new THREE.SphereGeometry(2.35, 18, 14), gold, [0, 4.4, 0]);
  dome.scale.set(1, 1.48, 1);
  addPart(g, new THREE.TorusGeometry(2.55, 0.14, 8, 24), steel, [0, 3.2, 0], [Math.PI * 0.5, 0, 0]);
  return g;
}

export function buildValveMesh() {
  const g = new THREE.Group();
  const post = makeMat('#475569', { metalness: 0.6, roughness: 0.4 });
  const wheel = makeMat('#ef4444', { roughness: 0.35, emissive: '#991b1b', emissiveIntensity: 0.5 });
  addPart(g, new THREE.CylinderGeometry(0.12, 0.16, 1.1, 10), post, [0, 0.55, 0]);
  const rim = addPart(g, new THREE.TorusGeometry(0.45, 0.08, 8, 18), wheel, [0, 1.15, 0]);
  g.userData.wheel = rim;
  g.userData.mat = wheel;
  return g;
}

export function buildPickupMesh(item) {
  const g = new THREE.Group();
  if (item === 'heart_crab') {
    const m = makeMat('#f43f5e', { emissive: '#e11d48', emissiveIntensity: 0.65 });
    addPart(g, new THREE.SphereGeometry(0.34, 12, 10), m, [0, 0.45, 0]);
    addPart(g, new THREE.SphereGeometry(0.14, 8, 8), m, [-0.36, 0.6, 0.12]);
    addPart(g, new THREE.SphereGeometry(0.14, 8, 8), m, [0.36, 0.6, 0.12]);
  } else if (item === 'muse_token') {
    const m = makeMat('#38bdf8', { emissive: '#0284c7', emissiveIntensity: 1.0, metalness: 0.5, roughness: 0.2 });
    addPart(g, new THREE.OctahedronGeometry(0.42, 0), m, [0, 0.7, 0]);
  } else if (item.startsWith('gift_')) {
    const m = makeMat('#2dd4bf', { emissive: '#14b8a6', emissiveIntensity: 1.2, metalness: 0.4, roughness: 0.25 });
    addPart(g, new THREE.CylinderGeometry(0.42, 0.52, 0.45, 12), makeMat('#334155'), [0, 0.22, 0]);
    addPart(g, new THREE.OctahedronGeometry(0.4, 1), m, [0, 0.95, 0]);
  } else if (item === 'drum_bomb') {
    addPart(g, new THREE.CylinderGeometry(0.45, 0.45, 0.9, 12), makeMat('#dc2626', { emissive: '#7f1d1d', emissiveIntensity: 0.5 }), [0, 0.45, 0]);
  } else {
    const m = makeMat('#fbbf24', { emissive: '#d97706', emissiveIntensity: 0.55, metalness: 0.75, roughness: 0.25 });
    addPart(g, new THREE.CylinderGeometry(0.32, 0.32, 0.1, 14), m, [0, 0.55, 0], [Math.PI * 0.5, 0, 0]);
  }
  return g;
}

// ---- Main Model Library with Async GLB Loader ----
export function createModelLibrary({ nomodels = false } = {}) {
  const glbCache = new Map();
  let loadingPromise = null;

  function normalizeGLB(gltf, spec) {
    const root = gltf.scene;
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    box.getSize(size);
    const scale = spec.targetHeight / Math.max(0.1, size.y);
    root.scale.setScalar(scale);
    root.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(root);
    root.position.y -= box2.min.y;
    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return { root, clips: gltf.animations || [] };
  }

  async function loadAll() {
    if (nomodels) return;
    if (loadingPromise) return loadingPromise;
    const loader = new GLTFLoader();
    loadingPromise = Promise.all(
      Object.entries(MODELS).map(async ([key, spec]) => {
        try {
          const gltf = await loader.loadAsync(`./${spec.path}`);
          glbCache.set(key, normalizeGLB(gltf, spec));
        } catch {
          // Procedural fallback remains seamlessly active
        }
      }),
    );
    return loadingPromise;
  }

  function createActorRig(key, fallbackFn) {
    const container = new THREE.Group();
    const fallback = fallbackFn();
    container.add(fallback);

    const entry = {
      container,
      key,
      fallback,
      glbMounted: false,
      mixer: null,
      actions: {},
      currentAction: null,
      cosmeticAttach: null,
      tryMountGLB() {
        if (this.glbMounted || nomodels) return;
        const cached = glbCache.get(key);
        if (!cached) return;
        this.glbMounted = true;
        fallback.visible = false;
        const cloned = cloneSkinned(cached.root);
        container.add(cloned);
        const mixer = new THREE.AnimationMixer(cloned);
        this.mixer = mixer;
        for (const clip of cached.clips) {
          this.actions[clip.name] = mixer.clipAction(clip);
        }
        const first = cached.clips.find((c) => /walk/i.test(c.name)) || cached.clips[0];
        if (first) {
          const act = this.actions[first.name];
          act.play();
          this.currentAction = first.name;
        }
      },
      setClip(name, speed = 1) {
        if (!this.mixer) return;
        const act = this.actions[name];
        if (!act) return;
        act.timeScale = speed;
        if (this.currentAction === name) return;
        const prev = this.actions[this.currentAction];
        act.reset().play();
        if (prev) prev.crossFadeTo(act, 0.14, true);
        this.currentAction = name;
      },
      applyCosmetic(cosmeticId) {
        const cos = COSMETICS[cosmeticId] || COSMETICS.classic;
        if (fallback.userData.procedural) {
          const p = fallback.userData.procedural;
          p.top.color.set(cos.topColor);
          p.cape.color.set(cos.capeColor);
          p.gold.color.set(cos.accentColor);
          p.capGroup.visible = Boolean(cos.cap);
        }
        if (this.glbMounted && key === 'colby') {
          if (!this.cosmeticAttach) {
            this.cosmeticAttach = new THREE.Group();
            const cap = addPart(
              this.cosmeticAttach,
              new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
              makeMat('#f97316'),
              [0, 1.48, 0],
            );
            addPart(cap, new THREE.CylinderGeometry(0.2, 0.2, 0.03, 10, 1, false, -0.7, 1.4), makeMat('#111827'), [0, 0, 0.1]);
            const ribbon = addPart(
              this.cosmeticAttach,
              new THREE.PlaneGeometry(0.7, 0.9),
              makeMat(cos.capeColor, { side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
              [0, 0.72, -0.26],
              [0.2, Math.PI, 0],
            );
            this.cosmeticAttach.userData = { cap, ribbon };
            container.add(this.cosmeticAttach);
          }
          const { cap, ribbon } = this.cosmeticAttach.userData;
          cap.visible = Boolean(cos.cap);
          ribbon.visible = cosmeticId !== 'classic';
          ribbon.material.color.set(cos.capeColor);
        }
      },
      update(dt, animState, tNow) {
        this.tryMountGLB();
        if (this.mixer) {
          if (animState === 'idle') {
            this.setClip(this.actions.air_squat ? 'air_squat' : 'Walking', 0.15);
            container.position.y = Math.sin(tNow * 3.0) * 0.015;
          } else if (animState === 'run' || animState === 'sprint' || animState === 'dodge') {
            this.setClip('Running', animState === 'sprint' ? 1.25 : 1.0);
          } else if (animState === 'attack' || animState === 'jump' || animState === 'glide') {
            this.setClip(this.actions._360_Power_Spin_Jump ? '_360_Power_Spin_Jump' : (this.actions.Boxing_Practice ? 'Boxing_Practice' : 'Running'), 1.8);
          } else {
            this.setClip('Walking', 1.0);
          }
          this.mixer.update(dt);
        } else if (fallback.userData.procedural) {
          const p = fallback.userData.procedural;
          p.capeMesh.rotation.x = 0.22 + (animState === 'idle' ? 0.06 : 0.45) + Math.sin(tNow * 8) * 0.08;
          p.tail.rotation.z = Math.sin(tNow * 5) * 0.25;
          if (animState === 'attack') {
            p.armR.rotation.x = -1.3 + Math.sin(tNow * 24) * 0.6;
          } else {
            p.armR.rotation.x = -0.4 + (animState === 'idle' ? 0 : Math.sin(tNow * 10) * 0.35);
          }
        }
      },
    };
    return entry;
  }

  return {
    loadAll,
    createActorRig,
    buildColbyFallback,
    buildPeteFallback,
    buildMelanieFallback,
    buildQuadrupedKujo,
    buildTripper,
    buildEnemyMesh,
    buildWasteBeastRig,
    buildWhirlpoolWater,
    buildWoodenSkiff,
    buildGoldenEggDigester,
    buildValveMesh,
    buildPickupMesh,
    MODEL_YAW_OFFSET,
  };
}
