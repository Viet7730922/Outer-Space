import * as THREE from 'three';
import {
  starVertexShader,
  starFragmentShader,
  coronaVertexShader,
  coronaFragmentShader,
  atmosphereVertexShader,
  atmosphereFragmentShader,
  ringVertexShader,
  ringFragmentShader,
  starfieldVertexShader,
  starfieldFragmentShader,
  accretionVertexShader,
  accretionFragmentShader,
  relativisticJetVertexShader,
  relativisticJetFragmentShader,
  lavaPlanetVertexShader,
  lavaPlanetFragmentShader,
} from '../shaders/shaders.js';
import {
  createExoplanetMaps,
  createNebulaSpriteTexture,
  createMoonTexture,
} from '../textures/proceduralTextures.js';

// Tạo hệ hạt sao đa phổ dùng chung shader lấp lánh
function createStarPointCloud(positions, colors, sizes, phases, pixelRatio, animatedUniforms) {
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
  return new THREE.Points(geo, mat);
}

// Tạo hitbox vô hình để raycaster chọn thiên thể dễ dàng
function createHitbox(radius, targetId, clickables) {
  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.userData = { targetId };
  clickables.push(hit);
  return hit;
}

// Tạo chùm tia plasma tương đối tính (1 đầu hoặc 2 cực)
export function createRelativisticJetPair({
  color,
  length = 560,
  baseRadius = 6,
  tipRadius = 42,
  singleSided = false,
  speed = 5.5,
  knotStrength = 0.75,
  intensity = 1.45,
  animatedUniforms,
}) {
  const jetGroup = new THREE.Group();

  const makeBeam = (dirSign) => {
    const beamHolder = new THREE.Group();

    // Lõi tia sáng sắc nét
    const innerGeo = new THREE.CylinderGeometry(tipRadius * 0.42, baseRadius * 0.65, length, 24, 1, true);
    innerGeo.translate(0, length / 2, 0);
    const innerMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(color) },
        uIntensity: { value: intensity * 1.25 },
        uSpeed: { value: speed },
        uKnotStrength: { value: knotStrength },
      },
      vertexShader: relativisticJetVertexShader,
      fragmentShader: relativisticJetFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    animatedUniforms.push(innerMat.uniforms);
    beamHolder.add(new THREE.Mesh(innerGeo, innerMat));

    // Vỏ plasma rộng hơn bao quanh
    const outerGeo = new THREE.CylinderGeometry(tipRadius, baseRadius, length * 1.04, 24, 1, true);
    outerGeo.translate(0, (length * 1.04) / 2, 0);
    const outerMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(color) },
        uIntensity: { value: intensity * 0.58 },
        uSpeed: { value: speed * 0.75 },
        uKnotStrength: { value: knotStrength * 0.6 },
      },
      vertexShader: relativisticJetVertexShader,
      fragmentShader: relativisticJetFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    animatedUniforms.push(outerMat.uniforms);
    beamHolder.add(new THREE.Mesh(outerGeo, outerMat));

    if (dirSign < 0) {
      beamHolder.rotation.x = Math.PI;
    }
    return beamHolder;
  };

  jetGroup.add(makeBeam(1));
  if (!singleSided) {
    jetGroup.add(makeBeam(-1));
  }
  return jetGroup;
}

// Tạo ngôi sao plasma đối lưu đa phổ
function createPlasmaStar({
  radius,
  colors = ['#fff5d6', '#ff8226', '#9e1c06', '#2a0400'],
  coronaColor = '#ff7b24',
  cellScale = 3.2,
  speed = 0.14,
  brightness = 1.28,
  animatedUniforms,
}) {
  const starGroup = new THREE.Group();

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorHot: { value: new THREE.Color(colors[0]) },
      uColorMid: { value: new THREE.Color(colors[1]) },
      uColorCool: { value: new THREE.Color(colors[2]) },
      uColorSpot: { value: new THREE.Color(colors[3] || colors[2]) },
      uCellScale: { value: cellScale },
      uSpeed: { value: speed },
      uBrightness: { value: brightness },
    },
    vertexShader: starVertexShader,
    fragmentShader: starFragmentShader,
  });
  animatedUniforms.push(mat.uniforms);

  const coreMesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 56, 56), mat);
  starGroup.add(coreMesh);

  const coronaMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(coronaColor) },
    },
    vertexShader: coronaVertexShader,
    fragmentShader: coronaFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
  });
  animatedUniforms.push(coronaMat.uniforms);
  starGroup.add(new THREE.Mesh(new THREE.SphereGeometry(radius * 1.24, 40, 40), coronaMat));

  const glowColor = new THREE.Color(coronaColor);
  const r = Math.round(glowColor.r * 255);
  const g = Math.round(glowColor.g * 255);
  const b = Math.round(glowColor.b * 255);
  const glowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createNebulaSpriteTexture(
        'rgba(255, 255, 255, 0.92)',
        `rgba(${r}, ${g}, ${b}, 0.45)`,
        `rgba(${r}, ${g}, ${b}, 0.0)`,
        Math.round(radius * 13)
      ),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glowSprite.scale.set(radius * 5.2, radius * 5.2, 1);
  starGroup.add(glowSprite);

  return { starGroup, coreMesh };
}

// ============================================================================
// 1. BỘ DỰNG NGOẠI HÀNH TINH KHOA HỌC (EXOPLANET SYSTEMS)
// ============================================================================
export function buildExoplanetSystem(data, animatedUniforms, clickables) {
  const root = new THREE.Group();
  root.position.set(...data.position);

  const updaters = [];

  if (data.subtype === 'trappist_system') {
    // Sao lùn siêu lạnh TRAPPIST-1 ở trung tâm
    const { starGroup } = createPlasmaStar({
      radius: 13.5,
      colors: ['#ffe3c2', '#ff4726', '#7d0a04', '#260201'],
      coronaColor: '#ff3b1f',
      cellScale: 4.0,
      speed: 0.16,
      brightness: 1.35,
      animatedUniforms,
    });
    root.add(starGroup);

    const localLight = new THREE.PointLight(0xff8c66, 3.6, 480, 0.5);
    root.add(localLight);

    // 7 hành tinh cộng hưởng quỹ đạo (1b -> 1h), nổi bật nhất là TRAPPIST-1e
    const specs = [
      { name: '1b', r: 3.1, orbit: 28, speed: 0.92, col: '#c97856' },
      { name: '1c', r: 3.0, orbit: 38, speed: 0.72, col: '#d4a374' },
      { name: '1d', r: 2.3, orbit: 49, speed: 0.56, col: '#84b8cc' },
      { name: '1e', r: 3.9, orbit: 63, speed: 0.44, special: true },
      { name: '1f', r: 3.2, orbit: 78, speed: 0.34, col: '#70b2db' },
      { name: '1g', r: 3.6, orbit: 94, speed: 0.27, col: '#95b2d4' },
      { name: '1h', r: 2.2, orbit: 112, speed: 0.21, col: '#bfd2e6' },
    ];

    const starWorld = new THREE.Vector3(...data.position);
    const planetControllers = [];

    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      const pts = [];
      for (let j = 0; j <= 96; j++) {
        const a = (j / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * sp.orbit, 0, Math.sin(a) * sp.orbit));
      }
      root.add(
        new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({
            color: sp.special ? 0x4be8c8 : 0xff7b54,
            transparent: true,
            opacity: sp.special ? 0.55 : 0.24,
          })
        )
      );

      let mesh;
      let cloudMesh = null;
      const holder = new THREE.Group();
      const angle = i * 1.15;
      holder.position.set(Math.cos(angle) * sp.orbit, 0, Math.sin(angle) * sp.orbit);
      root.add(holder);

      if (sp.special) {
        const maps = createExoplanetMaps('trappist_1e');
        mesh = new THREE.Mesh(
          new THREE.SphereGeometry(sp.r, 40, 40),
          new THREE.MeshStandardMaterial({ map: maps.map, roughness: 0.78, metalness: 0.08 })
        );
        holder.add(mesh);

        cloudMesh = new THREE.Mesh(
          new THREE.SphereGeometry(sp.r * 1.025, 32, 32),
          new THREE.MeshStandardMaterial({
            map: maps.cloudMap,
            transparent: true,
            opacity: 0.8,
            depthWrite: false,
          })
        );
        holder.add(cloudMesh);

        const atmoMat = new THREE.ShaderMaterial({
          uniforms: {
            uColor: { value: new THREE.Color('#4be8ff') },
            uIntensity: { value: 0.85 },
            uSunPosition: { value: starWorld },
          },
          vertexShader: atmosphereVertexShader,
          fragmentShader: atmosphereFragmentShader,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        holder.add(new THREE.Mesh(new THREE.SphereGeometry(sp.r * 1.09, 32, 32), atmoMat));
      } else {
        mesh = new THREE.Mesh(
          new THREE.SphereGeometry(sp.r, 28, 28),
          new THREE.MeshStandardMaterial({
            map: createMoonTexture(i < 2 ? 'io' : 'europa'),
            color: sp.col,
            roughness: 0.88,
          })
        );
        holder.add(mesh);
      }

      mesh.userData = { targetId: data.id };
      clickables.push(mesh);
      planetControllers.push({ holder, mesh, cloudMesh, orbit: sp.orbit, speed: sp.speed, angle });
    }

    root.rotation.set(0.32, 0.2, -0.15);
    root.add(createHitbox(85, data.id, clickables));

    updaters.push((simDt) => {
      for (const p of planetControllers) {
        p.angle += simDt * p.speed * 0.55;
        p.holder.position.set(Math.cos(p.angle) * p.orbit, 0, Math.sin(p.angle) * p.orbit);
        p.mesh.rotation.y += simDt * 0.6;
        if (p.cloudMesh) p.cloudMesh.rotation.y += simDt * 0.85;
      }
    });

    return { root, focusObject: root, updaters };
  }

  if (data.subtype === 'super_saturn') {
    // J1407b — Hành tinh siêu vành đai 200× Sao Thổ
    const maps = createExoplanetMaps('j1407b');
    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.set(0.36, 0.25, -0.22);
    root.add(tiltGroup);

    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(data.planetRadius, 56, 56),
      new THREE.MeshStandardMaterial({ map: maps.map, roughness: 0.72, metalness: 0.06 })
    );
    planet.userData = { targetId: data.id };
    tiltGroup.add(planet);
    clickables.push(planet);

    const starPosLocal = new THREE.Vector3(160, 70, 120);
    const starWorld = starPosLocal.clone().add(new THREE.Vector3(...data.position));

    const { starGroup } = createPlasmaStar({
      radius: 14,
      colors: ['#fff9e0', '#ffb84d', '#cf5c18', '#5c1804'],
      coronaColor: '#ffa63b',
      cellScale: 3.5,
      speed: 0.14,
      brightness: 1.22,
      animatedUniforms,
    });
    starGroup.position.copy(starPosLocal);
    root.add(starGroup);

    const localLight = new THREE.PointLight(0xffe4b8, 3.8, 520, 0.4);
    localLight.position.copy(starPosLocal);
    root.add(localLight);

    // Khí quyển ấm áp
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#ffbe6b') },
        uIntensity: { value: 0.6 },
        uSunPosition: { value: starWorld },
      },
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    tiltGroup.add(new THREE.Mesh(new THREE.SphereGeometry(data.planetRadius * 1.07, 40, 40), atmoMat));

    // Hệ vành đai siêu khổng lồ với khe ngoại vệ tinh (uRingType = 4)
    const ringMat = new THREE.ShaderMaterial({
      uniforms: {
        uInnerRadius: { value: data.ringInner },
        uOuterRadius: { value: data.ringOuter },
        uPlanetCenter: { value: new THREE.Vector3(...data.position) },
        uPlanetRadius: { value: data.planetRadius },
        uSunPosition: { value: starWorld },
        uRingType: { value: 4 },
      },
      vertexShader: ringVertexShader,
      fragmentShader: ringFragmentShader,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(data.ringInner, data.ringOuter, 160, 1),
      ringMat
    );
    ringMesh.rotation.x = Math.PI / 2;
    tiltGroup.add(ringMesh);

    // Ngoại vệ tinh cỡ Sao Hỏa đang dọn khe trống trong vành đai (t ≈ 0.58 -> r ≈ 70)
    const exoMoonOrbit = data.ringInner + (data.ringOuter - data.ringInner) * 0.58;
    const exoMoon = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 24, 24),
      new THREE.MeshStandardMaterial({ map: createMoonTexture('titan'), roughness: 0.85 })
    );
    tiltGroup.add(exoMoon);

    root.add(createHitbox(85, data.id, clickables));

    let moonAngle = 0.8;
    updaters.push((simDt) => {
      planet.rotation.y += simDt * 0.45;
      moonAngle += simDt * 0.35;
      exoMoon.position.set(Math.cos(moonAngle) * exoMoonOrbit, 0, Math.sin(moonAngle) * exoMoonOrbit);
    });

    return { root, focusObject: root, updaters };
  }

  // Các ngoại hành tinh đơn (55 Cancri e dung nham, Kepler-186f, HD 189733 b, Proxima b)
  const starOffset = new THREE.Vector3(data.starDistance || 115, 22, -45);
  const starWorld = starOffset.clone().add(new THREE.Vector3(...data.position));

  const { starGroup } = createPlasmaStar({
    radius: data.starRadius || 16,
    colors: data.starColors || ['#fff5d6', '#ff8c38', '#99220a', '#2b0600'],
    coronaColor: (data.starColors && data.starColors[1]) || '#ff7833',
    cellScale: 3.6,
    speed: 0.16,
    brightness: 1.28,
    animatedUniforms,
  });
  starGroup.position.copy(starOffset);
  root.add(starGroup);

  const localLight = new THREE.PointLight(0xffe6cc, 3.8, 450, 0.45);
  localLight.position.copy(starOffset);
  root.add(localLight);

  let planetMesh;
  let cloudMesh = null;
  const planetGroup = new THREE.Group();
  planetGroup.rotation.z = THREE.MathUtils.degToRad(14);
  root.add(planetGroup);

  if (data.subtype === 'lava_exoplanet') {
    const lavaMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uStarPosition: { value: starWorld },
      },
      vertexShader: lavaPlanetVertexShader,
      fragmentShader: lavaPlanetFragmentShader,
    });
    animatedUniforms.push(lavaMat.uniforms);
    planetMesh = new THREE.Mesh(new THREE.SphereGeometry(data.planetRadius, 64, 64), lavaMat);
    planetGroup.add(planetMesh);
  } else {
    const maps = createExoplanetMaps(data.id);
    planetMesh = new THREE.Mesh(
      new THREE.SphereGeometry(data.planetRadius, 56, 56),
      new THREE.MeshStandardMaterial({
        map: maps.map,
        roughness: data.id === 'hd_189733b' ? 0.68 : 0.82,
        metalness: 0.06,
      })
    );
    // Nếu là Proxima b (Eyeball World), xoay mặt ngày hướng về sao chủ
    if (data.id === 'proxima_b') {
      planetMesh.rotation.y = Math.atan2(starOffset.x, starOffset.z) - Math.PI / 2;
    }
    planetGroup.add(planetMesh);

    if (data.hasClouds && maps.cloudMap) {
      cloudMesh = new THREE.Mesh(
        new THREE.SphereGeometry(data.planetRadius * 1.022, 48, 48),
        new THREE.MeshStandardMaterial({
          map: maps.cloudMap,
          transparent: true,
          opacity: data.id === 'hd_189733b' ? 0.62 : 0.78,
          depthWrite: false,
        })
      );
      planetGroup.add(cloudMesh);
    }
  }

  planetMesh.userData = { targetId: data.id };
  clickables.push(planetMesh);

  if (data.atmosphere) {
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(data.atmosphere.color) },
        uIntensity: { value: data.atmosphere.intensity },
        uSunPosition: { value: starWorld },
      },
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    planetGroup.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(data.planetRadius * data.atmosphere.scale, 48, 48),
        atmoMat
      )
    );
  }

  root.add(createHitbox(Math.max(40, data.planetRadius * 2.6), data.id, clickables));

  updaters.push((simDt) => {
    if (data.id !== 'proxima_b' && data.id !== 'cancri_55e') {
      planetMesh.rotation.y += simDt * 0.25;
    }
    if (cloudMesh) {
      cloudMesh.rotation.y += simDt * (data.id === 'hd_189733b' ? 0.85 : 0.34);
    }
  });

  return { root, focusObject: root, updaters };
}

// ============================================================================
// 2. BỘ DỰNG CÁC SAO NỔI TIẾNG & TINH VÂN (STARS & NEBULA)
// ============================================================================
export function buildStarObject(data, pixelRatio, animatedUniforms, clickables, jetGroups) {
  const root = new THREE.Group();
  root.position.set(...data.position);
  const updaters = [];

  if (data.subtype === 'red_supergiant' || data.subtype === 'red_hypergiant') {
    const isHyper = data.subtype === 'red_hypergiant';
    const { starGroup, coreMesh } = createPlasmaStar({
      radius: data.radius,
      colors: data.colors,
      coronaColor: data.coronaColor,
      cellScale: isHyper ? 2.1 : 2.35, // Tế bào đối lưu khổng lồ sôi sục!
      speed: 0.12,
      brightness: 1.24,
      animatedUniforms,
    });
    root.add(starGroup);
    coreMesh.userData = { targetId: data.id };
    clickables.push(coreMesh);

    // Đám mây bụi "Đại tối mờ" của Betelgeuse hoặc vỏ gió sao của UY Scuti
    const count = 1600;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = data.radius * (1.25 + Math.pow(Math.random(), 1.35) * (isHyper ? 1.8 : 1.55));
      const a = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      // Betelgeuse có chùm bụi phun mạnh về bán cầu nam
      const plumeBoost = !isHyper && Math.cos(phi) < -0.15 ? 1.35 : 1.0;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(a) * plumeBoost;
      pos[i * 3 + 1] = r * Math.cos(phi) * plumeBoost;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(a) * plumeBoost;

      const warm = Math.random();
      col[i * 3] = 0.85 + warm * 0.15;
      col[i * 3 + 1] = 0.25 + warm * 0.35;
      col[i * 3 + 2] = 0.08 + warm * 0.12;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const dustShell = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: isHyper ? 4.2 : 3.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    root.add(dustShell);

    if (data.hasDustPlume) {
      // Mảng bụi tối bán trong suốt mô phỏng sự kiện Great Dimming 2020
      const plume = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createNebulaSpriteTexture(
            'rgba(95, 28, 12, 0.72)',
            'rgba(60, 14, 8, 0.35)',
            'rgba(20, 6, 4, 0.0)',
            811
          ),
          transparent: true,
          depthWrite: false,
        })
      );
      plume.position.set(data.radius * 0.38, -data.radius * 0.45, data.radius * 0.92);
      plume.scale.set(data.radius * 1.4, data.radius * 1.1, 1);
      root.add(plume);
    }

    root.add(createHitbox(data.radius * 1.4, data.id, clickables));

    updaters.push((simDt, elapsed) => {
      coreMesh.rotation.y += simDt * 0.06;
      dustShell.rotation.y -= simDt * 0.025;
      if (isHyper) {
        const pulse = 1 + Math.sin(elapsed * 0.9) * 0.025;
        starGroup.scale.setScalar(pulse);
      }
    });
    return { root, focusObject: root, updaters };
  }

  if (data.subtype === 'sirius_binary') {
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.set(0.28, 0.15, -0.2);
    root.add(orbitGroup);

    // Đường quỹ đạo hai ngôi sao quanh khối tâm
    const makeRing = (rad, col) => {
      const pts = [];
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * rad, 0, Math.sin(a) * rad));
      }
      return new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.32 })
      );
    };
    orbitGroup.add(makeRing(36, 0x99d6ff), makeRing(78, 0xffffff));

    // Sirius A — Sao trắng xanh A1V cực sáng
    const { starGroup: siriusA, coreMesh: coreA } = createPlasmaStar({
      radius: 28,
      colors: ['#ffffff', '#cce8ff', '#6cb2ff', '#2a58c8'],
      coronaColor: '#8cd0ff',
      cellScale: 4.2,
      speed: 0.18,
      brightness: 1.38,
      animatedUniforms,
    });
    siriusA.position.set(-36, 0, 0);
    coreA.userData = { targetId: data.id };
    clickables.push(coreA);
    orbitGroup.add(siriusA);

    // Sirius B — Sao lùn trắng siêu đặc siêu nóng
    const { starGroup: siriusB, coreMesh: coreB } = createPlasmaStar({
      radius: 6.2,
      colors: ['#ffffff', '#e6f6ff', '#80d2ff', '#4082ff'],
      coronaColor: '#b5eeff',
      cellScale: 5.5,
      speed: 0.25,
      brightness: 1.65,
      animatedUniforms,
    });
    siriusB.position.set(78, 0, 0);
    coreB.userData = { targetId: data.id };
    clickables.push(coreB);
    orbitGroup.add(siriusB);

    root.add(createHitbox(95, data.id, clickables));

    updaters.push((simDt) => {
      orbitGroup.rotation.y += simDt * 0.22;
      coreA.rotation.y += simDt * 0.2;
      coreB.rotation.y += simDt * 0.8;
    });
    return { root, focusObject: root, updaters };
  }

  if (data.subtype === 'wr140') {
    // Wolf-Rayet 140 — Biểu tượng JWST với 17 vòng bụi cacbon đồng tâm bo góc!
    const wrGroup = new THREE.Group();
    wrGroup.rotation.set(0.35, 0.22, -0.18);
    root.add(wrGroup);

    const binaryPivot = new THREE.Group();
    wrGroup.add(binaryPivot);

    const { starGroup: wrStar } = createPlasmaStar({
      radius: 14,
      colors: ['#ffffff', '#ffd98a', '#ff7b24', '#8c2208'],
      coronaColor: '#ffaa44',
      cellScale: 4.5,
      speed: 0.24,
      brightness: 1.45,
      animatedUniforms,
    });
    wrStar.position.set(-14, 0, 0);
    binaryPivot.add(wrStar);

    const { starGroup: oStar } = createPlasmaStar({
      radius: 11,
      colors: ['#ffffff', '#94dcff', '#3b7aff', '#1c348c'],
      coronaColor: '#66b8ff',
      cellScale: 4.5,
      speed: 0.22,
      brightness: 1.42,
      animatedUniforms,
    });
    oStar.position.set(16, 0, 0);
    binaryPivot.add(oStar);

    // 14 vòng bụi đồng tâm dạng siêu-elip (squircle) giống hệt ảnh JWST MIRI!
    const shells = [];
    const totalParticles = 9500;
    const pos = new Float32Array(totalParticles * 3);
    const col = new Float32Array(totalParticles * 3);
    const sizes = new Float32Array(totalParticles);
    const phases = new Float32Array(totalParticles);

    const ringCount = 14;
    const perRing = Math.floor(totalParticles / ringCount);
    const cInner = new THREE.Color('#ffe8b3');
    const cMid = new THREE.Color('#ff9d3b');
    const cOuter = new THREE.Color('#b84214');

    let idx = 0;
    for (let rIdx = 0; rIdx < ringCount; rIdx++) {
      const f = rIdx / (ringCount - 1);
      const baseR = 32 + rIdx * 17.5;
      for (let j = 0; j < perRing && idx < totalParticles; j++, idx++) {
        const theta = (j / perRing) * Math.PI * 2 + (Math.random() - 0.5) * 0.04;
        // Hình vuông bo góc đặc trưng của sóng va chạm gió sao WR 140
        const squircle = 1.0 + 0.12 * Math.cos(4 * theta + 0.6);
        const rad = baseR * squircle + (Math.random() - 0.5) * 3.8;

        pos[idx * 3] = Math.cos(theta) * rad;
        pos[idx * 3 + 1] = (Math.random() - 0.5) * (6 + f * 18);
        pos[idx * 3 + 2] = Math.sin(theta) * rad * 0.92;

        const c = cInner.clone();
        if (f < 0.45) c.lerp(cMid, f / 0.45);
        else c.copy(cMid).lerp(cOuter, (f - 0.45) / 0.55);
        const fade = 1.0 - f * 0.58;
        c.multiplyScalar(fade);

        col[idx * 3] = c.r; col[idx * 3 + 1] = c.g; col[idx * 3 + 2] = c.b;
        sizes[idx] = (5.5 - f * 2.0) + Math.random() * 4.5;
        phases[idx] = Math.random() * Math.PI * 2;
      }
    }
    const dustRings = createStarPointCloud(pos, col, sizes, phases, pixelRatio, animatedUniforms);
    wrGroup.add(dustRings);
    shells.push(dustRings);

    root.add(createHitbox(140, data.id, clickables));

    updaters.push((simDt, elapsed) => {
      binaryPivot.rotation.y += simDt * 0.95;
      const breath = 1.0 + ((elapsed * 0.035) % 0.08);
      dustRings.scale.set(breath, 1, breath);
      dustRings.rotation.y += simDt * 0.012;
    });
    return { root, focusObject: root, updaters };
  }

  if (data.subtype === 'blue_hypergiant') {
    // R136a1 — Siêu sao nặng nhất vũ trụ + cụm sao trẻ Tarantula xung quanh
    const { starGroup, coreMesh } = createPlasmaStar({
      radius: data.radius,
      colors: data.colors,
      coronaColor: data.coronaColor,
      cellScale: 4.2,
      speed: 0.25,
      brightness: 1.5,
      animatedUniforms,
    });
    root.add(starGroup);
    coreMesh.userData = { targetId: data.id };
    clickables.push(coreMesh);

    const clusterCount = 2400;
    const pos = new Float32Array(clusterCount * 3);
    const col = new Float32Array(clusterCount * 3);
    const sizes = new Float32Array(clusterCount);
    const phases = new Float32Array(clusterCount);

    for (let i = 0; i < clusterCount; i++) {
      const r = data.radius * 1.45 + Math.pow(Math.random(), 1.45) * 195;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = Math.random() < 0.72 ? new THREE.Color('#8ec8ff') : new THREE.Color('#c6a4ff');
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      sizes[i] = 3.5 + Math.random() * 11;
      phases[i] = Math.random() * Math.PI * 2;
    }
    const cluster = createStarPointCloud(pos, col, sizes, phases, pixelRatio, animatedUniforms);
    root.add(cluster);

    root.add(createHitbox(95, data.id, clickables));
    updaters.push((simDt) => {
      coreMesh.rotation.y += simDt * 0.22;
      cluster.rotation.y += simDt * 0.018;
    });
    return { root, focusObject: root, updaters };
  }

  if (data.subtype === 'binary_pulsar') {
    const pulsarOrbitGroup = new THREE.Group();
    root.add(pulsarOrbitGroup);

    const { starGroup: blueGiant, coreMesh: blueCore } = createPlasmaStar({
      radius: 34,
      colors: ['#ffffff', '#a6dcff', '#3a7eff', '#1a2e85'],
      coronaColor: '#66b8ff',
      cellScale: 3.6,
      speed: 0.2,
      brightness: 1.32,
      animatedUniforms,
    });
    blueGiant.position.set(-82, 0, 0);
    blueCore.userData = { targetId: data.id };
    clickables.push(blueCore);
    pulsarOrbitGroup.add(blueGiant);

    const neutronPivot = new THREE.Group();
    neutronPivot.position.set(95, 0, 0);
    pulsarOrbitGroup.add(neutronPivot);

    const pulsarCore = new THREE.Mesh(
      new THREE.SphereGeometry(9.5, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    pulsarCore.userData = { targetId: data.id };
    clickables.push(pulsarCore);
    neutronPivot.add(pulsarCore);

    const pulsarHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createNebulaSpriteTexture(
          'rgba(255, 255, 255, 0.95)',
          'rgba(95, 240, 255, 0.65)',
          'rgba(130, 80, 255, 0.0)',
          902
        ),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    pulsarHalo.scale.set(82, 82, 1);
    neutronPivot.add(pulsarHalo);

    // Chùm tia tương đối tính nâng cấp bằng shader
    const beamTilt = new THREE.Group();
    beamTilt.rotation.z = 0.52;
    const jets = createRelativisticJetPair({
      color: '#5ef2ff',
      length: 280,
      baseRadius: 3.2,
      tipRadius: 24,
      speed: 9.0,
      knotStrength: 0.45,
      intensity: 1.5,
      animatedUniforms,
    });
    beamTilt.add(jets);
    jetGroups.push(jets);
    neutronPivot.add(beamTilt);

    // Cầu plasma trao đổi vật chất
    const bridgeCount = 950;
    const bPos = new Float32Array(bridgeCount * 3);
    const bCol = new Float32Array(bridgeCount * 3);
    for (let i = 0; i < bridgeCount; i++) {
      const t = i / bridgeCount;
      bPos[i * 3] = -52 + t * 145;
      bPos[i * 3 + 1] = Math.sin(t * Math.PI) * 14 + (Math.random() - 0.5) * 10;
      bPos[i * 3 + 2] = Math.sin(t * Math.PI * 1.5) * 26 + (Math.random() - 0.5) * 10;
      bCol[i * 3] = 0.45 + t * 0.45;
      bCol[i * 3 + 1] = 0.85;
      bCol[i * 3 + 2] = 1.0;
    }
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
    bGeo.setAttribute('color', new THREE.BufferAttribute(bCol, 3));
    pulsarOrbitGroup.add(
      new THREE.Points(
        bGeo,
        new THREE.PointsMaterial({
          size: 3.2,
          vertexColors: true,
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );

    root.add(createHitbox(125, data.id, clickables));

    updaters.push((simDt, _elapsed, dt) => {
      pulsarOrbitGroup.rotation.y += simDt * 0.16;
      beamTilt.rotation.y += dt * 4.8;
    });
    return { root, focusObject: root, updaters };
  }

  // Tinh vân phát xạ Orion (M42)
  const textures = [
    createNebulaSpriteTexture('rgba(255, 110, 210, 0.58)', 'rgba(180, 45, 175, 0.28)', 'rgba(65, 15, 120, 0.0)', 411),
    createNebulaSpriteTexture('rgba(90, 235, 255, 0.54)', 'rgba(30, 145, 230, 0.26)', 'rgba(15, 45, 130, 0.0)', 412),
    createNebulaSpriteTexture('rgba(255, 200, 110, 0.48)', 'rgba(220, 95, 65, 0.22)', 'rgba(90, 20, 60, 0.0)', 413),
  ];

  for (let i = 0; i < 46; i++) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures[i % textures.length],
        transparent: true,
        opacity: 0.42 + Math.random() * 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const radius = 35 + Math.random() * 255;
    const a = Math.random() * Math.PI * 2;
    const b = (Math.random() - 0.5) * Math.PI * 0.7;
    sprite.position.set(
      Math.cos(a) * Math.cos(b) * radius * 1.25,
      Math.sin(b) * radius * 0.85,
      Math.sin(a) * Math.cos(b) * radius
    );
    const s = 155 + Math.random() * 235;
    sprite.scale.set(s, s * (0.75 + Math.random() * 0.5), 1);
    root.add(sprite);
  }

  const clusterCount = 1500;
  const cPos = new Float32Array(clusterCount * 3);
  const cCol = new Float32Array(clusterCount * 3);
  const cSize = new Float32Array(clusterCount);
  const cPhase = new Float32Array(clusterCount);
  for (let i = 0; i < clusterCount; i++) {
    const r = Math.pow(Math.random(), 1.8) * 265;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    cPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    cPos[i * 3 + 1] = r * Math.cos(phi) * 0.75;
    cPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const c = Math.random() < 0.62 ? new THREE.Color('#a4e8ff') : new THREE.Color('#ffd0f4');
    cCol[i * 3] = c.r; cCol[i * 3 + 1] = c.g; cCol[i * 3 + 2] = c.b;
    cSize[i] = 4 + Math.random() * 14;
    cPhase[i] = Math.random() * Math.PI * 2;
  }
  root.add(createStarPointCloud(cPos, cCol, cSize, cPhase, pixelRatio, animatedUniforms));
  root.add(createHitbox(150, data.id, clickables));

  updaters.push((simDt) => {
    root.rotation.y += simDt * 0.006;
  });
  return { root, focusObject: root, updaters };
}

// ============================================================================
// 3. BỘ DỰNG HỐ ĐEN KHOA HỌC (M87*, SGR A*, CYGNUS X-1, OJ 287 ĐÔI, GARGANTUA)
// ============================================================================
export function buildBlackHoleObject(data, animatedUniforms, clickables, jetGroups) {
  const root = new THREE.Group();
  root.position.set(...data.position);
  const updaters = [];

  const bhTilt = new THREE.Group();
  bhTilt.rotation.set(0.24, -0.32, 0.16);
  root.add(bhTilt);

  const hR = data.horizonRadius || 46;
  const dIn = data.diskInner || 52;
  const dOut = data.diskOuter || 215;
  const [cIn, cMid, cOut] = data.diskColors || ['#fff9e6', '#ff9926', '#9e1c06'];

  // Chân trời sự kiện đen tuyệt đối
  const eventHorizon = new THREE.Mesh(
    new THREE.SphereGeometry(hR, 56, 56),
    new THREE.MeshBasicMaterial({ color: 0x000000 })
  );
  eventHorizon.userData = { targetId: data.id };
  bhTilt.add(eventHorizon);
  clickables.push(eventHorizon);

  // Vòng photon rực sáng ôm sát chân trời sự kiện
  const photonMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(data.photonColor || '#ffaa44') },
    },
    vertexShader: coronaVertexShader,
    fragmentShader: coronaFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
  });
  animatedUniforms.push(photonMat.uniforms);
  bhTilt.add(new THREE.Mesh(new THREE.SphereGeometry(hR * 1.18, 40, 40), photonMat));

  // Đĩa bồi tụ chính
  const makeDiskMat = (inner, outer, doppler = 0.45, intensity = 1.15) => {
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uInnerRadius: { value: inner },
        uOuterRadius: { value: outer },
        uColorInner: { value: new THREE.Color(cIn) },
        uColorMid: { value: new THREE.Color(cMid) },
        uColorOuter: { value: new THREE.Color(cOut) },
        uDoppler: { value: doppler },
        uSpinSpeed: { value: data.subtype === 'cygnus_x1' ? 2.8 : 1.9 },
        uIntensity: { value: intensity },
      },
      vertexShader: accretionVertexShader,
      fragmentShader: accretionFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    animatedUniforms.push(m.uniforms);
    return m;
  };

  const mainDisk = new THREE.Mesh(
    new THREE.RingGeometry(dIn, dOut, 128, 1),
    makeDiskMat(dIn, dOut, data.subtype === 'm87' ? 0.62 : 0.46, 1.18)
  );
  mainDisk.rotation.x = Math.PI / 2;
  bhTilt.add(mainDisk);

  // Vòng thấu kính hấp dẫn (Gravitational Lensing)
  const lensOut = dIn + (dOut - dIn) * 0.62;
  const lensingDisk = new THREE.Mesh(
    new THREE.RingGeometry(dIn * 0.96, lensOut, 128, 1),
    makeDiskMat(dIn * 0.96, lensOut, 0.35, 0.95)
  );
  lensingDisk.rotation.x = 0.08;
  bhTilt.add(lensingDisk);

  // Đám mây hạt plasma xoáy quanh hố đen
  const pCount = 1500;
  const pPos = new Float32Array(pCount * 3);
  const pCol = new Float32Array(pCount * 3);
  const colHot = new THREE.Color(cIn);
  const colWarm = new THREE.Color(cMid);
  for (let i = 0; i < pCount; i++) {
    const r = dIn * 1.1 + Math.pow(Math.random(), 1.4) * (dOut - dIn * 0.9);
    const a = Math.random() * Math.PI * 2;
    pPos[i * 3] = Math.cos(a) * r;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * (10 + r * 0.06);
    pPos[i * 3 + 2] = Math.sin(a) * r;
    const heat = 1 - Math.min(1, (r - dIn) / (dOut - dIn));
    const c = colWarm.clone().lerp(colHot, heat);
    pCol[i * 3] = c.r; pCol[i * 3 + 1] = c.g; pCol[i * 3 + 2] = c.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const swirlCloud = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 2.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  bhTilt.add(swirlCloud);

  // Tính năng đặc trưng riêng cho từng Hố Đen khoa học!
  if (data.hasJet) {
    // M87* Relativistic Jet xanh lam 5.000 ly
    const jets = createRelativisticJetPair({
      color: data.jetColor || '#66b8ff',
      length: data.jetLength || 540,
      baseRadius: 5.5,
      tipRadius: 34,
      singleSided: false,
      speed: 6.2,
      knotStrength: 0.9,
      intensity: 1.45,
      animatedUniforms,
    });
    bhTilt.add(jets);
    jetGroups.push(jets);
  }

  if (data.subtype === 'sgr_a') {
    // Các ngôi sao S-Stars (S2, S62, S4714) bay quỹ đạo elip cực nhanh quanh Sagittarius A*
    const sStars = [
      { a: 155, b: 85, offset: 95, tiltX: 0.7, tiltZ: 0.4, speed: 0.95, col: 0xaad8ff, phase: 0.2 },
      { a: 120, b: 62, offset: 72, tiltX: -0.5, tiltZ: 0.9, speed: 1.35, col: 0xffe2a8, phase: 2.4 },
      { a: 195, b: 112, offset: 118, tiltX: 0.35, tiltZ: -0.75, speed: 0.65, col: 0x8cc8ff, phase: 4.5 },
    ];
    const sControllers = [];
    for (const st of sStars) {
      const plane = new THREE.Group();
      plane.rotation.set(st.tiltX, 0, st.tiltZ);
      root.add(plane);

      const pts = [];
      for (let i = 0; i <= 96; i++) {
        const ang = (i / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(ang) * st.a + st.offset, 0, Math.sin(ang) * st.b));
      }
      plane.add(
        new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({ color: st.col, transparent: true, opacity: 0.25 })
        )
      );

      const starMesh = new THREE.Mesh(
        new THREE.SphereGeometry(3.8, 16, 16),
        new THREE.MeshBasicMaterial({ color: st.col })
      );
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createNebulaSpriteTexture('rgba(255,255,255,0.95)', 'rgba(140,210,255,0.55)', 'rgba(50,110,255,0)', 512),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glow.scale.set(26, 26, 1);
      starMesh.add(glow);
      plane.add(starMesh);
      sControllers.push({ ...st, mesh: starMesh, angle: st.phase });
    }

    updaters.push((simDt) => {
      for (const sc of sControllers) {
        // Tăng tốc khi lao sát cận điểm hố đen (định luật Kepler!)
        const x = Math.cos(sc.angle) * sc.a + sc.offset;
        const z = Math.sin(sc.angle) * sc.b;
        const dist = Math.max(48, Math.hypot(x, z));
        sc.angle += simDt * sc.speed * (120 / dist);
        sc.mesh.position.set(Math.cos(sc.angle) * sc.a + sc.offset, 0, Math.sin(sc.angle) * sc.b);
      }
    });
  }

  if (data.subtype === 'cygnus_x1') {
    // Ngôi sao siêu khổng lồ xanh HDE 226868 bị Cygnus X-1 hút khí!
    const binaryGroup = new THREE.Group();
    root.add(binaryGroup);
    binaryGroup.add(bhTilt);
    bhTilt.position.set(85, 0, 0);

    const { starGroup: companion, coreMesh: compCore } = createPlasmaStar({
      radius: 42,
      colors: ['#ffffff', '#9ad4ff', '#316bff', '#142478'],
      coronaColor: '#5cb2ff',
      cellScale: 3.4,
      speed: 0.2,
      brightness: 1.35,
      animatedUniforms,
    });
    companion.position.set(-125, 0, 0);
    compCore.userData = { targetId: data.id };
    clickables.push(compCore);
    binaryGroup.add(companion);

    // Dòng khí bị hút từ HDE 226868 xoắn vào đĩa bồi tụ Cygnus X-1
    const sCount = 1100;
    const sPos = new Float32Array(sCount * 3);
    const sCol = new Float32Array(sCount * 3);
    for (let i = 0; i < sCount; i++) {
      const t = i / sCount;
      const x = -85 + t * 172;
      const y = Math.sin(t * Math.PI) * 16 + (Math.random() - 0.5) * (12 * (1 - t * 0.5));
      const z = Math.sin(t * Math.PI * 1.4) * 34 + (Math.random() - 0.5) * 12;
      sPos[i * 3] = x; sPos[i * 3 + 1] = y; sPos[i * 3 + 2] = z;
      sCol[i * 3] = 0.55 + t * 0.45;
      sCol[i * 3 + 1] = 0.85 + t * 0.15;
      sCol[i * 3 + 2] = 1.0;
    }
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
    binaryGroup.add(
      new THREE.Points(
        sGeo,
        new THREE.PointsMaterial({
          size: 3.2,
          vertexColors: true,
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );

    updaters.push((simDt) => {
      binaryGroup.rotation.y += simDt * 0.14;
    });
  }

  if (data.subtype === 'binary_bh') {
    // Hố đen phụ 150 triệu M☉ của OJ 287 lao xuyên qua đĩa bồi tụ chính!
    const secOrbit = new THREE.Group();
    secOrbit.rotation.set(0.75, 0.25, 0.35);
    bhTilt.add(secOrbit);

    const pts = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * 165, 0, Math.sin(a) * 125));
    }
    secOrbit.add(
      new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0xff85d8, transparent: true, opacity: 0.32 })
      )
    );

    const secBH = new THREE.Group();
    secOrbit.add(secBH);

    const secCore = new THREE.Mesh(
      new THREE.SphereGeometry(14, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0x000000 })
    );
    secBH.add(secCore);

    const secHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createNebulaSpriteTexture('rgba(255,255,255,0.95)', 'rgba(255,110,220,0.65)', 'rgba(120,30,220,0)', 622),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    secHalo.scale.set(78, 78, 1);
    secBH.add(secHalo);

    let secAngle = 0.4;
    updaters.push((simDt) => {
      secAngle += simDt * 0.55;
      secBH.position.set(Math.cos(secAngle) * 165, 0, Math.sin(secAngle) * 125);
      // Bùng sáng khi cắt ngang mặt phẳng đĩa chính (sin(secAngle) ≈ 0)
      const flare = 1.0 + Math.exp(-Math.pow(Math.sin(secAngle) * 4.5, 2)) * 1.1;
      secHalo.scale.set(78 * flare, 78 * flare, 1);
    });
  }

  root.add(createHitbox(Math.max(130, dOut * 0.72), data.id, clickables));

  updaters.push((simDt) => {
    swirlCloud.rotation.y -= simDt * 0.24;
  });

  return { root, focusObject: root, updaters };
}

// ============================================================================
// 4. BỘ DỰNG CHUẨN TINH (QUASARS — AGN + ĐĨA SIÊU SÁNG + TORUS + TIA JET)
// ============================================================================
export function buildQuasarObject(data, pixelRatio, animatedUniforms, clickables, jetGroups) {
  const root = new THREE.Group();
  root.position.set(...data.position);

  const qTilt = new THREE.Group();
  qTilt.rotation.set(0.28, -0.35, 0.34);
  root.add(qTilt);

  const hR = data.horizonRadius || 40;
  const dIn = data.diskInner || 48;
  const dOut = data.diskOuter || 240;
  const [cIn, cMid, cOut] = data.diskColors || ['#ffffff', '#66e8ff', '#2b4aff'];

  // Hố đen trung tâm siêu khối lượng
  const bhCore = new THREE.Mesh(
    new THREE.SphereGeometry(hR, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0x000000 })
  );
  bhCore.userData = { targetId: data.id };
  clickables.push(bhCore);
  qTilt.add(bhCore);

  // Lõi năng lượng chuẩn tinh chói lòa
  const cMidCol = new THREE.Color(cMid);
  const coreFlare = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createNebulaSpriteTexture(
        'rgba(255, 255, 255, 1.0)',
        `rgba(${Math.round(cMidCol.r * 255)}, ${Math.round(cMidCol.g * 255)}, ${Math.round(cMidCol.b * 255)}, 0.75)`,
        'rgba(40, 20, 120, 0.0)',
        707
      ),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  coreFlare.scale.set(hR * 6.8, hR * 6.8, 1);
  qTilt.add(coreFlare);

  // Đĩa bồi tụ siêu sáng + vòng thấu kính
  const makeDisk = (inner, outer, intensity) => {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uInnerRadius: { value: inner },
        uOuterRadius: { value: outer },
        uColorInner: { value: new THREE.Color(cIn) },
        uColorMid: { value: new THREE.Color(cMid) },
        uColorOuter: { value: new THREE.Color(cOut) },
        uDoppler: { value: 0.42 },
        uSpinSpeed: { value: 2.6 },
        uIntensity: { value: intensity },
      },
      vertexShader: accretionVertexShader,
      fragmentShader: accretionFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    animatedUniforms.push(mat.uniforms);
    return mat;
  };

  const mainDisk = new THREE.Mesh(new THREE.RingGeometry(dIn, dOut, 128, 1), makeDisk(dIn, dOut, 1.45));
  mainDisk.rotation.x = Math.PI / 2;
  qTilt.add(mainDisk);

  const lensDisk = new THREE.Mesh(
    new THREE.RingGeometry(dIn * 0.95, dOut * 0.62, 96, 1),
    makeDisk(dIn * 0.95, dOut * 0.62, 1.1)
  );
  lensDisk.rotation.x = 0.06;
  qTilt.add(lensDisk);

  // Vành xuyến bụi phân tử (Dusty Molecular Torus) & Quầng thiên hà chủ
  const haloCount = 3400;
  const pos = new Float32Array(haloCount * 3);
  const col = new Float32Array(haloCount * 3);
  const sizes = new Float32Array(haloCount);
  const phases = new Float32Array(haloCount);
  const hostCol = new THREE.Color(data.hostColor || '#9ab8ff');
  const midCol = new THREE.Color(cMid);

  for (let i = 0; i < haloCount; i++) {
    const isTorus = i < 1400;
    if (isTorus) {
      const r = dOut * (0.72 + Math.random() * 0.48);
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 44;
      pos[i * 3 + 2] = Math.sin(a) * r;
      const c = midCol.clone().multiplyScalar(0.55 + Math.random() * 0.45);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      sizes[i] = 4 + Math.random() * 8;
    } else {
      const r = dOut * 0.6 + Math.pow(Math.random(), 1.5) * 320;
      const a = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(a);
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.32;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(a);
      const c = hostCol.clone().multiplyScalar(0.45 + Math.random() * 0.5);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      sizes[i] = 3 + Math.random() * 9;
    }
    phases[i] = Math.random() * Math.PI * 2;
  }
  const hostCloud = createStarPointCloud(pos, col, sizes, phases, pixelRatio, animatedUniforms);
  qTilt.add(hostCloud);

  // Chùm tia tương đối tính siêu dài (Relativistic Jets)
  const jets = createRelativisticJetPair({
    color: data.jetColor || '#66e2ff',
    length: data.jetLength || 680,
    baseRadius: 7,
    tipRadius: 46,
    singleSided: !!data.singleSidedJet,
    speed: 7.5,
    knotStrength: data.hasShockKnots ? 1.35 : 0.78,
    intensity: 1.65,
    animatedUniforms,
  });
  qTilt.add(jets);
  jetGroups.push(jets);

  // Các nút sóng xung kích phát sáng dọc tia cho PKS 0637-752
  if (data.hasShockKnots) {
    const knotTex = createNebulaSpriteTexture('rgba(255,255,255,1)', 'rgba(80,255,220,0.65)', 'rgba(20,120,255,0)', 752);
    for (const dir of [-1, 1]) {
      for (const dist of [190, 340, 500, 650]) {
        const knot = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: knotTex,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        knot.position.set(0, dir * dist, 0);
        const s = 44 + (dist / 650) * 32;
        knot.scale.set(s, s, 1);
        jets.add(knot);
      }
    }
  }

  root.add(createHitbox(185, data.id, clickables));

  const updaters = [
    (simDt, elapsed) => {
      hostCloud.rotation.y += simDt * 0.04;
      const pulse = 1.0 + Math.sin(elapsed * 2.4) * 0.06;
      coreFlare.scale.set(hR * 6.8 * pulse, hR * 6.8 * pulse, 1);
    },
  ];
  return { root, focusObject: root, updaters };
}

// ============================================================================
// 5. BỘ DỰNG 8 THIÊN HÀ KHOA HỌC ĐỘC BẢN (MORPHOLOGY ENGINE)
// ============================================================================
export function buildGalaxyObject(data, pixelRatio, animatedUniforms, clickables, jetGroups) {
  const root = new THREE.Group();
  root.position.set(...data.position);
  if (data.rotation) root.rotation.set(...data.rotation);

  const morph = data.morphology || 'andromeda';
  const count = morph === 'andromeda' ? 16500 : 14000;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const addCoreSprite = (inner, mid, scale, pos = [0, 0, 0], seed = 300) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createNebulaSpriteTexture(inner, mid, 'rgba(0,0,0,0)', seed),
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sp.position.set(...pos);
    sp.scale.set(scale * 0.82, scale * 0.82, 1);
    root.add(sp);
  };

  if (morph === 'andromeda') {
    const cCore = new THREE.Color('#fff2d2');
    const cMid = new THREE.Color('#c892ff');
    const cOut = new THREE.Color('#53b4ff');
    const branches = 4;
    const maxR = 450;

    for (let i = 0; i < count; i++) {
      const rNorm = Math.pow(Math.random(), 1.65);
      const radius = rNorm * maxR;
      const bAngle = ((i % branches) / branches) * Math.PI * 2;
      const spin = radius * 0.015;
      const scatter = (1 - rNorm * 0.52) * 42 + 8;

      positions[i * 3] = Math.cos(bAngle + spin) * radius + (Math.random() - 0.5) * scatter * (1 + rNorm);
      positions[i * 3 + 1] = (Math.random() - 0.5) * (54 * Math.exp(-rNorm * 3.8) + 7);
      positions[i * 3 + 2] = Math.sin(bAngle + spin) * radius + (Math.random() - 0.5) * scatter * (1 + rNorm);

      const c = cCore.clone();
      if (rNorm < 0.35) c.lerp(cMid, rNorm / 0.35);
      else c.copy(cMid).lerp(cOut, (rNorm - 0.35) / 0.65);
      if (rNorm > 0.25 && Math.random() < 0.07) c.set('#ff6ec7');

      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
      sizes[i] = rNorm < 0.12 ? 9 + Math.random() * 14 : 3.5 + Math.random() * 10.5;
      phases[i] = Math.random() * Math.PI * 2;
    }
    addCoreSprite('rgba(255,245,215,0.95)', 'rgba(215,165,255,0.38)', 330, [0, 0, 0], 301);
    // Hai thiên hà vệ tinh nhỏ M32 & M110
    addCoreSprite('rgba(255,240,210,0.85)', 'rgba(180,190,255,0.22)', 85, [190, 32, 130], 302);
    addCoreSprite('rgba(240,235,255,0.75)', 'rgba(150,175,255,0.18)', 95, [-260, -45, -165], 303);
  } else if (morph === 'whirlpool') {
    // M51a — Xoắn ốc 2 nhánh Grand-Design cực kỳ sắc nét + cầu nối sang NGC 5195
    const cCore = new THREE.Color('#fff4d4');
    const cArm = new THREE.Color('#6cc4ff');
    const cPink = new THREE.Color('#ff5ea8');
    const maxR = 390;

    for (let i = 0; i < count; i++) {
      if (i < count * 0.84) {
        // M51a chính với 2 cánh tay xoắn ốc logarit rõ nét
        const rNorm = Math.pow(Math.random(), 1.35);
        const radius = rNorm * maxR;
        const arm = (i % 2) * Math.PI;
        const spin = Math.log(1 + radius * 0.055) * 2.45;
        const spread = (14 + rNorm * 34) * (Math.random() < 0.72 ? 0.55 : 1.5);

        positions[i * 3] = Math.cos(arm + spin) * radius + (Math.random() - 0.5) * spread;
        positions[i * 3 + 1] = (Math.random() - 0.5) * (42 * Math.exp(-rNorm * 4) + 6);
        positions[i * 3 + 2] = Math.sin(arm + spin) * radius + (Math.random() - 0.5) * spread;

        const c = cCore.clone().lerp(cArm, Math.min(1, rNorm * 1.35));
        if (rNorm > 0.22 && Math.random() < 0.14) c.copy(cPink);
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = rNorm < 0.14 ? 9 + Math.random() * 12 : 3.5 + Math.random() * 10;
      } else if (i < count * 0.9) {
        // Cầu thủy triều kéo dài sang NGC 5195
        const t = Math.random();
        const bx = 265 + t * 185;
        const bz = -60 + Math.sin(t * Math.PI) * 58 + (Math.random() - 0.5) * 28;
        positions[i * 3] = bx;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
        positions[i * 3 + 2] = bz;
        const c = new THREE.Color('#ffdca8').lerp(cArm, 1 - t);
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = 3.5 + Math.random() * 7;
      } else {
        // Thiên hà đồng hành NGC 5195 màu vàng hồng ấm
        const r = Math.pow(Math.random(), 1.7) * 105;
        const a = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = 455 + r * Math.sin(phi) * Math.cos(a);
        positions[i * 3 + 1] = r * Math.cos(phi) * 0.55;
        positions[i * 3 + 2] = -45 + r * Math.sin(phi) * Math.sin(a);
        const c = new THREE.Color('#ffe0ad').lerp(new THREE.Color('#ff9d78'), Math.random() * 0.5);
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = 4.5 + Math.random() * 9;
      }
      phases[i] = Math.random() * Math.PI * 2;
    }
    addCoreSprite('rgba(255,248,225,0.96)', 'rgba(130,195,255,0.36)', 270, [0, 0, 0], 311);
    addCoreSprite('rgba(255,235,195,0.92)', 'rgba(255,160,105,0.35)', 160, [455, 0, -45], 312);
  } else if (morph === 'sombrero') {
    // M104 — Mũ Rộng Vành: Bầu cầu vàng sáng rộng + chiếc vành đĩa sắc nét!
    const cCore = new THREE.Color('#fff5d9');
    const cHalo = new THREE.Color('#ffca7a');
    const cRing = new THREE.Color('#ff9c42');
    const cEdge = new THREE.Color('#8bc4ff');

    for (let i = 0; i < count; i++) {
      if (i < count * 0.45) {
        // Bầu trung tâm hình cầu dẹt sáng rực
        const r = Math.pow(Math.random(), 2.0) * 280;
        const a = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(a);
        positions[i * 3 + 1] = r * Math.cos(phi) * 0.58;
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(a);
        const c = cCore.clone().lerp(cHalo, r / 280);
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = 4 + Math.random() * 9.5;
      } else {
        // Vành đĩa phẳng rộng lớn sắc nét đặc trưng của Sombrero
        const r = 215 + Math.random() * 235;
        const a = Math.random() * Math.PI * 2;
        const ringBand = Math.sin((r - 215) * 0.08) * 0.5 + 0.5;
        positions[i * 3] = Math.cos(a) * r;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
        positions[i * 3 + 2] = Math.sin(a) * r;
        const t = (r - 215) / 235;
        const c = cRing.clone().lerp(cEdge, t * 0.65).multiplyScalar(0.65 + ringBand * 0.45);
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = 3.5 + Math.random() * 8.5;
      }
      phases[i] = Math.random() * Math.PI * 2;
    }
    addCoreSprite('rgba(255,248,220,0.98)', 'rgba(255,200,115,0.42)', 380, [0, 0, 0], 321);
  } else if (morph === 'cartwheel') {
    // Thiên Hà Bánh Xe (JWST) — Vòng lõi + 8 nan hoa cong + vòng ngoài xanh hồng bùng nổ sao!
    const cInner = new THREE.Color('#fff2cc');
    const cSpoke = new THREE.Color('#ff9c54');
    const cOuterBlue = new THREE.Color('#54b8ff');
    const cOuterPink = new THREE.Color('#ff4db8');

    for (let i = 0; i < count; i++) {
      const p = i / count;
      if (p < 0.22) {
        // Lõi và vòng trong sáng rực
        const r = 18 + Math.random() * 88;
        const a = Math.random() * Math.PI * 2;
        positions[i * 3] = Math.cos(a) * r;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
        positions[i * 3 + 2] = Math.sin(a) * r * 0.92;
        const c = cInner.clone().lerp(cSpoke, r / 106);
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = 4.5 + Math.random() * 10;
      } else if (p < 0.48) {
        // 8 nan hoa cong nối vòng trong ra vòng ngoài
        const spokeIdx = i % 8;
        const t = Math.random();
        const r = 90 + t * 255;
        const baseA = (spokeIdx / 8) * Math.PI * 2 + t * 0.72;
        const spread = (Math.random() - 0.5) * 26;
        positions[i * 3] = Math.cos(baseA) * r + Math.cos(baseA + 1.57) * spread;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
        positions[i * 3 + 2] = (Math.sin(baseA) * r + Math.sin(baseA + 1.57) * spread) * 0.92;
        const c = cSpoke.clone().lerp(cOuterPink, t * 0.7);
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = 3.5 + Math.random() * 7.5;
      } else {
        // Vòng sóng xung kích ngoài rực lửa xanh dương & hồng tím!
        const a = Math.random() * Math.PI * 2;
        const wobble = 1.0 + 0.05 * Math.sin(a * 3);
        const r = (330 + (Math.random() - 0.5) * 68) * wobble;
        positions[i * 3] = Math.cos(a) * r;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
        positions[i * 3 + 2] = Math.sin(a) * r * 0.92;
        const c = Math.random() < 0.58 ? cOuterBlue.clone() : cOuterPink.clone();
        if (Math.random() < 0.14) c.set('#ffffff');
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = 4 + Math.random() * 11;
      }
      phases[i] = Math.random() * Math.PI * 2;
    }
    addCoreSprite('rgba(255,245,215,0.95)', 'rgba(255,140,85,0.42)', 210, [0, 0, 0], 331);
  } else if (morph === 'antennae') {
    // Thiên Hà Râu (NGC 4038 & 4039) — Hai lõi va chạm + 2 đuôi râu thủy triều cong vút 3D!
    const cCore = new THREE.Color('#fff0cf');
    const cBurst = new THREE.Color('#ff4fa6');
    const cBlue = new THREE.Color('#61c8ff');
    const cTail = new THREE.Color('#9cb4ff');

    for (let i = 0; i < count; i++) {
      const p = i / count;
      if (p < 0.54) {
        // Hai lõi thiên hà đang giao nhau + vùng bùng nổ sao
        const isFirst = i % 2 === 0;
        const cx = isFirst ? -68 : 68;
        const cz = isFirst ? 28 : -32;
        const r = Math.pow(Math.random(), 1.55) * 185;
        const a = Math.random() * Math.PI * 2;
        const spin = r * 0.018 * (isFirst ? 1 : -1);
        positions[i * 3] = cx + Math.cos(a + spin) * r;
        positions[i * 3 + 1] = (Math.random() - 0.5) * (46 * Math.exp(-r / 110) + 12);
        positions[i * 3 + 2] = cz + Math.sin(a + spin) * r;

        let c = cCore.clone().lerp(cBlue, r / 185);
        // Vùng giao cắt trung tâm rực sáng cụm sao hồng tím
        if (Math.hypot(positions[i * 3], positions[i * 3 + 2]) < 115 && Math.random() < 0.42) {
          c = Math.random() < 0.65 ? cBurst.clone() : new THREE.Color('#70f2ff');
        }
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = 4 + Math.random() * 11;
      } else {
        // Hai chiếc "Râu" thủy triều dài vút lên & xuống
        const tailSign = i % 2 === 0 ? 1 : -1;
        const t = Math.pow(Math.random(), 0.9);
        const arcAngle = t * 2.35;
        const rad = 110 + t * 420;
        const spread = 12 + t * 48;
        positions[i * 3] = tailSign * Math.cos(arcAngle - 0.5) * rad + (Math.random() - 0.5) * spread;
        positions[i * 3 + 1] = tailSign * Math.sin(t * Math.PI * 0.85) * 135 + (Math.random() - 0.5) * spread * 0.6;
        positions[i * 3 + 2] = tailSign * Math.sin(arcAngle - 0.5) * rad * 0.72 + (Math.random() - 0.5) * spread;

        const c = cBlue.clone().lerp(cTail, t).multiplyScalar(1.0 - t * 0.48);
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = (4.5 - t * 2.0) + Math.random() * 6.5;
      }
      phases[i] = Math.random() * Math.PI * 2;
    }
    addCoreSprite('rgba(255,240,210,0.92)', 'rgba(255,105,180,0.42)', 210, [-68, 0, 28], 341);
    addCoreSprite('rgba(255,240,210,0.92)', 'rgba(100,195,255,0.40)', 200, [68, 0, -32], 342);
  } else if (morph === 'hoag') {
    // Vật thể Hoag — Lõi cầu vàng cô lập + khoảng tối trống rỗng + vòng sao xanh hoàn hảo!
    const cCore = new THREE.Color('#fff2c4');
    const cGold = new THREE.Color('#ffb954');
    const cRing1 = new THREE.Color('#54b4ff');
    const cRing2 = new THREE.Color('#a6e4ff');

    for (let i = 0; i < count; i++) {
      if (i < count * 0.34) {
        const r = Math.pow(Math.random(), 1.9) * 86;
        const a = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(a);
        positions[i * 3 + 1] = r * Math.cos(phi) * 0.85;
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(a);
        const c = cCore.clone().lerp(cGold, r / 86);
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = 4.5 + Math.random() * 10;
      } else {
        // Vòng tách rời tròn đều ở bán kính 255–345 (khoảng 86–255 hoàn toàn trống!)
        const a = Math.random() * Math.PI * 2;
        const r = 258 + (Math.random() + Math.random()) * 46;
        positions[i * 3] = Math.cos(a) * r;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
        positions[i * 3 + 2] = Math.sin(a) * r;
        const c = Math.random() < 0.65 ? cRing1.clone() : cRing2.clone();
        if (Math.random() < 0.08) c.set('#ff82dc');
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = 3.5 + Math.random() * 10;
      }
      phases[i] = Math.random() * Math.PI * 2;
    }
    addCoreSprite('rgba(255,244,205,0.98)', 'rgba(255,180,75,0.45)', 210, [0, 0, 0], 351);
  } else if (morph === 'centaurus') {
    // Centaurus A — Thiên hà elip vàng lớn + dải bụi cắt ngang uốn lượn + 2 chùm tia vô tuyến!
    const cCore = new THREE.Color('#fff2d6');
    const cHalo = new THREE.Color('#e8b274');
    const cDust = new THREE.Color('#7a2b1c');

    for (let i = 0; i < count; i++) {
      if (i < count * 0.78) {
        const r = Math.pow(Math.random(), 1.9) * 355;
        const a = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const y = r * Math.cos(phi) * 0.82;
        // Dải bụi cắt ngang xích đạo (làm tối & nhuộm đỏ nâu)
        const warpY = Math.sin(a * 2.0) * 18;
        const inDust = Math.abs(y - warpY) < 28 && r > 55;
        positions[i * 3] = r * Math.sin(phi) * Math.cos(a);
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(a);
        const c = inDust ? cDust.clone().multiplyScalar(0.35) : cCore.clone().lerp(cHalo, r / 355);
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = inDust ? 5.0 : 3.8 + Math.random() * 9.5;
      } else {
        // Viền khí phát xạ màu xanh tím dọc mép dải bụi
        const r = 75 + Math.random() * 290;
        const a = Math.random() * Math.PI * 2;
        const warpY = Math.sin(a * 2.0) * 18;
        positions[i * 3] = Math.cos(a) * r;
        positions[i * 3 + 1] = warpY + (Math.random() < 0.5 ? 24 : -24) + (Math.random() - 0.5) * 12;
        positions[i * 3 + 2] = Math.sin(a) * r;
        const c = new THREE.Color('#b885ff').lerp(new THREE.Color('#ff82c4'), Math.random());
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
        sizes[i] = 3.5 + Math.random() * 7.5;
      }
      phases[i] = Math.random() * Math.PI * 2;
    }
    addCoreSprite('rgba(255,244,215,0.95)', 'rgba(230,170,115,0.38)', 350, [0, 0, 0], 361);

    // Chùm tia vô tuyến / tia X kép phóng vuông góc dải bụi!
    const jets = createRelativisticJetPair({
      color: '#c77dff',
      length: 560,
      baseRadius: 8,
      tipRadius: 68,
      speed: 4.5,
      knotStrength: 0.7,
      intensity: 1.35,
      animatedUniforms,
    });
    root.add(jets);
    jetGroups.push(jets);
  } else {
    // Pinwheel Galaxy (M101) — Xoắn ốc 5 nhánh bung xòe bất đối xứng rực rỡ cụm H II!
    const cCore = new THREE.Color('#fff5d6');
    const cArm = new THREE.Color('#5ec8ff');
    const cHII = new THREE.Color('#ff4fa6');
    const cCyan = new THREE.Color('#52ffe0');
    const branches = 5;
    const maxR = 460;

    for (let i = 0; i < count; i++) {
      const rNorm = Math.pow(Math.random(), 1.4);
      const radius = rNorm * maxR;
      const bIdx = i % branches;
      const asym = bIdx === 0 || bIdx === 1 ? 1.15 : 0.88;
      const bAngle = (bIdx / branches) * Math.PI * 2;
      const spin = radius * 0.0135;
      const spread = (16 + rNorm * 58) * (Math.random() < 0.65 ? 0.55 : 1.45);

      positions[i * 3] = Math.cos(bAngle + spin) * radius * asym + (Math.random() - 0.5) * spread;
      positions[i * 3 + 1] = (Math.random() - 0.5) * (40 * Math.exp(-rNorm * 3.8) + 7);
      positions[i * 3 + 2] = Math.sin(bAngle + spin) * radius * asym + (Math.random() - 0.5) * spread;

      const c = cCore.clone().lerp(cArm, Math.min(1, rNorm * 1.25));
      if (rNorm > 0.2) {
        const rnd = Math.random();
        if (rnd < 0.14) c.copy(cHII);
        else if (rnd < 0.21) c.copy(cCyan);
      }
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
      sizes[i] = rNorm < 0.12 ? 9 + Math.random() * 12 : 3.5 + Math.random() * 11;
      phases[i] = Math.random() * Math.PI * 2;
    }
    addCoreSprite('rgba(255,248,225,0.95)', 'rgba(115,205,255,0.36)', 300, [0, 0, 0], 371);
  }

  const galaxyPoints = createStarPointCloud(positions, colors, sizes, phases, pixelRatio, animatedUniforms);
  root.add(galaxyPoints);
  root.add(createHitbox(220, data.id, clickables));

  const updaters = [
    (simDt) => {
      root.rotation.y += simDt * 0.012;
    },
  ];
  return { root, focusObject: root, updaters };
}
