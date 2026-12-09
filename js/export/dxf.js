// Xuất bản vẽ DXF (AutoCAD R12 ASCII, đơn vị mm): mặt bằng tổng thể theo lớp, chi tiết ao điển hình, mặt cắt, bảng, khung tên.
import { LAYERS, sitePlan, pondPlan, pondSection, auxSection, gaSection, bounds } from '../draw/scene.js';
import { APP } from '../core/project.js';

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

export function exportDxf(r, s) {
  const D = new Dxf();
  const site = sitePlan(r, s, {});
  const [x0, y0, x1, y1] = site.length ? bounds(site) : [0, 0, 100000, 100000];
  const W = x1 - x0, Hh = y1 - y0, th = Math.max(600, Math.min(2500, W / 160));
  D.add(site);
  site.length && D.add([{ layer: 'TEXT', t: 'text', c: [(x0 + x1) / 2, y1 + th * 5], text: 'MẶT BẰNG TỔNG THỂ FARM — ' + s.project.name, h: th * 2.2, bold: true }]);
  // chi tiết bên phải
  let cx = x1 + Math.max(30000, W * 0.15), top = y1;
  const c = r.culturePonds.find(p => !p.error);
  if (c) {
    const plan = pondPlan(c, r), [px0, py0, px1, py1] = bounds(plan), dx = cx - px0, dy = top - py1;
    D.add(plan, dx, dy);
    const sec = pondSection(c, 3), [sx0, sy0, sx1, sy1] = bounds(sec), dx2 = cx - sx0, dy2 = top - (py1 - py0) - 12000 - sy1;
    D.add(sec, dx2, dy2);
    top = dy2 + sy0 - 15000;
    cx += 0;
  }
  const a = r.auxPonds.find(p => !p.error);
  if (a) { const sec = auxSection(a, 3), [ax0, , , ay1] = bounds(sec), [, ay0] = bounds(sec); D.add(sec, cx - ax0, top - ay1); top = top - (ay1 - ay0) - 15000; }
  const g = r.gas.find(x => !x.error);
  if (g) { const sec = gaSection(g, 1).map(it => scaleItem(it, 5)), [gx0, gy0, , gy1] = bounds(sec); D.add([{ layer: 'TEXT', t: 'text', c: [cx, top + 1500], text: '(phóng ×5)', h: 900, align: 'left' }]); D.add(sec, cx - gx0, top - gy1); top = top - (gy1 - gy0) - 15000; }
  // bảng ao nuôi + vật tư tổng hợp dưới mặt bằng
  const tt = th * 0.8;
  const pondRows = r.culturePonds.filter(p => !p.error).map(p => [p.name, f(p.area, 1), f(p.volume, 1), f(p.model.quantities.liner, 1), 'OD' + p.model.spec.pipe, f(p.pipe.length, 1), p.src.ga || '', p.equip ? String(p.equip.fanQty) : '', p.equip ? f(p.equip.tube, 0) : '']);
  let ty = y0 - th * 8;
  const t1 = tableItems(x0, ty, 'BẢNG THỐNG KÊ AO NUÔI', ['Ao', 'S nước m²', 'V m³', 'Bạt m²', 'Ống', 'L ống m', 'Hố ga', 'Quạt', 'Nano m'], pondRows, [6, 8, 8, 8, 6, 7, 6, 5, 6].map(w => w * tt), tt);
  D.add(t1);
  const t1h = (pondRows.length + 1) * tt * 2.2 + tt * 6;
  const bomRows = r.bomSummary.map((b, i) => [i + 1, b.item, b.spec, b.unit, f(b.net, 2), b.waste, f(b.order, 2)]);
  D.add(tableItems(x0, ty - t1h, 'BẢNG TỔNG HỢP VẬT TƯ', ['STT', 'Hạng mục', 'Quy cách', 'ĐV', 'KL tịnh', 'HH%', 'KL đặt'], bomRows, [4, 22, 22, 4, 9, 5, 9].map(w => w * tt), tt));
  const bottom = ty - t1h - (bomRows.length + 2) * tt * 2.2 - th * 6;
  // khung tên
  const fx0 = x0 - th * 6, fy0 = Math.min(bottom, top) - th * 10, fx1 = Math.max(x1, cx + 60000) + th * 6, fy1 = y1 + th * 12;
  D.add([{ layer: 'KHUNG', t: 'poly', pts: [[fx0, fy0], [fx1, fy0], [fx1, fy1], [fx0, fy1]], closed: true }]);
  const tbW = th * 60, tbH = th * 9, tx = fx1 - tbW, ty0 = fy0;
  D.add([
    { layer: 'KHUNG', t: 'poly', pts: [[tx, ty0], [fx1, ty0], [fx1, ty0 + tbH], [tx, ty0 + tbH]], closed: true },
    { layer: 'KHUNG', t: 'poly', pts: [[tx, ty0 + tbH / 2], [fx1, ty0 + tbH / 2]] },
    { layer: 'TEXT', t: 'text', c: [tx + th, ty0 + tbH * 0.75], text: s.project.name + (s.project.site ? ' — ' + s.project.site : ''), h: th * 1.5, align: 'left', bold: true },
    { layer: 'TEXT', t: 'text', c: [tx + th, ty0 + tbH * 0.25], text: `Bản vẽ: Mặt bằng tổng thể & chi tiết | Đơn vị: mm | ${APP.name} ${APP.version} | ${new Date().toLocaleDateString('vi-VN')}${s.project.designer ? ' | TK: ' + s.project.designer : ''}`, h: th * 0.9, align: 'left' },
  ]);
  return D.build([fx0, fy0], [fx1, fy1], Math.max(100, th / 2));
}
function scaleItem(it, k) {
  const o = { ...it };
  if (it.pts) o.pts = it.pts.map(p => [p[0] * k, p[1] * k]);
  if (it.c) o.c = [it.c[0] * k, it.c[1] * k];
  if (it.r) o.r = it.r * k;
  if (it.h) o.h = it.h * k;
  return o;
}
