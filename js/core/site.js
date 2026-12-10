// AQ FRAM DESIGN — khu đất: ranh giới, địa hình (điểm cao độ), san nền, ngập lũ, nước ngầm, địa chất, nước mưa,
// khoảng lùi / chồng lấn công trình, sử dụng đất, điều kiện cơ sở nuôi (an toàn sinh học) và thông tin còn thiếu.
import { polyArea, perimeter, inside } from './geom.js';
import { SUPPLY_ROLES } from './catalog.js';
import { trapManning } from './ditch.js';

// Địa chất: mái tối thiểu 1:m khuyến nghị, hệ số thấm so với sét, khuyến nghị
export const SOILS = [
  { label: 'Sét / sét pha (ít thấm)', slope: 1.5, seep: 1, note: 'Nền tốt cho ao đất; vẫn nên lót bạt ao nuôi siêu thâm canh.' },
  { label: 'Thịt pha cát', slope: 2, seep: 2, note: 'Nên lót bạt ao chứa / lắng để giảm thấm; mái ≥ 1:2.' },
  { label: 'Cát (thấm mạnh)', slope: 2.5, seep: 5, note: 'Ao đất không giữ được nước: lót bạt toàn bộ, mái ≥ 1:2,5, bờ có lõi sét hoặc bạt.' },
  { label: 'Đất phèn (acid sulfate)', slope: 2, seep: 1.5, note: 'Lót bạt toàn bộ, hạn chế đào vào tầng sinh phèn, bón vôi bờ, thu gom nước rỉ phèn.' },
  { label: 'Đất yếu / bùn', slope: 3, seep: 1, note: 'Mái ≥ 1:3, gia cố nền khung ao tròn (cọc, đệm cát), kiểm tra lún trước khi thi công.' },
  { label: 'Sỏi / đá phong hóa', slope: 1, seep: 4, note: 'Lót lớp cát / vải địa kỹ thuật dưới bạt chống thủng; khó đào, ưu tiên ao nổi.' },
];

// null = chưa có số liệu khảo sát (không kiểm tra, ghi vào danh sách thông tin còn thiếu)
export function siteDefaults() {
  return {
    boundary: [], margin: 15000, setback: 5000, levels: [], platform: null, padLevel: null,
    soil: null, groundwater: null, flood: null, freeboard: 300, rainHour: 100, rainDay: 200, runoff: 0.6,
    gridKm: null, waterTest: false, roadAccess: true,
    fence: true, crabFence: true, birdNet: true, disinfect: true,
  };
}
export const boundaryOf = s => (s.site && Array.isArray(s.site.boundary) && s.site.boundary.length >= 3 ? s.site.boundary : null);

// ---- hình học phụ ----
const segDist = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
};
export function edgeDist(p, poly) { let d = Infinity; for (let i = 0; i < poly.length; i++) d = Math.min(d, segDist(p, poly[i], poly[(i + 1) % poly.length])); return d; }
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function segsCross(a, b, c, d) { const d1 = cross(c, d, a), d2 = cross(c, d, b), d3 = cross(a, b, c), d4 = cross(a, b, d); return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)) && d1 && d2 && d3 && d4; }
export function polysOverlap(A, B) {
  if (A.some(p => inside(p, B)) || B.some(p => inside(p, A))) return true;
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) if (segsCross(A[i], A[(i + 1) % A.length], B[j], B[(j + 1) % B.length])) return true;
  return false;
}
export function footprintAreaOverlap(A, B) {
  const epsilon = 1e-6;
  const ax = A.map(p => p[0]), ay = A.map(p => p[1]);
  const bx = B.map(p => p[0]), by = B.map(p => p[1]);
  const low = Math.max(Math.min(...ay), Math.min(...by));
  const high = Math.min(Math.max(...ay), Math.max(...by));
  if (high - low <= epsilon || Math.min(Math.max(...ax), Math.max(...bx)) - Math.max(Math.min(...ax), Math.min(...bx)) <= epsilon) return false;
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) {
    if (segsCross(A[i], A[(i + 1) % A.length], B[j], B[(j + 1) % B.length])) return true;
  }
  // Giữa hai cao độ đỉnh liên tiếp, thứ tự các cạnh không đổi nếu chúng không cắt nhau.
  const levels = [low, ...ay.filter(y => y > low && y < high), ...by.filter(y => y > low && y < high), high].sort((a, b) => a - b);
  const crossings = (poly, y) => {
    const xs = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
    }
    return xs.sort((a, b) => a - b);
  };
  for (let k = 1; k < levels.length; k++) {
    if (levels[k] - levels[k - 1] <= epsilon) continue;
    const y = (levels[k - 1] + levels[k]) / 2;
    const a = crossings(A, y), b = crossings(B, y);
    for (let i = 0; i + 1 < a.length; i += 2) for (let j = 0; j + 1 < b.length; j += 2) {
      if (Math.min(a[i + 1], b[j + 1]) - Math.max(a[i], b[j]) > epsilon) return true;
    }
  }
  return false;
}
export const rectPts = (cx, cy, w, l, angDeg = 0, round = 0) => {
  const a = angDeg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const corners = [[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]];
  const points = round > 0 ? corners.flatMap(([x, y], corner) => {
    const arcX = x - Math.sign(x) * round, arcY = y - Math.sign(y) * round;
    return Array.from({ length: 13 }, (_, step) => {
      const angle = (corner + 2 + step / 12) * Math.PI / 2;
      return [arcX + round * Math.cos(angle), arcY + round * Math.sin(angle)];
    });
  }) : corners;
  return points.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
};
const circlePts = (cx, cy, r, n = 24) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(2 * Math.PI * i / n), cy + r * Math.sin(2 * Math.PI * i / n)]);
// Đa giác lùi vào trong d (dương = vào trong với đa giác ngược chiều kim đồng hồ)
export function insetPoly(poly, d) {
  const sgn = polyArea(poly) >= 0 ? 1 : -1;
  return poly.map((b, i) => {
    const a = poly[(i - 1 + poly.length) % poly.length], c = poly[(i + 1) % poly.length];
    const n = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l * sgn, dx / l * sgn]; };
    const n1 = n(a, b), n2 = n(b, c); let nx = n1[0] + n2[0], ny = n1[1] + n2[1]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const k = d / Math.max(0.3, nx * n1[0] + ny * n1[1]);
    return [b[0] + nx * k, b[1] + ny * k];
  });
}

// ---- địa hình: nội suy IDW (lũy thừa 2) từ các điểm cao độ [x, y, z] mm ----
export function groundAt(levels, x, y, fallback = 0) {
  const pts = (levels || []).filter(p => p && p.length >= 3 && p.every(Number.isFinite));
  if (!pts.length) return fallback;
  let w = 0, t = 0;
  for (const [px, py, pz] of pts) { const d2 = (px - x) ** 2 + (py - y) ** 2; if (d2 < 1) return pz; w += 1 / d2; t += pz / d2; }
  return t / w;
}
export function parseLevels(text) {
  return String(text || '').split(/[;\n]+/).map(t => t.trim()).filter(Boolean).map(t => t.split(/[ ,\t]+/).map(Number)).filter(q => q.length >= 3 && q.slice(0, 3).every(Number.isFinite)).map(q => q.slice(0, 3));
}
export const levelsText = levels => (levels || []).map(p => p.join(' ')).join('\n');

// Dấu chân công trình trên mặt bằng (đa giác) dùng cho kiểm tra ranh giới / chồng lấn / san nền
export function footprints(r, s, fullPondOutlines = false) {
  const out = [];
  for (const c of r.culturePonds) if (!c.error) {
    const outline = c.model.outer || c.model.rim;
    const points = fullPondOutlines ? outline : outline.filter((_, i, a) => a.length <= 48 || i % Math.ceil(a.length / 48) === 0);
    const footprint = { name: c.name, kind: 'pond', pts: points.map(q => [q[0] + c.x, q[1] + c.y]), z: c.crest };
    if (fullPondOutlines) footprint.src = c.src;
    out.push(footprint);
  }
  for (const a of r.auxPonds) if (!a.error) out.push({ name: a.name, kind: 'pond', pts: rectPts(a.x, a.y, a.data.outerLength, a.data.outerWidth, a.angle, a.data.outerRound), areaM2: (a.data.outerLength * a.data.outerWidth - (4 - Math.PI) * a.data.outerRound ** 2) / 1e6, z: a.crest });
  for (const g of s.gas) { const half = (g.kind === 'Round' ? +g.diameter : Math.max(+g.length, +g.width)) / 2 + (+g.wall || 0); out.push({ name: g.name, kind: 'ga', pts: circlePts(g.x, g.y, half, 12) }); }
  for (const e of s.equipment) out.push({ name: e.name, kind: 'eq', pts: rectPts(e.x, e.y, 5000, 4000) });
  for (const b of s.buildings || []) out.push({ name: b.name, kind: 'bld', pts: rectPts(b.x, b.y, +b.w, +b.l, +b.angle || 0) });
  return out;
}

// San nền phần đất ngoài ao trong ranh giới: lưới ô vuông, cao độ thiết kế = platform (mặc định Z đất TN)
export function leveling(s, r, fps) {
  const poly = boundaryOf(s); if (!poly) return null;
  const site = s.site, ground = Number(s.project.ground) || 0, platform = site.platform != null && site.platform !== '' ? Number(site.platform) : ground;
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const step = Math.max(2000, Math.sqrt((x1 - x0) * (y1 - y0) / 40000));
  const ponds = fps.filter(f => f.kind === 'pond').map(f => ({ pts: f.pts, bb: [Math.min(...f.pts.map(p => p[0])), Math.min(...f.pts.map(p => p[1])), Math.max(...f.pts.map(p => p[0])), Math.max(...f.pts.map(p => p[1]))] }));
  const inPond = (x, y) => ponds.some(f => x >= f.bb[0] && x <= f.bb[2] && y >= f.bb[1] && y <= f.bb[3] && inside([x, y], f.pts));
  let cut = 0, fill = 0, area = 0;
  for (let x = x0 + step / 2; x < x1; x += step) for (let y = y0 + step / 2; y < y1; y += step) {
    if (!inside([x, y], poly) || inPond(x, y)) continue;
    const dz = (groundAt(site.levels, x, y, ground) - platform) / 1000, a = step * step / 1e6;
    area += a; if (dz > 0) cut += dz * a; else fill += -dz * a;
  }
  return { platform, area, cut, fill, step };
}

// Lưu lượng nước mưa trên phần đất ngoài ao (mặt ao tự chứa mưa trong chiều cao an toàn) và rãnh thoát đề nghị (hình thang m = 1, i = 0,1 %, đất n = 0,025)
export function stormwater(s, landM2) {
  const st = s.site, q = st.runoff * st.rainHour / 1000 * landM2;
  let b = 0.3, y = 0.3;
  while (trapManning(b, y, 1, 0.001, 0.025) < q && b < 20) { if (y < 1.2) y += 0.1; else b += 0.2; }
  return { q, b: Math.round(b * 1000), h: Math.round((y + 0.2) * 1000), y };
}

// Kiểm tra khu đất: trả về { issues, landUse, leveling, storm, compliance, missing, footprints }
export function siteChecks(s, r, proj) {
  const issues = [], site = s.site || siteDefaults(), poly = boundaryOf(s), fps = footprints(r, s);
  const add = (sev, where, msg) => issues.push({ sev, where, msg });
  // ranh giới & khoảng lùi
  const setback = Number(site.setback) || 0;
  const bad = { out: [], near: [] };
  if (poly) {
    if (Math.abs(polyArea(poly)) < 1e6) add('LỖI', 'Khu đất', 'Ranh giới khu đất có diện tích < 1 m²: kiểm tra lại tọa độ.');
    for (const f of fps) {
      if (!f.pts.every(p => inside(p, poly))) { bad.out.push(f.name); add('LỖI', f.name, 'Nằm ngoài ranh giới khu đất.'); continue; }
      const d = Math.min(...f.pts.map(p => edgeDist(p, poly)));
      if (f.kind !== 'ga' && d < setback) { bad.near.push(f.name); add('CẢNH BÁO', f.name, `Cách ranh giới ${(d / 1000).toFixed(1)} m < khoảng lùi ${(setback / 1000).toFixed(1)} m.`); }
    }
  }
  // chồng lấn giữa các công trình (bỏ qua hố ga / trạm sát ao – được phép đặt sát bờ)
  for (let i = 0; i < fps.length; i++) for (let j = i + 1; j < fps.length; j++) {
    const A = fps[i], B = fps[j];
    if (A.kind === 'ga' || B.kind === 'ga') continue;
    if (polysOverlap(A.pts, B.pts)) add('LỖI', A.name, `Chồng lấn với ${B.name} trên mặt bằng.`);
  }
  // sử dụng đất
  const landM2 = poly ? Math.abs(polyArea(poly)) / 1e6 : (Number(s.project.area) || 0) * 1e4;
  const cultW = r.culturePonds.reduce((t, p) => t + (p.area || 0), 0), auxW = r.auxPonds.reduce((t, p) => t + (p.area || 0), 0);
  const bldA = (s.buildings || []).reduce((t, b) => t + (+b.w) * (+b.l) / 1e6, 0);
  const pondFoot = fps.filter(f => f.kind === 'pond').reduce((t, f) => t + (f.areaM2 ?? Math.abs(polyArea(f.pts)) / 1e6), 0);
  const landUse = { landM2, boundary: !!poly, perimeter: poly ? perimeter(poly) / 1000 : 4 * Math.sqrt(landM2), cultW, auxW, bldA, pondFoot, free: landM2 - pondFoot - bldA };
  if (poly && Number(s.project.area) > 0 && Math.abs(landM2 / 1e4 - s.project.area) / s.project.area > 0.1)
    add('CẢNH BÁO', 'Khu đất', `Diện tích theo ranh giới ${(landM2 / 1e4).toFixed(2)} ha khác diện tích nhập ${s.project.area} ha (> 10 %).`);
  if (landM2 > 0 && pondFoot + bldA > landM2) add('LỖI', 'Khu đất', `Diện tích ao + công trình ${((pondFoot + bldA) / 1e4).toFixed(2)} ha vượt diện tích khu đất ${(landM2 / 1e4).toFixed(2)} ha.`);
  // địa hình: cao độ đất tại ao khác số liệu khảo sát
  if (site.levels && site.levels.length) {
    for (const c of s.culture) { const zg = groundAt(site.levels, c.x, c.y, s.project.ground); if (Math.abs(zg - Number(c.ground)) > 200) add('CẢNH BÁO', c.name, `Z đất tại ao theo khảo sát ${(zg / 1000).toFixed(2)} m ≠ Z đất nhập ${(c.ground / 1000).toFixed(2)} m → bấm "Áp cao độ địa hình".`); }
    for (const a of s.aux) { const zg = groundAt(site.levels, a.x, a.y, s.project.ground); if (Math.abs(zg - Number(a.ground)) > 200) add('CẢNH BÁO', a.name, `Z đất tại ao theo khảo sát ${(zg / 1000).toFixed(2)} m ≠ Z đất nhập ${(a.ground / 1000).toFixed(2)} m → bấm "Áp cao độ địa hình".`); }
  }
  const lev = leveling(s, r, fps);
  // đắp tôn nền công trình tới cao độ nền (mái 1:1 ≈ +20 % khối lượng)
  const padZ = site.padLevel != null && site.padLevel !== '' ? Number(site.padLevel) : null;
  const padFill = padZ == null ? 0 : (s.buildings || []).reduce((t, b) => t + (+b.w) * (+b.l) / 1e6 * Math.max(0, padZ - groundAt(site.levels, b.x, b.y, Number(s.project.ground) || 0)) / 1000 * 1.2, 0);
  // ngập lũ / triều cường
  const flood = site.flood != null && site.flood !== '' ? Number(site.flood) : null, fb = Number(site.freeboard) || 0;
  if (flood != null) {
    for (const p of r.ponds) if (p.crest < flood + fb) add('CẢNH BÁO', p.name, `Z bờ / miệng ${(p.crest / 1000).toFixed(2)} m < Z lũ ${(flood / 1000).toFixed(2)} + ${(fb / 1000).toFixed(2)} m: nguy cơ ngập, tràn nước bẩn vào ao.`);
    const pad = site.padLevel != null && site.padLevel !== '' ? Number(site.padLevel) : lev ? lev.platform : Number(s.project.ground);
    if ((s.buildings || []).length && pad < flood + fb) add('CẢNH BÁO', 'Khu đất', `Cao độ nền công trình ${(pad / 1000).toFixed(2)} m < Z lũ + an toàn: nâng nền nhà, kho, trạm điện ≥ ${((flood + fb) / 1000).toFixed(2)} m (nhập "Cao độ nền công trình").`);
  }
  // nước ngầm: đội bạt khi tháo cạn
  const gw = site.groundwater != null && site.groundwater !== '' ? Number(site.groundwater) : null;
  if (gw != null) for (const p of r.ponds) if (p.bottom != null && gw > p.bottom) add('CẢNH BÁO', p.name, `Mực nước ngầm ${(gw / 1000).toFixed(2)} m cao hơn đáy ao ${(p.bottom / 1000).toFixed(2)} m: bạt bị đội khi tháo cạn → cần ống thoát nước / khí dưới bạt hoặc nâng đáy.`);
  // địa chất
  const soil = site.soil != null && site.soil !== '' ? SOILS[Number(site.soil)] : null;
  if (soil) {
    for (const a of r.auxPonds) if (!a.error && a.data.construction !== 2 && a.data.slope < soil.slope) add('CẢNH BÁO', a.name, `Mái 1:${a.data.slope} dốc hơn mức khuyến nghị 1:${soil.slope} cho nền "${soil.label}".`);
    if (soil.seep >= 4) {
      for (const a of r.auxPonds) if (!a.error && a.data.construction === 0) add('CẢNH BÁO', a.name, `Ao đất trên nền "${soil.label}" thấm mạnh: nên lót bạt.`);
      if (Number(s.project.pondType) === 0) add('CẢNH BÁO', 'Dự án', `Ao nuôi là ao đất trên nền "${soil.label}": nên lót bạt.`);
    }
    if (Number(site.soil) === 3) for (const a of r.auxPonds) if (!a.error && a.data.construction === 0) add('CẢNH BÁO', a.name, 'Ao đất trên đất phèn: nên lót bạt để tránh rỉ phèn.');
  }
  // nước mưa
  const storm = stormwater(s, Math.max(0, landM2 - pondFoot));
  storm.area = Math.max(0, landM2 - pondFoot);
  const drains = r.ditches.filter(d => !d.error && ['THOAT', 'XA'].includes(d.kind));
  storm.capacity = drains.reduce((t, d) => t + (d.qmax || 0), 0);
  storm.ok = storm.capacity >= storm.q;
  if (!drains.length) add('CẢNH BÁO', 'Khu đất', `Chưa có rãnh thoát nước mưa: Q mưa ${storm.q.toFixed(0)} m³/h → rãnh hình thang đề nghị b${storm.b} h${storm.h} mái 1:1 (bấm "Tạo rãnh thoát nước mưa").`);
  else if (!storm.ok) add('CẢNH BÁO', 'Khu đất', `Rãnh thoát nước mưa ${storm.capacity.toFixed(0)} m³/h < Q mưa ${storm.q.toFixed(0)} m³/h.`);
  for (const p of r.ponds) if (p.crest != null && p.water != null && p.crest - p.water < Number(site.rainDay) + 100)
    add('CẢNH BÁO', p.name, `Chiều cao an toàn ${(p.crest - p.water).toFixed(0)} mm < mưa 1 ngày ${site.rainDay} + 100 mm: cần cửa tràn hoặc hạ mực nước.`);
  // điều kiện cơ sở nuôi / an toàn sinh học (tham khảo QCVN 02-19:2014/BNNPTNT, kiểm tra bản hiện hành)
  const roles = new Set(r.ponds.map(p => p.role)), bt = new Set((s.buildings || []).flatMap(b => [b.type, ...(b.includes || [])]));
  const eqKinds = new Set(r.equipList.map(e => e.kind));
  const floodOk = flood == null ? null : !r.ponds.some(p => p.crest < flood + fb);
  const compliance = [
    ['Ao chứa / lắng xử lý nước cấp riêng', SUPPLY_ROLES.some(x => roles.has(x)), 'Cần ít nhất ao chứa hoặc ao lắng trước khi cấp vào ao nuôi.'],
    ['Ao / khu xử lý nước thải trước khi xả', ['LANGTHAI', 'XULYTHAI', 'XULYCUOI'].some(x => roles.has(x)), 'Nước thải, nước xả thu hoạch phải qua lắng / xử lý.'],
    ['Nơi chứa, xử lý bùn thải', roles.has('LANGBUN') || bt.has('SAN_BUN'), 'Ao lắng bùn hoặc sân phơi bùn; không xả bùn ra kênh.'],
    ['Tách riêng đường cấp và đường thải', r.lines.some(l => l.net === 'CAP') && r.lines.some(l => ['THAI', 'XA'].includes(l.net)), 'Không dùng chung kênh cấp – thoát.'],
    ['Hàng rào bao quanh khu nuôi', !!(site.fence && poly), 'Cần ranh giới khu đất và hàng rào.'],
    ['Rào chắn cua, động vật trung gian', !!site.crabFence, ''],
    ['Lưới chắn chim trên ao nuôi', !!site.birdNet, ''],
    ['Hố / khu khử trùng xe, người tại cổng', bt.has('KHU_KT'), 'Thêm công trình "Khu khử trùng".'],
    ['Kho thức ăn riêng', bt.has('KHO_TA'), ''],
    ['Kho hóa chất, chế phẩm riêng', bt.has('KHO_HC'), ''],
    ['Nhà vệ sinh, sinh hoạt tách khỏi khu ao', bt.has('NHA_AN') || bt.has('NHA_O'), ''],
    ['Phòng kiểm tra chất lượng nước', bt.has('LAB'), ''],
    ['Nguồn điện dự phòng (máy phát)', eqKinds.has('PHAT'), 'Mất điện quá 30 phút ở mật độ cao có thể làm tôm chết hàng loạt.'],
    ['Cao độ bờ ao trên mực lũ / triều cường', floodOk, flood == null ? 'Chưa nhập Z lũ.' : ''],
    ['Khoảng lùi tới ranh giới', poly ? !bad.out.length && !bad.near.length : null, poly ? '' : 'Chưa có ranh giới.'],
  ].map(([label, ok, note]) => ({ label, ok, note }));
  for (const c of compliance) if (c.ok === false) add('CẢNH BÁO', 'An toàn sinh học', `${c.label}: chưa đáp ứng.${c.note ? ' ' + c.note : ''}`);
  // thông tin quan trọng còn thiếu
  const missing = [];
  const need = (cond, label, why) => { if (cond) missing.push({ label, why }); };
  need(!s.project.owner, 'Chủ đầu tư', 'Bìa hồ sơ, khung tên bản vẽ.');
  need(!s.project.designer, 'Đơn vị thiết kế', 'Trách nhiệm pháp lý của hồ sơ.');
  need(!s.project.site, 'Địa điểm xây dựng', 'Thủ tục giao đất, môi trường.');
  need(!poly, 'Ranh giới khu đất (tọa độ)', 'Kiểm tra khoảng lùi, san nền, hàng rào, thoát nước mưa.');
  need(!(site.levels && site.levels.length), 'Khảo sát địa hình (điểm cao độ)', 'San nền, đào đắp từng ao, cao độ tự chảy.');
  need(site.soil == null || site.soil === '', 'Khảo sát địa chất', 'Mái dốc, thấm, nền móng khung ao, hố ga.');
  need(gw == null, 'Mực nước ngầm cao nhất', 'Chống đội bạt, chống đẩy nổi hố ga, bể.');
  need(flood == null, 'Cao độ lũ / triều cường lớn nhất', 'Cao độ bờ ao, nền nhà, trạm điện.');
  need(!site.waterTest, 'Kết quả phân tích nước nguồn', 'Độ mặn, pH, kiềm, kim loại, vi sinh → quy trình xử lý nước cấp.');
  need(site.gridKm == null || site.gridKm === '', 'Khoảng cách tới lưới điện trung thế', 'Chi phí đấu nối, trạm biến áp; quyết định chạy máy phát.');
  return { issues, landUse, leveling: lev, padFill, padLevel: padZ, storm, compliance, missing, footprints: fps, flood, groundwater: gw, soil };
}
// Rãnh thoát nước mưa chạy theo ranh giới (lùi vào trong), kích thước theo Q mưa
export function drainDitch(s, landM2) {
  const poly = boundaryOf(s); if (!poly) return null;
  const st = stormwater(s, landM2), pts = insetPoly(poly, Math.max(1500, (Number(s.site.setback) || 5000) / 2));
  return { kind: 'THOAT', b: st.b, h: st.h, m: 1, fb: 200, lining: 0, ground: Number(s.project.ground) || 0, i: 0.1, dir: 0, q: Math.round(st.q), pts: [...pts, pts[0]] };
}
