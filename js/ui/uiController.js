import * as THREE from 'three';
import {
  CATEGORIES,
  SUN_DATA,
  PLANETS_DATA,
  EXOPLANETS_DATA,
  STARS_DATA,
  CONSTELLATIONS_DATA,
  BLACKHOLES_DATA,
  QUASARS_DATA,
  GALAXIES_DATA,
  getItemsByCategory,
} from '../data/celestialData.js';

// Thứ tự hành trình Du Hành Tự Động (Cosmic Tour) qua các kỳ quan khoa học tiêu biểu
const TOUR_PLAYLIST = [
  'earth',
  'saturn',
  'haumea',
  'sedna',
  'trappist_1e',
  'wasp_12b',
  'kelt_9b',
  'psr_b1257',
  'j1407b',
  'wr_140',
  'eta_carinae',
  'sgr_1806_20',
  'v838_mon',
  'crab_nebula',
  'const_orion',
  'const_sagittarius',
  'const_taurus',
  'm87_star',
  'gw150914',
  'at2019qiz',
  'gaia_bh1',
  'quasar_q0957',
  'quasar_apm08279',
  'quasar_j0529',
  'black_eye',
  'cigar_m82',
  'stephans_quintet',
  'cartwheel',
  'whirlpool',
  'hoag_object',
];

export function createUIController({
  camera,
  controls,
  solarSystem,
  deepSpace,
  bloomPass,
  onStateChange,
}) {
  const state = {
    isPlaying: true,
    timeScale: 1.0,
    showLabels: true,
    filterLabelsByTab: false,
    deepSpaceVisible: true,
    activeTab: 'solar',
    selectedId: null,
    trackingEntry: null,
    isCloseZoom: false,
    tourActive: false,
    tourIndex: 0,
    tourTimer: 0,
  };

  // Toàn bộ danh sách có thứ tự để bấm Trước / Sau mượt mà
  const orderedCatalog = [
    SUN_DATA,
    ...PLANETS_DATA,
    ...EXOPLANETS_DATA,
    ...STARS_DATA,
    ...CONSTELLATIONS_DATA,
    ...BLACKHOLES_DATA,
    ...QUASARS_DATA,
    ...GALAXIES_DATA,
  ];

  // Ghép danh sách tất cả thiên thể có thể bay tới
  const allEntries = new Map([
    ...solarSystem.planetEntries.entries(),
    ...deepSpace.deepEntries.entries(),
  ]);

  // DOM elements
  const controlPanel = document.getElementById('control-panel');
  const btnCollapsePanel = document.getElementById('btn-collapse-panel');
  const searchInput = document.getElementById('cosmos-search');
  const searchResults = document.getElementById('search-results');

  const btnPlayPause = document.getElementById('btn-play-pause');
  const btnResetView = document.getElementById('btn-reset-view');
  const btnCosmicPanorama = document.getElementById('btn-cosmic-panorama');
  const btnAutoTour = document.getElementById('btn-auto-tour');
  const speedSlider = document.getElementById('speed-slider');
  const speedValue = document.getElementById('speed-value');
  const bloomSlider = document.getElementById('bloom-slider');
  const bloomValue = document.getElementById('bloom-value');

  const toggleOrbits = document.getElementById('toggle-orbits');
  const toggleLabels = document.getElementById('toggle-labels');
  const toggleAsteroids = document.getElementById('toggle-asteroids');
  const toggleDeepSpace = document.getElementById('toggle-deepspace');
  const toggleHeliosphere = document.getElementById('toggle-heliosphere');
  const toggleConstellations = document.getElementById('toggle-constellations');
  const toggleJets = document.getElementById('toggle-jets');
  const toggleAutoRotate = document.getElementById('toggle-autorotate');
  const toggleFilterLabels = document.getElementById('toggle-filter-labels');

  const infoPanel = document.getElementById('info-panel');
  const btnCloseInfo = document.getElementById('btn-close-info');
  const btnUnlockCamera = document.getElementById('btn-unlock-camera');
  const btnToggleZoom = document.getElementById('btn-toggle-zoom');
  const btnInfoPrev = document.getElementById('btn-info-prev');
  const btnInfoNext = document.getElementById('btn-info-next');
  const infoCategory = document.getElementById('info-category');
  const infoName = document.getElementById('info-name');
  const infoEn = document.getElementById('info-en');
  const infoPaper = document.getElementById('info-paper');
  const infoDesc = document.getElementById('info-desc');
  const infoStats = document.getElementById('info-stats');
  const infoExtra = document.getElementById('info-extra');

  const telDot = document.getElementById('tel-dot');
  const telTitle = document.getElementById('tel-title');
  const telMeta = document.getElementById('tel-meta');
  const btnNavPrev = document.getElementById('btn-nav-prev');
  const btnNavNext = document.getElementById('btn-nav-next');

  const dockTabsWrap = document.getElementById('dock-tabs');
  const dockItems = document.getElementById('dock-items');
  const labelsLayer = document.getElementById('labels-layer');
  const constellationStarsLayer = document.getElementById('constellation-stars-layer');
  const hud = document.getElementById('hud');
  const btnShowHud = document.getElementById('btn-show-hud');

  const hoverTooltip = document.getElementById('hover-tooltip');
  const tooltipName = document.getElementById('tooltip-name');
  const tooltipSub = document.getElementById('tooltip-sub');

  // Trạng thái bay camera cong mượt mà (cinematic arc flyTo)
  const fly = {
    active: false,
    progress: 0,
    duration: 1.45,
    startCamPos: new THREE.Vector3(),
    endCamPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
    arcHeight: 0,
  };

  const prevTrackedPos = new THREE.Vector3();
  const currTrackedPos = new THREE.Vector3();
  const projVec = new THREE.Vector3();
  const labelWorldPos = new THREE.Vector3();

  // Tạo nhãn tên 3D phân màu theo danh mục
  const labelNodes = new Map();
  let activeConstellationStarNodes = [];

  function rebuildConstellationStarLabels(entry) {
    constellationStarsLayer.innerHTML = '';
    activeConstellationStarNodes = [];
    if (!entry || !entry.starAnchors) return;
    for (const item of entry.starAnchors) {
      const el = document.createElement('div');
      el.className = `const-star-label ${item.isDso ? 'dso' : ''}`;
      el.innerHTML = `<span class="cs-name">${item.label}</span>${item.sub ? `<span class="cs-sub">${item.sub}</span>` : ''}`;
      constellationStarsLayer.appendChild(el);
      activeConstellationStarNodes.push({ el, anchor: item.anchor });
    }
  }
  for (const [id, entry] of allEntries.entries()) {
    if (entry.noLabel) continue;
    const grp = entry.group || entry.data.group || 'solar';
    const el = document.createElement('div');
    el.className = `space-label cat-${grp}`;
    el.textContent = entry.data.name;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      stopTour();
      focusTarget(id);
    });
    labelsLayer.appendChild(el);
    labelNodes.set(id, { el, entry, group: grp });
  }

  // Tạo 6 tab phân khu vũ trụ ở thanh Dock dưới cùng
  function renderDockTabs() {
    dockTabsWrap.innerHTML = '';
    for (const cat of CATEGORIES) {
      const items = getItemsByCategory(cat.id);
      const btn = document.createElement('button');
      btn.className = `dock-tab ${state.activeTab === cat.id ? 'active' : ''}`;
      btn.dataset.tab = cat.id;
      btn.innerHTML = `${cat.icon} ${cat.label} <span class="tab-count">${items.length}</span>`;
      btn.addEventListener('click', () => {
        state.activeTab = cat.id;
        renderDockTabs();
        renderDockItems();
      });
      dockTabsWrap.appendChild(btn);
    }
  }

  function renderDockItems() {
    dockItems.innerHTML = '';
    const list = getItemsByCategory(state.activeTab);

    for (const item of list) {
      const btn = document.createElement('button');
      btn.className = `dock-btn ${state.selectedId === item.id ? 'active' : ''}`;
      btn.innerHTML = `<span class="dock-dot" style="background:${item.dotColor}; box-shadow: 0 0 8px ${item.dotColor};"></span>${item.name}`;
      btn.addEventListener('click', () => {
        stopTour();
        focusTarget(item.id);
      });
      dockItems.appendChild(btn);
    }
  }

  function updateTelemetry(data) {
    if (!data) {
      telDot.style.background = '#53b8ff';
      telDot.style.boxShadow = '0 0 10px #53b8ff';
      telTitle.textContent = 'Hệ Mặt Trời · Toàn Cảnh';
      telMeta.textContent = `${orderedCatalog.length} thiên thể khoa học`;
      return;
    }
    telDot.style.background = data.dotColor || '#53b8ff';
    telDot.style.boxShadow = `0 0 10px ${data.dotColor || '#53b8ff'}`;
    telTitle.textContent = data.name;
    telMeta.textContent = data.stats?.[0]?.value || data.category;
  }

  function updateInfoPanel(data, group) {
    infoCategory.textContent = data.category;
    infoCategory.className = `info-badge cat-${group || 'solar'}`;
    infoName.textContent = data.name;
    infoEn.textContent = data.enName;
    infoPaper.textContent = data.paper ? `📄 Nguồn khoa học: ${data.paper}` : '';
    infoDesc.textContent = data.description;
    infoExtra.textContent = data.extra;

    infoStats.innerHTML = data.stats
      .map(
        (s) => `
      <div class="stat-card">
        <div class="stat-label">${s.label}</div>
        <div class="stat-val">${s.value}</div>
      </div>`
      )
      .join('');

    btnToggleZoom.textContent = state.isCloseZoom ? '🔭 Góc rộng' : '🔍 Cận cảnh';
    infoPanel.classList.remove('hidden');
  }

  function computeCameraDestination(entry, targetWorld, closeMode) {
    if (entry.type === 'deepspace') {
      const offsetArr =
        closeMode && entry.data.closeViewOffset
          ? entry.data.closeViewOffset
          : entry.data.viewOffset || [0, 200, 420];
      return targetWorld.clone().add(new THREE.Vector3(...offsetArr));
    }
    const baseDist = entry.data.viewDistance || 20;
    const dist = closeMode ? Math.max(entry.data.radius * 2.15, baseDist * 0.56) : baseDist;
    const dir = camera.position.clone().sub(targetWorld);
    if (dir.lengthSq() < 1) dir.set(1, 0.42, 1);
    dir.normalize();
    dir.y = Math.max(0.18, Math.min(0.52, dir.y));
    dir.normalize();
    return targetWorld.clone().add(dir.multiplyScalar(dist));
  }

  function focusTarget(id, { closeMode = false } = {}) {
    const entry = allEntries.get(id);
    if (!entry) return;

    state.selectedId = id;
    state.isCloseZoom = closeMode;
    state.trackingEntry = id === 'galactic_overview' ? null : entry;

    const grp = entry.group || entry.data.group || 'solar';
    if (grp !== 'overview' && state.activeTab !== grp) {
      state.activeTab = grp;
      renderDockTabs();
    }
    renderDockItems();
    updateInfoPanel(entry.data, grp);
    updateTelemetry(entry.data);
    rebuildConstellationStarLabels(entry);

    // Tự động bật vũ trụ sâu nếu người dùng chọn mục ngoài Hệ Mặt Trời
    if (entry.type === 'deepspace' && !state.deepSpaceVisible) {
      state.deepSpaceVisible = true;
      toggleDeepSpace.checked = true;
      deepSpace.setDeepSpaceVisible(true);
    }

    for (const [lid, obj] of labelNodes.entries()) {
      obj.el.classList.toggle('active', lid === id);
    }

    const targetWorld = new THREE.Vector3();
    entry.focusObject.getWorldPosition(targetWorld);
    prevTrackedPos.copy(targetWorld);

    fly.startCamPos.copy(camera.position);
    fly.startTarget.copy(controls.target);
    fly.endTarget.copy(targetWorld);
    fly.endCamPos.copy(computeCameraDestination(entry, targetWorld, closeMode));

    const travelDist = fly.startCamPos.distanceTo(fly.endCamPos);
    fly.duration = Math.min(2.1, Math.max(0.95, 0.95 + travelDist / 3800));
    fly.arcHeight = travelDist > 450 ? Math.min(480, travelDist * 0.1) : 0;
    fly.progress = 0;
    fly.active = true;
  }

  function stepCatalog(delta) {
    stopTour();
    const curIdx = orderedCatalog.findIndex((item) => item.id === state.selectedId);
    const nextIdx =
      curIdx === -1
        ? delta > 0
          ? 0
          : orderedCatalog.length - 1
        : (curIdx + delta + orderedCatalog.length) % orderedCatalog.length;
    focusTarget(orderedCatalog[nextIdx].id);
  }

  function resetOverview() {
    stopTour();
    state.selectedId = null;
    state.trackingEntry = null;
    state.isCloseZoom = false;
    infoPanel.classList.add('hidden');
    updateTelemetry(null);
    rebuildConstellationStarLabels(null);
    for (const obj of labelNodes.values()) obj.el.classList.remove('active');
    renderDockItems();

    fly.startCamPos.copy(camera.position);
    fly.startTarget.copy(controls.target);
    fly.endTarget.set(0, 0, 0);
    fly.endCamPos.set(0, 210, 430);
    fly.arcHeight = 0;
    fly.duration = 1.35;
    fly.progress = 0;
    fly.active = true;
  }

  function startTour() {
    state.tourActive = true;
    state.tourTimer = 0;
    btnAutoTour.classList.add('active');
    btnAutoTour.textContent = '⏹ Dừng Tour';
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.72;
    toggleAutoRotate.checked = true;
    focusTarget(TOUR_PLAYLIST[state.tourIndex]);
  }

  function stopTour() {
    if (!state.tourActive) return;
    state.tourActive = false;
    btnAutoTour.classList.remove('active');
    btnAutoTour.textContent = '🚀 Du hành Tour';
  }

  // ==========================================================================
  // TÌM KIẾM NHANH THIÊN THỂ KHOA HỌC
  // ==========================================================================
  function normalizeVN(str) {
    return (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function renderSearchResults(query) {
    const q = normalizeVN(query.trim());
    if (!q) {
      searchResults.classList.add('hidden');
      searchResults.innerHTML = '';
      return;
    }
    const matches = orderedCatalog
      .filter((item) => {
        const hay = normalizeVN(`${item.name} ${item.enName} ${item.category} ${item.paper || ''}`);
        return hay.includes(q);
      })
      .slice(0, 10);

    if (matches.length === 0) {
      searchResults.innerHTML = `<div style="padding:8px 10px; font-size:0.74rem; color:#9cb0d4;">Không tìm thấy thiên thể phù hợp.</div>`;
      searchResults.classList.remove('hidden');
      return;
    }

    searchResults.innerHTML = '';
    for (const item of matches) {
      const btn = document.createElement('button');
      btn.className = 'search-item';
      btn.innerHTML = `
        <span class="dock-dot" style="background:${item.dotColor}; box-shadow:0 0 7px ${item.dotColor};"></span>
        <span class="search-item-info">
          <span class="search-item-name">${item.name}</span>
          <span class="search-item-cat">${item.enName}</span>
        </span>`;
      btn.addEventListener('click', () => {
        stopTour();
        focusTarget(item.id);
        searchInput.value = '';
        searchResults.classList.add('hidden');
      });
      searchResults.appendChild(btn);
    }
    searchResults.classList.remove('hidden');
  }

  searchInput.addEventListener('input', () => renderSearchResults(searchInput.value));
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      searchInput.value = '';
      searchResults.classList.add('hidden');
      searchInput.blur();
    } else if (e.key === 'Enter') {
      const first = searchResults.querySelector('.search-item');
      if (first) first.click();
    }
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrap')) {
      searchResults.classList.add('hidden');
    }
  });

  // ==========================================================================
  // SỰ KIỆN GIAO DIỆN & PHÍM TẮT
  // ==========================================================================
  btnCollapsePanel.addEventListener('click', () => {
    const collapsed = controlPanel.classList.toggle('collapsed');
    btnCollapsePanel.textContent = collapsed ? '›' : '‹';
    btnCollapsePanel.title = collapsed ? 'Mở bảng điều khiển' : 'Thu gọn bảng điều khiển';
  });

  btnPlayPause.addEventListener('click', () => {
    state.isPlaying = !state.isPlaying;
    btnPlayPause.textContent = state.isPlaying ? '⏸ Tạm dừng' : '▶ Tiếp tục';
    onStateChange?.(state);
  });

  btnResetView.addEventListener('click', resetOverview);
  btnCosmicPanorama.addEventListener('click', () => {
    stopTour();
    focusTarget('galactic_overview');
  });
  btnAutoTour.addEventListener('click', () => {
    if (state.tourActive) stopTour();
    else startTour();
  });

  speedSlider.addEventListener('input', () => {
    state.timeScale = parseFloat(speedSlider.value);
    speedValue.textContent = `${state.timeScale.toFixed(1)}×`;
    onStateChange?.(state);
  });

  bloomSlider.addEventListener('input', () => {
    const val = parseFloat(bloomSlider.value);
    bloomValue.textContent = val.toFixed(2);
    if (bloomPass) bloomPass.strength = val;
  });

  toggleOrbits.addEventListener('change', () => solarSystem.setOrbitsVisible(toggleOrbits.checked));
  toggleLabels.addEventListener('change', () => {
    state.showLabels = toggleLabels.checked;
    labelsLayer.style.display = state.showLabels ? 'block' : 'none';
    constellationStarsLayer.style.display = state.showLabels ? 'block' : 'none';
  });
  toggleAsteroids.addEventListener('change', () => solarSystem.setAsteroidsVisible(toggleAsteroids.checked));
  toggleDeepSpace.addEventListener('change', () => {
    state.deepSpaceVisible = toggleDeepSpace.checked;
    deepSpace.setDeepSpaceVisible(state.deepSpaceVisible);
  });
  toggleHeliosphere.addEventListener('change', () =>
    deepSpace.setHeliosphereVisible(toggleHeliosphere.checked)
  );
  toggleConstellations?.addEventListener('change', () =>
    deepSpace.setConstellationLinesVisible(toggleConstellations.checked)
  );
  toggleJets.addEventListener('change', () => deepSpace.setJetsVisible(toggleJets.checked));
  toggleAutoRotate.addEventListener('change', () => {
    controls.autoRotate = toggleAutoRotate.checked;
    controls.autoRotateSpeed = 0.65;
  });
  toggleFilterLabels.addEventListener('change', () => {
    state.filterLabelsByTab = toggleFilterLabels.checked;
  });

  btnCloseInfo.addEventListener('click', () => infoPanel.classList.add('hidden'));
  btnUnlockCamera.addEventListener('click', () => {
    stopTour();
    state.trackingEntry = null;
    infoPanel.classList.add('hidden');
  });
  btnToggleZoom.addEventListener('click', () => {
    if (!state.selectedId) return;
    stopTour();
    focusTarget(state.selectedId, { closeMode: !state.isCloseZoom });
  });

  btnInfoPrev.addEventListener('click', () => stepCatalog(-1));
  btnInfoNext.addEventListener('click', () => stepCatalog(1));
  btnNavPrev.addEventListener('click', () => stepCatalog(-1));
  btnNavNext.addEventListener('click', () => stepCatalog(1));

  function toggleHUD() {
    const hidden = hud.classList.toggle('hud-hidden');
    btnShowHud.classList.toggle('hidden', !hidden);
  }
  btnShowHud.addEventListener('click', toggleHUD);

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.code === 'Space') {
      e.preventDefault();
      btnPlayPause.click();
    } else if (e.key === 'h' || e.key === 'H') {
      toggleHUD();
    } else if (e.key === 'r' || e.key === 'R') {
      resetOverview();
    } else if (e.key === 'g' || e.key === 'G') {
      stopTour();
      focusTarget('galactic_overview');
    } else if (e.key === 'ArrowRight') {
      stepCatalog(1);
    } else if (e.key === 'ArrowLeft') {
      stepCatalog(-1);
    } else if (e.key === '/') {
      e.preventDefault();
      controlPanel.classList.remove('collapsed');
      searchInput.focus();
    } else if (e.key >= '1' && e.key <= '9') {
      const idx = parseInt(e.key, 10) - 1;
      if (PLANETS_DATA[idx]) {
        stopTour();
        focusTarget(PLANETS_DATA[idx].id);
      }
    } else if (e.key === '0') {
      stopTour();
      focusTarget('sun');
    }
  });

  controls.addEventListener('start', () => {
    fly.active = false;
  });

  // ==========================================================================
  // RAYCASTER — NHẤP CHỌN & RÊ CHUỘT TRỰC TIẾP TRÊN MÀN HÌNH 3D
  // ==========================================================================
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };
  let lastHoverCheck = 0;

  window.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('pointermove', (e) => {
    if (e.target.tagName !== 'CANVAS') {
      hoverTooltip.classList.add('hidden');
      document.body.style.cursor = 'default';
      return;
    }
    const now = performance.now();
    if (now - lastHoverCheck < 55) return;
    lastHoverCheck = now;

    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const targets = state.deepSpaceVisible
      ? [...solarSystem.clickables, ...deepSpace.clickables]
      : solarSystem.clickables;
    const hits = raycaster.intersectObjects(targets, false);

    if (hits.length > 0 && hits[0].object.userData?.targetId) {
      const id = hits[0].object.userData.targetId;
      const entry = allEntries.get(id);
      if (entry) {
        document.body.style.cursor = 'pointer';
        tooltipName.textContent = entry.data.name;
        tooltipSub.textContent = `${entry.data.category} · Nhấp để bay tới`;
        hoverTooltip.style.left = `${e.clientX}px`;
        hoverTooltip.style.top = `${e.clientY}px`;
        hoverTooltip.classList.remove('hidden');
        return;
      }
    }
    document.body.style.cursor = 'default';
    hoverTooltip.classList.add('hidden');
  });

  window.addEventListener('pointerup', (e) => {
    if (e.target.tagName !== 'CANVAS') return;
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    if (dx * dx + dy * dy > 36) return;

    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const targets = state.deepSpaceVisible
      ? [...solarSystem.clickables, ...deepSpace.clickables]
      : solarSystem.clickables;
    const hits = raycaster.intersectObjects(targets, false);
    if (hits.length > 0 && hits[0].object.userData?.targetId) {
      stopTour();
      focusTarget(hits[0].object.userData.targetId);
    }
  });

  renderDockTabs();
  renderDockItems();
  updateTelemetry(null);

  // ==========================================================================
  // CẬP NHẬT MỖI KHUNG HÌNH: BAY CAMERA + BÁM THEO + DU HÀNH + NHÃN 3D THÔNG MINH
  // ==========================================================================
  function update(dt) {
    // Chế độ Du Hành Tự Động (8.5 giây mỗi điểm dừng sau khi bay tới)
    if (state.tourActive && !fly.active) {
      state.tourTimer += dt;
      if (state.tourTimer >= 8.0) {
        state.tourTimer = 0;
        state.tourIndex = (state.tourIndex + 1) % TOUR_PLAYLIST.length;
        focusTarget(TOUR_PLAYLIST[state.tourIndex]);
      }
    }

    if (fly.active) {
      fly.progress = Math.min(1, fly.progress + dt / fly.duration);
      const t =
        fly.progress < 0.5
          ? 4 * fly.progress * fly.progress * fly.progress
          : 1 - Math.pow(-2 * fly.progress + 2, 3) / 2;

      if (state.trackingEntry) {
        state.trackingEntry.focusObject.getWorldPosition(currTrackedPos);
        const delta = currTrackedPos.clone().sub(prevTrackedPos);
        fly.endTarget.add(delta);
        fly.endCamPos.add(delta);
        prevTrackedPos.copy(currTrackedPos);
      }

      camera.position.lerpVectors(fly.startCamPos, fly.endCamPos, t);
      if (fly.arcHeight > 0) {
        camera.position.y += Math.sin(t * Math.PI) * fly.arcHeight;
      }
      controls.target.lerpVectors(fly.startTarget, fly.endTarget, t);

      if (fly.progress >= 1) fly.active = false;
    } else if (state.trackingEntry) {
      state.trackingEntry.focusObject.getWorldPosition(currTrackedPos);
      const delta = currTrackedPos.clone().sub(prevTrackedPos);
      camera.position.add(delta);
      controls.target.add(delta);
      prevTrackedPos.copy(currTrackedPos);
    }

    // Cập nhật vị trí nhãn 3D thông minh (tránh rối mắt theo khoảng cách & bộ lọc mục)
    if (state.showLabels) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const camDistOrigin = camera.position.length();

      for (const [id, { el, entry, group }] of labelNodes.entries()) {
        // Ẩn nhãn vũ trụ sâu nếu người dùng tắt lớp Vũ trụ sâu
        if (entry.type === 'deepspace' && !state.deepSpaceVisible) {
          el.style.display = 'none';
          continue;
        }
        // Lọc nhãn theo tab đang mở nếu bật "Nhãn theo mục"
        if (state.filterLabelsByTab && group !== state.activeTab && id !== state.selectedId) {
          el.style.display = 'none';
          continue;
        }

        entry.focusObject.getWorldPosition(labelWorldPos);
        const distToCam = camera.position.distanceTo(labelWorldPos);

        // Khi đang ở rất xa Hệ Mặt Trời (>1400), chỉ giữ nhãn Mặt Trời cho gọn
        if (group === 'solar' && id !== 'sun' && id !== state.selectedId && camDistOrigin > 1350) {
          el.style.display = 'none';
          continue;
        }

        projVec.copy(labelWorldPos);
        const rOffset =
          entry.type === 'deepspace'
            ? entry.data.labelOffset || 95
            : (entry.data.radius || 2) * 1.45;
        projVec.y += rOffset;
        projVec.project(camera);

        if (projVec.z > 1 || projVec.x < -1.08 || projVec.x > 1.08 || projVec.y < -1.08 || projVec.y > 1.08) {
          el.style.display = 'none';
        } else {
          const sx = (projVec.x * 0.5 + 0.5) * w;
          const sy = (-projVec.y * 0.5 + 0.5) * h;
          el.style.display = 'block';
          el.style.left = `${sx}px`;
          el.style.top = `${sy}px`;

          // Làm dịu nhẹ độ mờ các nhãn vũ trụ sâu ở rất xa để giữ chiều sâu thị giác
          if (id === state.selectedId) {
            el.style.opacity = '1';
          } else if (entry.type === 'deepspace') {
            const op = group === state.activeTab ? 0.94 : Math.max(0.42, Math.min(0.92, 3400 / Math.max(distToCam, 600)));
            el.style.opacity = op.toFixed(2);
          } else {
            el.style.opacity = '0.94';
          }
        }
      }

      // Cập nhật nhãn tên từng ngôi sao & tinh vân riêng bên trong chòm sao đang chọn
      if (activeConstellationStarNodes.length > 0) {
        for (const node of activeConstellationStarNodes) {
          node.anchor.getWorldPosition(projVec);
          projVec.project(camera);
          if (projVec.z > 1 || projVec.x < -1.04 || projVec.x > 1.04 || projVec.y < -1.04 || projVec.y > 1.04) {
            node.el.style.display = 'none';
          } else {
            node.el.style.display = 'block';
            node.el.style.left = `${(projVec.x * 0.5 + 0.5) * w}px`;
            node.el.style.top = `${(-projVec.y * 0.5 + 0.5) * h}px`;
          }
        }
      }
    }
  }

  return {
    getEffectiveTimeScale() {
      return state.isPlaying ? state.timeScale : 0;
    },
    focusTarget,
    update,
  };
}
