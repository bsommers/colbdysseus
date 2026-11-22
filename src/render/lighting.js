// Procedural PMREM environment, twilight-to-storm skies, key shadow light & stage palettes.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STAGES } from '../core/defs.js';

export function buildLighting(scene, renderer, initialStage = 0) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.72;

  // Procedural vertical gradient sky dome
  const skyGeo = new THREE.SphereGeometry(180, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color('#182b49') },
      uHorizon: { value: new THREE.Color('#f09d62') },
      uSlow: { value: 0 },
    },
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uHorizon;
      uniform float uSlow;
      varying vec3 vPos;
      void main() {
        float h = clamp(vPos.y * 0.9 + 0.15, 0.0, 1.0);
        vec3 col = mix(uHorizon, uTop, pow(h, 0.7));
        col = mix(col, vec3(0.08, 0.25, 0.35), uSlow * 0.45);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  const hemi = new THREE.HemisphereLight('#b8d8ff', '#2b3342', 0.95);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight('#fff0d4', 2.4);
  keyLight.position.set(18, 28, -16);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 90;
  keyLight.shadow.camera.left = -28;
  keyLight.shadow.camera.right = 28;
  keyLight.shadow.camera.top = 28;
  keyLight.shadow.camera.bottom = -28;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#4de2cf', 0.95);
  rimLight.position.set(-16, 12, 18);
  scene.add(rimLight);

  const accentLight = new THREE.PointLight('#ffd46b', 1.8, 35, 1.4);
  accentLight.position.set(0, 5, 0);
  scene.add(accentLight);

  let fog = new THREE.FogExp2('#2b3950', 0.011);
  scene.fog = fog;

  const setStage = (stageIdx) => {
    const st = STAGES[stageIdx] || STAGES[0];
    skyMat.uniforms.uTop.value.set(st.sky.top);
    skyMat.uniforms.uHorizon.value.set(st.sky.horizon);
    fog = new THREE.FogExp2(st.sky.fog, st.sky.fogDensity);
    scene.fog = fog;
    scene.background = new THREE.Color(st.sky.fog);

    if (stageIdx === 3) {
      // Sparrows Point molten forge warmth
      keyLight.color.set('#ffb87a');
      rimLight.color.set('#ff6b2b');
      accentLight.color.set('#ff5511');
      accentLight.intensity = 2.6;
    } else if (stageIdx === 5) {
      // Golden Egg Digesters: glowing teal Muck & gold rim
      keyLight.color.set('#ffe4a8');
      rimLight.color.set('#2dd4bf');
      accentLight.color.set('#14b8a6');
      accentLight.intensity = 3.0;
    } else if (stageIdx === 6) {
      // Back River Whirlpool storm
      keyLight.color.set('#cde8ff');
      rimLight.color.set('#38bdf8');
      accentLight.color.set('#2dd4bf');
      accentLight.intensity = 2.4;
    } else if (stageIdx === 2) {
      // Dignified Key Bridge twilight memorial
      keyLight.color.set('#d8e4f5');
      rimLight.color.set('#f59e0b');
      accentLight.color.set('#fbbf24');
      accentLight.intensity = 1.6;
    } else {
      keyLight.color.set('#fff0d4');
      rimLight.color.set('#4de2cf');
      accentLight.color.set('#ffd46b');
      accentLight.intensity = 1.6;
    }
  };

  setStage(initialStage);

  return {
    setStage,
    setShadows(enabled) {
      keyLight.castShadow = Boolean(enabled);
    },
    update(t, slowFrac = 0, focusPos = [0, 0, 0]) {
      skyMat.uniforms.uSlow.value = slowFrac;
      skyMesh.position.set(focusPos[0], 0, focusPos[2]);
      accentLight.position.y = 4.5 + Math.sin(t * 2.1) * 0.4;
    },
    dispose() {
      skyGeo.dispose();
      skyMat.dispose();
      envTex.dispose();
      pmrem.dispose();
    },
  };
}
