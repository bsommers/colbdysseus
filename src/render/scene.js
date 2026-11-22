// Master Three.js scene renderer: procedural stage geometry/textures, characters, bosses, limbs, water, FX & camera.
import * as THREE from 'three';
import { MODEL_YAW_OFFSET } from '../core/defs.js';
import { createFx } from './fx.js';
import { buildLighting } from './lighting.js';
import { createModelLibrary } from './models.js';
import { createPost } from './post.js';

function makeGridTexture(c1, c2, step = 32) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = c1;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = c2;
  ctx.lineWidth = 2;
  for (let i = 0; i <= 128; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

const STAGE_PALETTES = [
  { floor: ['#334155', '#475569'], wall: '#9a3412', accent: '#f59e0b' }, // L1 Fells Point brick & wood dock
  { floor: ['#3f3f46', '#52525b'], wall: '#0284c7', accent: '#f97316' }, // L2 Dundalk Marine Terminal containers
  { floor: ['#3b4252', '#4c566a'], wall: '#64748b', accent: '#fbbf24' }, // L3 Patapsco Key Bridge steel truss
  { floor: ['#292524', '#44403c'], wall: '#7c2d12', accent: '#fb923c' }, // L4 Sparrows Point steelworks
  { floor: ['#1e3a3a', '#285252'], wall: '#3f6212', accent: '#5eead4' }, // L5 Bear Creek cypress marsh
  { floor: ['#27323f', '#374759'], wall: '#0f766e', accent: '#eab308' }, // L6A Golden Egg Digesters
  { floor: ['#1e293b', '#334155'], wall: '#0369a1', accent: '#2dd4bf' }, // L6B Back River Whirlpool
  { floor: ['#452c1e', '#63412c'], wall: '#b91c1c', accent: '#facc15' }, // L6C Dundalk Home Dock
];

function buildRampGeometry(size) {
  const [w, h, l] = [size[0] / 2, size[1] / 2, size[2] / 2];
  // Climbs toward +Z (matches level3d rampTris)
  const A = [-w, -h, -l], B = [w, -h, -l], C = [-w, -h, l], D = [w, -h, l], E = [-w, h, l], F = [w, h, l];
  const verts = [
    ...B, ...A, ...E, ...B, ...E, ...F, // slope
    ...C, ...D, ...F, ...C, ...F, ...E, // back
    ...A, ...B, ...D, ...A, ...D, ...C, // bottom
    ...A, ...C, ...E,                   // left
    ...B, ...F, ...D,                   // right
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

export function createRenderer(canvas, { bus, settings, nomodels = false } = {}) {
  const quality = settings?.get('quality') || 'high';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: quality !== 'low', powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'high' ? 2 : 1.5));
  renderer.setSize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, false);
  renderer.shadowMap.enabled = quality !== 'low';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(68, (canvas.clientWidth || 1280) / (canvas.clientHeight || 720), 0.15, 320);

  const lighting = buildLighting(scene, renderer, 0);
  const post = createPost(renderer, scene, camera, quality);
  const fx = createFx(scene, bus);
  const models = createModelLibrary({ nomodels });

  const levelGroup = new THREE.Group();
  const dynamicGroup = new THREE.Group();
  scene.add(levelGroup, dynamicGroup);

  let builtStageIdx = -1;
  let colbyRig = null;
  let skiffMesh = null;
  let enemyMeshes = new Map();
  let valveMeshes = new Map();
  let shrineMeshes = new Map();
  let pickupMeshes = new Map();
  let npcRigs = new Map();
  let hazardMeshes = [];
  let projMeshes = [];
  let allyMesh = null;
  let wasteBeastRig = null;
  let whirlWater = null;
  let floorTex = null;

  function clearGroup(grp) {
    while (grp.children.length) {
      const c = grp.children.pop();
      c.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material.dispose();
        }
      });
    }
  }

  function rebuildStage(state) {
    builtStageIdx = state.stageIdx;
    lighting.setStage(state.stageIdx);
    clearGroup(levelGroup);
    clearGroup(dynamicGroup);
    if (floorTex) { floorTex.dispose(); floorTex = null; }
    if (whirlWater) { whirlWater.dispose(); whirlWater = null; }

    enemyMeshes = new Map();
    valveMeshes = new Map();
    shrineMeshes = new Map();
    pickupMeshes = new Map();
    npcRigs = new Map();
    hazardMeshes = [];
    projMeshes = [];
    wasteBeastRig = null;

    const pal = STAGE_PALETTES[state.stageIdx] || STAGE_PALETTES[0];
    floorTex = makeGridTexture(pal.floor[0], pal.floor[1]);
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78, metalness: 0.08 });
    const wallMat = new THREE.MeshStandardMaterial({ color: pal.wall, roughness: 0.65, metalness: 0.18 });
    const rampMat = new THREE.MeshStandardMaterial({ color: pal.accent, roughness: 0.55, metalness: 0.25 });

    // Level3D pieces -> 3D meshes
    for (const p of state.level.pieces) {
      if (p.type === 'box') {
        const isGround = p.id.includes('ground') || p.id.includes('yard') || p.id.includes('deck') || p.id.includes('bed') || p.id.includes('bank') || p.id.includes('floor') || p.id.includes('bridge') || p.id.includes('dock') || p.id.includes('pier') || p.id.includes('causeway') || p.id.includes('island');
        const mat = p.id.includes('container')
          ? new THREE.MeshStandardMaterial({ color: p.id.endsWith('1') ? '#dc2626' : p.id.endsWith('2') ? '#0284c7' : '#ca8a04', roughness: 0.5, metalness: 0.4 })
          : (isGround ? floorMat : wallMat);
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(p.size[0], p.size[1], p.size[2]), mat);
        mesh.position.set(p.pos[0], p.pos[1], p.pos[2]);
        mesh.rotation.y = ((p.yaw || 0) * Math.PI) / 180;
        mesh.castShadow = !isGround;
        mesh.receiveShadow = true;
        levelGroup.add(mesh);
      } else if (p.type === 'ramp') {
        const mesh = new THREE.Mesh(buildRampGeometry(p.size), rampMat);
        mesh.position.set(p.pos[0], p.pos[1], p.pos[2]);
        mesh.rotation.y = ((p.yaw || 0) * Math.PI) / 180;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        levelGroup.add(mesh);
      } else if (p.type === 'heightmap') {
        const rows = p.heights.length;
        const cols = p.heights[0].length;
        const cs = p.cellSize;
        const geo = new THREE.PlaneGeometry((cols - 1) * cs, (rows - 1) * cs, cols - 1, rows - 1);
        geo.rotateX(-Math.PI * 0.5);
        geo.translate(p.pos[0] + ((cols - 1) * cs) * 0.5, p.pos[1], p.pos[2] + ((rows - 1) * cs) * 0.5);
        const pos = geo.attributes.position;
        for (let j = 0; j < rows; j++) {
          for (let i = 0; i < cols; i++) {
            pos.setY(j * cols + i, p.pos[1] + p.heights[j][i]);
          }
        }
        geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo, floorMat);
        mesh.receiveShadow = true;
        levelGroup.add(mesh);
      }
    }

    // Stage-Specific Environmental Landmarks
    if (state.stageIdx === 2) {
      // Dignified Key Bridge truss arches + horizon glow
      const trussMat = new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.7, roughness: 0.35 });
      for (const z of [-10, 0, 10]) {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.35, 8, 24, Math.PI), trussMat);
        arch.position.set(0, 0, z);
        levelGroup.add(arch);
      }
    } else if (state.stageIdx === 5) {
      // 6 Golden Egg Digesters around Back River WWTP
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI * 2) / 6;
        levelGroup.add(models.buildGoldenEggDigester(Math.cos(ang) * 18.5, Math.sin(ang) * 18.5));
      }
      // Central glowing Muck Reactor Pit disc
      const pit = new THREE.Mesh(
        new THREE.CircleGeometry(4.5, 32),
        new THREE.MeshStandardMaterial({ color: '#14b8a6', emissive: '#0d9488', emissiveIntensity: 1.1, roughness: 0.2 }),
      );
      pit.rotation.x = -Math.PI * 0.5;
      pit.position.y = 0.03;
      levelGroup.add(pit);
    } else if (state.stageIdx === 6) {
      whirlWater = models.buildWhirlpoolWater();
      levelGroup.add(whirlWater.mesh);
    } else if (state.stageIdx === 7) {
      // Generic Dundalk Row-House facades + festive Maryland-inspired geometric bunting
      const brick = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.75 });
      const gold = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.35 });
      for (const x of [-12, -4, 4, 12]) {
        const house = new THREE.Mesh(new THREE.BoxGeometry(6.5, 7, 5), brick);
        house.position.set(x, 3.5, 22);
        levelGroup.add(house);
      }
      const banner = new THREE.Mesh(new THREE.BoxGeometry(18, 0.35, 0.35), gold);
      banner.position.set(0, 4.5, 14);
      levelGroup.add(banner);
    }

    // Hazards (Memory Fog, Molten Slag, Wind Lanes)
    for (const h of state.hazards) {
      const color = h.tag === 'slag' || h.kind === 'lava' ? '#f97316'
        : h.tag === 'wind' ? '#bae6fd'
        : '#2dd4bf';
      const geo = h.shape === 'cylinder'
        ? new THREE.CylinderGeometry(h.radius, h.radius, 0.12, 24)
        : new THREE.BoxGeometry(h.size?.[0] || 4, 0.12, h.size?.[2] || 4);
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: h.tag === 'wind' ? 0.25 : 0.7,
        transparent: true,
        opacity: h.tag === 'wind' ? 0.28 : 0.45,
      });
      const m = new THREE.Mesh(geo, mat);
      m.position.set(h.pos[0], 0.04, h.pos[2]);
      levelGroup.add(m);
      hazardMeshes.push({ def: h, mesh: m });
    }

    // Player Colby Rig + Skiff
    colbyRig = models.createActorRig('colby', () => models.buildColbyFallback(state.cosmetic));
    dynamicGroup.add(colbyRig.container);
    skiffMesh = models.buildWoodenSkiff();
    skiffMesh.visible = state.boatMode;
    dynamicGroup.add(skiffMesh);

    // Enemies
    for (const e of state.enemies) {
      const rig = e.archetype === 'pete'
        ? models.createActorRig('pete', models.buildPeteFallback)
        : {
            container: models.buildEnemyMesh(e.archetype),
            update() {},
          };
      dynamicGroup.add(rig.container);
      enemyMeshes.set(e.id, rig);
    }

    // NPCs (Melanie, Kujo, Tripper, Oracle)
    for (const n of state.npcs) {
      let rig = null;
      if (n.archetype === 'melanie') rig = models.createActorRig('melanie', models.buildMelanieFallback);
      else if (n.archetype === 'kujo') rig = { container: models.buildQuadrupedKujo(), update() {} };
      else if (n.archetype === 'tripper') rig = { container: models.buildTripper(), update() {} };
      else if (n.archetype === 'oracle') rig = { container: models.buildEnemyMesh('marsh_ghost'), update() {} };
      if (rig) {
        rig.container.position.set(n.pos[0], n.pos[1], n.pos[2]);
        rig.container.rotation.y = n.yaw + MODEL_YAW_OFFSET;
        dynamicGroup.add(rig.container);
        npcRigs.set(n.id, rig);
      }
    }

    // Valves, Shrines, Pickups
    for (const v of state.valves) {
      const vm = models.buildValveMesh();
      vm.position.set(v.pos[0], v.pos[1], v.pos[2]);
      dynamicGroup.add(vm);
      valveMeshes.set(v.id, vm);
    }
    for (const sh of state.shrines) {
      const g = new THREE.Group();
      const color = sh.kind === 'memorial_lantern' ? '#fbbf24'
        : sh.kind === 'gas_flare' ? '#f97316'
        : sh.kind === 'piling_anchor' ? '#92400e'
        : '#2dd4bf';
      if (sh.kind === 'piling_anchor') {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 2.1, 10), new THREE.MeshStandardMaterial({ color: '#78350f' }));
        post.position.y = 1.05;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 8, 16), new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#eab308', emissiveIntensity: 0.7 }));
        ring.position.y = 1.75;
        ring.rotation.x = Math.PI * 0.5;
        g.add(post, ring);
      } else {
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.9, 10), new THREE.MeshStandardMaterial({ color: '#334155' }));
        ped.position.y = 0.45;
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.1 }));
        orb.position.y = 1.25;
        g.add(ped, orb);
      }
      g.position.set(sh.pos[0], sh.pos[1], sh.pos[2]);
      dynamicGroup.add(g);
      shrineMeshes.set(sh.id, g);
    }
    for (const pk of state.pickups) {
      const pm = models.buildPickupMesh(pk.item);
      pm.position.set(pk.pos[0], pk.pos[1], pk.pos[2]);
      dynamicGroup.add(pm);
      pickupMeshes.set(pk.id, pm);
    }

    // Active Ally Assist mesh
    allyMesh = state.ally.kind === 'tripper' ? models.buildTripper() : models.buildQuadrupedKujo();
    allyMesh.visible = false;
    dynamicGroup.add(allyMesh);

    // Waste Beast Boss Rig
    if (state.boss && state.boss.id === 'waste-beast') {
      wasteBeastRig = models.buildWasteBeastRig();
      dynamicGroup.add(wasteBeastRig.group);
    }
  }

  function updateWasteBeastVisuals(state) {
    if (!wasteBeastRig || !state.boss || !state.bossLimbs) return;
    wasteBeastRig.group.visible = !state.boss.defeated;
    wasteBeastRig.heartMat.emissiveIntensity = state.boss.coreExposed ? 2.4 : 0.7;
    wasteBeastRig.heartMat.color.set(state.boss.coreExposed ? '#facc15' : '#14b8a6');

    const up = new THREE.Vector3(0, 1, 0);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const dir = new THREE.Vector3();
    const mid = new THREE.Vector3();

    for (const [pid, lb] of Object.entries(state.bossLimbs)) {
      const lg = wasteBeastRig.limbGroups[pid];
      if (!lg) continue;
      const partState = state.boss.parts[pid];
      lg.group.visible = partState ? partState.alive : true;
      if (!lg.group.visible) continue;

      const joints = lb.joints;
      for (let i = 0; i < lg.segs.length; i++) {
        const segMesh = lg.segs[i];
        if (i >= joints.length - 1) {
          segMesh.visible = false;
          continue;
        }
        segMesh.visible = true;
        a.set(joints[i][0], joints[i][1], joints[i][2]);
        b.set(joints[i + 1][0], joints[i + 1][1], joints[i + 1][2]);
        dir.subVectors(b, a);
        const len = Math.max(0.05, dir.length());
        mid.addVectors(a, b).multiplyScalar(0.5);
        segMesh.position.copy(mid);
        segMesh.quaternion.setFromUnitVectors(up, dir.normalize());
        const t = i / Math.max(1, joints.length - 2);
        const rad = (lb.radius?.base || 0.6) * (1 - 0.35 * t);
        segMesh.scale.set(rad, len, rad);
      }

      const tip = joints[joints.length - 1];
      lg.head.position.set(tip[0], tip[1], tip[2]);
      lg.bulb.material.emissiveIntensity = partState?.weakOpen ? 2.6 : 0.5;
      lg.bulb.material.color.set(partState?.stunned ? '#38bdf8' : '#facc15');
    }
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    post.resize(w, h);
  }

  return {
    load: () => models.loadAll(),
    setQuality(q) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q === 'high' ? 2 : 1.5));
      renderer.shadowMap.enabled = q !== 'low';
      lighting.setShadows(q !== 'low');
      post.setQuality(q);
    },
    draw(state, dt = 1 / 60) {
      if (!state || !state.level) return;
      if (state.stageIdx !== builtStageIdx) rebuildStage(state);

      // Sync Camera from camera3d.out
      const co = state.camera.out;
      camera.position.set(co.pos[0], co.pos[1], co.pos[2]);
      camera.lookAt(co.target[0], co.target[1], co.target[2]);
      camera.rotation.z += co.roll || 0;
      if (Math.abs(camera.fov - co.fov) > 0.1) {
        camera.fov = co.fov;
        camera.updateProjectionMatrix();
      }

      lighting.update(state.time, state.slowTime?.frac || 0, state.player.pos);
      post.setSlowTime(state.slowTime?.frac || 0);

      // Sync Player Colby
      const p = state.player;
      colbyRig.container.position.set(p.pos[0], p.pos[1] + (state.boatMode && p.pos[1] < 0.4 ? 0.35 : 0), p.pos[2]);
      colbyRig.container.rotation.y = p.yaw + MODEL_YAW_OFFSET;
      colbyRig.applyCosmetic(state.cosmetic);
      colbyRig.update(dt, p.combatState === 'move' ? 'attack' : p.state, state.time);

      skiffMesh.visible = state.boatMode && p.pos[1] < 0.45;
      if (skiffMesh.visible) {
        skiffMesh.position.set(p.pos[0], p.pos[1], p.pos[2]);
        skiffMesh.rotation.y = p.yaw + MODEL_YAW_OFFSET;
      }

      // Sync Enemies
      for (const e of state.enemies) {
        const rig = enemyMeshes.get(e.id);
        if (!rig) continue;
        rig.container.visible = !e.dead;
        if (e.dead) continue;
        rig.container.position.set(e.pos[0], e.pos[1], e.pos[2]);
        rig.container.rotation.y = e.yaw + MODEL_YAW_OFFSET;
        if (rig.update) rig.update(dt, e.state === 'move' ? 'attack' : 'walk', state.time);
      }

      // Sync NPCs
      for (const n of state.npcs) {
        const rig = npcRigs.get(n.id);
        if (rig && rig.update) rig.update(dt, n.freed ? 'walk' : 'idle', state.time);
      }

      // Sync Valves & Pickups
      for (const v of state.valves) {
        const vm = valveMeshes.get(v.id);
        if (!vm) continue;
        vm.userData.wheel.rotation.z = v.sealed ? Math.PI * 0.75 : state.time * 0.8;
        vm.userData.mat.color.set(v.sealed ? '#10b981' : '#ef4444');
        vm.userData.mat.emissive.set(v.sealed ? '#059669' : '#991b1b');
      }
      for (const pk of state.pickups) {
        const pm = pickupMeshes.get(pk.id);
        if (!pm) continue;
        pm.visible = !pk.collected;
        pm.rotation.y = state.time * 2.2;
        pm.position.y = pk.pos[1] + Math.sin(state.time * 3.5 + pk.pos[0]) * 0.12;
      }
      for (const sh of state.shrines) {
        const sm = shrineMeshes.get(sh.id);
        if (!sm || sh.kind === 'piling_anchor') continue;
        sm.children[1].rotation.y = state.time * 1.8;
        if (sh.done) sm.children[1].material.emissiveIntensity = 0.25;
      }

      // Sync Projectiles
      while (projMeshes.length < state.projectiles.length) {
        const pm = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 10, 10),
          new THREE.MeshBasicMaterial({ color: '#2dd4bf' }),
        );
        dynamicGroup.add(pm);
        projMeshes.push(pm);
      }
      for (let i = 0; i < projMeshes.length; i++) {
        const pm = projMeshes[i];
        if (i < state.projectiles.length) {
          const pr = state.projectiles[i];
          pm.visible = true;
          pm.position.set(pr.pos[0], pr.pos[1], pr.pos[2]);
        } else {
          pm.visible = false;
        }
      }

      // Sync Ally Assist
      allyMesh.visible = state.ally.active;
      if (state.ally.active) {
        allyMesh.position.set(state.ally.pos[0], state.ally.pos[1] + Math.sin(state.time * 10) * 0.15, state.ally.pos[2]);
        allyMesh.rotation.y += dt * 6;
      }

      // Sync Waste Beast + Whirlpool Water
      updateWasteBeastVisuals(state);
      if (whirlWater && state.waterDef) whirlWater.update(state.waterDef, state.time);

      fx.update(state, dt);
      post.render(dt);
    },
    resize,
    dispose() {
      fx.dispose();
      post.dispose();
      lighting.dispose();
      clearGroup(levelGroup);
      clearGroup(dynamicGroup);
      renderer.dispose();
    },
  };
}
