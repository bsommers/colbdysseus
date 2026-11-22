// Post-processing pipeline using Three.js EffectComposer (UnrealBloom + ACES Output + SMAA on high).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';

export function createPost(renderer, scene, camera, initialQuality = 'high') {
  let quality = initialQuality;
  const size = new THREE.Vector2();
  renderer.getSize(size);
  const w = Math.max(1, size.x);
  const h = Math.max(1, size.y);

  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.36, 0.45, 0.84);
  const outputPass = new OutputPass();
  const smaaPass = new SMAAPass(w, h);

  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);
  composer.addPass(smaaPass);

  const applyQuality = (q) => {
    quality = q;
    bloomPass.enabled = q !== 'low';
    bloomPass.strength = q === 'high' ? 0.38 : 0.26;
    smaaPass.enabled = q === 'high';
  };
  applyQuality(initialQuality);

  return {
    setQuality(q) {
      applyQuality(q);
    },
    setSlowTime(frac) {
      bloomPass.strength = (quality === 'high' ? 0.38 : 0.26) + frac * 0.22;
    },
    resize(nw, nh) {
      const cw = Math.max(1, nw);
      const ch = Math.max(1, nh);
      composer.setSize(cw, ch);
      bloomPass.setSize(cw, ch);
      smaaPass.setSize(cw, ch);
    },
    render() {
      if (quality === 'low') {
        renderer.render(scene, camera);
      } else {
        composer.render();
      }
    },
    dispose() {
      composer.dispose();
    },
  };
}
