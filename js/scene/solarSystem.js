import * as THREE from 'three';
import { SUN_DATA, PLANETS_DATA } from '../data/celestialData.js';
import {
  sunVertexShader,
  sunFragmentShader,
  coronaVertexShader,
  coronaFragmentShader,
  atmosphereVertexShader,
  atmosphereFragmentShader,
  earthVertexShader,
  earthFragmentShader,
  ringVertexShader,
  ringFragmentShader,
} from '../shaders/shaders.js';
import {
  createEarthTextures,
  createPlanetMaterialMaps,
  createMoonTexture,
  createNebulaSpriteTexture,
} from '../textures/proceduralTextures.js';

export function buildSolarSystem(scene) {
  const root = new THREE.Group();
  root.name = 'SolarSystemRoot';
  scene.add(root);

  const clickables = [];
  const planetEntries = new Map();
  const orbitLines = [];
  const animatedMaterials = [];
  const ringShaders = [];
  const sunWorldPos = new THREE.Vector3(0, 0, 0);

  // ==========================================================================
  // 1. MẶT TRỜI (Lõi GLSL Plasma + 2 lớp Corona + Tai lửa + Nguồn sáng chính)
  // ==========================================================================
  const sunGroup = new THREE.Group();
  root.add(sunGroup);

  const sunMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: sunVertexShader,
    fragmentShader: sunFragmentShader,
  });
  animatedMaterials.push(sunMat);

  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(SUN_DATA.radius, 72, 72), sunMat);
  sunMesh.userData = { targetId: SUN_DATA.id };
  sunGroup.add(sunMesh);
  clickables.push(sunMesh);

  // Lớp hào quang Corona trong
  const coronaMat1 = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#ff8822') },
    },
    vertexShader: coronaVertexShader,
    fragmentShader: coronaFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
  });
  animatedMaterials.push(coronaMat1);
  sunGroup.add(new THREE.Mesh(new THREE.SphereGeometry(SUN_DATA.radius * 1.24, 48, 48), coronaMat1));

  // Lớp hào quang Sprite rộng tỏa nắng
  const sunGlowTex = createNebulaSpriteTexture(
    'rgba(255, 240, 195, 0.95)',
    'rgba(255, 150, 42, 0.45)',
    'rgba(255, 70, 10, 0.08)'
  );
  const sunGlowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sunGlowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sunGlowSprite.scale.set(SUN_DATA.radius * 5.6, SUN_DATA.radius * 5.6, 1);
  sunGroup.add(sunGlowSprite);

  // Nguồn sáng Mặt Trời
  const sunLight = new THREE.PointLight(0xfff4e0, 4.2, 2200, 0.35);
  sunGroup.add(sunLight);

  // Ánh sáng môi trường rất dịu để phần tối hành tinh vẫn thấy dáng hình tinh tế
  const ambientLight = new THREE.AmbientLight(0x28385a, 0.55);
  scene.add(ambientLight);
  const hemiLight = new THREE.HemisphereLight(0x6d9eff, 0x181026, 0.28);
  scene.add(hemiLight);

  planetEntries.set(SUN_DATA.id, {
    data: SUN_DATA,
    focusObject: sunMesh,
    orbitGroup: sunGroup,
    type: 'solar',
    group: 'solar',
  });

  // ==========================================================================
  // 2. CÁC HÀNH TINH, KHÍ QUYỂN, MÂY, VÀNH ĐAI & VỆ TINH
  // ==========================================================================
  const moonTexCache = new Map();
  function getMoonTex(type) {
    if (!moonTexCache.has(type)) moonTexCache.set(type, createMoonTexture(type));
    return moonTexCache.get(type);
  }

  for (const p of PLANETS_DATA) {
    // Khung nghiêng quỹ đạo
    const orbitPlane = new THREE.Group();
    orbitPlane.rotation.z = THREE.MathUtils.degToRad(p.orbitInclination || 0);
    root.add(orbitPlane);

    // Đường quỹ đạo sắc nét (hỗ trợ quỹ đạo elip lệch tâm Kepler như Sedna)
    const ecc = p.orbitEccentricity || 0;
    const sqrt1mE2 = Math.sqrt(1 - ecc * ecc);
    const orbitPts = [];
    const segs = 220;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const ox = p.orbitRadius * (Math.cos(a) - ecc);
      const oz = p.orbitRadius * sqrt1mE2 * Math.sin(a);
      orbitPts.push(new THREE.Vector3(ox, 0, oz));
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts);
    const isDwarf = ['pluto', 'ceres', 'eris', 'haumea', 'makemake', 'vesta', 'sedna'].includes(p.id);
    const orbitColor = p.id === 'sedna' ? 0xd9594c : isDwarf ? 0x9b82c8 : 0x5484c4;
    const orbitMat = new THREE.LineBasicMaterial({
      color: orbitColor,
      transparent: true,
      opacity: p.id === 'sedna' ? 0.38 : isDwarf ? 0.24 : 0.32,
    });
    const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
    orbitPlane.add(orbitLine);
    orbitLines.push(orbitLine);

    // Nhóm vị trí hành tinh chuyển động trên quỹ đạo
    const planetHolder = new THREE.Group();
    const angle = p.initialAngle;
    planetHolder.position.set(
      p.orbitRadius * (Math.cos(angle) - ecc),
      0,
      p.orbitRadius * sqrt1mE2 * Math.sin(angle)
    );
    orbitPlane.add(planetHolder);

    // Nhóm nghiêng trục tự quay
    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.z = THREE.MathUtils.degToRad(p.axialTilt || 0);
    planetHolder.add(tiltGroup);

    // Vật liệu hành tinh chi tiết cao
    let planetMesh;
    let cloudMesh = null;

    if (p.useEarthShader) {
      const earthTex = createEarthTextures();
      const earthMat = new THREE.ShaderMaterial({
        uniforms: {
          uDayMap: { value: earthTex.dayMap },
          uNightMap: { value: earthTex.nightMap },
          uSpecularMap: { value: earthTex.specularMap },
          uSunPosition: { value: sunWorldPos },
        },
        vertexShader: earthVertexShader,
        fragmentShader: earthFragmentShader,
      });
      planetMesh = new THREE.Mesh(new THREE.SphereGeometry(p.radius, 72, 72), earthMat);

      // Tầng mây nổi xoay độc lập
      cloudMesh = new THREE.Mesh(
        new THREE.SphereGeometry(p.radius * 1.018, 64, 64),
        new THREE.MeshStandardMaterial({
          map: earthTex.cloudMap,
          transparent: true,
          opacity: 0.88,
          roughness: 0.9,
          depthWrite: false,
        })
      );
      tiltGroup.add(cloudMesh);
    } else {
      const maps = createPlanetMaterialMaps(p.id);
      const matParams = {
        map: maps.map,
        roughness: p.id === 'jupiter' || p.id === 'saturn' ? 0.72 : 0.86,
        metalness: 0.04,
      };
      if (maps.bumpMap) {
        matParams.bumpMap = maps.bumpMap;
        matParams.bumpScale = maps.bumpScale || 0.06;
      }
      planetMesh = new THREE.Mesh(
        new THREE.SphereGeometry(p.radius, 64, 64),
        new THREE.MeshStandardMaterial(matParams)
      );

      if (p.hasClouds && maps.cloudMap) {
        cloudMesh = new THREE.Mesh(
          new THREE.SphereGeometry(p.radius * 1.02, 48, 48),
          new THREE.MeshStandardMaterial({
            map: maps.cloudMap,
            transparent: true,
            opacity: 0.72,
            roughness: 0.85,
            depthWrite: false,
          })
        );
        tiltGroup.add(cloudMesh);
      }
    }

    planetMesh.userData = { targetId: p.id };
    if (p.bodyScale) {
      planetMesh.scale.set(...p.bodyScale);
    }
    tiltGroup.add(planetMesh);
    clickables.push(planetMesh);

    // Khí quyển Fresnel tán xạ theo ánh sáng Mặt Trời
    if (p.atmosphere) {
      const atmoMat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(p.atmosphere.color) },
          uIntensity: { value: p.atmosphere.intensity },
          uSunPosition: { value: sunWorldPos },
        },
        vertexShader: atmosphereVertexShader,
        fragmentShader: atmosphereFragmentShader,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
        depthWrite: false,
      });
      const atmoMesh = new THREE.Mesh(
        new THREE.SphereGeometry(p.radius * p.atmosphere.scale, 56, 56),
        atmoMat
      );
      tiltGroup.add(atmoMesh);
    }

    // Hệ thống vành đai có đổ bóng thực tế
    if (p.rings) {
      const typeMap = { saturn: 0, uranus: 1, jupiter: 2, neptune: 3 };
      const ringGeo = new THREE.RingGeometry(p.rings.innerRadius, p.rings.outerRadius, 128, 1);
      const ringMat = new THREE.ShaderMaterial({
        uniforms: {
          uInnerRadius: { value: p.rings.innerRadius },
          uOuterRadius: { value: p.rings.outerRadius },
          uPlanetCenter: { value: new THREE.Vector3() },
          uPlanetRadius: { value: p.radius },
          uSunPosition: { value: sunWorldPos },
          uRingType: { value: typeMap[p.rings.type] ?? 0 },
        },
        vertexShader: ringVertexShader,
        fragmentShader: ringFragmentShader,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      tiltGroup.add(ringMesh);
      ringShaders.push({ mat: ringMat, holder: planetHolder });
    }

    // Các vệ tinh tự nhiên quay quanh hành tinh
    const moonControllers = [];
    for (const m of p.moons || []) {
      const mPlane = new THREE.Group();
      mPlane.rotation.z = THREE.MathUtils.degToRad(m.inclination || 0);
      planetHolder.add(mPlane);

      // Đường quỹ đạo nhỏ cho vệ tinh
      const mPts = [];
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        mPts.push(new THREE.Vector3(Math.cos(a) * m.orbitRadius, 0, Math.sin(a) * m.orbitRadius));
      }
      const mOrbit = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(mPts),
        new THREE.LineBasicMaterial({ color: 0x7aa4d6, transparent: true, opacity: 0.16 })
      );
      mPlane.add(mOrbit);
      orbitLines.push(mOrbit);

      const mMesh = new THREE.Mesh(
        new THREE.SphereGeometry(m.radius, 32, 32),
        new THREE.MeshStandardMaterial({
          map: getMoonTex(m.type),
          roughness: 0.9,
          metalness: 0.05,
        })
      );
      const mAngle = Math.random() * Math.PI * 2;
      mMesh.position.set(Math.cos(mAngle) * m.orbitRadius, 0, Math.sin(mAngle) * m.orbitRadius);
      mPlane.add(mMesh);

      // Khí quyển cam mờ cho Titan
      if (m.type === 'titan') {
        const titanGlow = new THREE.Mesh(
          new THREE.SphereGeometry(m.radius * 1.12, 24, 24),
          new THREE.MeshBasicMaterial({
            color: 0xffb85c,
            transparent: true,
            opacity: 0.24,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        mMesh.add(titanGlow);
      }

      moonControllers.push({
        mesh: mMesh,
        orbitRadius: m.orbitRadius,
        orbitSpeed: m.orbitSpeed,
        angle: mAngle,
      });
    }

    planetEntries.set(p.id, {
      data: p,
      focusObject: planetMesh,
      holder: planetHolder,
      mesh: planetMesh,
      cloudMesh,
      angle,
      moons: moonControllers,
      type: 'solar',
      group: 'solar',
    });
  }

  // ==========================================================================
  // 3. VÀNH ĐAI TIỂU HÀNH TINH & VÀNH ĐAI KUIPER (InstancedMesh 3D)
  // ==========================================================================
  const asteroidGroup = new THREE.Group();
  root.add(asteroidGroup);

  function createRockBelt(count, minR, maxR, ySpread, minSize, maxSize, colorHex) {
    const geo = new THREE.DodecahedronGeometry(1, 0);
    // Làm méo nhẹ các đỉnh để giống đá thiên thạch tự nhiên
    const posAttr = geo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const scale = 0.78 + ((i * 37) % 10) * 0.045;
      posAttr.setXYZ(i, posAttr.getX(i) * scale, posAttr.getY(i) * scale, posAttr.getZ(i) * scale);
    }
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      roughness: 0.92,
      metalness: 0.12,
    });
    const inst = new THREE.InstancedMesh(geo, mat, count);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const r = minR + Math.random() * (maxR - minR);
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * ySpread;
      dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      const s = minSize + Math.pow(Math.random(), 2.4) * (maxSize - minSize);
      dummy.scale.set(s * (0.7 + Math.random() * 0.6), s * (0.6 + Math.random() * 0.6), s);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);

      const shade = 0.65 + Math.random() * 0.55;
      color.setHex(colorHex).multiplyScalar(shade);
      inst.setColorAt(i, color);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    return inst;
  }

  const mainBelt = createRockBelt(2200, 102, 124, 9.5, 0.14, 0.62, 0x9b9286);
  const kuiperBelt = createRockBelt(1800, 322, 415, 34, 0.22, 0.95, 0x89a2c4);
  asteroidGroup.add(mainBelt, kuiperBelt);

  // ==========================================================================
  // 4. SAO CHỔI ĐUÔI KÉP (ION XANH + BỤI VÀNG LUÔN HƯỚNG NGƯỢC MẶT TRỜI)
  // ==========================================================================
  const cometGroup = new THREE.Group();
  root.add(cometGroup);

  const cometHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xe6f8ff })
  );
  cometGroup.add(cometHead);

  const comaSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createNebulaSpriteTexture(
        'rgba(220, 250, 255, 0.95)',
        'rgba(100, 200, 255, 0.45)',
        'rgba(40, 110, 255, 0.0)'
      ),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  comaSprite.scale.set(6.5, 6.5, 1);
  cometGroup.add(comaSprite);

  // Tạo đuôi hạt sáng
  const tailCount = 420;
  const tailPositions = new Float32Array(tailCount * 3);
  const tailColors = new Float32Array(tailCount * 3);
  for (let i = 0; i < tailCount; i++) {
    const f = i / tailCount;
    const isIon = i % 2 === 0;
    const spread = f * (isIon ? 1.8 : 4.2);
    tailPositions[i * 3] = (Math.random() - 0.5) * spread;
    tailPositions[i * 3 + 1] = (Math.random() - 0.5) * spread;
    tailPositions[i * 3 + 2] = f * (isIon ? 34 : 26);

    const fade = Math.pow(1 - f, 1.5);
    if (isIon) {
      tailColors[i * 3] = 0.38 * fade;
      tailColors[i * 3 + 1] = 0.82 * fade;
      tailColors[i * 3 + 2] = 1.0 * fade;
    } else {
      tailColors[i * 3] = 1.0 * fade;
      tailColors[i * 3 + 1] = 0.85 * fade;
      tailColors[i * 3 + 2] = 0.52 * fade;
    }
  }
  const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute('position', new THREE.BufferAttribute(tailPositions, 3));
  tailGeo.setAttribute('color', new THREE.BufferAttribute(tailColors, 3));
  const cometTail = new THREE.Points(
    tailGeo,
    new THREE.PointsMaterial({
      size: 1.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  cometGroup.add(cometTail);

  let cometAngle = 0.6;
  const tmpWorld = new THREE.Vector3();

  function update(dt, elapsed, timeScale) {
    const simDt = dt * timeScale;

    for (const mat of animatedMaterials) {
      mat.uniforms.uTime.value = elapsed;
    }
    sunMesh.rotation.y += dt * 0.05;

    // Cập nhật từng hành tinh & vệ tinh
    for (const entry of planetEntries.values()) {
      if (entry.data.id === 'sun') continue;

      entry.angle += simDt * entry.data.orbitSpeed * 0.42;
      const ecc = entry.data.orbitEccentricity || 0;
      if (ecc > 0) {
        let E = entry.angle;
        for (let k = 0; k < 4; k++) {
          E -= (E - ecc * Math.sin(E) - entry.angle) / (1 - ecc * Math.cos(E));
        }
        entry.holder.position.set(
          entry.data.orbitRadius * (Math.cos(E) - ecc),
          0,
          entry.data.orbitRadius * Math.sqrt(1 - ecc * ecc) * Math.sin(E)
        );
      } else {
        entry.holder.position.set(
          Math.cos(entry.angle) * entry.data.orbitRadius,
          0,
          Math.sin(entry.angle) * entry.data.orbitRadius
        );
      }

      entry.mesh.rotation.y += simDt * entry.data.rotationSpeed * 0.85;
      if (entry.cloudMesh) {
        entry.cloudMesh.rotation.y += simDt * (entry.data.rotationSpeed * 0.85 + (entry.data.cloudSpeed || 0.1));
      }

      for (const m of entry.moons) {
        m.angle += simDt * m.orbitSpeed * 0.8;
        m.mesh.position.set(
          Math.cos(m.angle) * m.orbitRadius,
          0,
          Math.sin(m.angle) * m.orbitRadius
        );
        m.mesh.rotation.y += simDt * 0.6;
      }
    }

    // Cập nhật vị trí tâm hành tinh cho shader đổ bóng vành đai
    for (const rs of ringShaders) {
      rs.holder.getWorldPosition(tmpWorld);
      rs.mat.uniforms.uPlanetCenter.value.copy(tmpWorld);
    }

    // Xoay nhẹ vành đai tiểu hành tinh & Kuiper
    mainBelt.rotation.y += simDt * 0.018;
    kuiperBelt.rotation.y += simDt * 0.006;

    // Cập nhật quỹ đạo elip nghiêng của sao chổi
    cometAngle += simDt * 0.14;
    const cx = Math.cos(cometAngle) * 195 + 110;
    const cz = Math.sin(cometAngle) * 115;
    const cy = Math.sin(cometAngle) * 48;
    cometGroup.position.set(cx, cy, cz);
    // Hướng đuôi sao chổi luôn rời xa Mặt Trời
    const awayTarget = cometGroup.position.clone().multiplyScalar(2);
    cometGroup.lookAt(awayTarget);
  }

  return {
    root,
    clickables,
    planetEntries,
    setOrbitsVisible(v) {
      orbitLines.forEach((l) => (l.visible = v));
    },
    setAsteroidsVisible(v) {
      asteroidGroup.visible = v;
      cometGroup.visible = v;
    },
    update,
  };
}
