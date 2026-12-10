// AQ FRAM DESIGN — hình học ao nuôi (chuyển từ TAOAO 9.1 mục 1, 3, 9, 10). Đơn vị mm, tâm hố siphon = gốc (0,0).
// Hình ao: {kind:'circle', r} | {kind:'box', w, h, r} (chữ nhật bo góc) | {kind:'poly', points:[[x,y],...]}

export const N_SECTORS = 144;
const TAU = 2 * Math.PI;
export const deg = a => Math.PI * a / 180;
export const tanDeg = a => Math.tan(deg(a));
const hyp = (x, y) => Math.sqrt(x * x + y * y);

export function polyArea(pts) {
  let t = 0, q = pts[pts.length - 1];
  for (const p of pts) { t += q[0] * p[1] - q[1] * p[0]; q = p; }
  return t / 2;
}
export function perimeter(pts) {
  let t = 0, q = pts[pts.length - 1];
  for (const p of pts) { t += Math.hypot(p[0] - q[0], p[1] - q[1], (p[2] || 0) - (q[2] || 0)); q = p; }
  return t;
}
export function inside(p, pts) {
  let flag = false, prev = pts[pts.length - 1];
  for (const next of pts) {
    const [xi, yi] = next, [xj, yj] = prev;
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < xi + (xj - xi) * (p[1] - yi) / (yj - yi)) flag = !flag;
    prev = next;
  }
  return flag;
}
function segInter(a, b, c, d) {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]];
  const den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-9) return false;
  const ca = [c[0] - a[0], c[1] - a[1]];
  const t = (ca[0] * s[1] - ca[1] * s[0]) / den, u = (ca[0] * r[1] - ca[1] * r[0]) / den;
  return t > 1e-8 && t < 0.99999999 && u > 1e-8 && u < 0.99999999;
}
export function isSimple(pts) {
  const n = pts.length;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    if (segInter(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n])) return false;
  }
  return true;
}

// Hình chữ nhật bo góc (ao4:box-ray, khoảng cách tới biên)
function boxRay(hw, hh, r, a) {
  const dx = Math.abs(Math.cos(a)), dy = Math.abs(Math.sin(a));
  const rx = dx > 1e-12 ? hw / dx : 1e99, ry = dy > 1e-12 ? hh / dy : 1e99;
  const bound = Math.min(rx, ry);
  if (r < 1e-10 || bound * dx <= hw - r || bound * dy <= hh - r) return bound;
  const cx = hw - r, cy = hh - r, proj = cx * dx + cy * dy;
  const disc = proj * proj - (cx * cx + cy * cy - r * r);
  return proj + Math.sqrt(Math.max(0, disc));
}
function boxDist(hw, hh, r, p) {
  const x = Math.abs(p[0]) - (hw - r), y = Math.abs(p[1]) - (hh - r);
  const ox = Math.max(x, 0), oy = Math.max(y, 0);
  return Math.abs(hyp(ox, oy) + Math.min(Math.max(x, y), 0) - r);
}
function prepare(shape) {
  if (shape.kind !== 'poly' || shape._edges) return shape;
  const pts = shape.points, edges = [];
  let prev = pts[pts.length - 1];
  for (const p of pts) {
    const dx = p[0] - prev[0], dy = p[1] - prev[1], den = dx * dx + dy * dy;
    if (den > 1e-16) edges.push([prev[0], prev[1], dx, dy, 1 / den]);
    prev = p;
  }
  Object.defineProperty(shape, '_edges', { value: edges, enumerable: false });
  return shape;
}
export function edgeDistance(p, shape) {
  if (shape.kind === 'circle') return Math.abs(shape.r - hyp(p[0], p[1]));
  if (shape.kind === 'box') return boxDist(shape.w / 2, shape.h / 2, shape.r || 0, p);
  prepare(shape);
  let best = 1e99;
  for (const e of shape._edges) {
    let px = p[0] - e[0], py = p[1] - e[1];
    const u = Math.max(0, Math.min(1, (px * e[2] + py * e[3]) * e[4]));
    px -= u * e[2]; py -= u * e[3];
    const d = px * px + py * py;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}
export function rayHits(shape, a) {
  if (shape.kind === 'circle') return [shape.r];
  if (shape.kind === 'box') return [boxRay(shape.w / 2, shape.h / 2, shape.r || 0, a)];
  prepare(shape);
  const dx = Math.cos(a), dy = Math.sin(a), hits = [];
  for (const [ax, ay, ex, ey] of shape._edges) {
    const den = dx * ey - dy * ex;
    if (Math.abs(den) > 1e-10) {
      const rr = (ax * ey - ay * ex) / den, uu = (ax * dy - ay * dx) / den;
      if (rr > 1e-6 && uu >= -1e-9 && uu < 0.999999999 && !hits.some(v => Math.abs(v - rr) < 0.01)) hits.push(rr);
    }
  }
  return hits.sort((x, y) => x - y);
}
export function radiusAt(shape, a) { const h = rayHits(shape, a); return h.length === 1 ? h[0] : null; }
export const unit = a => [Math.cos(a), Math.sin(a)];
const mul = (v, s) => [v[0] * s, v[1] * s];

export function shapeArea(shape) {
  if (shape.kind === 'circle') return Math.PI * shape.r ** 2;
  if (shape.kind === 'box') return shape.w * shape.h - (4 - Math.PI) * (shape.r || 0) ** 2;
  return Math.abs(polyArea(shape.points));
}
export function shapeBounds(shape) {
  if (shape.kind === 'circle') return [-shape.r, -shape.r, shape.r, shape.r];
  if (shape.kind === 'box') return [-shape.w / 2, -shape.h / 2, shape.w / 2, shape.h / 2];
  const xs = shape.points.map(p => p[0]), ys = shape.points.map(p => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
// Đường biên mẫu (dùng để vẽ) — n điểm theo tia từ tâm
export function outline(shape, offset = 0, n = N_SECTORS) {
  if (shape.kind === 'poly' && offset === 0) return shape.points.map(p => [p[0], p[1]]);
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = TAU * i / n;
    const r = offset === 0 ? radiusAt(shape, a) : outerRadius(shape, offset, a);
    out.push(mul(unit(a), r));
  }
  return out;
}

// Đáy ao dốc về hố siphon
export function floorDepth(spec, r) { return spec.depth - (spec.grade / 100) * (r - spec.pitMouth / 2); }

// Chân mái theo hướng a (ao:toe)
export function toe(shape, spec, a) {
  const top = radiusAt(shape, a);
  if (!top) return null;
  let lo = spec.pitMouth / 2, hi = top;
  const k = tanDeg(spec.bank), g = spec.grade / 100, constant = spec.depth + g * lo;
  if (floorDepth(spec, top) <= 1 || k * edgeDistance(mul(unit(a), lo), shape) <= spec.depth) return null;
  if (shape.kind === 'circle') {
    if (k - g > 1e-12) { const t = (k * top - constant) / (k - g); if (t > lo && t < top) return t; }
    return null;
  }
  const dir = unit(a);
  for (let n = 0; n < 40 && hi - lo > 0.0001; n++) {
    const mid = (lo + hi) / 2;
    const val = k * edgeDistance(mul(dir, mid), shape) - (constant - g * mid);
    if (val > 0) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
// Bạt loe ngoài miệng (ao2:outer-radius)
export function outerRadius(shape, flare, a) {
  if (shape.kind === 'circle') return shape.r + flare;
  if (shape.kind === 'box') return boxRay(shape.w / 2 + flare, shape.h / 2 + flare, (shape.r || 0) + flare, a);
  const r = radiusAt(shape, a);
  if (flare <= 0) return r;
  const dir = unit(a);
  let lo = r, hi = r + 2 * flare + 1, guard = 0;
  while (guard < 200 && edgeDistance(mul(dir, hi), shape) < flare) { hi += flare; guard++; }
  if (guard >= 200) throw new Error('Biên ao / bạt loe không hợp lệ.');
  for (let n = 0; n < 40 && hi - lo > 0.0001; n++) {
    const mid = (lo + hi) / 2;
    if (edgeDistance(mul(dir, mid), shape) < flare) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
// Bán kính mép nước (ao2:water-radius)
export function waterRadius(shape, spec, a) {
  const target = spec.rim - spec.water, k = tanDeg(spec.bank), inset = target / k;
  const g = spec.grade / 100, lo = spec.pitMouth / 2, constant = spec.depth + g * lo;
  const floorlimit = g > 1e-12 ? (constant - target) / g : 1e99;
  if (shape.kind === 'circle') return Math.max(lo, Math.min(shape.r - inset, floorlimit));
  if (shape.kind === 'box') {
    const hw = shape.w / 2, hh = shape.h / 2;
    const br = (hw <= inset || hh <= inset) ? lo : boxRay(hw - inset, hh - inset, Math.max(0, (shape.r || 0) - inset), a);
    return Math.max(lo, Math.min(br, floorlimit));
  }
  let l = lo, hi = radiusAt(shape, a);
  const dir = unit(a);
  for (let n = 0; n < 40 && hi - l > 0.0001; n++) {
    const mid = (l + hi) / 2;
    const d = Math.min(floorDepth(spec, mid), k * edgeDistance(mul(dir, mid), shape));
    if (d > target) l = mid; else hi = mid;
  }
  return (l + hi) / 2;
}
// Độ sâu tại bán kính r theo hướng dir (ao7:depth-at)
function depthAt(shape, spec, r, dir) {
  const rm = spec.pitMouth / 2, rb = spec.pitBottom / 2, pd = spec.pitDepth;
  if (r <= rb) return spec.depth + pd;
  if (r < rm) return spec.depth + pd * (rm - r) / (rm - rb);
  return Math.min(floorDepth(spec, r), tanDeg(spec.bank) * edgeDistance(mul(dir, r), shape));
}
// Thể tích nước (m3): tích phân 144 hướng × 64 khoảng Simpson, gồm hố siphon (ao7:volume)
export function waterVolume(shape, spec, water = spec.water) {
  const s = { ...spec, water };
  const delta = water - spec.rim;
  let integral = 0;
  for (let i = 0; i < N_SECTORS; i++) {
    const a = TAU * (i + 0.5) / N_SECTORS, dir = unit(a);
    const limit = waterRadius(shape, s, a), step = limit / 64;
    let sum = 0;
    for (let j = 0; j <= 64; j++) {
      const r = j * step, wet = Math.max(0, delta + depthAt(shape, s, r, dir));
      sum += (j === 0 || j === 64 ? 1 : j % 2 ? 4 : 2) * wet * r;
    }
    integral += step / 3 * sum;
  }
  return integral * (TAU / N_SECTORS) / 1e9;
}

// Chiều cao thành (mi dưới → miệng) → chiều sâu tổng tới đáy tại miệng hố (ao61:convert-wall-height)
export function convertWallHeight(shape, spec) {
  const h = spec.wallHeight, k = tanDeg(spec.bank), g = spec.grade / 100, rm = spec.pitMouth / 2;
  const r = radiusAt(shape, 0);
  if (!r || k <= g) return 'Góc mái ao phải lớn hơn độ dốc đáy ao.';
  if (edgeDistance([rm, 0], shape) <= h / k) return 'Chiều cao thành ao quá lớn so với kích thước ao và miệng siphon.';
  let lo = rm, hi = r;
  for (let i = 0; i < 45; i++) {
    const mid = (lo + hi) / 2;
    if (edgeDistance([mid, 0], shape) > h / k) lo = mid; else hi = mid;
  }
  const t = (lo + hi) / 2;
  return h + g * (t - rm);
}

const triArea = (a, b, c) => {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  return 0.5 * Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
};
function bandArea(upper, lower) {
  let t = 0;
  for (let i = 0; i < upper.length; i++) {
    const a = upper[i], b = upper[(i + 1) % upper.length], d = lower[i], c = lower[(i + 1) % lower.length];
    t += triArea(a, b, c) + triArea(a, c, d);
  }
  return t;
}

export const pipeFactor = spec => Math.sqrt(1 + (spec.pipeGrade / 100) ** 2);

// Kiểm tra + chuẩn hóa thông số ao (ao7:legacy-spec-data + ao3:spec-data)
export function checkSpec(shape, input) {
  const s = { ...input };
  const req = ['wallHeight', 'bank', 'grade', 'pitMouth', 'pitBottom', 'pitDepth', 'pipe', 'pipeGrade', 'rim', 'water', 'ground', 'extension', 'flare', 'drop', 'pipeCenterHeight'];
  for (const k of req) if (!Number.isFinite(s[k])) return `Thiếu / sai số liệu: ${k}`;
  if (s.wallHeight <= 0) return 'Chiều cao thành ao phải > 0.';
  if (!(s.bank > 0 && s.bank < 89.9)) return 'Góc mái phải trong khoảng 0..89.9°.';
  if (s.grade < 0) return 'Độ dốc đáy ao phải ≥ 0.';
  if (s.pipeGrade < 0 || s.pipeGrade > 20) return 'Độ dốc ống siphon 0..20%.';
  if (s.pitMouth <= 0 || s.pitBottom <= 0 || s.pitDepth <= 0 || s.pipe <= 0) return 'Kích thước hố siphon / ống phải > 0.';
  if (s.pitBottom > s.pitMouth) return 'Đường kính đáy hố siphon phải ≤ miệng hố.';
  if (s.water >= s.rim) return 'Mực nước phải thấp hơn miệng ao.';
  if (shape.kind === 'circle' && !(shape.r > 0)) return 'Đường kính ao phải > 0.';
  if (shape.kind === 'box') {
    if (!(shape.w > 0 && shape.h > 0)) return 'Kích thước ao chữ nhật phải > 0.';
    if ((shape.r || 0) >= Math.min(shape.w, shape.h) / 2) return 'Bán kính bo góc phải nhỏ hơn nửa cạnh ngắn.';
  }
  if (shape.kind === 'poly') {
    if (shape.points.length < 3 || !isSimple(shape.points)) return 'Biên ao bất kỳ phải đơn giản, kín, không tự cắt.';
    if (!inside([0, 0], shape.points)) return 'Tâm siphon (0,0) phải nằm trong biên ao.';
  }
  const half = s.pipe / 2, g = s.pipeGrade / 100, mouth = s.pitMouth / 2, f = pipeFactor(s);
  if (s.pipeCenterHeight + half * f > s.pitDepth) return 'Tim ống + nửa chiều cao ống vượt miệng hố siphon.';
  if (s.outlet === 'Ngang' && s.pipeCenterHeight - half * f - g * mouth < 0) return 'Ống thẳng chạm đáy hố siphon. Tăng khoảng cách tim ống - đáy hố.';
  if (s.outlet === 'Cong' && s.pipeCenterHeight < half) return 'Tim đoạn ống ra phải cao hơn nửa đường kính ống.';
  s.rise = s.outlet === 'Cong' ? s.pipeCenterHeight - half : 0;
  if (s.pipe >= Math.min(s.pitMouth, s.pitBottom)) return 'Ống siphon phải nhỏ hơn đường kính miệng và đáy hố.';
  if (s.outlet === 'Cong' && s.rise + s.pipe > s.pitDepth) return 'Độ nâng co + đường kính ống phải ≤ chiều sâu hố siphon.';
  const depth = convertWallHeight(shape, s);
  if (typeof depth === 'string') return depth;
  s.depth = depth;
  if (s.water <= s.rim - s.depth) return 'Mực nước phải cao hơn miệng hố siphon. Hãy điều chỉnh Z mực nước.';
  return s;
}

// Dựng mô hình ao: chân mái, biên, bạt, thể tích, khối lượng (ao4:raw-build + ao6:pond-quantities)
export function buildPond(shape, input) {
  const spec = checkSpec(shape, input);
  if (typeof spec === 'string') return { error: spec };
  const toePts = [], rimPts = [], outerPts = [], waterPts = [];
  for (let i = 0; i < N_SECTORS; i++) {
    const a = TAU * i / N_SECTORS, r = radiusAt(shape, a);
    if (!r) return { error: 'Biên ao bị cắt nhiều lần theo tia từ tâm. Chọn tâm khác / ao đơn giản hơn.' };
    const t = toe(shape, spec, a);
    if (!t) return { error: 'Ao quá nhỏ / quá sâu / mái quá thoải / dốc đáy quá lớn. Hãy sửa thông số.' };
    toePts.push(mul(unit(a), t)); rimPts.push(mul(unit(a), r));
    if (spec.flare > 0) outerPts.push(mul(unit(a), outerRadius(shape, spec.flare, a)));
    waterPts.push(mul(unit(a), waterRadius(shape, spec, a)));
  }
  const rm = spec.pitMouth / 2, rb = spec.pitBottom / 2, pd = spec.pitDepth;
  const rim3 = rimPts.map(p => [p[0], p[1], 0]);
  const toe3 = toePts.map(p => [p[0], p[1], -floorDepth(spec, Math.hypot(p[0], p[1]))]);
  const mouth3 = rimPts.map((_, n) => { const a = TAU * n / N_SECTORS; return [rm * Math.cos(a), rm * Math.sin(a), -spec.depth]; });
  const bank = bandArea(rim3, toe3), bottom = bandArea(toe3, mouth3);
  const outer = outerPts.length ? outerPts : null;
  const flare = outer ? Math.max(0, Math.abs(polyArea(outer)) - Math.abs(polyArea(rimPts))) : 0;
  const fold = (outer ? perimeter(outer) : perimeter(rimPts)) * spec.drop;
  const pit = Math.PI * (rm + rb) * Math.sqrt((rm - rb) ** 2 + pd ** 2) + Math.PI * rb * rb;
  const quantities = {
    bank: bank / 1e6, bottom: bottom / 1e6, flare: flare / 1e6, fold: fold / 1e6, pitLining: pit / 1e6,
    liner: (bank + bottom + flare + fold) / 1e6,
  };
  const model = { shape, spec, toe: toePts, rim: rimPts, outer, water: waterPts, quantities };
  model.volume = waterVolume(shape, spec);
  model.areaWater = Math.abs(polyArea(waterPts)) / 1e6;
  model.areaRim = shapeArea(shape) / 1e6;
  model.areaBottom = Math.abs(polyArea(toePts)) / 1e6;
  model.zFloor = spec.rim - spec.depth;
  model.zPit = spec.rim - spec.depth - spec.pitDepth;
  return model;
}

// Chiều dài ống siphon khai triển (m) + số co (ao7:legacy-pond-meta)
export function pipeDeveloped(model, routeLength = null) {
  const { spec, shape } = model;
  const span = routeLength != null ? routeLength : outerRadius(shape, spec.flare, 0) + spec.extension;
  const start = spec.pitMouth / 2 + 2 * spec.pipe, f = pipeFactor(spec);
  const dev = spec.outlet === 'Cong' ? start + spec.rise + Math.max(0, span - start) * f : span * f;
  return { length: dev / 1000, elbows: spec.outlet === 'Cong' ? 2 : 0, span };
}
// Cao độ đáy trong ống tại khoảng cách x từ tâm (ao2:pipe-invert)
export function pipeInvert(spec, x) {
  const floor = spec.rim - spec.depth - spec.pitDepth, half = spec.pipe / 2, f = pipeFactor(spec), g = spec.pipeGrade / 100;
  if (spec.outlet === 'Cong') {
    const start = spec.pitMouth / 2 + 2 * spec.pipe;
    if (x < start) return floor;
    return floor + half + spec.rise - half * f - g * (x - start);
  }
  return floor + spec.pipeCenterHeight - half * f - g * x;
}
// Thể tích hố siphon bê tông (m3)
export function pitVolume(spec, wall, base) {
  const rm = spec.pitMouth / 2, rb = spec.pitBottom / 2, h = spec.pitDepth;
  const outer = Math.PI * h / 3 * ((rm + wall) ** 2 + (rm + wall) * (rb + wall) + (rb + wall) ** 2);
  const inner = Math.PI * h / 3 * (rm * rm + rm * rb + rb * rb);
  return (outer - inner + Math.PI * (rb + wall) ** 2 * base) / 1e9;
}
// Mặt cắt qua tâm theo trục X: điểm (x, z) tương đối miệng ao (z=0 tại miệng)
export function sectionProfile(model) {
  const { shape, spec } = model;
  const side = dir => {
    const a = dir > 0 ? 0 : Math.PI;
    const R = radiusAt(shape, a), T = toe(shape, spec, a), k = tanDeg(spec.bank), pts = [];
    for (let i = 0; i <= 32; i++) {
      const x = T + (R - T) * i / 32;
      pts.push([dir * x, -k * edgeDistance([dir * x, 0], shape)]);
    }
    return { R, T, bank: pts, outer: outerRadius(shape, spec.flare, a) };
  };
  return { right: side(1), left: side(-1) };
}
