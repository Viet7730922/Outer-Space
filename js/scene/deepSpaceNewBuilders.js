import * as THREE from 'three';
import {
  atmosphereVertexShader,
  atmosphereFragmentShader,
  accretionVertexShader,
  accretionFragmentShader,
  gravitationalWaveVertexShader,
  gravitationalWaveFragmentShader,
  lightEchoVertexShader,
  lightEchoFragmentShader,
  homunculusLobeVertexShader,
  homunculusLobeFragmentShader,
  crabWispsVertexShader,
  crabWispsFragmentShader,
  einsteinRingVertexShader,
  einsteinRingFragmentShader,
} from '../shaders/shaders.js';
import {
  createExoplanetMaps,
  createNebulaSpriteTexture,
  createMoonTexture,
} from '../textures/proceduralTextures.js';
import {
  createStarPointCloud,
  createPlasmaStar,
  createHitbox,
  createRelativisticJetPair,
  createDiffractionSpikeTexture,
} from './deepSpaceBuilders.js';

// ============================================================================
// 1. NGOẠI HÀNH TINH MỚI + HOẠT ẢNH VẬT LÝ CHUYÊN SÂU
//    (K2-18b Hycean, WASP-12b bị nuốt, KELT-9b đuôi sao chổi, PSR B1257+12 Pulsar)
// ============================================================================
export function buildNewExoplanetSystem(data, pixelRatio, animatedUniforms, clickables, jetGroups) {
  const root = new THREE.Group();
  root.position.set(...data.position);
  const updaters = [];

  if (data.subtype === 'hycean_world') {
    // K2-18b: Siêu đại dương nước lỏng toàn cầu + 2 tầng mây hydro xoáy ngược chiều + cực quang
    const starOffset = new THREE.Vector3(data.starDistance || 118, 22, -45);
    const starWorld = starOffset.clone().add(new THREE.Vector3(...data.position));

    const { starGroup } = createPlasmaStar({
      radius: data.starRadius || 14,
      colors: data.starColors || ['#ffe4cc', '#ff5938', '#991408', '#330602'],
      coronaColor: '#ff5233',
      cellScale: 3.8,
      speed: 0.18,
      brightness: 1.3,
      animatedUniforms,
    });
    starGroup.position.copy(starOffset);
    root.add(starGroup);

    const light = new THREE.PointLight(0xffd8c2, 3.8, 460, 0.45);
    light.position.copy(starOffset);
    root.add(light);

    const maps = createExoplanetMaps('k2_18b');
    const pGroup = new THREE.Group();
    pGroup.rotation.z = THREE.MathUtils.degToRad(12);
    root.add(pGroup);

    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(data.planetRadius, 56, 56),
      new THREE.MeshStandardMaterial({ map: maps.map, roughness: 0.38, metalness: 0.16 })
    );
    planet.userData = { targetId: data.id };
    clickables.push(planet);
    pGroup.add(planet);

    const cloud1 = new THREE.Mesh(
      new THREE.SphereGeometry(data.planetRadius * 1.022, 48, 48),
      new THREE.MeshStandardMaterial({ map: maps.cloudMap, transparent: true, opacity: 0.72, depthWrite: false })
    );
    const cloud2 = new THREE.Mesh(
      new THREE.SphereGeometry(data.planetRadius * 1.04, 48, 48),
      new THREE.MeshStandardMaterial({ map: maps.cloudMap2, transparent: true, opacity: 0.48, depthWrite: false })
    );
    pGroup.add(cloud1, cloud2);

    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#38d2ff') },
        uIntensity: { value: 0.92 },
        uSunPosition: { value: starWorld },
      },
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    pGroup.add(new THREE.Mesh(new THREE.SphereGeometry(data.planetRadius * 1.095, 48, 48), atmoMat));

    // Vành cực quang xanh lam–tím rung động tại hai cực
    const auroraMat = new THREE.MeshBasicMaterial({
      color: 0x52ffea,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const auroraGeo = new THREE.CylinderGeometry(data.planetRadius * 0.42, data.planetRadius * 0.56, 3.2, 48, 1, true);
    const northAurora = new THREE.Mesh(auroraGeo, auroraMat);
    northAurora.position.y = data.planetRadius * 0.92;
    const southAurora = new THREE.Mesh(auroraGeo, auroraMat);
    southAurora.position.y = -data.planetRadius * 0.92;
    southAurora.rotation.x = Math.PI;
    pGroup.add(northAurora, southAurora);

    root.add(createHitbox(46, data.id, clickables));

    updaters.push((simDt, elapsed) => {
      planet.rotation.y += simDt * 0.22;
      cloud1.rotation.y += simDt * 0.44;
      cloud2.rotation.y -= simDt * 0.32;
      northAurora.rotation.y += simDt * 0.9;
      southAurora.rotation.y -= simDt * 0.8;
      auroraMat.opacity = 0.34 + 0.24 * Math.sin(elapsed * 3.2);
    });
    return { root, focusObject: root, updaters };
  }

  if (data.subtype === 'wasp12b') {
    // WASP-12b: Thân hình quả trứng bị kéo dài thủy triều + dòng plasma đổ xoáy thẳng vào sao mẹ!
    const starPos = new THREE.Vector3(76, 0, 0);
    const starWorld = starPos.clone().add(new THREE.Vector3(...data.position));

    const { starGroup, coreMesh: starCore } = createPlasmaStar({
      radius: 26,
      colors: ['#ffffff', '#fff0b8', '#ffad44', '#a8440c'],
      coronaColor: '#ffbc54',
      cellScale: 3.6,
      speed: 0.2,
      brightness: 1.38,
      animatedUniforms,
    });
    starGroup.position.copy(starPos);
    starCore.userData = { targetId: data.id };
    clickables.push(starCore);
    root.add(starGroup);

    const light = new THREE.PointLight(0xffebc8, 4.2, 420, 0.45);
    light.position.copy(starPos);
    root.add(light);

    const maps = createExoplanetMaps('wasp_12b');
    const eggPlanet = new THREE.Mesh(
      new THREE.SphereGeometry(data.planetRadius, 56, 56),
      new THREE.MeshStandardMaterial({
        map: maps.map,
        emissive: new THREE.Color('#661020'),
        emissiveIntensity: 0.55,
        roughness: 0.82,
      })
    );
    // Kéo dẹt thành hình quả trứng hướng mũi về phía sao mẹ (+X)
    eggPlanet.scale.set(1.38, 0.94, 0.96);
    eggPlanet.position.set(-22, 0, 0);
    eggPlanet.userData = { targetId: data.id };
    clickables.push(eggPlanet);
    root.add(eggPlanet);

    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#ff4275') },
        uIntensity: { value: 0.85 },
        uSunPosition: { value: starWorld },
      },
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const eggAtmo = new THREE.Mesh(new THREE.SphereGeometry(data.planetRadius * 1.1, 40, 40), atmoMat);
    eggAtmo.scale.set(1.38, 0.94, 0.96);
    eggAtmo.position.copy(eggPlanet.position);
    root.add(eggAtmo);

    // 1.500 hạt plasma bị hút liên tục từ mũi hành tinh đổ xoắn vào sao chủ!
    const sCount = 1500;
    const sPos = new Float32Array(sCount * 3);
    const sCol = new Float32Array(sCount * 3);
    const sSize = new Float32Array(sCount);
    const sPhase = new Float32Array(sCount);
    const sMeta = new Float32Array(sCount * 3); // t0, jitterY, jitterZ
    const cStart = new THREE.Color('#ff3e78');
    const cEnd = new THREE.Color('#ffebaa');

    for (let i = 0; i < sCount; i++) {
      sMeta[i * 3] = Math.random();
      sMeta[i * 3 + 1] = (Math.random() - 0.5) * 9.5;
      sMeta[i * 3 + 2] = (Math.random() - 0.5) * 9.5;
      sSize[i] = 3.2 + Math.random() * 5.8;
      sPhase[i] = Math.random() * Math.PI * 2;
    }
    const streamCloud = createStarPointCloud(sPos, sCol, sSize, sPhase, pixelRatio, animatedUniforms);
    root.add(streamCloud);
    root.add(createHitbox(85, data.id, clickables));

    let flowClock = 0;
    const tmpC = new THREE.Color();
    updaters.push((simDt) => {
      flowClock += simDt * 0.42;
      const pArr = streamCloud.geometry.attributes.position.array;
      const cArr = streamCloud.geometry.attributes.color.array;
      for (let i = 0; i < sCount; i++) {
        const t = (sMeta[i * 3] + flowClock) % 1;
        const jy = sMeta[i * 3 + 1];
        const jz = sMeta[i * 3 + 2];
        // Quỹ đạo cong Coriolis từ mũi hành tinh (-6) hút xoáy vào sao (+66)
        const x = -6 + t * 72 + Math.sin(t * Math.PI * 1.2) * 8;
        const y = jy * (0.35 + t * 0.85) + Math.sin(t * Math.PI * 2) * 4;
        const z = Math.sin(t * Math.PI) * 24 + jz * (0.4 + t * 0.8);
        pArr[i * 3] = x; pArr[i * 3 + 1] = y; pArr[i * 3 + 2] = z;

        tmpC.copy(cStart).lerp(cEnd, t);
        const fade = Math.sin(t * Math.PI);
        cArr[i * 3] = tmpC.r * fade;
        cArr[i * 3 + 1] = tmpC.g * fade;
        cArr[i * 3 + 2] = tmpC.b * fade;
      }
      streamCloud.geometry.attributes.position.needsUpdate = true;
      streamCloud.geometry.attributes.color.needsUpdate = true;
    });
    return { root, focusObject: root, updaters };
  }

  if (data.subtype === 'kelt9b') {
    // KELT-9b (4.600 K): Nóng nhất vũ trụ + đuôi khí hydro phát sáng cực tím kéo dài!
    const starPos = new THREE.Vector3(78, 12, -32);
    const starWorld = starPos.clone().add(new THREE.Vector3(...data.position));

    const { starGroup } = createPlasmaStar({
      radius: 24,
      colors: ['#ffffff', '#bce2ff', '#5898ff', '#1c3e9e'],
      coronaColor: '#78c2ff',
      cellScale: 4.4,
      speed: 0.28,
      brightness: 1.5,
      animatedUniforms,
    });
    starGroup.position.copy(starPos);
    root.add(starGroup);

    const light = new THREE.PointLight(0xcce6ff, 4.4, 460, 0.45);
    light.position.copy(starPos);
    root.add(light);

    const maps = createExoplanetMaps('kelt_9b');
    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(data.planetRadius, 56, 56),
      new THREE.MeshStandardMaterial({
        map: maps.map,
        emissive: new THREE.Color('#6b52ff'),
        emissiveIntensity: 0.65,
        roughness: 0.52,
      })
    );
    planet.userData = { targetId: data.id };
    clickables.push(planet);
    root.add(planet);

    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#a48cff') },
        uIntensity: { value: 1.0 },
        uSunPosition: { value: starWorld },
      },
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    root.add(new THREE.Mesh(new THREE.SphereGeometry(data.planetRadius * 1.12, 40, 40), atmoMat));

    // Đuôi sao chổi khí hydro & hơi sắt bay thoát ngược hướng sao chủ KELT-9!
    const awayDir = starPos.clone().negate().normalize();
    const perpA = new THREE.Vector3(-awayDir.z, 0, awayDir.x).normalize();
    const perpB = new THREE.Vector3().crossVectors(awayDir, perpA).normalize();

    const tCount = 1600;
    const tPos = new Float32Array(tCount * 3);
    const tCol = new Float32Array(tCount * 3);
    const tSize = new Float32Array(tCount);
    const tPhase = new Float32Array(tCount);
    const tMeta = new Float32Array(tCount * 3);
    const cHot = new THREE.Color('#e6f4ff');
    const cUV = new THREE.Color('#9e6eff');
    const cHa = new THREE.Color('#ff5ea8');

    for (let i = 0; i < tCount; i++) {
      tMeta[i * 3] = Math.random();
      tMeta[i * 3 + 1] = Math.random() * Math.PI * 2;
      tMeta[i * 3 + 2] = 0.4 + Math.random() * 0.9;
      tSize[i] = 3.2 + Math.random() * 6.5;
      tPhase[i] = Math.random() * Math.PI * 2;
    }
    const tailCloud = createStarPointCloud(tPos, tCol, tSize, tPhase, pixelRatio, animatedUniforms);
    root.add(tailCloud);
    root.add(createHitbox(72, data.id, clickables));

    let tailClock = 0;
    const tmpC = new THREE.Color();
    updaters.push((simDt) => {
      planet.rotation.y += simDt * 0.55;
      tailClock += simDt * 0.52;
      const pArr = tailCloud.geometry.attributes.position.array;
      const cArr = tailCloud.geometry.attributes.color.array;
      for (let i = 0; i < tCount; i++) {
        const f = (tMeta[i * 3] + tailClock) % 1;
        const ang = tMeta[i * 3 + 1] + f * 3.2;
        const spread = (data.planetRadius * 0.72 + f * 24) * tMeta[i * 3 + 2];
        const dist = f * 128;

        pArr[i * 3] = awayDir.x * dist + (perpA.x * Math.cos(ang) + perpB.x * Math.sin(ang)) * spread;
        pArr[i * 3 + 1] = awayDir.y * dist + (perpA.y * Math.cos(ang) + perpB.y * Math.sin(ang)) * spread;
        pArr[i * 3 + 2] = awayDir.z * dist + (perpA.z * Math.cos(ang) + perpB.z * Math.sin(ang)) * spread;

        if (f < 0.35) tmpC.copy(cHot).lerp(cUV, f / 0.35);
        else tmpC.copy(cUV).lerp(cHa, (f - 0.35) / 0.65);
        const fade = Math.pow(1 - f, 1.35);
        cArr[i * 3] = tmpC.r * fade;
        cArr[i * 3 + 1] = tmpC.g * fade;
        cArr[i * 3 + 2] = tmpC.b * fade;
      }
      tailCloud.geometry.attributes.position.needsUpdate = true;
      tailCloud.geometry.attributes.color.needsUpdate = true;
    });
    return { root, focusObject: root, updaters };
  }

  // PSR B1257+12: Hệ 3 ngoại hành tinh đầu tiên trong lịch sử quay quanh Sao Xung!
  const sysTilt = new THREE.Group();
  sysTilt.rotation.set(0.32, 0.15, -0.14);
  root.add(sysTilt);

  const pulsarCore = new THREE.Mesh(
    new THREE.SphereGeometry(7.5, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  pulsarCore.userData = { targetId: data.id };
  clickables.push(pulsarCore);
  sysTilt.add(pulsarCore);

  const pulsarGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createNebulaSpriteTexture('rgba(255,255,255,1)', 'rgba(155,115,255,0.65)', 'rgba(40,120,255,0)', 1257),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  pulsarGlow.scale.set(62, 62, 1);
  sysTilt.add(pulsarGlow);

  const light = new THREE.PointLight(0xb89eff, 3.6, 420, 0.45);
  sysTilt.add(light);

  const beamSpin = new THREE.Group();
  const beamTilt = new THREE.Group();
  beamTilt.rotation.z = 0.65;
  const jets = createRelativisticJetPair({
    color: '#9e7aff',
    length: 185,
    baseRadius: 2.5,
    tipRadius: 18,
    speed: 10.5,
    knotStrength: 0.45,
    intensity: 1.5,
    animatedUniforms,
  });
  beamTilt.add(jets);
  beamSpin.add(beamTilt);
  sysTilt.add(beamSpin);
  jetGroups.push(jets);

  const pSpecs = [
    { name: 'Draugr', r: 2.4, orbit: 42, speed: 1.15, col: '#9e92b8', glowCol: '#b47cff' },
    { name: 'Poltergeist', r: 4.5, orbit: 72, speed: 0.68, col: '#7ec4ff', glowCol: '#64f0ff' },
    { name: 'Phobetor', r: 4.2, orbit: 104, speed: 0.45, col: '#b894ff', glowCol: '#d482ff' },
  ];
  const controllers = [];
  for (let i = 0; i < pSpecs.length; i++) {
    const sp = pSpecs[i];
    const pts = [];
    for (let j = 0; j <= 96; j++) {
      const a = (j / 96) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * sp.orbit, 0, Math.sin(a) * sp.orbit));
    }
    sysTilt.add(
      new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0x9b7aff, transparent: true, opacity: 0.28 })
      )
    );

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(sp.r, 28, 28),
      new THREE.MeshStandardMaterial({ map: createMoonTexture(i === 0 ? 'rock' : 'europa'), color: sp.col, roughness: 0.8 })
    );
    mesh.userData = { targetId: data.id };
    clickables.push(mesh);

    // Vầng cực quang bức xạ bùng sáng khi chùm tia Pulsar quét qua!
    const auroraHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createNebulaSpriteTexture('rgba(255,255,255,0.8)', 'rgba(155,110,255,0.55)', 'rgba(60,210,255,0)', 1258 + i),
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    auroraHalo.scale.set(sp.r * 5.2, sp.r * 5.2, 1);
    mesh.add(auroraHalo);
    sysTilt.add(mesh);

    controllers.push({ ...sp, mesh, auroraHalo, angle: i * 2.1 });
  }

  root.add(createHitbox(115, data.id, clickables));

  updaters.push((simDt, _elapsed, dt) => {
    beamSpin.rotation.y += dt * 6.5;
    for (const c of controllers) {
      c.angle += simDt * c.speed * 0.6;
      c.mesh.position.set(Math.cos(c.angle) * c.orbit, 0, Math.sin(c.angle) * c.orbit);
      c.mesh.rotation.y += simDt * 0.8;
      // Lóe sáng cực quang khi góc chùm tia quét trùng vị trí hành tinh
      const align = Math.pow(Math.abs(Math.cos(beamSpin.rotation.y - c.angle)), 6);
      c.auroraHalo.material.opacity = 0.25 + align * 0.72;
    }
  });
  return { root, focusObject: root, updaters };
}

// ============================================================================
// 2. CÁC SAO & TINH VÂN MỚI + HOẠT ẢNH VẬT LÝ CHUYÊN SÂU
//    (Eta Carinae Homunculus, Magnetar SGR 1806-20, V838 Mon Light Echo, Crab Nebula M1)
// ============================================================================
export function buildNewStarObject(data, pixelRatio, animatedUniforms, clickables, jetGroups) {
  const root = new THREE.Group();
  root.position.set(...data.position);
  const updaters = [];

  if (data.subtype === 'eta_carinae') {
    // Eta Carinae: Tinh vân đồng hồ cát Homunculus 2 thùy rực lửa + đĩa mảnh vỡ xích đạo!
    const tilt = new THREE.Group();
    tilt.rotation.set(0.28, 0.22, 0.56);
    root.add(tilt);

    // Lõi sao cực đại phát sáng chói lòa ở eo đồng hồ cát
    const { starGroup, coreMesh } = createPlasmaStar({
      radius: 16,
      colors: ['#ffffff', '#fff0b8', '#ff9838', '#992808'],
      coronaColor: '#ffaa44',
      cellScale: 4.2,
      speed: 0.28,
      brightness: 1.55,
      animatedUniforms,
    });
    coreMesh.userData = { targetId: data.id };
    clickables.push(coreMesh);
    tilt.add(starGroup);

    // Hai thùy Homunculus hình quả bóng phồng sần sùi (shader riêng)
    const lobeMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: homunculusLobeVertexShader,
      fragmentShader: homunculusLobeFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    animatedUniforms.push(lobeMat.uniforms);

    const lobeGeo = new THREE.SphereGeometry(68, 48, 48);
    const topLobe = new THREE.Mesh(lobeGeo, lobeMat);
    topLobe.position.y = 66;
    topLobe.scale.set(0.92, 1.18, 0.92);

    const botLobe = new THREE.Mesh(lobeGeo, lobeMat);
    botLobe.position.y = -66;
    botLobe.scale.set(0.92, 1.18, 0.92);
    tilt.add(topLobe, botLobe);

    // Đĩa mảnh vỡ xích đạo (Equatorial Skirt) phun tia X & hạt bụi giãn nở
    const skCount = 2400;
    const skPos = new Float32Array(skCount * 3);
    const skCol = new Float32Array(skCount * 3);
    const skSize = new Float32Array(skCount);
    const skPhase = new Float32Array(skCount);
    const skMeta = new Float32Array(skCount * 3); // theta, frac, yOff
    const cG = new THREE.Color('#ffd078');
    const cR = new THREE.Color('#ff5e3a');
    const cX = new THREE.Color('#78d4ff');

    for (let i = 0; i < skCount; i++) {
      skMeta[i * 3] = Math.random() * Math.PI * 2;
      skMeta[i * 3 + 1] = Math.random();
      skMeta[i * 3 + 2] = (Math.random() - 0.5) * 24;
      const c = Math.random() < 0.18 ? cX : Math.random() < 0.55 ? cG : cR;
      skCol[i * 3] = c.r; skCol[i * 3 + 1] = c.g; skCol[i * 3 + 2] = c.b;
      skSize[i] = 3.5 + Math.random() * 6.5;
      skPhase[i] = Math.random() * Math.PI * 2;
    }
    const skirtCloud = createStarPointCloud(skPos, skCol, skSize, skPhase, pixelRatio, animatedUniforms);
    tilt.add(skirtCloud);
    root.add(createHitbox(145, data.id, clickables));

    let expClock = 0;
    updaters.push((simDt, elapsed) => {
      expClock += simDt * 0.14;
      const breath = 1.0 + Math.sin(elapsed * 1.1) * 0.035;
      topLobe.scale.set(0.92 * breath, 1.18 * breath, 0.92 * breath);
      botLobe.scale.set(0.92 * breath, 1.18 * breath, 0.92 * breath);
      topLobe.rotation.y += simDt * 0.06;
      botLobe.rotation.y -= simDt * 0.06;

      const pArr = skirtCloud.geometry.attributes.position.array;
      for (let i = 0; i < skCount; i++) {
        const th = skMeta[i * 3];
        const f = (skMeta[i * 3 + 1] + expClock) % 1;
        const r = 18 + f * 155;
        pArr[i * 3] = Math.cos(th) * r;
        pArr[i * 3 + 1] = skMeta[i * 3 + 2] * (0.25 + f);
        pArr[i * 3 + 2] = Math.sin(th) * r;
      }
      skirtCloud.geometry.attributes.position.needsUpdate = true;
    });
    return { root, focusObject: root, updaters };
  }

  if (data.subtype === 'magnetar') {
    // SGR 1806-20: Sao Từ cực đại với 8 đường sức từ trường 3D xoắn vặn & vụ nổ sóng Gamma định kỳ!
    const magGroup = new THREE.Group();
    magGroup.rotation.set(0.24, 0.18, 0.32);
    root.add(magGroup);

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(16, 40, 40),
      new THREE.MeshBasicMaterial({ color: 0xe8fbff })
    );
    core.userData = { targetId: data.id };
    clickables.push(core);
    magGroup.add(core);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createNebulaSpriteTexture('rgba(255,255,255,1)', 'rgba(85,235,255,0.68)', 'rgba(130,65,255,0)', 1806),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.scale.set(95, 95, 1);
    magGroup.add(halo);

    // 8 vòng cung đường sức từ trường lưỡng cực xoắn căng 3D
    const fieldGroup = new THREE.Group();
    magGroup.add(fieldGroup);
    const loopMats = [];
    for (let i = 0; i < 8; i++) {
      const az = (i / 8) * Math.PI * 2;
      const pts = [];
      const rMax = 78 + (i % 2) * 28;
      for (let j = 0; j <= 64; j++) {
        const lat = -Math.PI / 2 + (j / 64) * Math.PI;
        const r = rMax * Math.cos(lat) * Math.cos(lat);
        const twist = az + Math.sin(lat) * 0.55;
        pts.push(new THREE.Vector3(r * Math.cos(lat) * Math.cos(twist), r * Math.sin(lat), r * Math.cos(lat) * Math.sin(twist)));
      }
      const lm = new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? 0x58f2ff : 0xb57aff,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
      });
      loopMats.push(lm);
      fieldGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lm));
    }

    // Sóng xung kích vụ nổ tia Gamma (Giant Gamma Flare) bung nở hình cầu từ sao chấn!
    const shockMat = new THREE.MeshBasicMaterial({
      color: 0x72f4ff,
      transparent: true,
      opacity: 0.0,
      wireframe: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockShell = new THREE.Mesh(new THREE.IcosahedronGeometry(18, 3), shockMat);
    magGroup.add(shockShell);

    const shockGlowMat = new THREE.MeshBasicMaterial({
      color: 0xc278ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const shockGlow = new THREE.Mesh(new THREE.SphereGeometry(18, 32, 32), shockGlowMat);
    magGroup.add(shockGlow);

    root.add(createHitbox(115, data.id, clickables));

    let flareCycle = 0;
    updaters.push((simDt, elapsed) => {
      fieldGroup.rotation.y += simDt * 1.45;
      flareCycle = (flareCycle + simDt * 0.28) % 1;
      // Sóng Gamma bung nhanh từ bán kính 1x -> 9.5x rồi tan biến
      const s = 1 + Math.pow(flareCycle, 0.72) * 8.5;
      shockShell.scale.setScalar(s);
      shockGlow.scale.setScalar(s * 0.96);
      const fade = Math.sin(Math.min(1, flareCycle / 0.12) * (Math.PI / 2)) * Math.pow(1 - flareCycle, 1.5);
      shockMat.opacity = fade * 0.42;
      shockGlowMat.opacity = fade * 0.36;

      // Chấn động nhẹ lớp vỏ lúc phát nổ
      const quake = flareCycle < 0.15 ? 1 + Math.sin(elapsed * 45) * 0.09 : 1;
      core.scale.setScalar(quake);
      halo.scale.set(95 * (1 + fade * 0.8), 95 * (1 + fade * 0.8), 1);
    });
    return { root, focusObject: root, updaters };
  }

  if (data.subtype === 'light_echo') {
    // V838 Monocerotis: Tiếng Vang Ánh Sáng Hubble với mặt sóng sáng quét qua các tầng bụi xoáy!
    const { starGroup, coreMesh } = createPlasmaStar({
      radius: 14,
      colors: ['#fff2cc', '#ff5228', '#8a0f08', '#2a0402'],
      coronaColor: '#ff4b28',
      cellScale: 3.2,
      speed: 0.18,
      brightness: 1.4,
      animatedUniforms,
    });
    coreMesh.userData = { targetId: data.id };
    clickables.push(coreMesh);
    root.add(starGroup);

    const echoMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: lightEchoVertexShader,
      fragmentShader: lightEchoFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    animatedUniforms.push(echoMat.uniforms);

    // 3 lớp mặt phẳng nghiêng nhẹ tạo độ sâu thể tích 3D khi xoay camera
    const angles = [
      [0, 0, 0],
      [0.22, 0.25, 0.4],
      [-0.22, -0.25, -0.35],
    ];
    for (const [rx, ry, rz] of angles) {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(310, 310), echoMat);
      plane.rotation.set(rx, ry, rz);
      root.add(plane);
    }

    // Hạt bụi sao tinh tế xung quanh
    const pCount = 1200;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const pSize = new Float32Array(pCount);
    const pPhase = new Float32Array(pCount);
    for (let i = 0; i < pCount; i++) {
      const r = 24 + Math.random() * 145;
      const a = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPos[i * 3] = r * Math.sin(phi) * Math.cos(a);
      pPos[i * 3 + 1] = r * Math.cos(phi);
      pPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(a) * 0.55;
      const c = Math.random() < 0.65 ? new THREE.Color('#ff925c') : new THREE.Color('#ffd8b5');
      pCol[i * 3] = c.r; pCol[i * 3 + 1] = c.g; pCol[i * 3 + 2] = c.b;
      pSize[i] = 2.8 + Math.random() * 5.2;
      pPhase[i] = Math.random() * Math.PI * 2;
    }
    const dustPts = createStarPointCloud(pPos, pCol, pSize, pPhase, pixelRatio, animatedUniforms);
    root.add(dustPts);
    root.add(createHitbox(145, data.id, clickables));

    updaters.push((simDt) => {
      dustPts.rotation.z += simDt * 0.015;
    });
    return { root, focusObject: root, updaters };
  }

  // Crab Nebula (M1 & Crab Pulsar) — Sóng xung kích Synchrotron Wisps + mạng sợi siêu tân tinh 3D!
  const pulsar = new THREE.Mesh(
    new THREE.SphereGeometry(5.5, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  pulsar.userData = { targetId: data.id };
  clickables.push(pulsar);
  root.add(pulsar);

  // Vòng gợn sóng xung kích lan tỏa 0.5 c quanh Crab Pulsar (ảnh tua nhanh Hubble/Chandra!)
  const wispsMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: crabWispsVertexShader,
    fragmentShader: crabWispsFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  animatedUniforms.push(wispsMat.uniforms);
  const wispsPlane1 = new THREE.Mesh(new THREE.PlaneGeometry(175, 175), wispsMat);
  wispsPlane1.rotation.set(0.28, 0.15, -0.35);
  const wispsPlane2 = new THREE.Mesh(new THREE.PlaneGeometry(165, 165), wispsMat);
  wispsPlane2.rotation.set(-0.22, 0.9, -0.35);
  root.add(wispsPlane1, wispsPlane2);

  // Chùm tia nhỏ của Crab Pulsar
  const jetTilt = new THREE.Group();
  jetTilt.rotation.z = -0.35;
  const jets = createRelativisticJetPair({
    color: '#58e2ff',
    length: 145,
    baseRadius: 2.2,
    tipRadius: 14,
    speed: 11.0,
    knotStrength: 0.4,
    intensity: 1.2,
    animatedUniforms,
  });
  jetTilt.add(jets);
  root.add(jetTilt);
  jetGroups.push(jets);

  // Mạng lưới sợi tơ siêu tân tinh 3D (lõi xanh synchrotron + vỏ sợi cam đỏ hydro/lưu huỳnh)
  const fCount = 4200;
  const fPos = new Float32Array(fCount * 3);
  const fCol = new Float32Array(fCount * 3);
  const fSize = new Float32Array(fCount);
  const fPhase = new Float32Array(fCount);

  for (let i = 0; i < fCount; i++) {
    const isOuterFilament = i > fCount * 0.36;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const filamentWarp = 1 + 0.18 * Math.sin(theta * 7 + phi * 5) * Math.cos(phi * 6);
    const r = isOuterFilament
      ? (105 + Math.random() * 58) * filamentWarp
      : Math.pow(Math.random(), 0.7) * 102;

    fPos[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.25;
    fPos[i * 3 + 1] = r * Math.cos(phi) * 0.92;
    fPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const c = isOuterFilament
      ? Math.random() < 0.62
        ? new THREE.Color('#ff6038')
        : new THREE.Color('#ffaa48')
      : new THREE.Color('#4edcff');
    fCol[i * 3] = c.r; fCol[i * 3 + 1] = c.g; fCol[i * 3 + 2] = c.b;
    fSize[i] = isOuterFilament ? 4.2 + Math.random() * 7.8 : 5.0 + Math.random() * 8.5;
    fPhase[i] = Math.random() * Math.PI * 2;
  }
  const cage = createStarPointCloud(fPos, fCol, fSize, fPhase, pixelRatio, animatedUniforms);
  root.add(cage);
  root.add(createHitbox(155, data.id, clickables));

  updaters.push((simDt, elapsed, dt) => {
    cage.rotation.y += simDt * 0.015;
    jetTilt.rotation.y += dt * 7.5;
    const exp = 1 + Math.sin(elapsed * 0.45) * 0.025;
    cage.scale.setScalar(exp);
  });
  return { root, focusObject: root, updaters };
}

// ============================================================================
// 3. HỐ ĐEN MỚI + HOẠT ẢNH VẬT LÝ CHUYÊN SÂU
//    (GW150914 Sóng Hấp Dẫn LIGO, Gaia BH1 Ngủ Yên, AT2019qiz Spaghettification)
// ============================================================================
export function buildNewBlackHoleObject(data, pixelRatio, animatedUniforms, clickables) {
  const root = new THREE.Group();
  root.position.set(...data.position);
  const updaters = [];

  if (data.subtype === 'gw_merger') {
    // GW150914: Hai hố đen 36 M☉ & 29 M☉ xoay xoắn ốc phát ra lưới Sóng Hấp Dẫn 3D!
    const gwPlaneGroup = new THREE.Group();
    gwPlaneGroup.rotation.set(0.22, 0.12, -0.14);
    root.add(gwPlaneGroup);

    const maxR = 260;
    const gwMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMaxRadius: { value: maxR },
      },
      vertexShader: gravitationalWaveVertexShader,
      fragmentShader: gravitationalWaveFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    animatedUniforms.push(gwMat.uniforms);

    const waveMesh = new THREE.Mesh(new THREE.PlaneGeometry(maxR * 2, maxR * 2, 110, 110), gwMat);
    waveMesh.rotation.x = -Math.PI / 2;
    gwPlaneGroup.add(waveMesh);

    const binaryPivot = new THREE.Group();
    gwPlaneGroup.add(binaryPivot);

    const makeBH = (rad, xPos) => {
      const g = new THREE.Group();
      g.position.set(xPos, 0, 0);
      const core = new THREE.Mesh(new THREE.SphereGeometry(rad, 40, 40), new THREE.MeshBasicMaterial({ color: 0x000000 }));
      core.userData = { targetId: data.id };
      clickables.push(core);
      g.add(core);

      const rim = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createNebulaSpriteTexture('rgba(200,230,255,0.9)', 'rgba(110,160,255,0.45)', 'rgba(120,60,255,0)', 1509),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      rim.scale.set(rad * 4.2, rad * 4.2, 1);
      g.add(rim);
      return g;
    };

    const bh1 = makeBH(20, -34); // 36 M☉
    const bh2 = makeBH(16, 40);  // 29 M☉
    binaryPivot.add(bh1, bh2);
    root.add(createHitbox(145, data.id, clickables));

    updaters.push((simDt, elapsed) => {
      binaryPivot.rotation.y += simDt * 2.9;
      // Nhịp co giãn nhẹ tái hiện pha tiến sát (chirp)
      const sepScale = 0.72 + 0.28 * (0.5 + 0.5 * Math.cos(elapsed * 0.9));
      bh1.position.x = -34 * sepScale;
      bh2.position.x = 40 * sepScale;
    });
    return { root, focusObject: root, updaters };
  }

  if (data.subtype === 'gaia_bh1') {
    // Gaia BH1: Hố đen ngủ yên tối đen + Vòng Einstein tinh tế + Sao giống Mặt Trời quay elip e=0.45!
    const tilt = new THREE.Group();
    tilt.rotation.set(0.32, 0.2, -0.14);
    root.add(tilt);

    const bhCore = new THREE.Mesh(
      new THREE.SphereGeometry(18, 48, 48),
      new THREE.MeshBasicMaterial({ color: 0x000000 })
    );
    bhCore.userData = { targetId: data.id };
    clickables.push(bhCore);
    tilt.add(bhCore);

    // Vòng thấu kính hấp dẫn Einstein mờ ảo bao quanh chân trời sự kiện tối đen
    const lensMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#8cbaff') },
        uIntensity: { value: 0.95 },
      },
      vertexShader: einsteinRingVertexShader,
      fragmentShader: einsteinRingFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    animatedUniforms.push(lensMat.uniforms);
    const lensRing = new THREE.Mesh(new THREE.PlaneGeometry(76, 76), lensMat);
    const lensRing2 = new THREE.Mesh(new THREE.PlaneGeometry(76, 76), lensMat);
    lensRing2.rotation.y = Math.PI / 2;
    tilt.add(lensRing, lensRing2);

    // Quỹ đạo elip thực tế (e = 0.45) của ngôi sao đồng hành giống Mặt Trời!
    const a = 128;
    const ecc = 0.45;
    const b = a * Math.sqrt(1 - ecc * ecc);
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const E = (i / 120) * Math.PI * 2;
      pts.push(new THREE.Vector3(a * (Math.cos(E) - ecc), 0, b * Math.sin(E)));
    }
    tilt.add(
      new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.4 })
      )
    );

    const { starGroup: sunTwin, coreMesh: twinCore } = createPlasmaStar({
      radius: 12.5,
      colors: ['#fffce6', '#ffcb52', '#e06214', '#6b1804'],
      coronaColor: '#ffaa38',
      cellScale: 3.6,
      speed: 0.16,
      brightness: 1.32,
      animatedUniforms,
    });
    twinCore.userData = { targetId: data.id };
    clickables.push(twinCore);
    tilt.add(sunTwin);
    root.add(createHitbox(135, data.id, clickables));

    let M = 0.5;
    updaters.push((simDt) => {
      M += simDt * 0.72;
      let E = M;
      for (let k = 0; k < 4; k++) {
        E -= (E - ecc * Math.sin(E) - M) / (1 - ecc * Math.cos(E));
      }
      sunTwin.position.set(a * (Math.cos(E) - ecc), 0, b * Math.sin(E));
    });
    return { root, focusObject: root, updaters };
  }

  // AT2019qiz: Hố đen xé toạc ngôi sao thành "Mì Ý Hấp Dẫn" (Spaghettification Stream + Outflow Shell)!
  const tdeTilt = new THREE.Group();
  tdeTilt.rotation.set(0.28, -0.25, 0.2);
  root.add(tdeTilt);

  const bhCore = new THREE.Mesh(
    new THREE.SphereGeometry(28, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0x000000 })
  );
  bhCore.userData = { targetId: data.id };
  clickables.push(bhCore);
  tdeTilt.add(bhCore);

  // Đĩa bồi tụ mới hình thành nóng rực xanh trắng
  const diskMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uInnerRadius: { value: 33 },
      uOuterRadius: { value: 112 },
      uColorInner: { value: new THREE.Color('#ffffff') },
      uColorMid: { value: new THREE.Color('#66e4ff') },
      uColorOuter: { value: new THREE.Color('#3b4eff') },
      uDoppler: { value: 0.45 },
      uSpinSpeed: { value: 3.2 },
      uIntensity: { value: 1.35 },
    },
    vertexShader: accretionVertexShader,
    fragmentShader: accretionFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  animatedUniforms.push(diskMat.uniforms);
  const disk = new THREE.Mesh(new THREE.RingGeometry(33, 112, 96, 1), diskMat);
  disk.rotation.x = Math.PI / 2;
  tdeTilt.add(disk);

  // Dòng vật chất sao bị kéo thành sợi "mì Ý" xoắn chặt quanh hố đen (2.200 hạt chuyển động liên tục!)
  const sCount = 2200;
  const sPos = new Float32Array(sCount * 3);
  const sCol = new Float32Array(sCount * 3);
  const sSize = new Float32Array(sCount);
  const sPhase = new Float32Array(sCount);
  const sMeta = new Float32Array(sCount * 3); // t0, jitter, isOutflow

  const cStar = new THREE.Color('#ffaa48');
  const cShock = new THREE.Color('#ffffff');
  const cGas = new THREE.Color('#52d8ff');

  for (let i = 0; i < sCount; i++) {
    sMeta[i * 3] = Math.random();
    sMeta[i * 3 + 1] = (Math.random() - 0.5) * 14;
    sMeta[i * 3 + 2] = i > sCount * 0.72 ? 1 : 0; // 28% là khí bùng nở thoát ra ngoài
    sSize[i] = 3.2 + Math.random() * 6.5;
    sPhase[i] = Math.random() * Math.PI * 2;
  }
  const stream = createStarPointCloud(sPos, sCol, sSize, sPhase, pixelRatio, animatedUniforms);
  tdeTilt.add(stream);
  root.add(createHitbox(145, data.id, clickables));

  let tdeClock = 0;
  const tmpC = new THREE.Color();
  updaters.push((simDt) => {
    tdeClock += simDt * 0.34;
    const pArr = stream.geometry.attributes.position.array;
    const cArr = stream.geometry.attributes.color.array;
    for (let i = 0; i < sCount; i++) {
      const t = (sMeta[i * 3] + tdeClock) % 1;
      const jit = sMeta[i * 3 + 1];
      if (sMeta[i * 3 + 2] < 0.5) {
        // Sợi mì Ý plasma cuốn xoắn từ xa (r=240) lao xoáy vào sát chân trời sự kiện (r=36)
        const r = 245 * Math.pow(1 - t * 0.85, 1.35);
        const ang = -0.8 + t * Math.PI * 3.8;
        pArr[i * 3] = Math.cos(ang) * r + jit * (1 - t * 0.5);
        pArr[i * 3 + 1] = Math.sin(t * Math.PI * 2) * 18 + jit * 0.45;
        pArr[i * 3 + 2] = Math.sin(ang) * r + jit * (1 - t * 0.5);
        if (t < 0.5) tmpC.copy(cStar).lerp(cShock, t * 2);
        else tmpC.copy(cShock).lerp(cGas, (t - 0.5) * 2);
      } else {
        // Vỏ khí bùng nổ 10.000 km/s phóng ra hình cầu xanh lam
        const r = 42 + t * 175;
        const th = i * 2.39996;
        const ph = Math.acos(1 - 2 * ((i % 200) / 200));
        pArr[i * 3] = r * Math.sin(ph) * Math.cos(th);
        pArr[i * 3 + 1] = r * Math.cos(ph);
        pArr[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
        tmpC.copy(cGas).multiplyScalar(1 - t * 0.8);
      }
      cArr[i * 3] = tmpC.r; cArr[i * 3 + 1] = tmpC.g; cArr[i * 3 + 2] = tmpC.b;
    }
    stream.geometry.attributes.position.needsUpdate = true;
    stream.geometry.attributes.color.needsUpdate = true;
  });
  return { root, focusObject: root, updaters };
}

// ============================================================================
// 4. CHUẨN TINH MỚI + HOẠT ẢNH VẬT LÝ CHUYÊN SÂU
//    (APM 08279+5255 Đại Dương Hơi Nước, Q0957+561 Thấu Kính Đôi, J0313-1806 Sơ Khai)
// ============================================================================
export function buildNewQuasarObject(data, pixelRatio, animatedUniforms, clickables, jetGroups) {
  const root = new THREE.Group();
  root.position.set(...data.position);
  const updaters = [];

  if (data.subtype === 'twin_lens_quasar') {
    // Q0957+561: Thiên hà thấu kính YGKOW G1 chắn giữa + 2 ảnh chuẩn tinh A & B nhấp nháy trễ pha + Vòng Einstein!
    const lensGalaxy = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createNebulaSpriteTexture('rgba(255,244,205,0.92)', 'rgba(255,180,88,0.45)', 'rgba(180,95,40,0)', 957),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    lensGalaxy.scale.set(175, 130, 1);
    root.add(lensGalaxy);

    // Vòng cung Einstein lấp lánh bao quanh thiên hà thấu kính
    const ringMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#78d4ff') },
        uIntensity: { value: 1.25 },
      },
      vertexShader: einsteinRingVertexShader,
      fragmentShader: einsteinRingFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    animatedUniforms.push(ringMat.uniforms);
    const eRing = new THREE.Mesh(new THREE.PlaneGeometry(315, 315), ringMat);
    root.add(eRing);

    // Hai ảnh chuẩn tinh song sinh A (trên) và B (dưới) lóe sáng lệch pha nhau (mô phỏng độ trễ 417 ngày!)
    const makeQuasarImage = (yPos, xPos, seed) => {
      const g = new THREE.Group();
      g.position.set(xPos, yPos, 8);
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(11, 24, 24),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      core.userData = { targetId: data.id };
      clickables.push(core);
      g.add(core);

      const spike = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createDiffractionSpikeTexture('#8ad8ff', 4),
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      spike.scale.set(145, 145, 1);
      g.add(spike);

      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createNebulaSpriteTexture('rgba(255,255,255,0.98)', 'rgba(110,210,255,0.55)', 'rgba(50,100,255,0)', seed),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glow.scale.set(110, 110, 1);
      g.add(glow);
      return { g, spike, glow };
    };

    const imgA = makeQuasarImage(106, -34, 958);
    const imgB = makeQuasarImage(-106, 34, 959);
    root.add(imgA.g, imgB.g);

    // Các ngôi sao thuộc thiên hà thấu kính elip ở giữa
    const gCount = 2200;
    const gPos = new Float32Array(gCount * 3);
    const gCol = new Float32Array(gCount * 3);
    const gSize = new Float32Array(gCount);
    const gPhase = new Float32Array(gCount);
    for (let i = 0; i < gCount; i++) {
      const r = Math.pow(Math.random(), 1.9) * 115;
      const a = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      gPos[i * 3] = r * Math.sin(phi) * Math.cos(a) * 1.25;
      gPos[i * 3 + 1] = r * Math.cos(phi) * 0.85;
      gPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(a) * 0.7;
      const c = new THREE.Color('#ffdf9e').lerp(new THREE.Color('#ff9d54'), r / 115);
      gCol[i * 3] = c.r; gCol[i * 3 + 1] = c.g; gCol[i * 3 + 2] = c.b;
      gSize[i] = 3.2 + Math.random() * 6.5;
      gPhase[i] = Math.random() * Math.PI * 2;
    }
    root.add(createStarPointCloud(gPos, gCol, gSize, gPhase, pixelRatio, animatedUniforms));
    root.add(createHitbox(175, data.id, clickables));

    updaters.push((_simDt, elapsed) => {
      // Ảnh A lóe sáng trước, ảnh B lặp lại y hệt nhưng trễ pha 1.8 giây (tượng trưng 417 ngày!)
      const pulseA = 1.0 + 0.35 * Math.pow(Math.sin(elapsed * 1.4) * 0.5 + 0.5, 4);
      const pulseB = 1.0 + 0.35 * Math.pow(Math.sin((elapsed - 1.8) * 1.4) * 0.5 + 0.5, 4);
      imgA.spike.scale.set(140 * pulseA, 140 * pulseA, 1);
      imgB.spike.scale.set(140 * pulseB, 140 * pulseB, 1);
      imgA.glow.scale.set(105 * pulseA, 105 * pulseA, 1);
      imgB.glow.scale.set(105 * pulseB, 105 * pulseB, 1);
    });
    return { root, focusObject: root, updaters };
  }

  // APM 08279+5255 (Đại dương hơi nước) & J0313-1806 (Sơ khai gió 0.2c)
  const isWater = data.subtype === 'water_quasar';
  const qTilt = new THREE.Group();
  qTilt.rotation.set(0.26, -0.32, 0.3);
  root.add(qTilt);

  const hR = data.horizonRadius || 40;
  const dIn = data.diskInner || 48;
  const dOut = data.diskOuter || 235;
  const [cIn, cMid, cOut] = data.diskColors;

  const bhCore = new THREE.Mesh(new THREE.SphereGeometry(hR, 48, 48), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  bhCore.userData = { targetId: data.id };
  clickables.push(bhCore);
  qTilt.add(bhCore);

  const diskMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uInnerRadius: { value: dIn },
      uOuterRadius: { value: dOut },
      uColorInner: { value: new THREE.Color(cIn) },
      uColorMid: { value: new THREE.Color(cMid) },
      uColorOuter: { value: new THREE.Color(cOut) },
      uDoppler: { value: 0.44 },
      uSpinSpeed: { value: 2.7 },
      uIntensity: { value: 1.4 },
    },
    vertexShader: accretionVertexShader,
    fragmentShader: accretionFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  animatedUniforms.push(diskMat.uniforms);
  const mainDisk = new THREE.Mesh(new THREE.RingGeometry(dIn, dOut, 128, 1), diskMat);
  mainDisk.rotation.x = Math.PI / 2;
  qTilt.add(mainDisk);

  const jets = createRelativisticJetPair({
    color: data.jetColor,
    length: data.jetLength || 680,
    baseRadius: 7,
    tipRadius: 44,
    speed: 7.8,
    knotStrength: 0.85,
    intensity: 1.55,
    animatedUniforms,
  });
  qTilt.add(jets);
  jetGroups.push(jets);

  if (isWater) {
    // Mây hơi nước vũ trụ xanh ngọc xoáy cuộn quanh chuẩn tinh APM 08279+5255!
    const tex = createNebulaSpriteTexture('rgba(95,225,255,0.45)', 'rgba(35,145,255,0.22)', 'rgba(15,40,140,0)', 8279);
    const mistGroup = new THREE.Group();
    qTilt.add(mistGroup);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = 135 + (i % 3) * 55;
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          transparent: true,
          opacity: 0.42,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sp.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 75, Math.sin(a) * r);
      const s = 130 + Math.random() * 95;
      sp.scale.set(s, s, 1);
      mistGroup.add(sp);
    }

    const wCount = 3200;
    const wPos = new Float32Array(wCount * 3);
    const wCol = new Float32Array(wCount * 3);
    const wSize = new Float32Array(wCount);
    const wPhase = new Float32Array(wCount);
    for (let i = 0; i < wCount; i++) {
      const r = 115 + Math.random() * 235;
      const a = Math.random() * Math.PI * 2;
      wPos[i * 3] = Math.cos(a) * r;
      wPos[i * 3 + 1] = (Math.random() - 0.5) * (55 + r * 0.25);
      wPos[i * 3 + 2] = Math.sin(a) * r;
      const c = Math.random() < 0.65 ? new THREE.Color('#5ce4ff') : new THREE.Color('#b8f4ff');
      wCol[i * 3] = c.r; wCol[i * 3 + 1] = c.g; wCol[i * 3 + 2] = c.b;
      wSize[i] = 3.5 + Math.random() * 8;
      wPhase[i] = Math.random() * Math.PI * 2;
    }
    const waterCloud = createStarPointCloud(wPos, wCol, wSize, wPhase, pixelRatio, animatedUniforms);
    qTilt.add(waterCloud);

    updaters.push((simDt) => {
      mistGroup.rotation.y += simDt * 0.08;
      waterCloud.rotation.y += simDt * 0.12;
    });
  } else {
    // J0313-1806: Gió chuẩn tinh sơ khai 0.2 c thổi bụi đỏ thẫm dịch chuyển đỏ cao bay vút ra ngoài!
    const windCount = 3000;
    const wPos = new Float32Array(windCount * 3);
    const wCol = new Float32Array(windCount * 3);
    const wSize = new Float32Array(windCount);
    const wPhase = new Float32Array(windCount);
    const wMeta = new Float32Array(windCount * 3); // theta, phi, f0
    const cHot = new THREE.Color('#ffcf80');
    const cRed = new THREE.Color('#d92c38');

    for (let i = 0; i < windCount; i++) {
      wMeta[i * 3] = Math.random() * Math.PI * 2;
      wMeta[i * 3 + 1] = Math.acos(2 * Math.random() - 1);
      wMeta[i * 3 + 2] = Math.random();
      wSize[i] = 3.5 + Math.random() * 7.5;
      wPhase[i] = Math.random() * Math.PI * 2;
    }
    const windCloud = createStarPointCloud(wPos, wCol, wSize, wPhase, pixelRatio, animatedUniforms);
    qTilt.add(windCloud);

    let windClock = 0;
    const tmpC = new THREE.Color();
    updaters.push((simDt) => {
      windClock += simDt * 0.28;
      const pArr = windCloud.geometry.attributes.position.array;
      const cArr = windCloud.geometry.attributes.color.array;
      for (let i = 0; i < windCount; i++) {
        const th = wMeta[i * 3];
        const ph = wMeta[i * 3 + 1];
        const f = (wMeta[i * 3 + 2] + windClock) % 1;
        const r = 60 + f * 310;
        pArr[i * 3] = r * Math.sin(ph) * Math.cos(th);
        pArr[i * 3 + 1] = r * Math.cos(ph) * 0.65;
        pArr[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);

        tmpC.copy(cHot).lerp(cRed, f);
        const fade = Math.sin(f * Math.PI);
        cArr[i * 3] = tmpC.r * fade;
        cArr[i * 3 + 1] = tmpC.g * fade;
        cArr[i * 3 + 2] = tmpC.b * fade;
      }
      windCloud.geometry.attributes.position.needsUpdate = true;
      windCloud.geometry.attributes.color.needsUpdate = true;
    });
  }

  root.add(createHitbox(195, data.id, clickables));
  return { root, focusObject: root, updaters };
}

// ============================================================================
// 5. THIÊN HÀ MỚI + HOẠT ẢNH VẬT LÝ CHUYÊN SÂU
//    (Black Eye M64 quay ngược chiều, Cigar M82 Siêu gió, Bộ Năm Stephan JWST)
// ============================================================================
export function buildNewGalaxyObject(data, pixelRatio, animatedUniforms, clickables) {
  const root = new THREE.Group();
  root.position.set(...data.position);
  if (data.rotation) root.rotation.set(...data.rotation);
  const updaters = [];

  if (data.morphology === 'black_eye') {
    // Thiên Hà Mắt Đen (M64): Đĩa trong quay thuận chiều & Đĩa ngoài quay NGƯỢC CHIỀU nhau!
    const innerGroup = new THREE.Group();
    const outerGroup = new THREE.Group();
    root.add(innerGroup, outerGroup);

    const innerCount = 7200;
    const iPos = new Float32Array(innerCount * 3);
    const iCol = new Float32Array(innerCount * 3);
    const iSize = new Float32Array(innerCount);
    const iPhase = new Float32Array(innerCount);

    for (let i = 0; i < innerCount; i++) {
      const rNorm = Math.pow(Math.random(), 1.55);
      const r = rNorm * 185;
      const arm = (i % 2) * Math.PI;
      const spin = r * 0.025;
      const spread = 16 + rNorm * 28;
      const x = Math.cos(arm + spin) * r + (Math.random() - 0.5) * spread;
      const z = Math.sin(arm + spin) * r + (Math.random() - 0.5) * spread;
      iPos[i * 3] = x;
      iPos[i * 3 + 1] = (Math.random() - 0.5) * (36 * Math.exp(-rNorm * 3.2) + 6);
      iPos[i * 3 + 2] = z;

      // Dải bụi "Mắt Đen" tối sẫm ôm sát một bên lõi
      const ang = Math.atan2(z, x);
      const inDarkEye = r > 55 && r < 145 && ang > -0.6 && ang < 1.85;
      const c = inDarkEye
        ? new THREE.Color('#421a18').multiplyScalar(0.45)
        : new THREE.Color('#fff2cc').lerp(new THREE.Color('#ffb87a'), rNorm);
      if (r > 150 && Math.random() < 0.25) c.set('#ff52a8'); // Ranh giới ma sát bùng nổ sao hồng!

      iCol[i * 3] = c.r; iCol[i * 3 + 1] = c.g; iCol[i * 3 + 2] = c.b;
      iSize[i] = inDarkEye ? 5.2 : 3.5 + Math.random() * 9.5;
      iPhase[i] = Math.random() * Math.PI * 2;
    }
    innerGroup.add(createStarPointCloud(iPos, iCol, iSize, iPhase, pixelRatio, animatedUniforms));

    const outerCount = 7400;
    const oPos = new Float32Array(outerCount * 3);
    const oCol = new Float32Array(outerCount * 3);
    const oSize = new Float32Array(outerCount);
    const oPhase = new Float32Array(outerCount);
    for (let i = 0; i < outerCount; i++) {
      const f = Math.random();
      const r = 175 + f * 255;
      const arm = (i % 3) * ((Math.PI * 2) / 3);
      const spin = -r * 0.014; // Xoắn ngược chiều!
      const spread = 26 + f * 48;
      oPos[i * 3] = Math.cos(arm + spin) * r + (Math.random() - 0.5) * spread;
      oPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      oPos[i * 3 + 2] = Math.sin(arm + spin) * r + (Math.random() - 0.5) * spread;

      const c = new THREE.Color('#6ec4ff').lerp(new THREE.Color('#b68cff'), f);
      if (f < 0.18 && Math.random() < 0.32) c.set('#ff58b2');
      oCol[i * 3] = c.r; oCol[i * 3 + 1] = c.g; oCol[i * 3 + 2] = c.b;
      oSize[i] = 3.5 + Math.random() * 9;
      oPhase[i] = Math.random() * Math.PI * 2;
    }
    outerGroup.add(createStarPointCloud(oPos, oCol, oSize, oPhase, pixelRatio, animatedUniforms));

    const coreSp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createNebulaSpriteTexture('rgba(255,244,210,0.9)', 'rgba(255,175,110,0.35)', 'rgba(0,0,0,0)', 640),
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    coreSp.scale.set(220, 220, 1);
    root.add(coreSp);
    root.add(createHitbox(220, data.id, clickables));

    updaters.push((simDt) => {
      innerGroup.rotation.y += simDt * 0.095;  // Quay thuận
      outerGroup.rotation.y -= simDt * 0.065;  // Quay NGƯỢC chiều!
    });
    return { root, focusObject: root, updaters };
  }

  if (data.morphology === 'cigar_m82') {
    // Thiên Hà Xì Gà (M82): Đĩa trắng vàng sáng rực + Hai cột Siêu Gió đỏ thẫm H-α / PAH phun vút lên xuống!
    const dCount = 8600;
    const dPos = new Float32Array(dCount * 3);
    const dCol = new Float32Array(dCount * 3);
    const dSize = new Float32Array(dCount);
    const dPhase = new Float32Array(dCount);

    for (let i = 0; i < dCount; i++) {
      const rNorm = Math.pow(Math.random(), 1.35);
      const r = rNorm * 395;
      const a = Math.random() * Math.PI * 2;
      dPos[i * 3] = Math.cos(a) * r;
      dPos[i * 3 + 1] = (Math.random() - 0.5) * (36 * Math.exp(-rNorm * 2.5) + 12);
      dPos[i * 3 + 2] = Math.sin(a) * r * 0.32;

      const c = new THREE.Color('#fff5dc').lerp(new THREE.Color('#9ac8ff'), rNorm * 0.72);
      if (rNorm < 0.32 && Math.random() < 0.25) c.set('#ff9e78');
      dCol[i * 3] = c.r; dCol[i * 3 + 1] = c.g; dCol[i * 3 + 2] = c.b;
      dSize[i] = 3.6 + Math.random() * 9.2;
      dPhase[i] = Math.random() * Math.PI * 2;
    }
    const disk = createStarPointCloud(dPos, dCol, dSize, dPhase, pixelRatio, animatedUniforms);
    root.add(disk);

    // 3.800 hạt siêu gió thiên hà H-α & PAH đỏ rực liên tục phun vút lên (+Y) và xuống (-Y)!
    const wCount = 3800;
    const wPos = new Float32Array(wCount * 3);
    const wCol = new Float32Array(wCount * 3);
    const wSize = new Float32Array(wCount);
    const wPhase = new Float32Array(wCount);
    const wMeta = new Float32Array(wCount * 4); // dirSign, f0, ang, radialSpread

    const cCoreWind = new THREE.Color('#ff9a62');
    const cHa = new THREE.Color('#ff2e58');
    const cTip = new THREE.Color('#a81a4a');

    for (let i = 0; i < wCount; i++) {
      wMeta[i * 4] = i % 2 === 0 ? 1 : -1;
      wMeta[i * 4 + 1] = Math.random();
      wMeta[i * 4 + 2] = Math.random() * Math.PI * 2;
      wMeta[i * 4 + 3] = 0.25 + Math.random() * 0.9;
      wSize[i] = 4.2 + Math.random() * 9.5;
      wPhase[i] = Math.random() * Math.PI * 2;
    }
    const superwind = createStarPointCloud(wPos, wCol, wSize, wPhase, pixelRatio, animatedUniforms);
    root.add(superwind);

    // Quầng mây đỏ rực ở hai luồng phun trào
    const plumeTex = createNebulaSpriteTexture('rgba(255,75,110,0.58)', 'rgba(205,28,72,0.28)', 'rgba(90,10,40,0)', 820);
    for (const dir of [-1, 1]) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: plumeTex,
          transparent: true,
          opacity: 0.56,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sp.position.set(0, dir * 135, 0);
      sp.scale.set(220, 260, 1);
      root.add(sp);
    }

    root.add(createHitbox(225, data.id, clickables));

    let windClock = 0;
    const tmpC = new THREE.Color();
    updaters.push((simDt) => {
      disk.rotation.y += simDt * 0.025;
      windClock += simDt * 0.26;
      const pArr = superwind.geometry.attributes.position.array;
      const cArr = superwind.geometry.attributes.color.array;
      for (let i = 0; i < wCount; i++) {
        const dir = wMeta[i * 4];
        const f = (wMeta[i * 4 + 1] + windClock) % 1;
        const ang = wMeta[i * 4 + 2];
        const coneR = (28 + Math.pow(f, 1.15) * 165) * wMeta[i * 4 + 3];
        pArr[i * 3] = Math.cos(ang) * coneR;
        pArr[i * 3 + 1] = dir * (12 + f * 315);
        pArr[i * 3 + 2] = Math.sin(ang) * coneR * 0.72;

        if (f < 0.25) tmpC.copy(cCoreWind).lerp(cHa, f / 0.25);
        else tmpC.copy(cHa).lerp(cTip, (f - 0.25) / 0.75);
        const fade = Math.sin(Math.min(1, f / 0.1) * (Math.PI / 2)) * Math.pow(1 - f, 1.1);
        cArr[i * 3] = tmpC.r * fade;
        cArr[i * 3 + 1] = tmpC.g * fade;
        cArr[i * 3 + 2] = tmpC.b * fade;
      }
      superwind.geometry.attributes.position.needsUpdate = true;
      superwind.geometry.attributes.color.needsUpdate = true;
    });
    return { root, focusObject: root, updaters };
  }

  // Bộ Năm Stephan (Stephan's Quintet — HCG 92 JWST): 5 thiên hà tương tác xoay độc lập + sóng xung kích 800 km/s!
  const miniSpecs = [
    { name: 'NGC 7319', pos: [-165, 138, -45], rot: [0.5, 0.2, 0.3], r: 135, colA: '#ffe5b0', colB: '#ff9658', spin: 0.045, arms: 2 },
    { name: 'NGC 7318B', pos: [-12, 22, 18], rot: [0.35, -0.25, 0.15], r: 125, colA: '#fff4d4', colB: '#70c4ff', spin: -0.06, arms: 2 },
    { name: 'NGC 7318A', pos: [46, -16, -24], rot: [0.4, 0.3, -0.2], r: 112, colA: '#ffebb8', colB: '#ffb36b', spin: 0.05, arms: 2 },
    { name: 'NGC 7320', pos: [-185, -152, 85], rot: [0.68, 0.15, -0.35], r: 130, colA: '#e8f6ff', colB: '#5cc2ff', spin: 0.04, arms: 3 },
    { name: 'NGC 7317', pos: [215, -135, -55], rot: [0.2, 0.1, 0.1], r: 92, colA: '#fff2cc', colB: '#ffaa5e', spin: 0.025, arms: 1 },
  ];

  const miniGroups = [];
  for (let idx = 0; idx < miniSpecs.length; idx++) {
    const sp = miniSpecs[idx];
    const g = new THREE.Group();
    g.position.set(...sp.pos);
    g.rotation.set(...sp.rot);
    root.add(g);

    const cnt = 2400;
    const pos = new Float32Array(cnt * 3);
    const col = new Float32Array(cnt * 3);
    const size = new Float32Array(cnt);
    const phase = new Float32Array(cnt);
    const c1 = new THREE.Color(sp.colA);
    const c2 = new THREE.Color(sp.colB);

    for (let i = 0; i < cnt; i++) {
      const rNorm = Math.pow(Math.random(), 1.55);
      const rad = rNorm * sp.r;
      const arm = ((i % sp.arms) / sp.arms) * Math.PI * 2;
      const spin = sp.arms === 1 ? Math.random() * Math.PI * 2 : rad * 0.032;
      const spread = 12 + rNorm * 28;
      pos[i * 3] = Math.cos(arm + spin) * rad + (Math.random() - 0.5) * spread;
      pos[i * 3 + 1] = (Math.random() - 0.5) * (sp.arms === 1 ? rad * 0.7 : 22 * Math.exp(-rNorm * 3) + 5);
      pos[i * 3 + 2] = Math.sin(arm + spin) * rad + (Math.random() - 0.5) * spread;

      const c = c1.clone().lerp(c2, rNorm);
      if (rNorm > 0.25 && Math.random() < 0.09) c.set('#ff64b8');
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      size[i] = 3.2 + Math.random() * 8.2;
      phase[i] = Math.random() * Math.PI * 2;
    }
    g.add(createStarPointCloud(pos, col, size, phase, pixelRatio, animatedUniforms));

    const core = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createNebulaSpriteTexture('rgba(255,245,220,0.9)', 'rgba(255,180,100,0.34)', 'rgba(0,0,0,0)', 731 + idx),
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    core.scale.set(sp.r * 0.85, sp.r * 0.85, 1);
    g.add(core);
    miniGroups.push({ g, spin: sp.spin });
  }

  // Sóng xung kích khí nóng đỏ cam khổng lồ chạy dọc giữa cặp va chạm NGC 7318B & NGC 7319!
  const shockCount = 1500;
  const shPos = new Float32Array(shockCount * 3);
  const shCol = new Float32Array(shockCount * 3);
  const shSize = new Float32Array(shockCount);
  const shPhase = new Float32Array(shockCount);
  for (let i = 0; i < shockCount; i++) {
    const t = i / shockCount;
    const y = -115 + t * 255;
    const x = -65 + Math.sin(t * Math.PI * 1.4) * 48 + (Math.random() - 0.5) * 26;
    const z = (Math.random() - 0.5) * 38;
    shPos[i * 3] = x; shPos[i * 3 + 1] = y; shPos[i * 3 + 2] = z;
    const c = Math.random() < 0.6 ? new THREE.Color('#ff6a38') : new THREE.Color('#ffd06b');
    shCol[i * 3] = c.r; shCol[i * 3 + 1] = c.g; shCol[i * 3 + 2] = c.b;
    shSize[i] = 4.5 + Math.random() * 9;
    shPhase[i] = Math.random() * Math.PI * 2;
  }
  const shockFront = createStarPointCloud(shPos, shCol, shSize, shPhase, pixelRatio, animatedUniforms);
  root.add(shockFront);
  root.add(createHitbox(260, data.id, clickables));

  updaters.push((simDt, elapsed) => {
    for (const m of miniGroups) {
      m.g.rotation.y += simDt * m.spin;
    }
    const pulse = 1 + Math.sin(elapsed * 2.2) * 0.04;
    shockFront.scale.set(pulse, 1, pulse);
  });
  return { root, focusObject: root, updaters };
}
