// Xuất bản vẽ DXF (AutoCAD R12 ASCII, đơn vị mm): bộ 7 tờ KT-01..KT-07 đặt cạnh nhau, mỗi tờ có khung và khung tên.
import { LAYERS, sitePlan, pondPlan, pondSection, auxSection, gaSection, bounds } from '../draw/scene.js';
import { APP } from '../core/project.js';
import * as C from '../core/catalog.js';

const LT = { true: 'DASHED', center: 'CENTER', dot: 'DOT' };
// Chữ Unicode → \U+XXXX (AutoCAD đọc được trong DXF R12)
const u = t => String(t ?? '').replace(/[^\x20-\x7e]/g, c => '\\U+' + c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0'));
const n = v => (Math.round(v * 1000) / 1000).toString();

class Dxf {
  constructor() { this.e = []; }
  g(code, val) { this.e.push(String(code), String(val)); }
  layerOf(it) { return (LAYERS[it.layer] || LAYERS.TEXT).name; }
  common(it, layer) { this.g(8, layer || this.layerOf(it)); if (it.dash) this.g(6, LT[it.dash] || 'DASHED'); if (it.color === '#c0392b' || it.color === '#e74c3c') this.g(62, 1); }
  poly(it, dx = 0, dy = 0) {
    this.g(0, 'POLYLINE'); this.common(it); this.g(66, 1); this.g(10, 0); this.g(20, 0); this.g(30, 0); this.g(70, it.closed ? 1 : 0);
    for (const p of it.pts) { this.g(0, 'VERTEX'); this.g(8, this.layerOf(it)); this.g(10, n(p[0] + dx)); this.g(20, n(p[1] + dy)); this.g(30, 0); }
    this.g(0, 'SEQEND'); this.g(8, this.layerOf(it));
  }
  circle(it, dx = 0, dy = 0) { this.g(0, 'CIRCLE'); this.common(it); this.g(10, n(it.c[0] + dx)); this.g(20, n(it.c[1] + dy)); this.g(30, 0); this.g(40, n(it.r)); }
  text(it, dx = 0, dy = 0) {
    const hA = it.align === 'left' ? 0 : it.align === 'right' ? 2 : 1, x = n(it.c[0] + dx), y = n(it.c[1] + dy);
    this.g(0, 'TEXT'); this.g(8, this.layerOf(it)); if (it.color === '#c0392b') this.g(62, 1);
    this.g(10, x); this.g(20, y); this.g(30, 0); this.g(40, n(it.h)); this.g(1, u(it.text)); this.g(7, 'AQ');
    let a = it.rot ? it.rot * 180 / Math.PI : 0; if (a > 90) a -= 180; if (a < -90) a += 180; if (a) this.g(50, n(a));
    this.g(72, hA); this.g(11, x); this.g(21, y); this.g(31, 0); this.g(73, 2);
  }
  add(items, dx = 0, dy = 0) { for (const it of items) { if (it.t === 'poly' && it.pts.length >= 2) this.poly(it, dx, dy); else if (it.t === 'circle') this.circle(it, dx, dy); else if (it.t === 'text' && it.text) this.text(it, dx, dy); } }
  build(extMin, extMax, ltscale) {
    const H = [];
    const g = (c, v) => H.push(String(c), String(v));
    g(0, 'SECTION'); g(2, 'HEADER'); g(9, '$ACADVER'); g(1, 'AC1009'); g(9, '$INSUNITS'); g(70, 4); g(9, '$DWGCODEPAGE'); g(3, 'ANSI_1258');
    g(9, '$EXTMIN'); g(10, n(extMin[0])); g(20, n(extMin[1])); g(30, 0); g(9, '$EXTMAX'); g(10, n(extMax[0])); g(20, n(extMax[1])); g(30, 0); g(9, '$LTSCALE'); g(40, n(ltscale)); g(0, 'ENDSEC');
    g(0, 'SECTION'); g(2, 'TABLES');
    g(0, 'TABLE'); g(2, 'LTYPE'); g(70, 5);
    const lt = (name, desc, pat) => { g(0, 'LTYPE'); g(2, name); g(70, 0); g(3, desc); g(72, 65); g(73, pat.length); g(40, n(pat.reduce((t, x) => t + Math.abs(x), 0))); for (const p of pat) g(49, n(p)); };
    lt('CONTINUOUS', 'Solid line', []); lt('DASHED', '__ __ __', [12, -6]); lt('CENTER', '____ _ ____', [30, -6, 6, -6]); lt('DOT', '. . . .', [0.5, -6]);
    g(0, 'ENDTAB');
    const layers = Object.values(LAYERS);
    g(0, 'TABLE'); g(2, 'LAYER'); g(70, layers.length + 1);
    g(0, 'LAYER'); g(2, '0'); g(70, 0); g(62, 7); g(6, 'CONTINUOUS');
    for (const L of layers) { g(0, 'LAYER'); g(2, L.name); g(70, 0); g(62, L.aci); g(6, 'CONTINUOUS'); }
    g(0, 'ENDTAB');
    g(0, 'TABLE'); g(2, 'STYLE'); g(70, 1); g(0, 'STYLE'); g(2, 'AQ'); g(70, 0); g(40, 0); g(41, 1); g(50, 0); g(71, 0); g(42, 2.5); g(3, 'arial.ttf'); g(4, ''); g(0, 'ENDTAB');
    g(0, 'ENDSEC');
    g(0, 'SECTION'); g(2, 'ENTITIES');
    return H.concat(this.e, ['0', 'ENDSEC', '0', 'EOF']).join('\r\n');
  }
}

// Bảng (đường kẻ + chữ) tại góc trên trái (x0, y0), cỡ chữ th
function tableItems(x0, y0, title, cols, rows, widths, th) {
  const out = [], rh = th * 2.2, W = widths.reduce((a, b) => a + b, 0);
  out.push({ layer: 'TEXT', t: 'text', c: [x0, y0 + rh * 0.8], text: title, h: th * 1.4, align: 'left', bold: true });
  const all = [cols, ...rows];
  all.forEach((r, i) => {
    const y = y0 - i * rh;
    out.push({ layer: 'KHUNG', t: 'poly', pts: [[x0, y], [x0 + W, y]] });
    let x = x0;
    r.forEach((v, j) => { out.push({ layer: 'TEXT', t: 'text', c: [x + th * 0.4, y - rh / 2], text: String(v ?? ''), h: th, align: 'left' }); x += widths[j]; });
  });
  const yb = y0 - all.length * rh;
  out.push({ layer: 'KHUNG', t: 'poly', pts: [[x0, yb], [x0 + W, yb]] });
  let x = x0;
  for (const w of [0, ...widths]) { x += w; out.push({ layer: 'KHUNG', t: 'poly', pts: [[x, y0], [x, yb]] }); }
  return out;
}
const f = (v, d = 2) => v == null || !Number.isFinite(v) ? '' : v.toFixed(d);

// Danh mục bản vẽ (dùng chung cho thuyết minh)
export const DRAWING_SHEETS = [
  ['KT-01', 'Tổng mặt bằng bố trí farm', 'Ranh giới, ao nuôi, ao phụ trợ, hố ga, trạm, công trình, rãnh, điểm cao độ'],
  ['KT-02', 'Mặt bằng mạng cấp nước', 'Tuyến cấp (bơm), tuyến tự chảy, trạm bơm, ao chứa – lắng'],
  ['KT-03', 'Mặt bằng thoát nước, thải, xả', 'Ống siphon, tuyến thải, tuyến xả, rãnh thoát nước mưa, ao xử lý thải'],
  ['KT-04', 'Mặt bằng điện – khí', 'Tuyến cáp, tuyến khí, quạt, ống nano, trạm thổi khí, máy phát'],
  ['KT-05', 'Chi tiết ao nuôi điển hình', 'Mặt bằng + mặt cắt từng loại ao nuôi / ương (tỷ lệ đứng ×3)'],
  ['KT-06', 'Chi tiết ao phụ trợ & hố ga', 'Mặt cắt ao phụ trợ (×3), mặt cắt hố ga (phóng ×5)'],
  ['KT-07', 'Bảng thống kê', 'Ao nuôi, ao phụ trợ, công trình, vật tư tổng hợp, khái toán'],
];
const NET_SETS = { 'KT-02': ['CAP', 'TUCHAY'], 'KT-03': ['THAI', 'XA'], 'KT-04': ['DIEN', 'KHI'] };
const DROP = { 'KT-02': ['SIPHON', 'QUAT', 'NANO', 'CD'], 'KT-03': ['QUAT', 'NANO', 'CD'], 'KT-04': ['SIPHON', 'RANH', 'CD'] };
function shiftItems(items, dx, dy) {
  return items.map(it => { const o = { ...it }; if (it.pts) o.pts = it.pts.map(p => [p[0] + dx, p[1] + dy]); if (it.c) o.c = [it.c[0] + dx, it.c[1] + dy]; return o; });
}
// Xếp các khối (mỗi khối là danh sách item) theo cột, cách nhau gap; trả về item đã dịch
function stack(blocks, gap, maxH) {
  const out = []; let x = 0, y = 0, colW = 0;
  for (const b of blocks.filter(b => b && b.length)) {
    const [bx0, by0, bx1, by1] = bounds(b), w = bx1 - bx0, hh = by1 - by0;
    if (y !== 0 && -y + hh > maxH) { x += colW + gap; y = 0; colW = 0; }
    out.push(...shiftItems(b, x - bx0, y - by1));
    y -= hh + gap; colW = Math.max(colW, w);
  }
  return out;
}
const titled = (items, text, th) => { if (!items.length) return items; const [x0, , x1, y1] = bounds(items); return [...items, { layer: 'TEXT', t: 'text', c: [(x0 + x1) / 2, y1 + th * 1.8], text, h: th, bold: true }]; };

export function exportDxf(r, s) {
  const D = new Dxf(), lineNet = new Map(s.lines.map(l => [l.name, l.net]));
  const base = sitePlan(r, s, { layers: { detail: false } });
  const [sx0, , sx1] = base.length ? bounds(base) : [0, 0, 100000];
  const thSite = Math.max(600, Math.min(2500, (sx1 - sx0) / 160));
  const filtered = code => base.filter(it => {
    const nets = NET_SETS[code]; if (!nets) return true;
    if (DROP[code].includes(it.layer)) return false;
    if (it.layer.startsWith('NET_')) return nets.includes(it.layer.slice(4));
    if (it.ref && it.ref.type === 'line') return nets.includes(lineNet.get(it.ref.name));
    return true;
  });
  const sheets = [];
  for (const code of ['KT-01', 'KT-02', 'KT-03', 'KT-04']) sheets.push({ code, items: filtered(code), th: thSite });
  // KT-05: mỗi loại ao (vai trò + hình + kích thước) một mặt bằng + mặt cắt
  const kinds = new Map();
  for (const c of r.culturePonds) if (!c.error) { const k = c.role + '|' + c.model.shape.kind + '|' + Math.round(c.model.areaRim); if (!kinds.has(k)) kinds.set(k, c); }
  const pondBlocks = [...kinds.values()].slice(0, 4).map(c => {
    const pl = pondPlan(c, r), sec = pondSection(c, 3), th = Math.max(400, (bounds(pl)[2] - bounds(pl)[0]) / 50);
    return stack([titled(pl, `MẶT BẰNG AO ${c.name} (${(r.culturePonds.filter(q => !q.error && q.role === c.role && Math.round(q.model.areaRim) === Math.round(c.model.areaRim)).length)} ao cùng loại)`, th), titled(sec, `MẶT CẮT A-A AO ${c.name} — TỶ LỆ ĐỨNG ×3`, th)], th * 6, Infinity);
  });
  const p5 = stackRow(pondBlocks);
  sheets.push({ code: 'KT-05', items: p5, th: p5.length ? Math.max(400, (bounds(p5)[2] - bounds(p5)[0]) / 160) : 500 });
  // KT-06: mặt cắt ao phụ trợ (mỗi vai trò 1) + hố ga (×5)
  const auxK = new Map(); for (const a of r.auxPonds) if (!a.error && !auxK.has(a.role)) auxK.set(a.role, a);
  const auxBlocks = [...auxK.values()].slice(0, 8).map(a => { const sec = auxSection(a, 3), [x0, , x1] = bounds(sec); return titled(sec, `MẶT CẮT AO ${a.name}`, Math.max(500, (x1 - x0) / 60)); });
  const gaBlocks = r.gas.filter(g => !g.error).slice(0, 3).map(g => { const sec = gaSection(g, 1).map(it => scaleItem(it, 5)), [x0, , x1] = bounds(sec); return titled(sec, `MẶT CẮT HỐ GA ${g.name} (PHÓNG ×5)`, Math.max(500, (x1 - x0) / 40)); });
  const p6blocks = [...auxBlocks, ...gaBlocks];
  const maxH6 = p6blocks.length ? Math.max(...p6blocks.map(b => { const q = bounds(b); return q[3] - q[1]; })) * 3.5 : 1;
  const p6 = stack(p6blocks, p6blocks.length ? Math.max(3000, maxH6 / 20) : 0, maxH6);
  sheets.push({ code: 'KT-06', items: p6, th: p6.length ? Math.max(400, (bounds(p6)[2] - bounds(p6)[0]) / 160) : 500 });
  // KT-07: bảng
  const tt = 600, T = [];
  const pondRows = r.culturePonds.filter(p => !p.error).map(p => [p.name, C.roleLabel(p.role), f(p.area, 1), f(p.volume, 1), f(p.model.quantities.liner, 1), 'OD' + p.model.spec.pipe, f(p.pipe.length, 1), p.src.ga || '', p.equip ? String(p.equip.fanQty) : '', p.equip ? f(p.equip.tube, 0) : '']);
  T.push(tableItems(0, 0, 'BẢNG THỐNG KÊ AO NUÔI', ['Ao', 'Loại', 'S nước m²', 'V m³', 'Bạt m²', 'Ống', 'L ống m', 'Hố ga', 'Quạt', 'Nano m'], pondRows, [6, 7, 8, 8, 8, 6, 7, 6, 5, 6].map(w => w * tt), tt));
  if (r.auxPonds.length) T.push(tableItems(0, 0, 'BẢNG THỐNG KÊ AO PHỤ TRỢ', ['Ao', 'Chức năng', 'Dài m', 'Rộng m', 'S nước m²', 'V m³'], r.auxPonds.filter(a => !a.error).map(a => [a.name, C.roleLabel(a.role), f(a.src.length / 1000, 1), f(a.src.width / 1000, 1), f(a.area, 0), f(a.volume, 0)]), [7, 18, 7, 7, 9, 9].map(w => w * tt), tt));
  if ((r.buildings || []).length) T.push(tableItems(0, 0, 'BẢNG CÔNG TRÌNH PHỤ TRỢ', ['Ký hiệu', 'Công trình', 'Dài m', 'Rộng m', 'S m²'], r.buildings.map(b => [b.name, b.typeLabel, f(b.w / 1000, 1), f(b.l / 1000, 1), f(b.area, 0)]), [7, 26, 7, 7, 8].map(w => w * tt), tt));
  T.push(tableItems(0, 0, 'BẢNG TỔNG HỢP VẬT TƯ', ['STT', 'Hạng mục', 'Quy cách', 'ĐV', 'KL tịnh', 'HH%', 'KL đặt'], r.bomSummary.map((b, i) => [i + 1, b.item, b.spec, b.unit, f(b.net, 2), b.waste, f(b.order, 2)]), [4, 24, 22, 4, 9, 5, 9].map(w => w * tt), tt));
  if (r.capex) T.push(tableItems(0, 0, 'KHÁI TOÁN ĐẦU TƯ (TRIỆU ĐỒNG)', ['Nhóm', 'Giá trị', '%'], [...Object.entries(r.capex.byGroup).map(([k, v]) => [k, f(v / 1e6, 0), f(100 * v / r.capex.total, 1)]), ['TỔNG', f(r.capex.total / 1e6, 0), '100']], [16, 10, 6].map(w => w * tt), tt));
  const t7 = stack(T, tt * 6, Math.max(60000, ...T.map(b => { const q = bounds(b); return q[3] - q[1]; })));
  sheets.push({ code: 'KT-07', items: t7, th: tt * 1.2 });
  // ghép các tờ cạnh nhau, mỗi tờ có khung + khung tên
  let X = 0, ext = [Infinity, Infinity, -Infinity, -Infinity];
  const date = new Date().toLocaleDateString('vi-VN');
  for (const sh of sheets) {
    const meta = DRAWING_SHEETS.find(d => d[0] === sh.code), th = sh.th;
    if (!sh.items.length) sh.items = [{ layer: 'TEXT', t: 'text', c: [0, 0], text: 'Không có đối tượng', h: th }];
    const [x0, y0, x1, y1] = bounds(sh.items);
    const fx0 = x0 - th * 6, fy0 = y0 - th * 16, fx1 = Math.max(x1 + th * 6, fx0 + th * 72), fy1 = y1 + th * 10;
    const dx = X - fx0, dy = -fy0;
    D.add(sh.items, dx, dy);
    const tbW = th * 64, tbH = th * 10, tx = fx1 - tbW, ty0 = fy0;
    D.add([
      { layer: 'TEXT', t: 'text', c: [(x0 + x1) / 2, y1 + th * 5], text: `${meta[1].toUpperCase()} — ${s.project.name}`, h: th * 2.2, bold: true },
      { layer: 'KHUNG', t: 'poly', pts: [[fx0, fy0], [fx1, fy0], [fx1, fy1], [fx0, fy1]], closed: true },
      { layer: 'KHUNG', t: 'poly', pts: [[tx, ty0], [fx1, ty0], [fx1, ty0 + tbH], [tx, ty0 + tbH]], closed: true },
      { layer: 'KHUNG', t: 'poly', pts: [[tx, ty0 + tbH * 0.62], [fx1, ty0 + tbH * 0.62]] },
      { layer: 'KHUNG', t: 'poly', pts: [[tx, ty0 + tbH * 0.3], [fx1, ty0 + tbH * 0.3]] },
      { layer: 'KHUNG', t: 'poly', pts: [[fx1 - th * 12, ty0], [fx1 - th * 12, ty0 + tbH * 0.62]] },
      { layer: 'TEXT', t: 'text', c: [tx + th, ty0 + tbH * 0.81], text: s.project.name + (s.project.site ? ' — ' + s.project.site : ''), h: th * 1.4, align: 'left', bold: true },
      { layer: 'TEXT', t: 'text', c: [tx + th, ty0 + tbH * 0.46], text: meta[1] + (s.project.owner ? ' | CĐT: ' + s.project.owner : ''), h: th * 1.1, align: 'left' },
      { layer: 'TEXT', t: 'text', c: [tx + th, ty0 + tbH * 0.15], text: `Đơn vị: mm | ${APP.name} ${APP.version} | ${date}${s.project.designer ? ' | TK: ' + s.project.designer : ''}`, h: th * 0.8, align: 'left' },
      { layer: 'TEXT', t: 'text', c: [fx1 - th * 6, ty0 + tbH * 0.31], text: sh.code, h: th * 2.2, bold: true },
    ], dx, dy);
    ext = [Math.min(ext[0], fx0 + dx), Math.min(ext[1], fy0 + dy), Math.max(ext[2], fx1 + dx), Math.max(ext[3], fy1 + dy)];
    X = fx1 + dx + th * 20;
  }
  return D.build([ext[0], ext[1]], [ext[2], ext[3]], Math.max(100, thSite / 2));
}
// Xếp các khối thành một hàng ngang
function stackRow(blocks) {
  const out = []; let x = 0;
  for (const b of blocks.filter(b => b && b.length)) { const [bx0, , bx1, by1] = bounds(b); out.push(...shiftItems(b, x - bx0, -by1)); x += bx1 - bx0 + Math.max(8000, (bx1 - bx0) * 0.15); }
  return out;
}
function scaleItem(it, k) {
  const o = { ...it };
  if (it.pts) o.pts = it.pts.map(p => [p[0] * k, p[1] * k]);
  if (it.c) o.c = [it.c[0] * k, it.c[1] * k];
  if (it.r) o.r = it.r * k;
  if (it.h) o.h = it.h * k;
  return o;
}
