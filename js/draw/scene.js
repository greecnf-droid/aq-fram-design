// Dựng "cảnh vẽ" (nguyên thủy hình học theo mm) dùng chung cho bản vẽ SVG trên màn hình và xuất DXF.
// Mỗi phần tử: {layer, t:'poly'|'circle'|'text', pts, closed, c:[x,y], r, text, h, align, color, dash, fill, w, ref}
import * as C from '../core/catalog.js';
import { sectionProfile, floorDepth, pipeInvert, radiusAt } from '../core/geom.js';
import { lineOffsets, FAN_TYPES, FAN_LAYOUTS } from '../core/equipment.js';
import { levee } from '../core/farm.js';
import { btype } from '../core/buildings.js';
import { insetPoly, rectPts } from '../core/site.js';

export const LAYERS = {
  AO: { name: 'FARM_AO', color: '#0b5d7a', aci: 5 }, CHAN: { name: 'FARM_AO_CHANMAI', color: '#5f8fa3', aci: 8 },
  NUOC: { name: 'FARM_MUCNUOC', color: '#2a9df4', aci: 4 }, BAT: { name: 'FARM_BATLOE', color: '#7c6fb0', aci: 6 },
  HO: { name: 'FARM_HOSIPHON', color: '#333', aci: 7 }, SIPHON: { name: 'FARM_ONGSIPHON', color: '#8e44ad', aci: 6 },
  PHU: { name: 'FARM_AOPHUTRO', color: '#1e6b52', aci: 3 }, BO: { name: 'FARM_BOBAO', color: '#a0855b', aci: 42 },
  GA: { name: 'FARM_HOGA', color: '#2d3436', aci: 7 }, TB: { name: 'FARM_THIETBI', color: '#e17055', aci: 30 },
  RANH: { name: 'FARM_RANH', color: '#8e5a2b', aci: 34 }, TEXT: { name: 'FARM_TEXT', color: '#0f2433', aci: 7 },
  DIM: { name: 'FARM_DIM', color: '#555', aci: 8 }, KHUNG: { name: 'FARM_KHUNG', color: '#0f2433', aci: 7 },
  DAT: { name: 'FARM_DAT', color: '#8d6e4a', aci: 33 }, QUAT: { name: 'FARM_QUAT', color: '#d35400', aci: 30 },
  NANO: { name: 'FARM_NANO', color: '#00a3c4', aci: 4 },
  RG: { name: 'FARM_RANHGIOI', color: '#c0392b', aci: 1 }, NHA: { name: 'FARM_CONGTRINH', color: '#6d4c41', aci: 32 },
  CD: { name: 'FARM_CAODO', color: '#7f8c8d', aci: 8 },
};
for (const n of C.NETS) LAYERS['NET_' + n.code] = { name: n.layer, color: n.color, aci: n.aci };

const tr = (pts, x, y) => pts.map(p => [p[0] + x, p[1] + y]);
const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const rect = (cx, cy, w, hh, a = 0) => [[-w / 2, -hh / 2], [w / 2, -hh / 2], [w / 2, hh / 2], [-w / 2, hh / 2]].map(p => { const q = rot(p, a); return [q[0] + cx, q[1] + cy]; });
const mid = pts => { let best = 0, k = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d > best) { best = d; k = i; } } return k ? [(pts[k][0] + pts[k - 1][0]) / 2, (pts[k][1] + pts[k - 1][1]) / 2, Math.atan2(pts[k][1] - pts[k - 1][1], pts[k][0] - pts[k - 1][0])] : [pts[0][0], pts[0][1], 0]; };
const f2 = x => (x / 1000).toFixed(2);

// ===== KÝ HIỆU QUẠT NƯỚC theo loại (mặt bằng, mm) =====
// f = { p, flow, axis } tương đối tâm (cx, cy); type: CANH | DAI | TUABIN | PHUN; wheels: số bánh cánh
export function fanSymbol(type, f, wheels, cx, cy, ref, opt = {}) {
  const out = [], L = 'QUAT', v = f.flow, u = f.axis, o = [cx + f.p[0], cy + f.p[1]];
  const at = (a, b) => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b];
  const box = (a, b, wa, wb) => [at(a - wa / 2, b - wb / 2), at(a + wa / 2, b - wb / 2), at(a + wa / 2, b + wb / 2), at(a - wa / 2, b + wb / 2)];
  const arrow = (a, b0, len, w = 260) => [at(a, b0), at(a, b0 + len - 2 * w), at(a - w, b0 + len - 2 * w), at(a, b0 + len), at(a + w, b0 + len - 2 * w), at(a, b0 + len - 2 * w)];
  const P = (pts, extra = {}) => out.push({ layer: L, t: 'poly', pts, closed: true, ref, ...extra });
  if (type === 'CANH' || type === 'DAI') {
    const n = Math.max(1, wheels || 2), long = type === 'DAI', gap = long ? 700 : 900, D = 700, Wd = 420;
    // vị trí bánh cánh dọc trục
    let pos;
    if (long) pos = Array.from({ length: n }, (_, i) => -(600 + i * gap));            // motor ở đầu ngoài (+u), dàn vào trong
    else { pos = []; for (let i = 0; i < n; i++) { const k = Math.floor(i / 2) + 1, sd = i % 2 ? -1 : 1; pos.push(sd * (250 + Wd / 2 + (k - 1) * gap + 200)); } }
    const a1 = Math.min(...pos) - Wd / 2 - 250, a2 = long ? 450 : Math.max(...pos) + Wd / 2 + 250;
    out.push({ layer: L, t: 'poly', pts: [at(a1, 0), at(a2, 0)], w: 2, ref });                         // trục
    for (const a of pos) P(box(a, 0, Wd, D), { fill: '#f39c5a' });                                       // bánh cánh
    const floats = long ? [a1, ...pos.filter((_, i) => i % 3 === 2).map(a => a - Wd / 2 - 120), 250] : [a1 + 120, a2 - 120];
    for (const a of floats) P(box(a, 0, 240, 1500), { fill: '#f6e3c9' });                                 // phao
    P(box(long ? 250 : 0, 0, 560, 480), { fill: '#d35400' });                                             // motor + hộp số
    P(arrow((a1 + a2) / 2, D / 2 + 150, 1300), { fill: '#d35400' });                                      // hướng đẩy nước
  } else if (type === 'TUABIN') {
    out.push({ layer: L, t: 'circle', c: o, r: 520, fill: '#f6e3c9', ref });                             // phao tròn
    out.push({ layer: L, t: 'circle', c: o, r: 240, fill: '#d35400', ref });                             // motor
    out.push({ layer: L, t: 'poly', pts: [at(0, 0), at(0, 1500)], w: 2, ref });                          // trục nghiêng
    P(box(0, 1650, 520, 160), { fill: '#f39c5a' });                                                       // chân vịt
    P(arrow(0, 1800, 1400), { fill: '#d35400' });                                                         // dòng phun xuống / đẩy
  } else {
    out.push({ layer: L, t: 'circle', c: o, r: 600, fill: '#f6e3c9', ref });
    out.push({ layer: L, t: 'circle', c: o, r: 220, fill: '#d35400', ref });
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); out.push({ layer: L, t: 'poly', pts: [[o[0] + c * 750, o[1] + s * 750], [o[0] + c * 1350, o[1] + s * 1350]], w: 1.5, ref }); }
  }
  if (opt.label) out.push({ layer: 'TEXT', t: 'text', c: at(0, -1300), text: opt.label, h: 600, ref });
  return out;
}

// Offset polyline (mối nối vát) — dùng cho mép rãnh
export function offsetLine(pts, d) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[Math.min(pts.length - 1, i + 1)];
    const n1 = i > 0 ? norm(a, b) : norm(b, c), n2 = i < pts.length - 1 ? norm(b, c) : n1;
    let nx = n1[0] + n2[0], ny = n1[1] + n2[1]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const cos = nx * n1[0] + ny * n1[1], k = d / Math.max(0.3, cos);
    out.push([b[0] + nx * k, b[1] + ny * k]);
  }
  return out;
}
function norm(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }

// ===== MẶT BẰNG TỔNG THỂ =====
export function sitePlan(r, s, opt = {}) {
  const out = [], push = o => out.push(o);
  const show = opt.layers || {};
  const on = k => show[k] !== false;
  // ao nuôi
  for (const c of r.culturePonds) {
    const ref = { type: 'culture', name: c.name };
    if (c.error) { push({ layer: 'AO', t: 'circle', c: [c.x, c.y], r: 15000, dash: true, color: '#c0392b', ref }); push({ layer: 'TEXT', t: 'text', c: [c.x, c.y], text: c.name + ' (lỗi)', h: 2000, color: '#c0392b', ref }); continue; }
    const m = c.model;
    if (m.outer && on('flare')) push({ layer: 'BAT', t: 'poly', pts: tr(m.outer, c.x, c.y), closed: true, dash: true, ref });
    push({ layer: 'AO', t: 'poly', pts: tr(m.rim, c.x, c.y), closed: true, fill: '#d8eef7', w: 2, ref });
    if (on('detail')) {
      push({ layer: 'NUOC', t: 'poly', pts: tr(m.water, c.x, c.y), closed: true, dash: true, ref });
      push({ layer: 'CHAN', t: 'poly', pts: tr(m.toe, c.x, c.y), closed: true, ref });
      push({ layer: 'HO', t: 'circle', c: [c.x, c.y], r: m.spec.pitMouth / 2, ref });
    }
    // ống siphon → hố ga
    const ga = r.gas.find(g => g.name === c.src.ga) || s.gas.find(g => g.name === c.src.ga);
    if (ga && on('siphon')) {
      const a = Math.atan2(ga.y - c.y, ga.x - c.x), L = Math.hypot(ga.x - c.x, ga.y - c.y);
      push({ layer: 'SIPHON', t: 'poly', pts: [[c.x, c.y], [c.x + Math.cos(a) * L, c.y + Math.sin(a) * L]], w: 1.5, ref });
    }
    if (c.equip && on('equip')) {
      const kind = c.equip.tubeKind;
      if (c.equip.fanQty > 0) {
        for (const f of c.equip.fans || []) for (const it of fanSymbol(c.equip.fanType, f, c.equip.fanWheels, c.x, c.y, ref)) push(it);
      }
      if (on('detail')) {
        if (kind === 'TRON') for (const rr of c.equip.rings || []) push({ layer: 'NANO', t: 'circle', c: [c.x, c.y], r: rr, dash: true, ref });
        else if (kind === 'CHUNHAT' && c.equip.tubeGeom) for (const y of c.equip.rings || []) push({ layer: 'NANO', t: 'poly', pts: [[c.x - c.equip.tubeGeom[0] / 2 + 1500, c.y + y], [c.x + c.equip.tubeGeom[0] / 2 - 1500, c.y + y]], dash: true, ref });
      }
    }
    if (on('labels')) {
      push({ layer: 'TEXT', t: 'text', c: [c.x, c.y + 2600], text: c.name, h: 2200, bold: true, ref });
      push({ layer: 'TEXT', t: 'text', c: [c.x, c.y - 3200], text: `S=${c.area.toFixed(0)} m² · V=${c.volume.toFixed(0)} m³`, h: 1200, ref });
    }
  }
  // ao phụ trợ
  for (const a of r.auxPonds) {
    const ref = { type: 'aux', name: a.name }, role = C.AUX_ROLES.find(x => x.code === a.role) || {};
    if (a.error) { push({ layer: 'PHU', t: 'poly', pts: rect(a.x, a.y, 20000, 15000), closed: true, dash: true, color: '#c0392b', ref }); push({ layer: 'TEXT', t: 'text', c: [a.x, a.y], text: a.name + ' (lỗi)', h: 2000, color: '#c0392b', ref }); continue; }
    const d = a.data, ang = (a.angle || 0) * Math.PI / 180;
    const contour = (length, width, round) => rectPts(a.x, a.y, length, width, a.angle, round);
    if (on('detail')) push({ layer: 'BO', t: 'poly', pts: contour(d.toeLength, d.toeWidth, d.toeRound), closed: true, dash: true, ref });
    push({ layer: 'BO', t: 'poly', pts: contour(d.outerLength, d.outerWidth, d.outerRound), closed: true, fill: '#efe6d6', ref });
    push({ layer: 'PHU', t: 'poly', pts: contour(d.length, d.width, d.round), closed: true, fill: hexA(role.color || '#2f80ed', 0.22), w: 2, color: role.color, ref });
    if (on('detail')) {
      push({ layer: 'NUOC', t: 'poly', pts: contour(d.waterLength, d.waterWidth, d.waterRound), closed: true, dash: true, ref });
      push({ layer: 'CHAN', t: 'poly', pts: contour(d.bottomLength, d.bottomWidth, d.bottomRound), closed: true, ref });
      for (const b of d.baffleLines) push({ layer: 'PHU', t: 'poly', pts: b.map(p => { const q = rot(p, ang); return [q[0] + a.x, q[1] + a.y]; }), w: 2, ref });
    }
    if (on('labels')) {
      push({ layer: 'TEXT', t: 'text', c: [a.x, a.y + 1800], text: a.name, h: 2200, bold: true, ref });
      push({ layer: 'TEXT', t: 'text', c: [a.x, a.y - 1400], text: `${role.label || a.role} · V=${a.volume.toFixed(0)} m³`, h: 1200, ref });
    }
  }
  // hố ga
  for (const g of s.gas) {
    const ref = { type: 'ga', name: g.name }, ang = (g.angle || 0) * Math.PI / 180, w = Number(g.wall) || 0;
    if (g.kind === 'Round') { push({ layer: 'GA', t: 'circle', c: [g.x, g.y], r: g.diameter / 2 + w, fill: '#dfe6e9', ref }); push({ layer: 'GA', t: 'circle', c: [g.x, g.y], r: g.diameter / 2, ref }); }
    else { push({ layer: 'GA', t: 'poly', pts: rect(g.x, g.y, +g.length + 2 * w, +g.width + 2 * w, ang), closed: true, fill: '#dfe6e9', ref }); push({ layer: 'GA', t: 'poly', pts: rect(g.x, g.y, +g.length, +g.width, ang), closed: true, ref }); }
    if (on('labels')) push({ layer: 'TEXT', t: 'text', c: [g.x + 2200, g.y + 1600], text: g.name, h: 1600, align: 'left', bold: true, ref });
  }
  // tuyến
  for (const l of r.lines) {
    if (!l.pts || l.pts.length < 2 || show['NET_' + l.net] === false) continue;
    const ref = { type: 'line', name: l.name }, n = C.net(l.net);
    push({ layer: 'NET_' + l.net, t: 'poly', pts: l.pts, w: l.errors ? 3 : 2, color: l.errors ? '#e74c3c' : n.color, dash: l.net === 'DIEN' || l.net === 'KHI' ? 'dot' : false, ref });
    if (on('labels')) { const [mx, my, ang] = mid(l.pts); push({ layer: 'TEXT', t: 'text', c: [mx, my + 700], text: `${l.name} ${l.sizeLabel.replace('Tự chọn cáp theo tải + sụt áp', '')}`, h: 1000, rot: ang, color: n.color, ref }); }
  }
  // rãnh
  for (const d of s.ditches) {
    if (!d.pts || d.pts.length < 2 || !on('ditch')) continue;
    const ref = { type: 'ditch', name: d.name }, top = (Number(d.b) + 2 * Number(d.m) * Number(d.h)) / 2;
    push({ layer: 'RANH', t: 'poly', pts: d.pts, dash: 'center', ref });
    push({ layer: 'RANH', t: 'poly', pts: offsetLine(d.pts, top), w: 1.5, ref });
    push({ layer: 'RANH', t: 'poly', pts: offsetLine(d.pts, -top), w: 1.5, ref });
    if (on('labels')) { const [mx, my, ang] = mid(d.pts); push({ layer: 'TEXT', t: 'text', c: [mx, my], text: `${d.name} b${d.b}`, h: 1200, rot: ang, ref }); }
  }
  // ranh giới khu đất, khoảng lùi, điểm cao độ
  const site = s.site || {};
  if (site.boundary && site.boundary.length >= 3 && on('site')) {
    push({ layer: 'RG', t: 'poly', pts: site.boundary, closed: true, w: 2.5, dash: 'center', ref: { type: 'site', name: 'Khu đất' } });
    if (+site.setback > 0) push({ layer: 'RG', t: 'poly', pts: insetPoly(site.boundary, +site.setback), closed: true, dash: true, color: '#e8a29a' });
    site.boundary.forEach((p, i) => push({ layer: 'RG', t: 'text', c: [p[0], p[1] + 1500], text: 'M' + (i + 1), h: 1500, color: '#c0392b', bold: true }));
    if (on('labels')) { const xs = site.boundary.map(p => p[0]), ys = site.boundary.map(p => p[1]); push({ layer: 'RG', t: 'text', c: [(Math.min(...xs) + Math.max(...xs)) / 2, Math.max(...ys) + 4000], text: `RANH GIỚI KHU ĐẤT — S = ${(r.site ? r.site.landUse.landM2 / 1e4 : 0).toFixed(2)} ha`, h: 2400, color: '#c0392b', bold: true }); }
  }
  if (on('levels')) for (const [x, y, z] of site.levels || []) {
    push({ layer: 'CD', t: 'poly', pts: [[x - 800, y], [x + 800, y]] }, { layer: 'CD', t: 'poly', pts: [[x, y - 800], [x, y + 800]] });
    push({ layer: 'CD', t: 'text', c: [x + 1000, y + 900], text: '+' + (z / 1000).toFixed(2), h: 1200, align: 'left' });
  }
  // công trình phụ trợ
  if (on('bld')) for (const b of s.buildings || []) {
    const ref = { type: 'bld', name: b.name }, t = btype(b.type), ang = (+b.angle || 0) * Math.PI / 180;
    push({ layer: 'NHA', t: 'poly', pts: rect(b.x, b.y, +b.w, +b.l, ang), closed: true, fill: hexA(t.color, 0.18), w: 2, color: t.color, ref });
    if (on('labels')) { push({ layer: 'TEXT', t: 'text', c: [b.x, b.y + 300], text: b.name, h: Math.min(1400, +b.l / 3), bold: true, ref }); push({ layer: 'TEXT', t: 'text', c: [b.x, b.y - Math.min(1400, +b.l / 3)], text: t.label, h: Math.min(800, +b.l / 5), ref }); }
  }
  // trạm thiết bị
  for (const e of s.equipment) {
    const ref = { type: 'eq', name: e.name }, it = C.item(r.catalog, e.model);
    push({ layer: 'TB', t: 'poly', pts: rect(e.x, e.y, 5000, 4000), closed: true, fill: '#fde3d6', w: 2, ref });
    if (on('labels')) { push({ layer: 'TEXT', t: 'text', c: [e.x, e.y + 300], text: e.name, h: 1400, bold: true, ref }); push({ layer: 'TEXT', t: 'text', c: [e.x, e.y - 3300], text: `${e.role || ''} ${it ? it[3] : e.model} ×${e.qty}`, h: 900, ref }); }
  }
  return out;
}
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }

// ===== CHI TIẾT AO NUÔI: MẶT BẰNG =====
export function pondPlan(c, r) {
  const out = [], m = c.model, sp = m.spec, ref = { type: 'culture', name: c.name };
  if (m.outer) out.push({ layer: 'BAT', t: 'poly', pts: m.outer, closed: true, dash: true, ref });
  out.push({ layer: 'AO', t: 'poly', pts: m.rim, closed: true, fill: '#e3f2f9', w: 2, ref });
  out.push({ layer: 'NUOC', t: 'poly', pts: m.water, closed: true, dash: true, ref });
  out.push({ layer: 'CHAN', t: 'poly', pts: m.toe, closed: true, ref });
  out.push({ layer: 'HO', t: 'circle', c: [0, 0], r: sp.pitMouth / 2, ref }, { layer: 'HO', t: 'circle', c: [0, 0], r: sp.pitBottom / 2, ref });
  // ống siphon theo hướng hố ga
  const ga = r.gas.find(g => g.name === c.src.ga);
  const a = ga ? Math.atan2(ga.y - c.y, ga.x - c.x) : 0, full = c.pipe ? c.pipe.span : radiusAt(m.shape, 0) + sp.flare + sp.extension;
  const Lr = Math.max(...(m.outer || m.rim).map(p => Math.hypot(p[0], p[1]))) + 4000, L = Math.min(full, Lr);
  const u = [Math.cos(a), Math.sin(a)], nrm = [-u[1], u[0]], hw = sp.pipe / 2;
  out.push({ layer: 'SIPHON', t: 'poly', pts: [[nrm[0] * hw, nrm[1] * hw], [u[0] * L + nrm[0] * hw, u[1] * L + nrm[1] * hw], [u[0] * L - nrm[0] * hw, u[1] * L - nrm[1] * hw], [-nrm[0] * hw, -nrm[1] * hw]], closed: true, fill: '#d7c4e6', ref });
  out.push({ layer: 'TEXT', t: 'text', c: [u[0] * L * 0.6 + nrm[0] * 1500, u[1] * L * 0.6 + nrm[1] * 1500], text: `Ống siphon OD${sp.pipe} i=${sp.pipeGrade}% → ${c.src.ga || 'hố ga'} (L=${(c.pipe ? c.pipe.length : full / 1000).toFixed(1)} m)`, h: 700, rot: Math.abs(a) > Math.PI / 2 ? a + Math.PI : a, ref });
  // thiết bị
  if (c.equip) {
    const kind = c.equip.tubeKind;
    if (c.equip.fanQty > 0) {
      (c.equip.fans || []).forEach((f, i) => out.push(...fanSymbol(c.equip.fanType, f, c.equip.fanWheels, 0, 0, ref, { label: 'Q' + (i + 1) })));
    }
    if (kind === 'TRON') for (const rr of c.equip.rings || []) out.push({ layer: 'NANO', t: 'circle', c: [0, 0], r: rr, dash: true, ref });
    else if (kind === 'CHUNHAT' && c.equip.tubeGeom) for (const y of c.equip.rings || []) out.push({ layer: 'NANO', t: 'poly', pts: [[-c.equip.tubeGeom[0] / 2 + 1500, y], [c.equip.tubeGeom[0] / 2 - 1500, y]], dash: true, ref });
  }
  // mặt cắt A-A
  const R = Math.max(...m.rim.map(p => Math.abs(p[0]))) + sp.flare + 2500;
  out.push({ layer: 'DIM', t: 'poly', pts: [[-R, 0], [R, 0]], dash: 'center' });
  out.push({ layer: 'TEXT', t: 'text', c: [-R - 800, 600], text: 'A', h: 1400, bold: true }, { layer: 'TEXT', t: 'text', c: [R + 800, 600], text: 'A', h: 1400, bold: true });
  const yTop = Math.max(...(m.outer || m.rim).map(p => p[1]));
  out.push({ layer: 'TEXT', t: 'text', c: [0, yTop + 2500], text: `MẶT BẰNG ${c.name} — ${m.shape.kind === 'circle' ? 'ao tròn D' + (2 * m.shape.r / 1000).toFixed(1) + ' m' : m.shape.kind === 'box' ? 'ao chữ nhật ' + (m.shape.w / 1000).toFixed(1) + '×' + (m.shape.h / 1000).toFixed(1) + ' m' : 'ao đa giác'}`, h: 1300, bold: true });
  const e = c.equip;
  if (e && e.fanQty > 0 && e.fanType) {
    const lay = (FAN_LAYOUTS.find(x => x[0] === e.fanLayout) || ['', ''])[1].replace(/ \(.*\)$/, '').toLowerCase();
    out.push({ layer: 'TEXT', t: 'text', c: [0, yTop + 900], text: `Quạt: ${e.fanQty} × ${e.fan} — ${FAN_TYPES[e.fanType].short}${e.fanWheels ? ', ' + e.fanWheels + ' bánh cánh' : ''}; bố trí ${lay}${e.fanType === 'PHUN' ? '' : ', dòng chảy ' + (e.fanDir === 'cw' ? 'cùng' : 'ngược') + ' chiều kim đồng hồ'}`, h: 700 });
  }
  return out;
}

// ===== CHI TIẾT AO NUÔI: MẶT CẮT A-A (x theo mm, y = cao độ mm, phóng đứng vScale) =====
export function pondSection(c, vScale = 2) {
  const out = [], m = c.model, sp = m.spec, prof = sectionProfile(m), Z = z => z * vScale;
  const zr = sp.rim, P = (x, z) => [x, Z(z)];
  const bankL = prof.left.bank.map(p => P(p[0], zr + p[1])), bankR = prof.right.bank.map(p => P(p[0], zr + p[1]));
  const floor = [];
  const T1 = prof.left.T, T2 = prof.right.T, rm = sp.pitMouth / 2, rb = sp.pitBottom / 2, zPit = zr - sp.depth - sp.pitDepth;
  for (let i = 0; i <= 16; i++) { const x = -T1 + (T1 - rm) * i / 16; floor.push(P(x, zr - floorDepth(sp, Math.abs(x)))); }
  floor.push(P(-rb, zPit), P(rb, zPit));
  for (let i = 0; i <= 16; i++) { const x = rm + (T2 - rm) * i / 16; floor.push(P(x, zr - floorDepth(sp, x))); }
  const RL = prof.left.R, RR = prof.right.R;
  const flareL = [P(-RL - sp.flare, zr - sp.drop), P(-RL - sp.flare, zr), P(-RL, zr)], flareR = [P(RR, zr), P(RR + sp.flare, zr), P(RR + sp.flare, zr - sp.drop)];
  const liner = [...flareL, ...bankL.slice().reverse().slice(1), ...floor.slice(1, -1), ...bankR.slice(1), ...flareR.slice(1)];
  out.push({ layer: 'AO', t: 'poly', pts: [...bankL.slice().reverse(), ...floor, ...bankR], w: 2.5 });
  out.push({ layer: 'BAT', t: 'poly', pts: liner, dash: true });
  // đất tự nhiên + mực nước
  const ext = Math.max(RL, RR) + sp.flare + 4000;
  out.push({ layer: 'DAT', t: 'poly', pts: [P(-ext, sp.ground), P(ext, sp.ground)], dash: 'center' });
  const wl = m.water.map(p => p[0]), wx = [Math.min(...wl), Math.max(...wl)];
  out.push({ layer: 'NUOC', t: 'poly', pts: [P(-Math.abs(wx[0]), sp.water), P(Math.abs(wx[1]), sp.water)], w: 1.5 });
  // ống siphon
  const full = c.pipe ? c.pipe.span : RR + sp.flare + sp.extension, L = Math.min(full, RR + sp.flare + 4000), pts = [];
  for (let i = 0; i <= 24; i++) { const x = (L) * i / 24; pts.push(P(x, pipeInvert(sp, x))); }
  out.push({ layer: 'SIPHON', t: 'poly', pts, w: 2 });
  out.push({ layer: 'SIPHON', t: 'poly', pts: pts.map(p => [p[0], p[1] + Z(sp.pipe)]), w: 1 });
  // ghi chú cao độ
  const tag = (x, z, label, side = 1) => { out.push({ layer: 'DIM', t: 'poly', pts: [P(x, z), P(x + side * 2500, z)] }); out.push({ layer: 'TEXT', t: 'text', c: [x + side * 2600, Z(z) + 150], text: label, h: 650, align: side > 0 ? 'left' : 'right' }); };
  tag(-RL - sp.flare - 300, zr, `Miệng ao ${f2(zr)}`, -1);
  tag(-Math.abs(wx[0]) - 200, sp.water, `MNTK ${f2(sp.water)}`, -1);
  tag(-ext + 1000, sp.ground, `Đất TN ${f2(sp.ground)}`, -1);
  tag(T2 + 200, zr - floorDepth(sp, T2), `Chân mái ${f2(zr - floorDepth(sp, T2))}`, 1);
  tag(rb + 200, zPit, `Đáy hố ${f2(zPit)}`, 1);
  tag(L, pipeInvert(sp, L), full > L ? `Đáy ống ${f2(pipeInvert(sp, L))} → ${c.src.ga || 'ga'} ${f2(pipeInvert(sp, full))}` : `Đáy ống ${f2(pipeInvert(sp, L))}`, 1);
  out.push({ layer: 'TEXT', t: 'text', c: [0, Z(zr) + 2200], text: `MẶT CẮT A-A ${c.name} (tỷ lệ đứng ×${vScale})`, h: 1100, bold: true });
  out.push({ layer: 'TEXT', t: 'text', c: [-T1 / 2, Z(zr - sp.depth) - 1400], text: `Mái ${sp.bank}° · đáy dốc ${sp.grade}% về tâm`, h: 650 });
  return out;
}

// ===== AO PHỤ TRỢ: MẶT CẮT NGANG =====
export function auxSection(a, vScale = 2) {
  const d = a.data, Z = z => z * vScale, out = [];
  const lv = levee(d.length, d.width, d.levee, d.leveeSlope, d.crest, d.ground);
  const W = d.width / 2, Wb = d.bottomWidth / 2, b = d.levee, toe = lv.toeOffset;
  const pts = [[-W - toe, d.ground], [-W - b, d.crest], [-W, d.crest], [-Wb, d.bottom], [Wb, d.bottom], [W, d.crest], [W + b, d.crest], [W + toe, d.ground]].map(p => [p[0], Z(p[1])]);
  out.push({ layer: 'PHU', t: 'poly', pts, w: 2.5 });
  out.push({ layer: 'DAT', t: 'poly', pts: [[-W - toe - 3000, Z(d.ground)], [W + toe + 3000, Z(d.ground)]], dash: 'center' });
  out.push({ layer: 'NUOC', t: 'poly', pts: [[-d.waterWidth / 2, Z(d.water)], [d.waterWidth / 2, Z(d.water)]], w: 1.5 });
  const tag = (x, z, t) => { out.push({ layer: 'DIM', t: 'poly', pts: [[x, Z(z)], [x + 2500, Z(z)]] }); out.push({ layer: 'TEXT', t: 'text', c: [x + 2600, Z(z) + 150], text: t, h: 650, align: 'left' }); };
  tag(W + b, d.crest, `Đỉnh bờ ${f2(d.crest)}`); tag(d.waterWidth / 2, d.water, `MNTK ${f2(d.water)}`); tag(Wb, d.bottom, `Đáy ${f2(d.bottom)}`); tag(W + toe, d.ground, `Đất TN ${f2(d.ground)}`);
  out.push({ layer: 'TEXT', t: 'text', c: [0, Z(d.crest) + 2000], text: `MẶT CẮT NGANG ${a.name} (đứng ×${vScale}) · mái 1:${d.slope} · bờ ${(b / 1000).toFixed(1)} m`, h: 900, bold: true });
  return out;
}

// ===== HỐ GA: MẶT CẮT =====
export function gaSection(g, vScale = 1) {
  if (g.error) return [];
  const out = [], Z = z => z * vScale, w = +g.wall, L = g.kind === 'Round' ? +g.diameter : +g.length, lid = g.hasLid === false ? 0 : +g.cover;
  const x0 = -L / 2, x1 = L / 2;
  out.push({ layer: 'GA', t: 'poly', pts: [[x0 - w, Z(g.top)], [x0 - w, Z(g.bottom)], [x1 + w, Z(g.bottom)], [x1 + w, Z(g.top)], [x1, Z(g.top)], [x1, Z(g.floor)], [x0, Z(g.floor)], [x0, Z(g.top)]], closed: true, fill: '#dfe6e9', w: 2 });
  if (lid) out.push({ layer: 'GA', t: 'poly', pts: [[x0 - w, Z(g.top)], [x1 + w, Z(g.top)], [x1 + w, Z(g.top - lid)], [x0 - w, Z(g.top - lid)]], closed: true, fill: '#b2bec3' });
  for (const [i, inl] of g.inlets.entries()) {
    const hh = (inl.crown - inl.invert);
    out.push({ layer: 'SIPHON', t: 'circle', c: [x0 + (i + 0.5) * L / g.inlets.length, Z(inl.invert + hh / 2)], r: Math.max(40, hh / 2 * vScale) });
  }
  const tag = (z, t) => { out.push({ layer: 'DIM', t: 'poly', pts: [[x1 + w + 200, Z(z)], [x1 + w + 1500, Z(z)]] }); out.push({ layer: 'TEXT', t: 'text', c: [x1 + w + 1600, Z(z) + 60], text: t, h: 220, align: 'left' }); };
  tag(g.top, `Đỉnh ga ${f2(g.top)}`); tag(g.floor, `Sàn ga ${f2(g.floor)}`); tag(g.bottom, `Đáy móng ${f2(g.bottom)}`);
  out.push({ layer: 'TEXT', t: 'text', c: [0, Z(g.top) + 500], text: `MẶT CẮT HỐ GA ${g.name}`, h: 300, bold: true });
  return out;
}

export function bounds(items) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const addp = (x, y) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
  for (const it of items) {
    if (it.t === 'poly') for (const p of it.pts) addp(p[0], p[1]);
    else if (it.t === 'circle') { addp(it.c[0] - it.r, it.c[1] - it.r); addp(it.c[0] + it.r, it.c[1] + it.r); }
    else if (it.t === 'text') {
      // ước lượng bề rộng chữ để khung nhìn không cắt nhãn
      const w = 0.55 * it.h * String(it.text).length, hh = it.h / 2;
      const xa = it.align === 'left' ? 0 : it.align === 'right' ? -w : -w / 2;
      if (!it.rot) { addp(it.c[0] + xa, it.c[1] - hh); addp(it.c[0] + xa + w, it.c[1] + hh); } else addp(it.c[0], it.c[1]);
    }
  }
  if (!Number.isFinite(x0)) return [-50000, -50000, 50000, 50000];
  return [x0, y0, x1, y1];
}
