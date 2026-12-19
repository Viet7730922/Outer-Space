import * as THREE from 'three';
import {
  EXOPLANETS_DATA,
  STARS_DATA,
  CONSTELLATIONS_DATA,
  BLACKHOLES_DATA,
  QUASARS_DATA,
  GALAXIES_DATA,
  COSMIC_OVERVIEW_DATA,
} from '../data/celestialData.js';
import {
  starfieldVertexShader,
  starfieldFragmentShader,
} from '../shaders/shaders.js';
import {
  buildExoplanetSystem,
  buildStarObject,
  buildConstellationObject,
  buildBlackHoleObject,
  buildQuasarObject,
  buildGalaxyObject,
} from './deepSpaceBuilders.js';
import {
  buildNewExoplanetSystem,
  buildNewStarObject,
  buildNewBlackHoleObject,
  buildNewQuasarObject,
  buildNewGalaxyObject,
} from './deepSpaceNewBuilders.js';

// Phân bố màu sao theo lớp phổ thực tế (O, B, A, F, G, K, M)
function pickStarColor() {
  const r = Math.random();
  if (r < 0.08) return new THREE.Color('#9bb8ff'); // Lớp O/B xanh lam nóng
  if (r < 0.24) return new THREE.Color('#cad8ff'); // Lớp A trắng xanh
  if (r < 0.48) return new THREE.Color('#f8f7ff'); // Lớp F trắng sáng
  if (r < 0.72) return new THREE.Color('#fff2d6'); // Lớp G vàng nhạt
  if (r < 0.90) return new THREE.Color('#ffd29c'); // Lớp K cam ấm
  return new THREE.Color('#ff9d6e');               // Lớp M sao lùn đỏ
}

export function buildDeepSpace(scene, renderer) {
  const deepSpaceRoot = new THREE.Group();
  deepSpaceRoot.name = 'DeepSpaceRoot';
  scene.add(deepSpaceRoot);

  const heliosphereGroup = new THREE.Group();
  scene.add(heliosphereGroup);

  const animatedUniforms = [];
  const deepEntries = new Map();
  const clickables = [];
  const updaters = [];
  const jetGroups = [];
  const constellationLines = [];
  const pixelRatio = Math.min(renderer.getPixelRatio(), 2);

  // ==========================================================================
  // 1. NỀN SAO ĐA PHỔ SIÊU RỘNG (18.000 NGÔI SAO BAO TRÙM TOÀN VŨ TRỤ)
  // ==========================================================================
  {
    const count = 18000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const dist = 8400 + Math.random() * 14500;
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);

      positions[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = dist * Math.cos(phi);
      positions[i * 3 + 2] = dist * Math.sin(phi) * Math.sin(theta);

      const c = pickStarColor();
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = Math.random() < 0.035 ? 24 + Math.random() * 28 : 4.5 + Math.pow(Math.random(), 2.2) * 16;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
      },
      vertexShader: starfieldVertexShader,
      fragmentShader: starfieldFragmentShader,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    animatedUniforms.push(mat.uniforms);
    scene.add(new THREE.Points(geo, mat));
  }

  // ==========================================================================
  // 2. DẢI NGÂN HÀ BAO QUANH 360° (24.000 HẠT BỤI & SAO MỊN)
  // ==========================================================================
  {
    const count = 24000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    const galacticColors = [
      new THREE.Color('#8cb5ff'),
      new THREE.Color('#c89eff'),
      new THREE.Color('#ffd4a8'),
      new THREE.Color('#70d6ff'),
    ];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 8000 + Math.random() * 8200;
      const bandHeight = (Math.random() + Math.random() + Math.random() - 1.5) * 1400;
      const clump = Math.sin(angle * 3.0) * 320;

      positions[i * 3] = Math.cos(angle) * dist;
      positions[i * 3 + 1] = bandHeight + clump;
      positions[i * 3 + 2] = Math.sin(angle) * dist;

      const c = galacticColors[Math.floor(Math.random() * galacticColors.length)].clone();
      const brightness = 0.25 + Math.random() * 0.52;
      c.multiplyScalar(brightness);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = 4.2 + Math.random() * 14.5;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
      },
      vertexShader: starfieldVertexShader,
      fragmentShader: starfieldFragmentShader,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    animatedUniforms.push(mat.uniforms);

    const milkyWay = new THREE.Points(geo, mat);
    milkyWay.rotation.z = THREE.MathUtils.degToRad(34);
    milkyWay.rotation.x = THREE.MathUtils.degToRad(18);
    scene.add(milkyWay);
  }

  // ==========================================================================
  // 3. ĐÁM MÂY OORT & RANH GIỚI NHẬT QUYỂN (BAO BỌC HỆ MẶT TRỜI)
  // ==========================================================================
  {
    const oortCount = 3800;
    const pos = new Float32Array(oortCount * 3);
    const col = new Float32Array(oortCount * 3);
    for (let i = 0; i < oortCount; i++) {
      const r = 560 + Math.random() * 260;
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      col[i * 3] = 0.42 + Math.random() * 0.25;
      col[i * 3 + 1] = 0.72 + Math.random() * 0.25;
      col[i * 3 + 2] = 1.0;
    }
    const oortGeo = new THREE.BufferGeometry();
    oortGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    oortGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const oortPoints = new THREE.Points(
      oortGeo,
      new THREE.PointsMaterial({
        size: 2.2,
        vertexColors: true,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    heliosphereGroup.add(oortPoints);

    const boundaryMesh = new THREE.Mesh(
      new THREE.SphereGeometry(540, 36, 24),
      new THREE.MeshBasicMaterial({
        color: 0x3b7fff,
        wireframe: true,
        transparent: true,
        opacity: 0.045,
        depthWrite: false,
      })
    );
    heliosphereGroup.add(boundaryMesh);
  }

  // ==========================================================================
  // 4. KHỞI TẠO TOÀN BỘ 5 PHÂN KHU VŨ TRỤ KHOA HỌC
  // ==========================================================================
  function registerBuilt(data, built) {
    deepSpaceRoot.add(built.root);
    if (built.updaters) updaters.push(...built.updaters);
    deepEntries.set(data.id, {
      data,
      focusObject: built.focusObject,
      type: 'deepspace',
      group: data.group,
      starAnchors: built.starAnchors || null,
    });
  }

  // 4.1 Ngoại Hành Tinh (10 hệ khoa học thực tế)
  const newExoSubtypes = new Set(['hycean_world', 'wasp12b', 'kelt9b', 'pulsar_planets']);
  for (const exo of EXOPLANETS_DATA) {
    const built = newExoSubtypes.has(exo.subtype)
      ? buildNewExoplanetSystem(exo, pixelRatio, animatedUniforms, clickables, jetGroups)
      : buildExoplanetSystem(exo, animatedUniforms, clickables);
    registerBuilt(exo, built);
  }

  // 4.2 Các Sao & Tinh Vân (11 kỳ quan sao & tinh vân thực tế)
  const newStarSubtypes = new Set(['eta_carinae', 'magnetar', 'light_echo', 'crab_nebula']);
  for (const star of STARS_DATA) {
    const built = newStarSubtypes.has(star.subtype)
      ? buildNewStarObject(star, pixelRatio, animatedUniforms, clickables, jetGroups)
      : buildStarObject(star, pixelRatio, animatedUniforms, clickables, jetGroups);
    registerBuilt(star, built);
  }

  // 4.3 13 Chòm Sao khoa học 3D
  for (const con of CONSTELLATIONS_DATA) {
    const built = buildConstellationObject(con, pixelRatio, animatedUniforms, clickables);
    if (built.linesMesh) constellationLines.push(built.linesMesh);
    registerBuilt(con, built);
  }

  // 4.4 Hố Đen (8 hố đen khoa học thực tế)
  const newBhSubtypes = new Set(['gw_merger', 'gaia_bh1', 'tde_spaghetti']);
  for (const bh of BLACKHOLES_DATA) {
    const built = newBhSubtypes.has(bh.subtype)
      ? buildNewBlackHoleObject(bh, pixelRatio, animatedUniforms, clickables)
      : buildBlackHoleObject(bh, animatedUniforms, clickables, jetGroups);
    registerBuilt(bh, built);
  }

  // 4.5 Chuẩn Tinh (7 chuẩn tinh nổi tiếng)
  const newQuasarSubtypes = new Set(['water_quasar', 'twin_lens_quasar', 'early_quasar']);
  for (const q of QUASARS_DATA) {
    const built = newQuasarSubtypes.has(q.subtype)
      ? buildNewQuasarObject(q, pixelRatio, animatedUniforms, clickables, jetGroups)
      : buildQuasarObject(q, pixelRatio, animatedUniforms, clickables, jetGroups);
    registerBuilt(q, built);
  }

  // 4.6 11 Thiên Hà đẹp trong bài báo khoa học
  const newGalMorphs = new Set(['black_eye', 'cigar_m82', 'stephans_quintet']);
  for (const gal of GALAXIES_DATA) {
    const built = newGalMorphs.has(gal.morphology)
      ? buildNewGalaxyObject(gal, pixelRatio, animatedUniforms, clickables)
      : buildGalaxyObject(gal, pixelRatio, animatedUniforms, clickables, jetGroups);
    registerBuilt(gal, built);
  }

  // Mục Toàn Cảnh Vũ Trụ
  const overviewAnchor = new THREE.Object3D();
  overviewAnchor.position.set(0, 0, 0);
  scene.add(overviewAnchor);
  deepEntries.set(COSMIC_OVERVIEW_DATA.id, {
    data: COSMIC_OVERVIEW_DATA,
    focusObject: overviewAnchor,
    type: 'deepspace',
    group: 'overview',
    noLabel: true,
  });

  function update(dt, elapsed, timeScale) {
    for (const u of animatedUniforms) {
      if (u.uTime) u.uTime.value = elapsed;
    }

    const simDt = dt * Math.max(0.25, timeScale);
    for (const fn of updaters) {
      fn(simDt, elapsed, dt);
    }

    heliosphereGroup.rotation.y += dt * 0.004;
  }

  return {
    deepSpaceRoot,
    heliosphereGroup,
    deepEntries,
    clickables,
    setDeepSpaceVisible(v) {
      deepSpaceRoot.visible = v;
    },
    setHeliosphereVisible(v) {
      heliosphereGroup.visible = v;
    },
    setJetsVisible(v) {
      for (const j of jetGroups) j.visible = v;
    },
    setConstellationLinesVisible(v) {
      for (const l of constellationLines) l.visible = v;
    },
    update,
  };
}
