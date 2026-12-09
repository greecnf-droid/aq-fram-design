// AQ FRAM DESIGN — thiết bị: định cỡ quạt / ống nano, máy thổi, máy phát, bảng thiết bị (GD3, 7.8, 8.4).
import { EQUIP_RULES, EQUIP_TYPES, ofType, item as catItem } from './catalog.js';

export const hp = kw => kw / 0.746;
export const ceil = x => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : Math.floor(x) + 1;
// Số quạt = sinh khối (tấn) × HP/tấn / HP mỗi quạt, làm tròn lên, tối thiểu 1
export const fanCount = (biomassKg, it, rule = EQUIP_RULES.quatHpPerTon) => Math.max(1, ceil(biomassKg / 1000 * rule / hp(it[4])));
export const tubeLength = (biomassKg, rule = EQUIP_RULES.tubeMPerTon) => biomassKg / 1000 * rule;
// Vòng ống nano đồng tâm (ao tròn): ngoài cách mép nước 'edge', các vòng cách nhau 'spacing', không vào hố siphon
export function ringRadii(rw, edge, spacing, inner) { const out = []; for (let r = rw - edge; r > inner; r -= spacing) out.push(r); return out; }
export function lineOffsets(ww, edge, spacing) { const out = []; for (let y = ww / 2 - edge; y >= edge - ww / 2; y -= spacing) out.push(y); return out; }
export function takeRings(radii, need) { const out = []; let t = 0; for (const r of radii) if (need == null || t < need) { out.push(r); t += 2 * Math.PI * r / 1000; } return out; }
export function tubesLength(kind, geom, rings) {
  const feed = rings.length ? Math.abs(rings[0] - rings[rings.length - 1]) : 0;
  if (kind === 'CHUNHAT') return (rings.length * (geom[0] - 3000) + feed) / 1000;
  return (rings.reduce((s, r) => s + 2 * Math.PI * r, 0) + feed) / 1000;
}
// Vị trí quạt: ao tròn → vòng bán kính Rw − offset; ao khác → dọc chu vi mặt nước thu vào
export function fanPositions(kind, geom, n, offset) {
  if (kind === 'TRON') {
    const r = geom - offset, out = [];
    for (let i = 0; i < n; i++) { const a = 2 * Math.PI * (i + 0.5) / n; out.push({ p: [r * Math.cos(a), r * Math.sin(a)], dir: [Math.cos(a), Math.sin(a)] }); }
    return out;
  }
  let pts;
  if (kind === 'CHUNHAT') {
    const x = geom[0] / 2 - offset, y = geom[1] / 2 - offset;
    pts = [[-x, -y], [x, -y], [x, y], [-x, y]];
  } else pts = geom.map(p => { const d = Math.hypot(p[0], p[1]); return d > 2 * offset ? [p[0] * (d - offset) / d, p[1] * (d - offset) / d] : p; });
  let total = 0, q = pts[pts.length - 1];
  for (const p of pts) { total += Math.hypot(p[0] - q[0], p[1] - q[1]); q = p; }
  const step = total / n, out = [];
  let target = step / 2, acc = 0; q = pts[pts.length - 1];
  for (const p of pts) {
    const seg = Math.hypot(p[0] - q[0], p[1] - q[1]);
    while (out.length < n && target <= acc + seg) {
      const t = (target - acc) / seg, ang = Math.atan2(p[1] - q[1], p[0] - q[0]) - Math.PI / 2;
      out.push({ p: [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t], dir: [Math.cos(ang), Math.sin(ang)] });
      target += step;
    }
    acc += seg; q = p;
  }
  return out;
}
// Máy phát: kVA cần = kW lắp đặt × hệ số đồng thời / cosφ; chọn máy nhỏ nhất có kVA prime ≥ cần
export function genset(catalog, kwInstalled, rules = EQUIP_RULES) {
  const need = kwInstalled * rules.demandFactor / rules.powerFactor;
  let best = null;
  for (const it of ofType(catalog, 'PHAT')) if (it[5] >= need && (!best || it[5] < best[5])) best = it;
  return { need, item: best, count: best ? 1 : (() => { const big = ofType(catalog, 'PHAT').reduce((b, x) => !b || x[5] > b[5] ? x : b, null); return big ? Math.ceil(need / big[5]) : 0; })() };
}
// Máy thổi nhỏ nhất có Q ≥ nhu cầu; không có → máy lớn nhất × số máy (tf7:pick-blower)
export function pickBlower(catalog, needM3h) {
  let best = null, big = null;
  for (const it of ofType(catalog, 'THOI')) {
    if (it[6] !== 'm3/ph' || it[5] == null) continue;
    if (60 * it[5] >= needM3h && (!best || it[5] < best[5])) best = it;
    if (!big || it[5] > big[5]) big = it;
  }
  if (best) return { item: best, count: 1 };
  return big ? { item: big, count: ceil(needM3h / (60 * big[5])) } : null;
}
// Gợi ý từng ao (tf8:suggest): [tên, S, sinh khối kg, mã quạt, số quạt, mã ống, m ống]
export function suggest(name, area, yieldKg, fan, oxy, aeration) {
  const bio = area * yieldKg;
  return {
    name, area, biomass: bio, fan: fan ? fan[0] : '', fanQty: fan && aeration !== 2 ? fanCount(bio, fan) : 0,
    oxy: oxy ? oxy[0] : '', tube: oxy && aeration !== 1 ? ceil(tubeLength(bio)) : 0,
  };
}
// Khí cần cho ống nano (m3/h) = chiều dài × khí/m
export const tubeAir = (it, len) => it && it[6] === 'm3/h/m' ? len * it[5] : 0;

// Bảng thiết bị gom theo model + kiểm tra (tf3:schedule)
export function schedule(rows, catalog) {
  const groups = new Map();
  let kw = 0, tube = 0, air = 0, airSupply = 0;
  const hpCheck = [];
  for (const r of rows) {
    const it = catItem(catalog, r.model);
    if (!it) continue;
    const g = groups.get(r.model) || { model: r.model, label: `${it[2]} ${it[3]}`, kind: it[1], qty: 0, kw: it[4] };
    g.qty += r.qty; groups.set(r.model, g);
    if (it[4] != null && it[1] !== 'PHAT') kw += r.qty * it[4];
    if (r.length) tube += r.length;
    if (r.air) air += r.air;
    if (it[1] === 'THOI' && it[6] === 'm3/ph') airSupply += 60 * r.qty * it[5];
    if (it[1] === 'QUAT' && r.biomass > 0) {
      const v = r.qty * hp(it[4]) / (r.biomass / 1000);
      hpCheck.push({ pond: r.pond, hpPerTon: v, verdict: v < 2 ? 'THIẾU' : v > 3.33 ? 'DƯ NHIỀU' : 'ĐẠT' });
    }
  }
  const gen = genset(catalog, kw);
  return {
    groups: [...groups.values()], kwTotal: kw, gen, tube, air, airSupply, hpCheck,
    airVerdict: tube > 0 ? (airSupply === 0 ? 'CHƯA CÓ MÁY THỔI' : airSupply < air ? 'THIẾU KHÍ' : 'ĐẠT') : null,
    blowerHpNorm: tube / EQUIP_RULES.tubeMPerHp,
  };
}
// Đọc CSV catalogue (ma;loai;hang;model;kW;cap;don_vi;cap2;don_vi2;kich_thuoc;ghi_chu;nguon), dấu ; hoặc tab
export function parseCatalogLine(line) {
  const sep = line.includes(';') ? ';' : '\t', c = line.split(sep).map(s => s.trim().replace(/^"|"$/g, '').trim());
  if (c.length < 4 || !EQUIP_TYPES.some(t => t.code === c[1])) return null;
  const num = s => { if (s == null || s === '') return null; const v = Number(String(s).replace(',', '.')); return Number.isFinite(v) ? v : s; };
  return [c[0], c[1], c[2], c[3], num(c[4]), num(c[5]), c[6] || '', num(c[7]), c[8] || '', c[9] || '', c[10] || '', c[11] || 'Người dùng'];
}
export function mergeCatalog(base, extra) {
  const out = base.map(x => x.slice());
  for (const it of extra) { const i = out.findIndex(x => x[0] === it[0]); if (i >= 0) out[i] = it; else out.push(it); }
  return out;
}
export function catalogCsv(catalog) {
  const L = ['ma;loai;hang;model;kW;cap;don_vi;cap2;don_vi2;kich_thuoc;ghi_chu;nguon'];
  for (const it of catalog) L.push(it.map(v => v == null ? '' : typeof v === 'number' ? String(v) : String(v).replace(/;/g, ',')).join(';'));
  return L.join('\r\n');
}
