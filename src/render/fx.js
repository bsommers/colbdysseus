// 3D VFX renderer: 1:1 boss telegraph decals, particle bursts, oar slash arcs, grapple beams, whirlpool spray.
import * as THREE from 'three';
import { EVENTS } from '../core/defs.js';
import * as vfx3d from '../lib/vfx3d.js';

export function createFx(scene, bus) {
  const root = new THREE.Group();
  root.name = 'fx-root';
  scene.add(root);

  // ---- 1. Pooled Boss Telegraph Ground Decals ----
  const decalGroup = new THREE.Group();
  root.add(decalGroup);
  const decalMap = new Map();

  function buildDecalMesh(zone) {
    const g = new THREE.Group();
    const fillMat = new THREE.MeshBasicMaterial({
      color: '#ff3b30',
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const edgeMat = new THREE.MeshBasicMaterial({
      color: '#ffd43b',
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    let fillGeo;
    let edgeGeo;
    if (zone.shape === 'circle') {
      const r = Math.max(0.2, zone.r);
      fillGeo = new THREE.CircleGeometry(r, 32);
      edgeGeo = new THREE.RingGeometry(Math.max(0.05, r - 0.16), r, 32);
    } else if (zone.shape === 'ring') {
      const rIn = Math.max(0.1, zone.rInner);
      const rOut = Math.max(rIn + 0.2, zone.rOuter);
      fillGeo = new THREE.RingGeometry(rIn, rOut, 40);
      edgeGeo = new THREE.RingGeometry(Math.max(0.05, rOut - 0.16), rOut, 40);
    } else if (zone.shape === 'line') {
      const len = Math.max(0.5, zone.length);
      const wid = Math.max(0.4, zone.width);
      fillGeo = new THREE.PlaneGeometry(len, wid);
      fillGeo.translate(len * 0.5, 0, 0);
      edgeGeo = new THREE.PlaneGeometry(len, 0.18);
      edgeGeo.translate(len * 0.5, 0, 0);
    } else if (zone.shape === 'cone') {
      const r = Math.max(0.5, zone.r);
      const ang = zone.angle || Math.PI * 0.5;
      fillGeo = new THREE.CircleGeometry(r, 24, -ang * 0.5, ang);
      edgeGeo = new THREE.RingGeometry(Math.max(0.1, r - 0.16), r, 24, 1, -ang * 0.5, ang);
    } else {
      // sweep
      const r = Math.max(0.5, zone.r);
      const a0 = zone.arc?.[0] ?? -Math.PI * 0.5;
      const a1 = zone.arc?.[1] ?? Math.PI * 0.5;
      const start = Math.min(a0, a1);
      const span = Math.max(0.1, Math.abs(a1 - a0));
      fillGeo = new THREE.RingGeometry(1.2, r, 28, 1, start, span);
      edgeGeo = new THREE.RingGeometry(Math.max(0.2, r - 0.18), r, 28, 1, start, span);
    }
    fillGeo.rotateX(-Math.PI * 0.5);
    edgeGeo.rotateX(-Math.PI * 0.5);
    const fill = new THREE.Mesh(fillGeo, fillMat);
    const edge = new THREE.Mesh(edgeGeo, edgeMat);
    edge.position.y = 0.02;
    g.add(fill, edge);
    return { group: g, fillMat, edgeMat, shape: zone.shape };
  }

  function syncTelegraphs(telegraphs = [], tNow = 0) {
    const activeIds = new Set();
    for (const tg of telegraphs) {
      if (tg.stage !== 'windup' && tg.stage !== 'active') continue;
      activeIds.add(tg.id);
      let entry = decalMap.get(tg.id);
      if (!entry) {
        entry = buildDecalMesh(tg.zone);
        decalMap.set(tg.id, entry);
        decalGroup.add(entry.group);
      }
      const z = tg.zone;
      entry.group.position.set(z.o[0], 0.08, z.o[1]);
      // Note: zone aim has cos(aim) along +X and sin(aim) along +Z -> rotation.y = -aim
      entry.group.rotation.y = -(z.aim || 0);
      const pulse = 0.5 + 0.5 * Math.sin(tNow * 14);
      if (tg.stage === 'active') {
        entry.fillMat.color.set('#ff6b2b');
        entry.fillMat.opacity = 0.62;
        entry.edgeMat.color.set('#ffffff');
        entry.edgeMat.opacity = 0.95;
      } else {
        entry.fillMat.color.set('#ef4444');
        entry.fillMat.opacity = 0.22 + pulse * 0.22;
        entry.edgeMat.color.set('#facc15');
        entry.edgeMat.opacity = 0.75 + pulse * 0.2;
      }
    }
    for (const [id, entry] of decalMap.entries()) {
      if (!activeIds.has(id)) {
        decalGroup.remove(entry.group);
        entry.group.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) o.material.dispose();
        });
        decalMap.delete(id);
      }
    }
  }

  // ---- 2. Pooled 3D Burst Particles ----
  const MAX_PARTS = 240;
  const partGeo = new THREE.OctahedronGeometry(0.14, 0);
  const partMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const inst = new THREE.InstancedMesh(partGeo, partMat, MAX_PARTS);
  inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  inst.frustumCulled = false;
  root.add(inst);

  const particles = [];
  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();
  let prng = 1337;
  const nextRand = () => {
    prng = (Math.imul(prng, 1664525) + 1013904223) >>> 0;
    return prng / 4294967296;
  };

  function spawnBurst(pos, colorHex = '#ffd43b', count = 14, speed = 5.5, life = 0.45, gravity = -12) {
    for (let i = 0; i < count; i++) {
      if (particles.length >= MAX_PARTS) particles.shift();
      const ang = nextRand() * Math.PI * 2;
      const spd = (0.35 + nextRand() * 0.75) * speed;
      const vy = (0.3 + nextRand() * 0.8) * speed;
      particles.push({
        x: pos[0], y: pos[1] + 0.5, z: pos[2],
        vx: Math.cos(ang) * spd, vy, vz: Math.sin(ang) * spd,
        gravity,
        life,
        maxLife: life,
        scale: 0.7 + nextRand() * 0.9,
        color: colorHex,
      });
    }
  }

  // ---- 3. Grapple Rope / Emerald Beam Line & Oar Slash Arc ----
  const ropeGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const ropeMat = new THREE.LineBasicMaterial({ color: '#fde047', linewidth: 2, transparent: true, opacity: 0.9 });
  const ropeLine = new THREE.Line(ropeGeo, ropeMat);
  ropeLine.visible = false;
  root.add(ropeLine);

  const slashGeo = new THREE.RingGeometry(0.85, 1.45, 20, 1, -0.9, 1.8);
  slashGeo.rotateX(-Math.PI * 0.5);
  const slashMat = new THREE.MeshBasicMaterial({
    color: '#60a5fa',
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const slashMesh = new THREE.Mesh(slashGeo, slashMat);
  root.add(slashMesh);

  // ---- 4. Whirlpool / VFX3D Particle Stream ----
  const STREAM_MAX = 160;
  const streamGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const streamMat = new THREE.MeshBasicMaterial({ color: '#dff7f7', transparent: true, opacity: 0.75 });
  const streamInst = new THREE.InstancedMesh(streamGeo, streamMat, STREAM_MAX);
  streamInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  streamInst.frustumCulled = false;
  streamInst.visible = false;
  root.add(streamInst);

  const unsubFx = bus
    ? bus.on(EVENTS.FX, (p) => {
        if (!p || !p.pos) return;
        if (p.kind === 'hit') spawnBurst(p.pos, p.color || '#ffd43b', 14, 5.2, 0.4);
        else if (p.kind === 'heavy') spawnBurst(p.pos, '#fb923c', 24, 7.2, 0.55);
        else if (p.kind === 'flare') spawnBurst(p.pos, '#fde047', 36, 9.0, 0.7, -4);
        else if (p.kind === 'emerald') spawnBurst(p.pos, '#34d399', 26, 7.5, 0.6, -5);
        else if (p.kind === 'muck') spawnBurst(p.pos, '#2dd4bf', 18, 4.8, 0.55);
        else if (p.kind === 'pickup') spawnBurst(p.pos, p.color || '#60a5fa', 16, 4.5, 0.5, -4);
        else if (p.kind === 'dodge') spawnBurst(p.pos, '#e2e8f0', 10, 3.2, 0.32, -3);
      })
    : () => {};

  return {
    update(state, dt) {
      syncTelegraphs(state.bossTelegraphs, state.time);

      // Update burst particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life -= dt;
        if (pt.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.z += pt.vz * dt;
      }

      for (let i = 0; i < MAX_PARTS; i++) {
        if (i < particles.length) {
          const pt = particles[i];
          const k = Math.max(0.05, pt.life / pt.maxLife) * pt.scale;
          dummy.position.set(pt.x, pt.y, pt.z);
          dummy.rotation.set(pt.life * 6, pt.life * 4, 0);
          dummy.scale.setScalar(k);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
          tmpColor.set(pt.color);
          inst.setColorAt(i, tmpColor);
        } else {
          dummy.position.set(0, -500, 0);
          dummy.scale.setScalar(0.001);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        }
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

      // Oar swing arc ribbon
      const pl = state.player;
      if (pl && pl.combatState === 'move' && pl.moveId && pl.moveId !== 'dodge_roll') {
        slashMesh.position.set(pl.pos[0], pl.pos[1] + 0.85, pl.pos[2]);
        slashMesh.rotation.y = pl.yaw + Math.PI * 0.5;
        slashMat.color.set(pl.moveId === 'super_slam' ? '#fbbf24' : '#60a5fa');
        slashMat.opacity = 0.55;
      } else {
        slashMat.opacity = 0;
      }

      // Grapple anchor line (L6B boat mode or grapple)
      if (state.boatMode && state.boat?.anchored && state.boat.anchorPos) {
        const a = state.boat.anchorPos;
        const p = state.boat.pos;
        const arr = ropeGeo.attributes.position.array;
        arr[0] = p[0]; arr[1] = p[1] + 0.9; arr[2] = p[2];
        arr[3] = a[0]; arr[4] = a[1] + 0.6; arr[5] = a[2];
        ropeGeo.attributes.position.needsUpdate = true;
        ropeLine.visible = true;
      } else {
        ropeLine.visible = false;
      }

      // Water / Muck vfx3d particle sampling
      const vfxDef = state.waterDef;
      if (vfxDef && vfxDef.emitters?.length) {
        const pts = vfx3d.sampleParticles(vfxDef.emitters[0], state.time, vfxDef.seed || 7);
        streamInst.visible = true;
        const n = Math.min(STREAM_MAX, pts.length);
        for (let i = 0; i < STREAM_MAX; i++) {
          if (i < n) {
            const p = pts[i];
            dummy.position.set(p.pos[0], p.pos[1], p.pos[2]);
            dummy.scale.setScalar(Math.max(0.2, p.size * 6));
            dummy.updateMatrix();
            streamInst.setMatrixAt(i, dummy.matrix);
          } else {
            dummy.position.set(0, -500, 0);
            dummy.scale.setScalar(0.001);
            dummy.updateMatrix();
            streamInst.setMatrixAt(i, dummy.matrix);
          }
        }
        streamInst.instanceMatrix.needsUpdate = true;
      } else {
        streamInst.visible = false;
      }
    },
    dispose() {
      unsubFx();
      syncTelegraphs([], 0);
      partGeo.dispose();
      partMat.dispose();
      ropeGeo.dispose();
      ropeMat.dispose();
      slashGeo.dispose();
      slashMat.dispose();
      streamGeo.dispose();
      streamMat.dispose();
    },
  };
}
