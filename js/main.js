import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { buildSolarSystem } from './scene/solarSystem.js';
import { buildDeepSpace } from './scene/deepSpace.js';
import { createUIController } from './ui/uiController.js';

const loaderBar = document.getElementById('loader-bar');
const loaderStatus = document.getElementById('loading-status');
const loadingScreen = document.getElementById('loading-screen');

function setProgress(pct, msg) {
  if (loaderBar) loaderBar.style.width = `${pct}%`;
  if (loaderStatus && msg) loaderStatus.textContent = msg;
}

async function init() {
  setProgress(15, 'Đang khởi tạo bộ dựng đồ họa WebGL...');
  await new Promise((r) => setTimeout(r, 30));

  const container = document.getElementById('canvas-container');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#02040a');

  const camera = new THREE.PerspectiveCamera(
    52,
    window.innerWidth / window.innerHeight,
    0.45,
    56000
  );
  camera.position.set(0, 210, 430);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 2.8;
  controls.maxDistance = 9800;

  // Thiết lập hậu kỳ Bloom cho ánh sáng Mặt Trời, Hố Đen, Tinh vân và các ngôi sao
  let composer = null;
  let bloomPass = null;
  try {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.55,
      0.45,
      0.58
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  } catch (err) {
    console.warn('Chuyển sang chế độ render trực tiếp (không có Bloom):', err);
    composer = null;
  }

  setProgress(42, 'Đang tạo Mặt Trời, 8 hành tinh, Ceres, Diêm Vương, Eris & vành đai...');
  await new Promise((r) => setTimeout(r, 25));
  const solarSystem = buildSolarSystem(scene);

  setProgress(76, 'Đang kiến tạo Ngoại hành tinh, Sao cực đại, Hố Đen, Chuẩn Tinh & 8 Thiên Hà...');
  await new Promise((r) => setTimeout(r, 25));
  const deepSpace = buildDeepSpace(scene, renderer);

  setProgress(95, 'Đang kết nối bảng điều khiển tương tác...');
  const ui = createUIController({
    camera,
    controls,
    solarSystem,
    deepSpace,
    bloomPass,
  });

  setProgress(100, 'Sẵn sàng khám phá vũ trụ!');
  setTimeout(() => loadingScreen?.classList.add('fade-out'), 260);

  // Xử lý thay đổi kích thước cửa sổ
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (composer) composer.setSize(w, h);
  });

  // Vòng lặp hoạt ảnh 60 FPS
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    const timeScale = ui.getEffectiveTimeScale();

    solarSystem.update(dt, elapsed, timeScale);
    deepSpace.update(dt, elapsed, timeScale);
    ui.update(dt);
    controls.update();

    if (composer) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }
  }

  animate();
}

init();
