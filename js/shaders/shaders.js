// ============================================================================
// CUSTOM GLSL SHADERS — MẶT TRỜI, CÁC NGÔI SAO ĐA PHỔ, KHÍ QUYỂN, TRÁI ĐẤT ĐÊM,
// HÀNH TINH DUNG NHAM, VÀNH ĐAI, SAO LẤP LÁNH, ĐĨA BỒI TỤ HỐ ĐEN & TIA JET
// ============================================================================

const SIMPLEX_NOISE_GLSL = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm(vec3 p) {
  float val = 0.0;
  float amp = 0.52;
  float freq = 1.0;
  for (int i = 0; i < 5; i++) {
    val += amp * snoise(p * freq);
    freq *= 2.06;
    amp *= 0.48;
  }
  return val;
}
`;

// 1. MẶT TRỜI — PLASMA ĐỐI LƯU & VẾT ĐEN
export const sunVertexShader = /* glsl */ `
varying vec3 vNormal;
varying vec3 vLocalPos;
varying vec3 vWorldPos;
varying vec3 vViewDir;

void main() {
  vLocalPos = normalize(position);
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - worldPos.xyz);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const sunFragmentShader = /* glsl */ `
uniform float uTime;
varying vec3 vNormal;
varying vec3 vLocalPos;
varying vec3 vWorldPos;
varying vec3 vViewDir;

${SIMPLEX_NOISE_GLSL}

void main() {
  vec3 p = vLocalPos * 3.4;
  float t = uTime * 0.14;

  vec3 warp = vec3(
    fbm(p + vec3(t, 0.0, -t * 0.6)),
    fbm(p + vec3(-t * 0.7, t * 0.9, 1.7)),
    fbm(p + vec3(2.3, -t * 0.5, t))
  );
  float plasma = fbm(p * 1.4 + warp * 1.15);
  float granules = snoise(vLocalPos * 22.0 + vec3(t * 2.0, -t * 1.3, t * 0.8)) * 0.14;
  float n = clamp(plasma * 0.55 + 0.52 + granules, 0.0, 1.0);

  float spotNoise = snoise(vLocalPos * 2.2 + vec3(0.0, t * 0.15, 0.0));
  float sunspot = smoothstep(0.56, 0.78, spotNoise);

  vec3 darkRed = vec3(0.45, 0.05, 0.0);
  vec3 deepOrange = vec3(0.95, 0.28, 0.02);
  vec3 brightGold = vec3(1.0, 0.76, 0.18);
  vec3 whiteHot = vec3(1.0, 0.97, 0.84);

  vec3 col = mix(deepOrange, brightGold, smoothstep(0.22, 0.68, n));
  col = mix(col, whiteHot, smoothstep(0.68, 0.96, n));
  col = mix(col, darkRed, sunspot * 0.72);

  float ndv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
  float rim = pow(1.0 - ndv, 2.2);
  col += vec3(1.0, 0.45, 0.08) * rim * 1.1;

  gl_FragColor = vec4(col * 1.25, 1.0);
}
`;

// 1B. NGÔI SAO ĐA PHỔ TÙY BIẾN (BETELGEUSE, UY SCUTI, R136A1, SIRIUS, RED DWARFS)
export const starVertexShader = sunVertexShader;

export const starFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uColorHot;
uniform vec3 uColorMid;
uniform vec3 uColorCool;
uniform vec3 uColorSpot;
uniform float uCellScale;
uniform float uSpeed;
uniform float uBrightness;

varying vec3 vNormal;
varying vec3 vLocalPos;
varying vec3 vWorldPos;
varying vec3 vViewDir;

${SIMPLEX_NOISE_GLSL}

void main() {
  vec3 p = vLocalPos * uCellScale;
  float t = uTime * uSpeed;

  vec3 warp = vec3(
    fbm(p + vec3(t, -t * 0.4, t * 0.5)),
    fbm(p + vec3(-t * 0.6, t * 0.8, 1.9)),
    fbm(p + vec3(2.1, -t * 0.5, -t * 0.7))
  );
  float plasma = fbm(p * 1.35 + warp * 1.2);
  float fine = snoise(vLocalPos * (uCellScale * 5.2) + vec3(t * 1.6, -t, t * 0.7)) * 0.14;
  float n = clamp(plasma * 0.58 + 0.52 + fine, 0.0, 1.0);

  // Vết tối đối lưu (đặc biệt rõ ở sao siêu khổng lồ đỏ Betelgeuse / UY Scuti)
  float spot = smoothstep(0.50, 0.78, snoise(vLocalPos * (uCellScale * 0.75) + vec3(0.0, t * 0.12, 0.0)));

  vec3 col = mix(uColorCool, uColorMid, smoothstep(0.16, 0.62, n));
  col = mix(col, uColorHot, smoothstep(0.62, 0.94, n));
  col = mix(col, uColorSpot, spot * 0.65);

  float ndv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
  float rim = pow(1.0 - ndv, 2.3);
  col += uColorMid * rim * 1.15;

  gl_FragColor = vec4(col * uBrightness, 1.0);
}
`;

// 2. HÀO QUANG CORONA MẶT TRỜI & SAO
export const coronaVertexShader = /* glsl */ `
varying vec3 vNormal;
varying vec3 vViewDir;
varying vec3 vLocalPos;

void main() {
  vLocalPos = normalize(position);
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - worldPos.xyz);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const coronaFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uColor;
varying vec3 vNormal;
varying vec3 vViewDir;
varying vec3 vLocalPos;

${SIMPLEX_NOISE_GLSL}

void main() {
  float ndv = dot(normalize(vNormal), normalize(vViewDir));
  float rim = pow(clamp(1.0 - abs(ndv), 0.0, 1.0), 2.8);
  float rays = snoise(vLocalPos * 4.5 + vec3(uTime * 0.25, -uTime * 0.18, uTime * 0.1)) * 0.35 + 0.75;
  float alpha = rim * rays * 0.72;
  gl_FragColor = vec4(uColor * (1.2 + rim * 0.8), alpha);
}
`;

// 3. KHÍ QUYỂN HÀNH TINH (FRESNEL + TÁN XẠ THEO HƯỚNG SAO CHỦ)
export const atmosphereVertexShader = /* glsl */ `
varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const atmosphereFragmentShader = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
uniform vec3 uSunPosition;

varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(uSunPosition - vWorldPos);

  float fresnel = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 3.1);
  float sunFactor = smoothstep(-0.35, 0.65, dot(N, L));
  float glow = fresnel * (0.16 + 0.84 * sunFactor) * uIntensity;

  float terminator = exp(-pow(dot(N, L) * 3.5, 2.0)) * fresnel * 0.22;
  vec3 col = uColor + vec3(0.45, 0.18, 0.05) * terminator;

  gl_FragColor = vec4(col, clamp(glow, 0.0, 0.95));
}
`;

// 4. TRÁI ĐẤT SIÊU CHI TIẾT (NGÀY + ÁNH ĐÈN ĐÔ THỊ BAN ĐÊM + ĐẠI DƯƠNG PHẢN CHIẾU)
export const earthVertexShader = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const earthFragmentShader = /* glsl */ `
uniform sampler2D uDayMap;
uniform sampler2D uNightMap;
uniform sampler2D uSpecularMap;
uniform vec3 uSunPosition;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vec3 N = normalize(vNormal);
  vec3 L = normalize(uSunPosition - vWorldPos);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 H = normalize(L + V);

  float ndl = dot(N, L);
  float dayMix = smoothstep(-0.18, 0.22, ndl);
  float diffuse = max(ndl, 0.0);

  vec3 dayCol = texture2D(uDayMap, vUv).rgb;
  vec3 nightCol = texture2D(uNightMap, vUv).rgb;
  float specMask = texture2D(uSpecularMap, vUv).r;

  float spec = pow(max(dot(N, H), 0.0), 38.0) * specMask * diffuse * 0.72;

  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
  vec3 scatter = vec3(0.22, 0.56, 1.0) * fresnel * (0.1 + 0.55 * dayMix);

  vec3 litDay = dayCol * (0.08 + 1.08 * diffuse) + vec3(1.0, 0.96, 0.88) * spec;
  vec3 litNight = dayCol * 0.045 + nightCol * vec3(1.45, 1.15, 0.72) * (1.0 - dayMix);

  float twilight = exp(-pow(ndl * 6.0, 2.0)) * 0.14;
  vec3 finalCol = mix(litNight, litDay, dayMix) + scatter + vec3(0.9, 0.35, 0.12) * twilight;

  gl_FragColor = vec4(finalCol, 1.0);
}
`;

// 4B. HÀNH TINH DUNG NHAM 55 CANCRI E (ĐẠI DƯƠNG MAGMA SÔI SỤC + VẾT NỨT PHÁT SÁNG)
export const lavaPlanetVertexShader = /* glsl */ `
varying vec3 vLocalPos;
varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vLocalPos = normalize(position);
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const lavaPlanetFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uStarPosition;

varying vec3 vLocalPos;
varying vec3 vNormal;
varying vec3 vWorldPos;

${SIMPLEX_NOISE_GLSL}

void main() {
  vec3 N = normalize(vNormal);
  vec3 L = normalize(uStarPosition - vWorldPos);
  vec3 V = normalize(cameraPosition - vWorldPos);

  float ndl = dot(N, L);
  float dayHeat = smoothstep(-0.25, 0.75, ndl);

  vec3 p = vLocalPos * 4.2;
  float n1 = fbm(p + vec3(uTime * 0.04, 0.0, -uTime * 0.03));
  float cracks = 1.0 - smoothstep(0.02, 0.16, abs(snoise(vLocalPos * 9.5 + n1 * 1.4)));
  float magmaPool = smoothstep(0.08, 0.62, n1 + dayHeat * 0.55);

  vec3 crust = vec3(0.07, 0.05, 0.06) * (0.4 + 0.6 * max(ndl, 0.0));
  vec3 lavaRed = vec3(0.95, 0.16, 0.02);
  vec3 lavaGold = vec3(1.0, 0.68, 0.14);
  vec3 lavaWhite = vec3(1.0, 0.94, 0.72);

  float glowMask = clamp(cracks * (0.55 + 0.45 * dayHeat) + magmaPool * dayHeat * 0.85, 0.0, 1.0);
  vec3 lavaCol = mix(lavaRed, lavaGold, smoothstep(0.25, 0.75, glowMask));
  lavaCol = mix(lavaCol, lavaWhite, smoothstep(0.75, 0.98, glowMask));

  vec3 col = mix(crust, lavaCol * 1.45, glowMask);

  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  col += vec3(1.0, 0.35, 0.08) * rim * (0.25 + 0.55 * dayHeat);

  gl_FragColor = vec4(col, 1.0);
}
`;

// 5. VÀNH ĐAI HÀNH TINH CÓ ĐỔ BÓNG THỰC TẾ (SAO THỔ, THIÊN VƯƠNG, MỘC, HẢI VƯƠNG & SIÊU SAO THỔ J1407B)
export const ringVertexShader = /* glsl */ `
varying vec3 vLocalPos;
varying vec3 vWorldPos;

void main() {
  vLocalPos = position;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const ringFragmentShader = /* glsl */ `
uniform float uInnerRadius;
uniform float uOuterRadius;
uniform vec3 uPlanetCenter;
uniform float uPlanetRadius;
uniform vec3 uSunPosition;
uniform int uRingType;

varying vec3 vLocalPos;
varying vec3 vWorldPos;

float hash(float n) { return fract(sin(n) * 43758.5453123); }

void main() {
  float dist = length(vLocalPos.xy);
  float t = (dist - uInnerRadius) / (uOuterRadius - uInnerRadius);
  if (t < 0.0 || t > 1.0) discard;

  vec3 col = vec3(0.85, 0.78, 0.65);
  float alpha = 0.0;

  if (uRingType == 0) {
    // SAO THỔ: Vành C, B, Khe Cassini, Vành A, Khe Encke, Vành F
    float fine = sin(t * 210.0) * 0.5 + 0.5;
    float mid = sin(t * 58.0 + 1.4) * 0.5 + 0.5;
    float micro = hash(floor(t * 420.0));

    float ringC = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.17, 0.20, t)) * 0.28;
    float ringB = smoothstep(0.18, 0.22, t) * (1.0 - smoothstep(0.57, 0.60, t)) * (0.72 + 0.24 * fine);
    float ringA = smoothstep(0.65, 0.68, t) * (1.0 - smoothstep(0.92, 0.95, t)) * (0.56 + 0.22 * mid);
    float ringF = exp(-pow((t - 0.975) * 95.0, 2.0)) * 0.45;

    float encke = 1.0 - exp(-pow((t - 0.855) * 110.0, 2.0)) * 0.85;
    ringA *= encke;

    alpha = clamp(ringC + ringB + ringA + ringF, 0.0, 0.94);
    alpha *= (0.85 + 0.15 * micro);

    vec3 cC = vec3(0.52, 0.48, 0.46);
    vec3 cB = mix(vec3(0.92, 0.84, 0.68), vec3(0.76, 0.66, 0.50), mid);
    vec3 cA = mix(vec3(0.82, 0.77, 0.67), vec3(0.66, 0.62, 0.56), fine);
    col = mix(cC, cB, smoothstep(0.16, 0.24, t));
    col = mix(col, cA, smoothstep(0.60, 0.68, t));
  } else if (uRingType == 1) {
    // SAO THIÊN VƯƠNG
    float b1 = exp(-pow((t - 0.25) * 32.0, 2.0)) * 0.25;
    float b2 = exp(-pow((t - 0.52) * 38.0, 2.0)) * 0.32;
    float b3 = exp(-pow((t - 0.78) * 26.0, 2.0)) * 0.42;
    float b4 = exp(-pow((t - 0.92) * 55.0, 2.0)) * 0.5;
    alpha = clamp(b1 + b2 + b3 + b4, 0.0, 0.55);
    col = vec3(0.62, 0.86, 0.94);
  } else if (uRingType == 2) {
    // SAO MỘC
    float dust = sin(t * 3.14159) * (0.12 + 0.06 * sin(t * 45.0));
    alpha = clamp(dust, 0.0, 0.22);
    col = vec3(0.85, 0.67, 0.48);
  } else if (uRingType == 3) {
    // SAO HẢI VƯƠNG
    float arc1 = exp(-pow((t - 0.45) * 28.0, 2.0)) * 0.22;
    float arc2 = exp(-pow((t - 0.85) * 40.0, 2.0)) * 0.30;
    alpha = clamp(arc1 + arc2, 0.0, 0.35);
    col = vec3(0.45, 0.68, 1.0);
  } else {
    // J1407b — SIÊU SAO THỔ (>30 vòng đồng tâm rực rỡ + khe hở ngoại vệ tinh lớn!)
    float bands = sin(t * 185.0) * 0.5 + 0.5;
    float waves = sin(t * 46.0 + 0.6) * 0.5 + 0.5;
    float micro = hash(floor(t * 520.0));
    float env = smoothstep(0.0, 0.04, t) * (1.0 - smoothstep(0.92, 1.0, t));

    // Khe hở ngoại vệ tinh lớn ở t ≈ 0.58 và các khe nhỏ ở 0.28, 0.79
    float exomoonGap = 1.0 - exp(-pow((t - 0.58) * 32.0, 2.0)) * 0.96;
    float gap2 = 1.0 - exp(-pow((t - 0.28) * 60.0, 2.0)) * 0.88;
    float gap3 = 1.0 - exp(-pow((t - 0.79) * 52.0, 2.0)) * 0.85;

    alpha = env * (0.34 + 0.44 * bands * (0.65 + 0.35 * waves)) * exomoonGap * gap2 * gap3;
    alpha *= (0.82 + 0.18 * micro);

    vec3 innerAmber = vec3(1.0, 0.82, 0.54);
    vec3 midCopper = vec3(0.86, 0.55, 0.34);
    vec3 outerDust = vec3(0.66, 0.58, 0.72);
    col = mix(innerAmber, midCopper, smoothstep(0.08, 0.55, t));
    col = mix(col, outerDust, smoothstep(0.55, 0.96, t));
    col *= (0.78 + 0.34 * bands);
  }

  if (alpha < 0.015) discard;

  // Tính bóng hành tinh đổ lên vành đai
  vec3 toSun = normalize(uSunPosition - vWorldPos);
  vec3 rel = vWorldPos - uPlanetCenter;
  float proj = dot(rel, toSun);
  float shadow = 1.0;
  if (proj < 0.0) {
    vec3 perp = rel - toSun * proj;
    float dPerp = length(perp);
    shadow = smoothstep(uPlanetRadius * 0.94, uPlanetRadius * 1.06, dPerp);
    shadow = mix(0.14, 1.0, shadow);
  }

  gl_FragColor = vec4(col * shadow, alpha);
}
`;

// 6. HẠT SAO LẤP LÁNH ĐA PHỔ (DEEP STARFIELD & GALAXIES)
export const starfieldVertexShader = /* glsl */ `
attribute float aSize;
attribute float aPhase;
uniform float uTime;
uniform float uPixelRatio;

varying vec3 vColor;
varying float vTwinkle;

void main() {
  vColor = color;
  vTwinkle = 0.74 + 0.26 * sin(uTime * 2.1 + aPhase);
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(aSize * uPixelRatio * (560.0 / max(-mvPos.z, 1.0)), 1.0, 28.0);
  gl_Position = projectionMatrix * mvPos;
}
`;

export const starfieldFragmentShader = /* glsl */ `
varying vec3 vColor;
varying float vTwinkle;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float d = length(uv);
  if (d > 0.5) discard;

  float core = exp(-d * d * 28.0);
  float halo = pow(max(1.0 - d * 2.0, 0.0), 2.4) * 0.65;
  float spike = (exp(-abs(uv.x) * 32.0) * exp(-abs(uv.y) * 5.0) +
                 exp(-abs(uv.y) * 32.0) * exp(-abs(uv.x) * 5.0)) * 0.20;

  float brightness = (core + halo + spike) * vTwinkle;
  gl_FragColor = vec4(vColor * (0.88 + core * 0.62), clamp(brightness * 0.78, 0.0, 0.92));
}
`;

// 7. ĐĨA BỒI TỤ HỐ ĐEN & CHUẨN TINH TƯƠNG ĐỐI TÍNH (TÙY BIẾN MÀU PHỔ & DOPPLER)
export const accretionVertexShader = /* glsl */ `
varying vec2 vUv;
varying vec3 vLocalPos;

void main() {
  vUv = uv;
  vLocalPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const accretionFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uInnerRadius;
uniform float uOuterRadius;
uniform vec3 uColorInner;
uniform vec3 uColorMid;
uniform vec3 uColorOuter;
uniform float uDoppler;
uniform float uSpinSpeed;
uniform float uIntensity;

varying vec2 vUv;
varying vec3 vLocalPos;

${SIMPLEX_NOISE_GLSL}

void main() {
  float r = length(vLocalPos.xy);
  float t = (r - uInnerRadius) / (uOuterRadius - uInnerRadius);
  if (t < 0.0 || t > 1.0) discard;

  float angle = atan(vLocalPos.y, vLocalPos.x);
  float swirl = angle + uTime * (uSpinSpeed / (0.28 + t)) + 5.5 / (0.35 + t);

  vec3 sampleP = vec3(cos(swirl) * (2.5 + t * 3.0), sin(swirl) * (2.5 + t * 3.0), t * 4.5 - uTime * 0.45);
  float streaks = fbm(sampleP) * 0.5 + 0.5;
  float rings = sin(t * 48.0 - uTime * 2.8 + streaks * 4.0) * 0.5 + 0.5;

  // Hiệu ứng hội tụ Doppler tương đối tính
  float doppler = 0.72 + uDoppler * cos(angle + 0.65);

  vec3 col = mix(uColorInner, uColorMid, smoothstep(0.0, 0.42, t));
  col = mix(col, uColorOuter, smoothstep(0.42, 0.95, t));
  col *= (0.72 + 0.65 * streaks) * (0.75 + 0.25 * rings) * doppler * uIntensity;

  float innerFade = smoothstep(0.0, 0.055, t);
  float outerFade = 1.0 - smoothstep(0.55, 1.0, t);
  float photonBoost = exp(-t * 16.0) * 1.45;

  float alpha = clamp((innerFade * outerFade) * (0.58 + 0.42 * streaks) + photonBoost * 0.5, 0.0, 1.0);
  gl_FragColor = vec4(col + uColorInner * photonBoost * 0.9, alpha);
}
`;

// 8. CHÙM TIA TƯƠNG ĐỐI TÍNH XOẮN ỐC (RELATIVISTIC PLASMA JET — QUASARS, M87*, CENTAURUS A, PULSAR)
export const relativisticJetVertexShader = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - worldPos.xyz);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const relativisticJetFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uColor;
uniform float uIntensity;
uniform float uSpeed;
uniform float uKnotStrength;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  // vUv.y chạy dọc thân tia (0 ở gốc, 1 ở mũi xa)
  float y = vUv.y;
  float edge = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.35);

  // Dòng plasma xoắn ốc di chuyển tốc độ ánh sáng
  float helix1 = sin(vUv.x * 18.85 + y * 24.0 - uTime * uSpeed) * 0.5 + 0.5;
  float helix2 = sin(vUv.x * 12.56 - y * 15.0 - uTime * uSpeed * 1.35) * 0.5 + 0.5;
  float filaments = 0.55 + 0.45 * (helix1 * 0.65 + helix2 * 0.35);

  // Các nút sóng xung kích (Shock Knots) sáng rực dọc thân tia
  float knots = pow(sin(y * 22.0 - uTime * (uSpeed * 0.65)) * 0.5 + 0.5, 5.0) * uKnotStrength;

  // Tan mềm ở gốc và mờ dần ở đầu xa
  float baseFade = smoothstep(0.0, 0.07, y);
  float tipFade = pow(1.0 - y, 1.65);

  float coreBoost = exp(-y * 5.0) * 1.1;
  vec3 col = mix(uColor, vec3(1.0), clamp(coreBoost * 0.65 + knots * 0.6, 0.0, 0.92));

  float alpha = baseFade * tipFade * edge * (filaments * 0.55 + knots * 0.45 + coreBoost * 0.35);
  gl_FragColor = vec4(col * uIntensity, clamp(alpha, 0.0, 0.92));
}
`;

// 9. WOLF-RAYET 140 — 17+ VÒNG BỤI CACBON ĐỒNG TÂM GIÃN NỞ THEO ẢNH JWST MIRI (2022–2025)
export const wr140ShellsVertexShader = /* glsl */ `
varying vec3 vLocalPos;

void main() {
  vLocalPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const wr140ShellsFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uCycle;
uniform float uMaxRadius;
uniform float uPeriastronFlare;
uniform float uOpacityScale;

varying vec3 vLocalPos;

${SIMPLEX_NOISE_GLSL}

void main() {
  vec2 p = vLocalPos.xy;
  float r = length(p);
  if (r > uMaxRadius || r < 14.0) discard;

  float theta = atan(p.y, p.x);

  // Hình dạng "dấu vân tay vũ trụ" đặc trưng trên ảnh JWST MIRI:
  // Vuông bo góc bất đối xứng do hình học nón va chạm gió sao (Lau et al., Nature Astronomy 2022)
  float squircle = 1.0 + 0.115 * cos(4.0 * theta + 0.48) + 0.095 * cos(theta - 0.72) - 0.04 * cos(2.0 * theta + 0.2);
  float rEff = r / squircle;
  float rNorm = rEff / uMaxRadius;
  if (rNorm > 1.0) discard;

  // 17 vòng bụi đồng tâm giãn nở liên tục từ tâm ra ngoài đồng bộ với chu kỳ cận điểm 7,93 năm!
  float numShells = 17.5;
  float waveCoord = rNorm * numShells - uCycle;
  float shellDist = abs(fract(waveCoord) - 0.5) * 2.0;

  // Độ dày mỗi vòng sắc nét hơn ở mép nén ngoài và lan nhẹ khi ra xa
  float sharpness = mix(9.5, 4.2, rNorm);
  float ridge = exp(-pow(shellDist * sharpness, 1.65));

  // Cấu trúc sợi bụi cacbon PAH hữu cơ giãn nở theo dòng gió sao
  float clumping = fbm(vec3(cos(theta) * 3.8, sin(theta) * 3.8, rNorm * 7.5 - uCycle * 0.45)) * 0.5 + 0.5;
  float fineDust = snoise(vec3(p * 0.045, uTime * 0.15)) * 0.25 + 0.85;

  // Cạnh vòng bên nén gió sao rực sáng hơn hẳn cạnh mở đối diện (hình chữ C lồng nhau của WR 140)
  float arcBias = 0.48 + 0.58 * pow(0.5 + 0.5 * cos(theta - 0.72), 1.35);
  float cornerBoost = 0.85 + 0.35 * (0.5 + 0.5 * cos(4.0 * theta + 0.48));

  // Sóng vòng mới sinh bùng sáng mạnh ngay khi hệ sao đi qua cận điểm
  float birthGlow = exp(-rNorm * 11.0) * (0.45 + 0.95 * uPeriastronFlare);

  // Bảng màu hồng ngoại trung thực JWST MIRI: vàng trắng nóng -> hổ phách cam -> đồng đỏ thẫm
  vec3 cBirth = vec3(1.0, 0.95, 0.78);
  vec3 cInner = vec3(1.0, 0.72, 0.28);
  vec3 cMid = vec3(0.95, 0.42, 0.12);
  vec3 cOuter = vec3(0.56, 0.14, 0.06);

  vec3 col = mix(cBirth, cInner, smoothstep(0.0, 0.18, rNorm));
  col = mix(col, cMid, smoothstep(0.18, 0.58, rNorm));
  col = mix(col, cOuter, smoothstep(0.58, 0.98, rNorm));

  float radialEnv = smoothstep(0.03, 0.09, rNorm) * pow(1.0 - rNorm, 0.95);
  float dustHalo = (0.12 + 0.88 * ridge) * (0.68 + 0.52 * clumping) * fineDust;
  float intensity = (ridge * 1.15 + dustHalo * 0.22) * arcBias * cornerBoost * radialEnv + birthGlow * 0.48;

  col = col * (0.85 + 0.45 * ridge) + cBirth * birthGlow * 0.45;

  float alpha = clamp(intensity * uOpacityScale, 0.0, 0.92);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, alpha);
}
`;

// 10. NÓN SÓNG XUNG KÍCH VA CHẠM GIÓ SAO (WR 140 COLLIDING-WIND BOW SHOCK)
export const wr140ShockVertexShader = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - worldPos.xyz);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const wr140ShockFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uFlare;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  // vUv.y = 0 ở đỉnh cung va chạm sát 2 sao, 1 ở miệng nón mở rộng
  float y = vUv.y;
  float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 1.35);
  float stream = sin(vUv.x * 25.13 + y * 16.0 - uTime * 9.0) * 0.5 + 0.5;
  float apex = exp(-y * 3.8);
  float fade = smoothstep(0.0, 0.08, y) * pow(1.0 - y, 1.45);

  vec3 col = mix(vec3(0.45, 0.82, 1.0), vec3(1.0, 0.82, 0.42), clamp(apex + uFlare * 0.65, 0.0, 1.0));
  col = mix(col, vec3(1.0, 0.98, 0.92), clamp(apex * uFlare, 0.0, 1.0));

  float alpha = fade * (0.28 + 0.72 * fresnel) * (0.65 + 0.35 * stream) * (0.35 + 0.95 * uFlare);
  gl_FragColor = vec4(col * (1.1 + uFlare * 0.9), clamp(alpha, 0.0, 0.9));
}
`;

// 11. TINH VÂN HÀNH TINH & TÀN TÍCH SIÊU TÂN TINH TRONG CHÒM SAO (M57, M1, CAS A, THOR'S HELMET)
export const planetaryNebulaVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const planetaryNebulaFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uColorInner;
uniform vec3 uColorOuter;

varying vec2 vUv;

${SIMPLEX_NOISE_GLSL}

void main() {
  vec2 p = (vUv - vec2(0.5)) * 2.0;
  float r = length(p);
  if (r > 1.0) discard;

  float ang = atan(p.y, p.x);
  float n = fbm(vec3(p * 3.2, uTime * 0.08)) * 0.5 + 0.5;
  float rWobble = r + (n - 0.5) * 0.18;

  // Vòng phát xạ sắc nét + lõi khí ion hóa phát sáng bên trong
  float ring = exp(-pow((rWobble - 0.56) * 5.2, 2.0));
  float innerFill = exp(-pow(rWobble * 2.1, 2.0)) * 0.55;
  float filaments = 0.65 + 0.55 * (sin(ang * 9.0 + n * 6.0) * 0.5 + 0.5);

  vec3 col = mix(uColorInner, uColorOuter, smoothstep(0.28, 0.72, rWobble));
  col *= (0.85 + 0.45 * filaments);

  // Sao lùn trắng nhỏ phát sáng ở tâm tinh vân
  float centralStar = exp(-r * r * 140.0) * 1.2;
  col += vec3(0.95, 0.98, 1.0) * centralStar;

  float alpha = clamp((ring * 0.85 + innerFill * 0.55) * filaments * (1.0 - smoothstep(0.76, 1.0, r)) + centralStar, 0.0, 0.92);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, alpha);
}
`;

// 12. SÓNG HẤP DẪN KHÔNG-THỜI GIAN 3D (GW150914 LIGO — QUADRUPOLE SPIRAL RIPPLES)
export const gravitationalWaveVertexShader = /* glsl */ `
uniform float uTime;
uniform float uMaxRadius;

varying vec2 vPos;
varying float vWave;
varying float vRNorm;

void main() {
  vec3 pos = position;
  float r = length(pos.xy);
  float rNorm = clamp(r / uMaxRadius, 0.0, 1.0);
  float theta = atan(pos.y, pos.x);

  // Sóng tứ cực (quadrupole 2 cánh xoắn ốc) lan tỏa ra ngoài từ cặp hố đen hợp nhất
  float wave = sin(2.0 * theta - rNorm * 24.0 + uTime * 5.8);
  float amp = (1.0 - rNorm) * smoothstep(0.06, 0.22, rNorm) * 14.0;
  pos.z += wave * amp;

  vPos = pos.xy;
  vWave = wave;
  vRNorm = rNorm;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

export const gravitationalWaveFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uMaxRadius;

varying vec2 vPos;
varying float vWave;
varying float vRNorm;

void main() {
  if (vRNorm > 1.0 || vRNorm < 0.05) discard;

  // Lưới tọa độ không-thời gian tinh tế bị uốn cong theo sóng hấp dẫn
  float gridX = abs(fract(vPos.x * 0.032) - 0.5);
  float gridY = abs(fract(vPos.y * 0.032) - 0.5);
  float grid = smoothstep(0.45, 0.5, max(gridX, gridY)) * 0.48;

  float crest = pow(max(vWave, 0.0), 1.8);
  float trough = pow(max(-vWave, 0.0), 1.8);

  vec3 colCrest = vec3(0.45, 0.78, 1.0);
  vec3 colTrough = vec3(0.62, 0.36, 1.0);
  vec3 col = colCrest * (crest * 1.15 + grid * 0.65) + colTrough * (trough * 0.65);

  float env = smoothstep(0.05, 0.16, vRNorm) * pow(1.0 - vRNorm, 1.15);
  float alpha = clamp((crest * 0.62 + trough * 0.26 + grid * 0.55) * env, 0.0, 0.88);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, alpha);
}
`;

// 13. TIẾNG VANG ÁNH SÁNG V838 MONOCEROTIS (HUBBLE EXPANDING LIGHT ECHO)
export const lightEchoVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const lightEchoFragmentShader = /* glsl */ `
uniform float uTime;

varying vec2 vUv;

${SIMPLEX_NOISE_GLSL}

void main() {
  vec2 p = (vUv - vec2(0.5)) * 2.0;
  float r = length(p);
  if (r > 1.0 || r < 0.05) discard;

  float ang = atan(p.y, p.x);
  // Lớp bụi vũ trụ xoáy lốc hữu cơ sẵn có xung quanh V838 Mon
  vec3 sp = vec3(p * 3.1, 1.4);
  float warp = fbm(sp + vec3(cos(ang), sin(ang), 0.0) * 0.45);
  float dust = fbm(vec3(p * 4.5 + warp * 1.2, 0.8)) * 0.5 + 0.5;
  float shells = sin(r * 24.0 + warp * 5.0) * 0.5 + 0.5;

  // Mặt sóng ánh sáng (Light Echo pulse) quét liên tục từ tâm ra ngoài thắp sáng từng lớp bụi!
  float pulse1 = fract(uTime * 0.14);
  float pulse2 = fract(uTime * 0.14 + 0.5);
  float echoWave1 = exp(-pow((r - pulse1) * 6.5, 2.0));
  float echoWave2 = exp(-pow((r - pulse2) * 6.5, 2.0)) * 0.72;
  float ambientDust = 0.22;
  float illumination = ambientDust + echoWave1 * 1.35 + echoWave2 * 0.95;

  vec3 deepCrimson = vec3(0.55, 0.09, 0.06);
  vec3 warmAmber = vec3(0.95, 0.46, 0.18);
  vec3 ivoryDust = vec3(1.0, 0.88, 0.72);
  vec3 coolRim = vec3(0.48, 0.65, 0.92);

  vec3 col = mix(deepCrimson, warmAmber, smoothstep(0.22, 0.65, dust));
  col = mix(col, ivoryDust, smoothstep(0.62, 0.92, dust * shells));
  col = mix(col, coolRim, smoothstep(0.7, 0.98, r) * 0.35);

  float env = smoothstep(0.05, 0.16, r) * (1.0 - smoothstep(0.75, 1.0, r));
  float alpha = clamp(dust * (0.45 + 0.55 * shells) * illumination * env * 0.85, 0.0, 0.92);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col * illumination, alpha);
}
`;

// 14. THÙY ĐỒNG HỒ CÁT ETA CARINAE (HOMUNCULUS BIPOLAR ERUPTION LOBES)
export const homunculusLobeVertexShader = /* glsl */ `
varying vec3 vNormal;
varying vec3 vLocalPos;
varying vec3 vViewDir;

void main() {
  vLocalPos = normalize(position);
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vNormal = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - worldPos.xyz);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const homunculusLobeFragmentShader = /* glsl */ `
uniform float uTime;

varying vec3 vNormal;
varying vec3 vLocalPos;
varying vec3 vViewDir;

${SIMPLEX_NOISE_GLSL}

void main() {
  float ndv = abs(dot(normalize(vNormal), normalize(vViewDir)));
  float fresnel = pow(1.0 - ndv, 1.75);

  // Cấu trúc bọt sần sùi (cauliflower filaments) đặc trưng của Tinh vân Homunculus
  float clump = fbm(vLocalPos * 5.2 + vec3(0.0, -uTime * 0.18, 0.0)) * 0.5 + 0.5;
  float fine = snoise(vLocalPos * 14.0 - vec3(0.0, uTime * 0.35, 0.0)) * 0.5 + 0.5;

  vec3 cHot = vec3(1.0, 0.95, 0.80);
  vec3 cGold = vec3(1.0, 0.58, 0.22);
  vec3 cRust = vec3(0.68, 0.22, 0.09);

  vec3 col = mix(cRust, cGold, smoothstep(0.2, 0.72, clump));
  col = mix(col, cHot, smoothstep(0.65, 0.95, clump * fine + fresnel * 0.5));

  float alpha = clamp((0.26 + 0.65 * fresnel) * (0.55 + 0.55 * clump), 0.0, 0.88);
  gl_FragColor = vec4(col * (1.0 + fresnel * 0.65), alpha);
}
`;

// 15. VÒNG GỢN SÓNG SYNCHROTRON TINH VÂN CON CUA (CRAB NEBULA M1 RIPPLING WISPS)
export const crabWispsVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const crabWispsFragmentShader = /* glsl */ `
uniform float uTime;

varying vec2 vUv;

${SIMPLEX_NOISE_GLSL}

void main() {
  vec2 p = (vUv - vec2(0.5)) * 2.0;
  // Nghiêng elip giống góc nhìn thực tế của xuyến Crab Pulsar trên ảnh Chandra/Hubble
  vec2 pe = vec2(p.x, p.y * 1.55);
  float r = length(pe);
  if (r > 1.0 || r < 0.06) discard;

  float n = snoise(vec3(p * 4.5, uTime * 0.4)) * 0.12;
  // Các vòng gợn sóng đồng tâm lan tỏa liên tục với vận tốc 0,5 c từ lõi sao xung!
  float wispWave = sin((r + n) * 26.0 - uTime * 4.2) * 0.5 + 0.5;
  float wisps = pow(wispWave, 3.2);

  float env = smoothstep(0.06, 0.16, r) * pow(1.0 - r, 1.35);
  vec3 col = mix(vec3(0.28, 0.78, 1.0), vec3(0.88, 0.96, 1.0), wisps);

  float alpha = clamp((wisps * 0.9 + 0.18) * env, 0.0, 0.9);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col * 1.25, alpha);
}
`;

// 16. VÒNG CUNG THẤU KÍNH HẤP DẪN EINSTEIN (Q0957+561 & GAIA BH1)
export const einsteinRingVertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const einsteinRingFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uColor;
uniform float uIntensity;

varying vec2 vUv;

void main() {
  vec2 p = (vUv - vec2(0.5)) * 2.0;
  float r = length(p);
  if (r > 1.0) discard;

  float ang = atan(p.y, p.x);
  float ring = exp(-pow((r - 0.68) * 14.0, 2.0));
  // Hai cung sáng đối diện nhau tạo hiệu ứng ảnh kép + vòng cung Einstein lấp lánh
  float arcs = 0.35 + 0.65 * pow(abs(cos(ang - 0.55)), 2.2);
  float shimmer = 0.85 + 0.15 * sin(ang * 6.0 - uTime * 2.6);

  vec3 col = mix(uColor, vec3(1.0), ring * 0.55);
  float alpha = clamp(ring * arcs * shimmer * uIntensity, 0.0, 0.92);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col * 1.25, alpha);
}
`;
