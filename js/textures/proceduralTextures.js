import * as THREE from 'three';

// Bộ sinh số giả ngẫu nhiên có seed để mỗi hành tinh có địa hình ổn định và sắc nét
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 2D Value Noise có chu kỳ theo chiều ngang (seamless wrapping trên mặt cầu!)
function createPeriodicNoise(seed, gridW = 32, gridH = 16) {
  const rand = mulberry32(seed);
  const grid = new Float32Array(gridW * gridH);
  for (let i = 0; i < grid.length; i++) grid[i] = rand();

  function sample(u, v) {
    const x = (((u % 1) + 1) % 1) * gridW;
    const y = Math.max(0, Math.min(0.9999, v)) * (gridH - 1);
    const x0 = Math.floor(x) % gridW;
    const x1 = (x0 + 1) % gridW;
    const y0 = Math.floor(y);
    const y1 = Math.min(y0 + 1, gridH - 1);
    const sx = x - Math.floor(x);
    const sy = y - y0;
    const fx = sx * sx * (3 - 2 * sx);
    const fy = sy * sy * (3 - 2 * sy);

    const n00 = grid[y0 * gridW + x0];
    const n10 = grid[y0 * gridW + x1];
    const n01 = grid[y1 * gridW + x0];
    const n11 = grid[y1 * gridW + x1];
    const nx0 = n00 + (n10 - n00) * fx;
    const nx1 = n01 + (n11 - n01) * fx;
    return nx0 + (nx1 - nx0) * fy;
  }

  return function fbm(u, v, octaves = 5) {
    let val = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      val += sample(u * freq, v * freq) * amp;
      norm += amp;
      freq *= 2;
      amp *= 0.5;
    }
    return val / norm;
  };
}

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function drawCraters(ctx, w, h, count, seed, minR, maxR, brightRim = 0.25, darkPit = 0.35) {
  const rand = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = (0.08 + rand() * 0.84) * h;
    const r = minR + Math.pow(rand(), 2.2) * (maxR - minR);

    for (const dx of [-w, 0, w]) {
      const cx = x + dx;
      if (cx + r < 0 || cx - r > w) continue;

      const grad = ctx.createRadialGradient(cx, y, r * 0.1, cx, y, r);
      grad.addColorStop(0, `rgba(20, 18, 16, ${darkPit})`);
      grad.addColorStop(0.74, `rgba(30, 26, 22, ${darkPit * 0.55})`);
      grad.addColorStop(0.88, `rgba(245, 238, 226, ${brightRim})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ============================================================================
// 1. TRÁI ĐẤT (NGÀY + ĐÈN ĐÔ THỊ BAN ĐÊM + ĐẠI DƯƠNG PHẢN CHIẾU + MÂY)
// ============================================================================
export function createEarthTextures() {
  const w = 1024;
  const h = 512;
  const { canvas: dayC, ctx: dayCtx } = makeCanvas(w, h);
  const { canvas: nightC, ctx: nightCtx } = makeCanvas(w, h);
  const { canvas: specC, ctx: specCtx } = makeCanvas(w, h);
  const { canvas: cloudC, ctx: cloudCtx } = makeCanvas(w, h);

  const fbmContinent = createPeriodicNoise(101, 20, 10);
  const fbmDetail = createPeriodicNoise(202, 48, 24);
  const fbmMoisture = createPeriodicNoise(303, 18, 9);
  const fbmClouds = createPeriodicNoise(404, 28, 14);
  const fbmCities = createPeriodicNoise(505, 64, 32);

  const dayImg = dayCtx.createImageData(w, h);
  const nightImg = nightCtx.createImageData(w, h);
  const specImg = specCtx.createImageData(w, h);
  const cloudImg = cloudCtx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    const lat = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const idx = (y * w + x) * 4;

      const elev = fbmContinent(u, v, 5) * 0.78 + fbmDetail(u * 2, v * 2, 4) * 0.22;
      const moist = fbmMoisture(u, v, 4);
      const iceThreshold = 0.86 - elev * 0.1;

      let r = 0, g = 0, b = 0;
      let spec = 0;
      let nr = 0, ng = 0, nb = 0;

      if (lat > iceThreshold) {
        r = 232; g = 242; b = 250;
        spec = 40;
      } else if (elev < 0.51) {
        const depth = elev / 0.51;
        r = Math.floor(8 + depth * 22);
        g = Math.floor(32 + depth * 68);
        b = Math.floor(86 + depth * 96);
        if (elev > 0.485) {
          r += 16; g += 44; b += 34;
        }
        spec = 235;
      } else {
        const hLand = (elev - 0.51) / 0.49;
        const desertMask = Math.max(0, 1 - Math.abs(lat - 0.34) * 3.4) * (1 - moist);

        if (hLand > 0.62) {
          r = 212; g = 216; b = 222;
        } else if (hLand > 0.44) {
          r = 112; g = 104; b = 94;
        } else if (desertMask > 0.36) {
          r = Math.floor(194 + hLand * 35);
          g = Math.floor(164 + hLand * 28);
          b = Math.floor(108 + hLand * 22);
        } else {
          r = Math.floor(34 + moist * 28 + hLand * 42);
          g = Math.floor(92 + moist * 52 + hLand * 32);
          b = Math.floor(38 + moist * 20);
        }

        if (hLand < 0.32 && lat < 0.68) {
          const cNoise = fbmCities(u * 2.5, v * 2.5, 4);
          const coastal = hLand < 0.14 ? 0.12 : 0.0;
          const city = Math.max(0, cNoise + coastal - 0.68) * 3.6;
          if (city > 0.04) {
            const glow = Math.min(1, city * city * 1.8);
            nr = Math.floor(255 * glow);
            ng = Math.floor(205 * glow);
            nb = Math.floor(110 * glow);
          }
        }
      }

      dayImg.data[idx] = r; dayImg.data[idx + 1] = g; dayImg.data[idx + 2] = b; dayImg.data[idx + 3] = 255;
      nightImg.data[idx] = nr; nightImg.data[idx + 1] = ng; nightImg.data[idx + 2] = nb; nightImg.data[idx + 3] = 255;
      specImg.data[idx] = specImg.data[idx + 1] = specImg.data[idx + 2] = spec; specImg.data[idx + 3] = 255;

      const swirlU = u + Math.sin(v * Math.PI * 6) * 0.035;
      const cl = fbmClouds(swirlU, v, 5);
      const clAlpha = Math.max(0, Math.min(255, Math.floor((cl - 0.5) * 620)));
      cloudImg.data[idx] = 248; cloudImg.data[idx + 1] = 251; cloudImg.data[idx + 2] = 255; cloudImg.data[idx + 3] = clAlpha;
    }
  }

  dayCtx.putImageData(dayImg, 0, 0);
  nightCtx.putImageData(nightImg, 0, 0);
  specCtx.putImageData(specImg, 0, 0);
  cloudCtx.putImageData(cloudImg, 0, 0);

  return {
    dayMap: finalizeTexture(dayC, true),
    nightMap: finalizeTexture(nightC, true),
    specularMap: finalizeTexture(specC, false),
    cloudMap: finalizeTexture(cloudC, true),
  };
}

// ============================================================================
// 2. HÀNH TINH HỆ MẶT TRỜI (BAO GỒM CERES & ERIS)
// ============================================================================
export function createPlanetMaterialMaps(planetId) {
  const smallBodies = ['ceres', 'eris', 'vesta', 'haumea', 'makemake', 'sedna'];
  const w = smallBodies.includes(planetId) ? 512 : 1024;
  const h = w / 2;
  const { canvas, ctx } = makeCanvas(w, h);
  const { canvas: bumpCanvas, ctx: bumpCtx } = makeCanvas(w, h);

  if (planetId === 'mercury') {
    const fbm = createPeriodicNoise(11, 32, 16);
    const img = ctx.createImageData(w, h);
    const bImg = bumpCtx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = fbm(x / w, y / h, 5);
        const idx = (y * w + x) * 4;
        const base = Math.floor(95 + n * 90);
        img.data[idx] = base + 8; img.data[idx + 1] = base + 2; img.data[idx + 2] = base - 5; img.data[idx + 3] = 255;
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = base; bImg.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    bumpCtx.putImageData(bImg, 0, 0);
    drawCraters(ctx, w, h, 260, 12, 3, 28, 0.25, 0.42);
    drawCraters(bumpCtx, w, h, 260, 12, 3, 28, 0.45, 0.65);
    return { map: finalizeTexture(canvas), bumpMap: finalizeTexture(bumpCanvas, false), bumpScale: 0.08 };
  }

  if (planetId === 'venus') {
    const fbm = createPeriodicNoise(22, 24, 12);
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const swirl = fbm(u + Math.sin(v * 9) * 0.06, v * 1.4, 5);
        const band = Math.sin(v * Math.PI * 10 + swirl * 5.0) * 0.5 + 0.5;
        const idx = (y * w + x) * 4;
        img.data[idx] = Math.floor(195 + band * 52);
        img.data[idx + 1] = Math.floor(148 + band * 58);
        img.data[idx + 2] = Math.floor(82 + swirl * 44);
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    const { canvas: cC, ctx: cCtx } = makeCanvas(w, h);
    const cImg = cCtx.createImageData(w, h);
    const fbm2 = createPeriodicNoise(23, 24, 12);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const n = fbm2(u * 1.5, v * 2.2, 4);
        const idx = (y * w + x) * 4;
        cImg.data[idx] = 255; cImg.data[idx + 1] = 232; cImg.data[idx + 2] = 178;
        cImg.data[idx + 3] = Math.floor(Math.max(0, (n - 0.36) * 280));
      }
    }
    cCtx.putImageData(cImg, 0, 0);
    return { map: finalizeTexture(canvas), cloudMap: finalizeTexture(cC) };
  }

  if (planetId === 'mars') {
    const fbm = createPeriodicNoise(44, 28, 14);
    const fbmDark = createPeriodicNoise(45, 16, 8);
    const img = ctx.createImageData(w, h);
    const bImg = bumpCtx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      const lat = Math.abs(v - 0.5) * 2;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const n = fbm(u, v, 5);
        const basalt = fbmDark(u, v, 4);
        const idx = (y * w + x) * 4;
        const canyon = Math.exp(-Math.pow((v - 0.53) * 26, 2)) * Math.exp(-Math.pow((u - 0.45) * 8, 2));

        if (lat > 0.91 - n * 0.05) {
          img.data[idx] = 238; img.data[idx + 1] = 232; img.data[idx + 2] = 226;
        } else {
          const shade = (0.62 + n * 0.55) * (1 - basalt * 0.34) * (1 - canyon * 0.5);
          img.data[idx] = Math.min(255, Math.floor(210 * shade));
          img.data[idx + 1] = Math.min(255, Math.floor(104 * shade));
          img.data[idx + 2] = Math.min(255, Math.floor(66 * shade));
        }
        img.data[idx + 3] = 255;

        const bVal = Math.max(0, Math.min(255, Math.floor((n - canyon * 0.45) * 255)));
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bVal; bImg.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    bumpCtx.putImageData(bImg, 0, 0);
    drawCraters(ctx, w, h, 140, 46, 3, 22, 0.16, 0.28);
    drawCraters(bumpCtx, w, h, 140, 46, 3, 22, 0.38, 0.55);
    return { map: finalizeTexture(canvas), bumpMap: finalizeTexture(bumpCanvas, false), bumpScale: 0.09 };
  }

  if (planetId === 'ceres') {
    const fbm = createPeriodicNoise(141, 28, 14);
    const img = ctx.createImageData(w, h);
    const bImg = bumpCtx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const n = fbm(u, v, 5);
        const idx = (y * w + x) * 4;
        const base = Math.floor(72 + n * 65);
        // Đốm muối sáng đặc trưng Cerealia Facula tại hố Occator
        const occator = Math.exp(-Math.pow((u - 0.56) * 42, 2) - Math.pow((v - 0.39) * 28, 2));
        const salt = Math.floor(occator * 190);
        img.data[idx] = Math.min(255, base + salt);
        img.data[idx + 1] = Math.min(255, base + 2 + salt);
        img.data[idx + 2] = Math.min(255, base + 8 + salt);
        img.data[idx + 3] = 255;
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = base; bImg.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    bumpCtx.putImageData(bImg, 0, 0);
    drawCraters(ctx, w, h, 140, 142, 2, 16, 0.22, 0.42);
    drawCraters(bumpCtx, w, h, 140, 142, 2, 16, 0.45, 0.6);
    return { map: finalizeTexture(canvas), bumpMap: finalizeTexture(bumpCanvas, false), bumpScale: 0.08 };
  }

  if (planetId === 'eris') {
    const fbm = createPeriodicNoise(151, 24, 12);
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const n = fbm(u, v, 4);
        const idx = (y * w + x) * 4;
        img.data[idx] = Math.floor(204 + n * 44);
        img.data[idx + 1] = Math.floor(214 + n * 38);
        img.data[idx + 2] = Math.floor(228 + n * 26);
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    drawCraters(ctx, w, h, 55, 152, 2, 14, 0.2, 0.16);
    return { map: finalizeTexture(canvas) };
  }

  if (planetId === 'vesta') {
    const fbm = createPeriodicNoise(161, 28, 14);
    const img = ctx.createImageData(w, h);
    const bImg = bumpCtx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const n = fbm(u, v, 5);
        const idx = (y * w + x) * 4;
        // Rãnh xích đạo Divalia Fossae + bồn địa cực nam Rheasilvia
        const trough = Math.exp(-Math.pow((v - 0.56) * 28, 2)) * 0.22;
        const southBasin = v > 0.78 ? (v - 0.78) * 1.4 : 0;
        const base = Math.max(40, Math.floor((112 + n * 76) * (1 - trough) - southBasin * 30));
        img.data[idx] = base + 10; img.data[idx + 1] = base + 4; img.data[idx + 2] = base - 4; img.data[idx + 3] = 255;
        bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = base; bImg.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    bumpCtx.putImageData(bImg, 0, 0);
    drawCraters(ctx, w, h, 165, 162, 2, 18, 0.24, 0.42);
    drawCraters(bumpCtx, w, h, 165, 162, 2, 18, 0.45, 0.65);
    return { map: finalizeTexture(canvas), bumpMap: finalizeTexture(bumpCanvas, false), bumpScale: 0.1 };
  }

  if (planetId === 'haumea') {
    const fbm = createPeriodicNoise(171, 24, 12);
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const n = fbm(u, v, 4);
        const idx = (y * w + x) * 4;
        // Băng tinh khiết trắng sáng + đốm đỏ sẫm đặc trưng trên một bán cầu
        const spot = Math.exp(-Math.pow((u - 0.42) * 9, 2) - Math.pow((v - 0.46) * 8, 2));
        const r = (212 + n * 38) * (1 - spot * 0.28) + 158 * spot * 0.28;
        const g = (218 + n * 34) * (1 - spot * 0.58) + 64 * spot * 0.58;
        const b = (228 + n * 26) * (1 - spot * 0.68) + 52 * spot * 0.68;
        img.data[idx] = Math.floor(r); img.data[idx + 1] = Math.floor(g); img.data[idx + 2] = Math.floor(b); img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    drawCraters(ctx, w, h, 45, 172, 2, 12, 0.18, 0.18);
    return { map: finalizeTexture(canvas) };
  }

  if (planetId === 'makemake') {
    const fbm = createPeriodicNoise(181, 24, 12);
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const n = fbm(u, v, 5);
        const idx = (y * w + x) * 4;
        img.data[idx] = Math.floor(178 + n * 62);
        img.data[idx + 1] = Math.floor(114 + n * 54);
        img.data[idx + 2] = Math.floor(88 + n * 44);
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    drawCraters(ctx, w, h, 65, 182, 2, 14, 0.16, 0.24);
    return { map: finalizeTexture(canvas) };
  }

  if (planetId === 'sedna') {
    const fbm = createPeriodicNoise(191, 24, 12);
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const n = fbm(u, v, 5);
        const idx = (y * w + x) * 4;
        // Sắc đỏ thẫm tholin đặc trưng của Sedna
        img.data[idx] = Math.floor(168 + n * 66);
        img.data[idx + 1] = Math.floor(48 + n * 42);
        img.data[idx + 2] = Math.floor(38 + n * 32);
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    drawCraters(ctx, w, h, 50, 192, 2, 12, 0.15, 0.26);
    return { map: finalizeTexture(canvas) };
  }

  if (planetId === 'jupiter') {
    const fbm = createPeriodicNoise(55, 32, 16);
    const fbmFine = createPeriodicNoise(56, 64, 32);
    const img = ctx.createImageData(w, h);

    const palette = [
      [226, 210, 186],
      [188, 126, 86],
      [238, 226, 204],
      [162, 92, 58],
      [216, 178, 136],
      [130, 118, 114],
      [232, 214, 184],
      [178, 108, 72],
    ];

    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const turb = (fbm(u * 2.2, v * 4.5, 5) - 0.5) * 0.055;
        const fine = (fbmFine(u * 4.0, v * 8.0, 4) - 0.5) * 0.022;
        const bandCoord = ((v + turb + fine) * 14.0 + 100) % palette.length;
        const i0 = Math.floor(bandCoord) % palette.length;
        const i1 = (i0 + 1) % palette.length;
        const f = bandCoord - Math.floor(bandCoord);

        let r = palette[i0][0] + (palette[i1][0] - palette[i0][0]) * f;
        let g = palette[i0][1] + (palette[i1][1] - palette[i0][1]) * f;
        let b = palette[i0][2] + (palette[i1][2] - palette[i0][2]) * f;

        const polar = Math.pow(Math.abs(v - 0.5) * 2, 3.2);
        r = r * (1 - polar * 0.42) + 84 * polar * 0.42;
        g = g * (1 - polar * 0.36) + 96 * polar * 0.36;
        b = b * (1 - polar * 0.28) + 122 * polar * 0.28;

        const du = (u - 0.62) * 11.5;
        const dv = (v - 0.63) * 18.5;
        const rSpot = Math.sqrt(du * du + dv * dv);
        if (rSpot < 1.35) {
          const swirlAngle = Math.atan2(dv, du) + (1.35 - rSpot) * 3.8;
          const swirlTex = Math.sin(swirlAngle * 3.0 + rSpot * 9.0) * 0.5 + 0.5;
          const blend = Math.max(0, 1 - Math.pow(rSpot / 1.15, 2.2));
          r = r * (1 - blend) + (212 + swirlTex * 28) * blend;
          g = g * (1 - blend) + (74 + swirlTex * 36) * blend;
          b = b * (1 - blend) + (42 + swirlTex * 22) * blend;
        }

        const idx = (y * w + x) * 4;
        img.data[idx] = Math.max(0, Math.min(255, Math.floor(r)));
        img.data[idx + 1] = Math.max(0, Math.min(255, Math.floor(g)));
        img.data[idx + 2] = Math.max(0, Math.min(255, Math.floor(b)));
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return { map: finalizeTexture(canvas) };
  }

  if (planetId === 'saturn') {
    const fbm = createPeriodicNoise(66, 24, 12);
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const turb = (fbm(u * 2, v * 5, 4) - 0.5) * 0.02;
        const b1 = Math.sin((v + turb) * Math.PI * 16) * 0.5 + 0.5;
        const b2 = Math.sin((v + turb) * Math.PI * 42) * 0.5 + 0.5;
        const polar = Math.pow(Math.abs(v - 0.5) * 2, 3.6);

        let r = 216 + b1 * 26 - b2 * 14;
        let g = 192 + b1 * 24 - b2 * 15;
        let b = 142 + b1 * 22 - b2 * 12;

        r = r * (1 - polar * 0.45) + 98 * polar * 0.45;
        g = g * (1 - polar * 0.35) + 122 * polar * 0.35;
        b = b * (1 - polar * 0.25) + 132 * polar * 0.25;

        const idx = (y * w + x) * 4;
        img.data[idx] = Math.floor(r); img.data[idx + 1] = Math.floor(g); img.data[idx + 2] = Math.floor(b); img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return { map: finalizeTexture(canvas) };
  }

  if (planetId === 'uranus') {
    const fbm = createPeriodicNoise(77, 20, 10);
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const n = fbm(u, v * 3, 4);
        const band = Math.sin(v * Math.PI * 12 + n * 1.2) * 0.5 + 0.5;
        const idx = (y * w + x) * 4;
        img.data[idx] = Math.floor(132 + band * 34);
        img.data[idx + 1] = Math.floor(218 + band * 26);
        img.data[idx + 2] = Math.floor(230 + band * 20);
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return { map: finalizeTexture(canvas) };
  }

  if (planetId === 'neptune') {
    const fbm = createPeriodicNoise(88, 28, 14);
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const turb = (fbm(u * 2, v * 4, 5) - 0.5) * 0.04;
        const band = Math.sin((v + turb) * Math.PI * 14) * 0.5 + 0.5;
        const streak = Math.max(0, fbm(u * 4, v * 12, 4) - 0.68) * 3.2;

        let r = 34 + band * 26 + streak * 155;
        let g = 74 + band * 52 + streak * 165;
        let b = 188 + band * 58 + streak * 65;

        const du = (u - 0.35) * 12;
        const dv = (v - 0.58) * 20;
        const dSpot = Math.sqrt(du * du + dv * dv);
        if (dSpot < 1.1) {
          const blend = 1 - dSpot / 1.1;
          r *= 1 - blend * 0.55; g *= 1 - blend * 0.52; b *= 1 - blend * 0.38;
        }

        const idx = (y * w + x) * 4;
        img.data[idx] = Math.min(255, Math.floor(r));
        img.data[idx + 1] = Math.min(255, Math.floor(g));
        img.data[idx + 2] = Math.min(255, Math.floor(b));
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return { map: finalizeTexture(canvas) };
  }

  // Pluto (mặc định)
  const fbm = createPeriodicNoise(99, 24, 12);
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const n = fbm(u, v, 5);
      let r = 138 + n * 70;
      let g = 104 + n * 64;
      let b = 88 + n * 58;

      const hx = (u - 0.52) * 7.5;
      const hy = (v - 0.52) * 8.5;
      const heart = Math.pow(hx * hx + hy * hy - 0.85, 3) - hx * hx * Math.pow(-hy, 3);
      if (heart < 0.0) {
        r = 228; g = 218; b = 205;
      }

      const idx = (y * w + x) * 4;
      img.data[idx] = Math.floor(r); img.data[idx + 1] = Math.floor(g); img.data[idx + 2] = Math.floor(b); img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  drawCraters(ctx, w, h, 90, 100, 3, 18, 0.15, 0.25);
  return { map: finalizeTexture(canvas) };
}

// ============================================================================
// 3. NGOẠI HÀNH TINH KHOA HỌC (KEPLER-186F, TRAPPIST-1E, HD 189733B, J1407B, PROXIMA B)
// ============================================================================
export function createExoplanetMaps(exoId) {
  const w = 512;
  const h = 256;
  const { canvas, ctx } = makeCanvas(w, h);
  const img = ctx.createImageData(w, h);

  if (exoId === 'kepler_186f') {
    const fbm = createPeriodicNoise(311, 20, 10);
    const fbmCloud = createPeriodicNoise(312, 24, 12);
    const { canvas: cC, ctx: cCtx } = makeCanvas(w, h);
    const cImg = cCtx.createImageData(w, h);

    for (let y = 0; y < h; y++) {
      const v = y / h;
      const lat = Math.abs(v - 0.5) * 2;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const idx = (y * w + x) * 4;
        const elev = fbm(u, v, 5);
        let r, g, b;
        if (lat > 0.82 - elev * 0.12) {
          r = 235; g = 225; b = 228;
        } else if (elev < 0.49) {
          // Đại dương xanh thẫm pha lục bảo dưới ánh sao lùn đỏ
          const d = elev / 0.49;
          r = Math.floor(14 + d * 28);
          g = Math.floor(42 + d * 64);
          b = Math.floor(78 + d * 88);
        } else {
          // Lục địa thảm thực vật quang hợp đỏ tía – hổ phách
          const hl = (elev - 0.49) / 0.51;
          r = Math.floor(146 + hl * 88);
          g = Math.floor(54 + hl * 42);
          b = Math.floor(52 + hl * 36);
        }
        img.data[idx] = r; img.data[idx + 1] = g; img.data[idx + 2] = b; img.data[idx + 3] = 255;

        const cl = fbmCloud(u + Math.sin(v * 14) * 0.04, v, 4);
        cImg.data[idx] = 255; cImg.data[idx + 1] = 235; cImg.data[idx + 2] = 225;
        cImg.data[idx + 3] = Math.max(0, Math.min(255, Math.floor((cl - 0.52) * 560)));
      }
    }
    ctx.putImageData(img, 0, 0);
    cCtx.putImageData(cImg, 0, 0);
    return { map: finalizeTexture(canvas), cloudMap: finalizeTexture(cC) };
  }

  if (exoId === 'trappist_1e') {
    const fbm = createPeriodicNoise(321, 22, 11);
    const fbmCloud = createPeriodicNoise(322, 24, 12);
    const { canvas: cC, ctx: cCtx } = makeCanvas(w, h);
    const cImg = cCtx.createImageData(w, h);

    for (let y = 0; y < h; y++) {
      const v = y / h;
      const lat = Math.abs(v - 0.5) * 2;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const idx = (y * w + x) * 4;
        const elev = fbm(u, v, 5);
        let r, g, b;
        if (lat > 0.8 - elev * 0.1) {
          r = 228; g = 242; b = 252;
        } else if (elev < 0.55) {
          const d = elev / 0.55;
          r = Math.floor(12 + d * 24);
          g = Math.floor(64 + d * 88);
          b = Math.floor(118 + d * 106);
        } else {
          const hl = (elev - 0.55) / 0.45;
          r = Math.floor(62 + hl * 88);
          g = Math.floor(118 + hl * 58);
          b = Math.floor(72 + hl * 36);
        }
        img.data[idx] = r; img.data[idx + 1] = g; img.data[idx + 2] = b; img.data[idx + 3] = 255;

        const cl = fbmCloud(u, v, 4);
        cImg.data[idx] = 242; cImg.data[idx + 1] = 250; cImg.data[idx + 2] = 255;
        cImg.data[idx + 3] = Math.max(0, Math.min(255, Math.floor((cl - 0.5) * 580)));
      }
    }
    ctx.putImageData(img, 0, 0);
    cCtx.putImageData(cImg, 0, 0);
    return { map: finalizeTexture(canvas), cloudMap: finalizeTexture(cC) };
  }

  if (exoId === 'hd_189733b') {
    const fbm = createPeriodicNoise(331, 32, 16);
    const fbmStreak = createPeriodicNoise(332, 48, 24);
    const { canvas: cC, ctx: cCtx } = makeCanvas(w, h);
    const cImg = cCtx.createImageData(w, h);

    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const idx = (y * w + x) * 4;
        const turb = (fbm(u * 2.5, v * 5, 5) - 0.5) * 0.07;
        const band = Math.sin((v + turb) * Math.PI * 16) * 0.5 + 0.5;
        const storm = Math.max(0, fbmStreak(u * 4, v * 10, 4) - 0.62) * 2.6;

        img.data[idx] = Math.min(255, Math.floor(18 + band * 34 + storm * 145));
        img.data[idx + 1] = Math.min(255, Math.floor(72 + band * 76 + storm * 145));
        img.data[idx + 2] = Math.min(255, Math.floor(182 + band * 68 + storm * 60));
        img.data[idx + 3] = 255;

        cImg.data[idx] = 175; cImg.data[idx + 1] = 226; cImg.data[idx + 2] = 255;
        cImg.data[idx + 3] = Math.min(255, Math.floor(storm * 150));
      }
    }
    ctx.putImageData(img, 0, 0);
    cCtx.putImageData(cImg, 0, 0);
    return { map: finalizeTexture(canvas), cloudMap: finalizeTexture(cC) };
  }

  if (exoId === 'j1407b') {
    const fbm = createPeriodicNoise(341, 28, 14);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const idx = (y * w + x) * 4;
        const turb = (fbm(u * 2, v * 5, 4) - 0.5) * 0.04;
        const b1 = Math.sin((v + turb) * Math.PI * 18) * 0.5 + 0.5;
        const b2 = Math.sin((v + turb) * Math.PI * 36) * 0.5 + 0.5;
        img.data[idx] = Math.floor(165 + b1 * 72 - b2 * 22);
        img.data[idx + 1] = Math.floor(104 + b1 * 68 - b2 * 18);
        img.data[idx + 2] = Math.floor(62 + b1 * 48 - b2 * 12);
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return { map: finalizeTexture(canvas) };
  }

  if (exoId === 'k2_18b') {
    const fbm = createPeriodicNoise(361, 24, 12);
    const fbmC1 = createPeriodicNoise(362, 28, 14);
    const fbmC2 = createPeriodicNoise(363, 36, 18);
    const { canvas: cC1, ctx: cCtx1 } = makeCanvas(w, h);
    const { canvas: cC2, ctx: cCtx2 } = makeCanvas(w, h);
    const cImg1 = cCtx1.createImageData(w, h);
    const cImg2 = cCtx2.createImageData(w, h);

    for (let y = 0; y < h; y++) {
      const v = y / h;
      const lat = Math.abs(v - 0.5) * 2;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const idx = (y * w + x) * 4;
        const n = fbm(u, v, 5);
        const band = Math.sin(v * Math.PI * 10 + n * 2.4) * 0.5 + 0.5;
        // Đại dương Hycean toàn cầu xanh ngọc–lam thẫm
        img.data[idx] = Math.floor(10 + band * 26 + lat * 24);
        img.data[idx + 1] = Math.floor(82 + band * 76 + n * 34);
        img.data[idx + 2] = Math.floor(148 + band * 78 + n * 24);
        img.data[idx + 3] = 255;

        const cl1 = fbmC1(u + Math.sin(v * 12) * 0.05, v, 4);
        cImg1.data[idx] = 225; cImg1.data[idx + 1] = 248; cImg1.data[idx + 2] = 255;
        cImg1.data[idx + 3] = Math.max(0, Math.min(255, Math.floor((cl1 - 0.5) * 520)));

        const cl2 = fbmC2(u * 1.5 - Math.cos(v * 14) * 0.04, v, 4);
        cImg2.data[idx] = 170; cImg2.data[idx + 1] = 235; cImg2.data[idx + 2] = 255;
        cImg2.data[idx + 3] = Math.max(0, Math.min(255, Math.floor((cl2 - 0.56) * 440)));
      }
    }
    ctx.putImageData(img, 0, 0);
    cCtx1.putImageData(cImg1, 0, 0);
    cCtx2.putImageData(cImg2, 0, 0);
    return {
      map: finalizeTexture(canvas),
      cloudMap: finalizeTexture(cC1),
      cloudMap2: finalizeTexture(cC2),
    };
  }

  if (exoId === 'wasp_12b') {
    const fbm = createPeriodicNoise(371, 28, 14);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const idx = (y * w + x) * 4;
        const n = fbm(u * 2, v * 4, 5);
        const hotBand = Math.exp(-Math.pow((v - 0.5) * 3.8, 2));
        // Khí quyển hấp thụ 94% ánh sáng màu than đen với rãnh nhiệt đỏ tím rực cháy
        img.data[idx] = Math.min(255, Math.floor(32 + n * 48 + hotBand * n * 165));
        img.data[idx + 1] = Math.min(255, Math.floor(14 + n * 24 + hotBand * n * 52));
        img.data[idx + 2] = Math.min(255, Math.floor(24 + n * 32 + hotBand * n * 78));
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return { map: finalizeTexture(canvas) };
  }

  if (exoId === 'kelt_9b') {
    const fbm = createPeriodicNoise(381, 32, 16);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const idx = (y * w + x) * 4;
        const turb = (fbm(u * 2.5, v * 5, 5) - 0.5) * 0.08;
        const band = Math.sin((v + turb) * Math.PI * 12) * 0.5 + 0.5;
        // Bề mặt siêu nóng 4.600 K hơi sắt–titan xanh lam tím phát sáng
        img.data[idx] = Math.min(255, Math.floor(155 + band * 95));
        img.data[idx + 1] = Math.min(255, Math.floor(135 + band * 105));
        img.data[idx + 2] = Math.min(255, Math.floor(215 + band * 40));
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return { map: finalizeTexture(canvas) };
  }

  // Proxima Centauri b — Thế giới "Nhãn cầu" (Eyeball World)
  const fbm = createPeriodicNoise(351, 22, 11);
  const fbmCloud = createPeriodicNoise(352, 24, 12);
  const { canvas: cC, ctx: cCtx } = makeCanvas(w, h);
  const cImg = cCtx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    const phi = (v - 0.5) * Math.PI;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const theta = (u - 0.5) * Math.PI * 2;
      // Khoảng cách góc tới tâm bán cầu ngày (sub-stellar point u=0.5, v=0.5)
      const cosSub = Math.cos(phi) * Math.cos(theta);
      const n = fbm(u, v, 5);
      const idx = (y * w + x) * 4;

      let r, g, b;
      if (cosSub + (n - 0.5) * 0.25 > 0.34) {
        // Đại dương lỏng và đảo ấm ở trung tâm bán cầu ngày
        if (n < 0.54) {
          r = Math.floor(18 + n * 40);
          g = Math.floor(96 + n * 86);
          b = Math.floor(156 + n * 82);
        } else {
          r = Math.floor(98 + n * 64);
          g = Math.floor(132 + n * 52);
          b = Math.floor(72 + n * 35);
        }
      } else if (cosSub + (n - 0.5) * 0.22 > -0.05) {
        // Vành đai chạng vạng ôn hòa (Terminator Ring)
        r = Math.floor(110 + n * 58);
        g = Math.floor(148 + n * 48);
        b = Math.floor(138 + n * 42);
      } else {
        // Bán cầu đêm đóng băng hoàn toàn màu xanh băng sáng
        r = Math.floor(196 + n * 48);
        g = Math.floor(218 + n * 34);
        b = Math.floor(238 + n * 16);
      }

      img.data[idx] = r; img.data[idx + 1] = g; img.data[idx + 2] = b; img.data[idx + 3] = 255;

      const cl = fbmCloud(u, v, 4);
      const dayCloudBoost = Math.max(0, cosSub) * 0.14;
      cImg.data[idx] = 242; cImg.data[idx + 1] = 248; cImg.data[idx + 2] = 255;
      cImg.data[idx + 3] = Math.max(0, Math.min(255, Math.floor((cl + dayCloudBoost - 0.5) * 520)));
    }
  }
  ctx.putImageData(img, 0, 0);
  cCtx.putImageData(cImg, 0, 0);
  return { map: finalizeTexture(canvas), cloudMap: finalizeTexture(cC) };
}

// ============================================================================
// 4. VỆ TINH TỰ NHIÊN & SPRITE TINH VÂN
// ============================================================================
export function createMoonTexture(type) {
  const w = 512;
  const h = 256;
  const { canvas, ctx } = makeCanvas(w, h);
  const seeds = { moon: 201, io: 202, europa: 203, ganymede: 204, callisto: 205, titan: 206, triton: 207, rock: 208 };
  const fbm = createPeriodicNoise(seeds[type] || 209, 24, 12);
  const img = ctx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const n = fbm(u, v, 4);
      const idx = (y * w + x) * 4;
      let r = 165, g = 165, b = 168;

      if (type === 'io') {
        r = 225 + n * 30; g = 185 + n * 55; b = 62 + n * 48;
      } else if (type === 'europa') {
        const crack = Math.abs(Math.sin((u * 14 + n * 4) * Math.PI) * Math.cos((v * 10 - n * 3) * Math.PI));
        const isLine = crack < 0.08 ? 1 : 0;
        r = isLine ? 168 : 210 + n * 35;
        g = isLine ? 115 : 216 + n * 32;
        b = isLine ? 98 : 226 + n * 24;
      } else if (type === 'titan') {
        r = 220 + n * 25; g = 164 + n * 28; b = 82 + n * 22;
      } else if (type === 'triton') {
        r = 188 + n * 42; g = 176 + n * 38; b = 192 + n * 36;
      } else if (type === 'callisto' || type === 'rock') {
        r = 88 + n * 58; g = 82 + n * 54; b = 78 + n * 50;
      } else if (type === 'ganymede') {
        r = 140 + n * 65; g = 132 + n * 60; b = 122 + n * 55;
      } else {
        const base = n < 0.46 ? 95 + n * 90 : 148 + n * 75;
        r = base; g = base; b = base + 3;
      }

      img.data[idx] = Math.min(255, Math.floor(r));
      img.data[idx + 1] = Math.min(255, Math.floor(g));
      img.data[idx + 2] = Math.min(255, Math.floor(b));
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  if (type !== 'titan' && type !== 'europa') {
    drawCraters(ctx, w, h, 85, (seeds[type] || 210) + 50, 2, 16, 0.22, 0.35);
  }
  return finalizeTexture(canvas);
}

export function createNebulaSpriteTexture(innerColor, midColor, outerColor, seed = 777) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;
  const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, cx);
  grad.addColorStop(0.0, innerColor);
  grad.addColorStop(0.35, midColor);
  grad.addColorStop(0.72, outerColor);
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const rand = mulberry32(seed);
  for (let i = 0; i < 14; i++) {
    const a = rand() * Math.PI * 2;
    const dist = rand() * size * 0.26;
    const r = size * (0.12 + rand() * 0.18);
    const x = cx + Math.cos(a) * dist;
    const y = cy + Math.sin(a) * dist;
    const g2 = ctx.createRadialGradient(x, y, 2, x, y, r);
    g2.addColorStop(0, midColor);
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(canvas);
}
