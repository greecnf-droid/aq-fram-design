// AQ FRAM DESIGN — rãnh cấp / rãnh thoát / mương xả thải hình thang (TAOAO 9.1 mục 26) và hố ga (mục 4, 8).
import { LININGS } from './catalog.js';

// Q (m3/h) kênh hình thang Manning: b, y (m), mái 1:m, dốc i (m/m), nhám n
export function trapManning(b, y, m, i, n) {
  const a = (b + m * y) * y, p = b + 2 * y * Math.sqrt(1 + m * m);
  if (a <= 0 || i <= 0) return 0;
  return 3600 * a * Math.pow(a / p, 2 / 3) * Math.sqrt(i) / n;
}
export function ditchDefaults(kind = 'CAP', ground = 0) {
  return { kind, b: kind === 'CAP' ? 600 : 800, h: 800, m: 1, fb: 200, lining: 0, ground, i: 0.1, dir: 0, q: 0 };
}
const len = pts => pts.slice(1).reduce((s, p, k) => s + Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]), 0);
// Tính rãnh (tf92:ditch-data); pts tim rãnh (mm)
export function ditchData(v, ptsIn) {
  const { b, h, m, fb, i, q } = v, lin = Number(v.lining), g = v.ground;
  if (![b, h, m, fb, i, q, g].every(Number.isFinite)) return 'Nhập số cho tất cả các ô.';
  if (!(b > 0 && b <= 50000)) return 'Rộng đáy b: 0..50000 mm.';
  if (!(h > 0 && h <= 20000)) return 'Sâu h: 0..20000 mm.';
  if (!(m >= 0 && m <= 10)) return 'Mái 1:m: 0..10.';
  if (!(fb >= 0 && fb < h)) return 'Độ cao an toàn phải ≥ 0 và < sâu h.';
  if (!(i >= 0 && i <= 10)) return 'Dốc dọc i: 0..10 %.';
  if (q < 0) return 'Q thiết kế ≥ 0.';
  if (!LININGS[lin]) return 'Kết cấu không hợp lệ.';
  let pts = ptsIn.filter((p, k) => k === 0 || Math.hypot(p[0] - ptsIn[k - 1][0], p[1] - ptsIn[k - 1][1]) > 1);
  if (pts.length < 2) return 'Tuyến rãnh cần ít nhất 2 điểm.';
  const L = len(pts);
  if (L < 1000) return 'Tuyến rãnh ngắn hơn 1 m.';
  if (Number(v.dir) === 1) pts = pts.slice().reverse();
  const n = LININGS[lin][1], he = h + i / 100 * L, area = hh => (b + m * hh) * hh;
  const vcut = L / 6 * (area(h) + 4 * area((h + he) / 2) + area(he)) / 1e9;
  const plin = lin === 0 ? 0 : L * (b + (h + he) * Math.sqrt(1 + m * m)) / 1e6;
  const y = (h - fb) / 1000, qmax = trapManning(b / 1000, y, m, i / 100, n), a0 = (b / 1000 + m * y) * y;
  return {
    pts, length: L, b, h, he, m, fb, i, lining: LININGS[lin][0], n, ground: g, zs: g - h, ze: g - he,
    topS: b + 2 * m * h, topE: b + 2 * m * he, vcut, liningArea: plin, qmax, v: a0 > 0 ? qmax / 3600 / a0 : 0, q, ok: q > 0 ? qmax >= q : null,
  };
}

// ---- Hố ga ----
export function gaDefaults() { return { kind: 'Box', length: 1200, width: 1200, diameter: 1200, wall: 200, base: 200, cover: 100, hasLid: true, sump: 300, top: 300, angle: 0 }; }
// Cao độ hố ga theo các ống vào (ao2:ga-levels): inlets [{invert, crown, grade, outer, inner}]
export function gaLevels(ga, inlets) {
  if (!inlets.length) return 'Hố ga chưa có ống vào.';
  const minInv = Math.min(...inlets.map(x => x.invert));
  const maxCrown = Math.max(...inlets.map(x => x.crown + x.grade / 100 * (x.outer - x.inner)));
  let floor = minInv - ga.sump;
  if (ga.floor != null) floor = Math.min(floor, ga.floor);
  const lid = ga.hasLid === false ? 0 : ga.cover;
  if (maxCrown > ga.top - lid) return 'Đỉnh ống vào cao hơn đáy nắp ga. Tăng cao độ đỉnh ga hoặc sửa cao độ ống.';
  if (floor >= ga.top - lid) return 'Không còn chiều cao thông thủy hố ga.';
  if (inlets.length > 30) return 'Tối đa 30 cửa ống/ga.';
  return { ...ga, inlets, floor, bottom: floor - ga.base };
}
export function gaShape(ga) {
  const w = ga.wall;
  if (ga.kind === 'Round') {
    const r = ga.diameter / 2;
    return { area: Math.PI * r * r, perimeter: Math.PI * ga.diameter, outerArea: Math.PI * (r + w) ** 2 };
  }
  return { area: ga.length * ga.width, perimeter: 2 * (ga.length + ga.width), outerArea: (ga.length + 2 * w) * (ga.width + 2 * w) };
}
// Thể tích bê tông hố ga (m3): thành, bản đáy, nắp (ao6:ga-volumes)
export function gaVolumes(ga) {
  const s = gaShape(ga), lid = ga.hasLid === false ? 0 : ga.cover;
  const hv = Math.max(0, ga.top - lid - ga.floor);
  return { wall: (s.outerArea - s.area) * hv / 1e9, base: s.outerArea * ga.base / 1e9, cover: lid > 0 ? s.outerArea * lid / 1e9 : 0, height: ga.top - ga.floor };
}
// Lưu lượng thải về ga hạ lưu = ao vào + ga thượng lưu (không lặp vòng)
export function gaFlow(name, gas, pondQ, seen = []) {
  if (seen.includes(name)) return 0;
  const ga = gas.find(g => g.name === name);
  if (!ga) return 0;
  let q = 0;
  for (const p of ga.ponds || []) q += pondQ[p] || 0;
  for (const up of gas.filter(g => g.outlet === name)) q += gaFlow(up.name, gas, pondQ, [...seen, name]);
  return q;
}
