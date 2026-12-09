// AQ FRAM DESIGN — mô hình dự án và bộ máy tính toán tổng (tương đương quy trình TF / TFCAPNHAT / TFKIEMTRA của TAOAO 9.1).
import * as C from './catalog.js';
import { buildPond, pipeDeveloped, pipeInvert, pitVolume, radiusAt, outerRadius, pipeFactor } from './geom.js';
import { hydroInput, recommend, evaluate, hydroReport, pumpPoint, npshAvail, pnFor, pickPump } from './hydraulics.js';
import { PIPE_CATALOG } from './pipes.js';
import { projectDefaults, projectData, auxData, auxDefaults, auxPlan, stageYield, levelsFor, gridCenters, sizeFor } from './farm.js';
import { suggest, schedule, tubeAir, genset, pickBlower, ringRadii, takeRings, tubesLength, lineOffsets, fanPositions, hp } from './equipment.js';
import { checkLine, errorsOf, chainLines, lineQuantities, trench, startCheck, fittings, cablePick, cablePickCB, current, vdrop, cbFor, pickPipe, pathLength, zEnd, iMin, qFull } from './network.js';
import { waterBalance, pondO2, airNeed, energy, supplyPump, waste, rectEarth, cultureEarth, earthSummary } from './calc.js';
import { ditchData, ditchDefaults, gaDefaults, gaLevels, gaVolumes, gaFlow } from './ditch.js';
import { bomDefaults, row, summarize } from './bom.js';

export const APP = { name: 'AQ FRAM DESIGN', version: '1.0.0', basedOn: 'TAOAO 9.1 / TAOFARM' };

export function cultureDefaults(name = 'NUO01', x = 0, y = 0) {
  return {
    name, role: 'NUOI', kind: 'circle', diameter: 30000, width: 30000, height: 20000, round: 1500, points: '',
    wallHeight: 2500, bank: 45, grade: 1, ground: 0, rim: 1000, water: 700, flare: 1000, drop: 500,
    pitMouth: 1200, pitBottom: 600, pitDepth: 800, pipe: 160, pipeGrade: 1, outlet: 'Ngang', pipeCenterHeight: 300, extension: 2000,
    x, y, ga: '', fanModel: 'AM-QN-2HP', fanQty: null, oxyModel: 'AM-NANO-25', tubeLength: null, biomassKgM3: null,
  };
}
export function hydroDefaults() { return { hours: 12, factor: 1.2, method: 0, family: 0, pn: 6, rough: 0.013, fill: 0.7, vmax: 3, head: 1.5, loss: 2, eps: 0.0015 }; }

export function newState() {
  const s = {
    app: APP.name, version: APP.version, project: projectDefaults(), rules: C.calcDefaults(), bom: bomDefaults(), hydro: hydroDefaults(),
    culture: [], aux: [], gas: [], equipment: [], lines: [], ditches: [], catalogExtra: [],
  };
  return s;
}
// Dự án mẫu: 6 ao tròn D30 (2×3), 2 hố ga, ao phụ trợ gợi ý, trạm bơm/máy thổi/máy phát, mạng tự nối
export function sampleState() {
  const s = newState();
  s.project.name = 'FARM TÔM MẪU AQ-01'; s.project.site = 'Bạc Liêu';
  addCultureGrid(s, cultureDefaults(), 2, 3, 6000);
  s.gas = [
    { ...gaDefaults(), name: 'G01', x: 19000, y: 19000, ponds: ['NUO01', 'NUO02', 'NUO04', 'NUO05'], outlet: 'G02' },
    { ...gaDefaults(), name: 'G02', x: 100000, y: 19000, ponds: ['NUO03', 'NUO06'], outlet: '' },
  ];
  for (const p of s.culture) p.ga = s.gas.find(g => g.ponds.includes(p.name)).name;
  adoptSiphonPipes(s);
  applyAuxPlan(s);
  s.gas[1].outlet = s.aux.find(a => a.role === 'LANGTHAI')?.name || '';
  autoStations(s);
  autoNetwork(s);
  s.ditches = [{ ...ditchDefaults('XA', 0), name: 'MX01', pts: [[-40000, -40000], [-40000, 160000]] }];
  return s;
}
export function addCultureGrid(s, tpl, rows, cols, gap, base = [0, 0]) {
  const step = (tpl.kind === 'circle' ? tpl.diameter : Math.max(tpl.width, tpl.height)) + 2 * (tpl.flare || 0) + gap;
  const pre = C.rolePrefix(tpl.role);
  let n = s.culture.filter(p => p.name.startsWith(pre)).length;
  for (const [x, y] of gridCenters(base, rows, cols, step, step, 0)) {
    n++;
    s.culture.push({ ...tpl, name: pre + String(n).padStart(2, '0'), x, y });
  }
}
export function cultureShape(p) {
  if (p.kind === 'circle') return { kind: 'circle', r: p.diameter / 2 };
  if (p.kind === 'box') return { kind: 'box', w: p.width, h: p.height, r: p.round };
  const pts = String(p.points || '').split(/[;\n]+/).map(t => t.trim()).filter(Boolean).map(t => t.split(/[ ,]+/).map(Number));
  return { kind: 'poly', points: pts.filter(q => q.length >= 2 && q.every(Number.isFinite)).map(q => [q[0], q[1]]) };
}
export function cultureSpec(p) {
  const k = ['wallHeight', 'bank', 'grade', 'ground', 'rim', 'water', 'flare', 'drop', 'pitMouth', 'pitBottom', 'pitDepth', 'pipe', 'pipeGrade', 'pipeCenterHeight', 'extension'];
  const o = { outlet: p.outlet };
  for (const key of k) o[key] = Number(p[key]);
  return o;
}
export function catalogOf(s) { return s.catalogExtra && s.catalogExtra.length ? mergeCat(C.EQUIP_CATALOG, s.catalogExtra) : C.EQUIP_CATALOG; }
function mergeCat(base, extra) { const out = base.slice(); for (const it of extra) { const i = out.findIndex(x => x[0] === it[0]); if (i >= 0) out[i] = it; else out.push(it); } return out; }

// Áp dụng cỡ ống siphon Bình Minh đề nghị (nhỏ nhất đạt thủy lực) cho các ao chưa đạt; trả về số ao đã đổi
export function adoptSiphonPipes(s) {
  const r = computeAll(s);
  let n = 0;
  for (const c of r.culturePonds) {
    const rec = c.hydro && c.hydro.rec, cur = c.hydro && c.hydro.current;
    if (!rec || (cur && cur.ok)) continue;
    const od = rec.pipe[2];
    if (od < Number(c.src.pitBottom) && od !== Number(c.src.pipe)) { c.src.pipe = od; n++; }
  }
  return n;
}
// Cao độ mực nước ao phụ trợ theo bậc để nước tự chảy: chuỗi cấp hạ dần 200 mm về ao sẵn sàng; chuỗi thải hạ dần từ ao lắng thải
const STEP = 200;
export function auxLevels(role, ground) {
  const lv = levelsFor(ground), sup = C.SUPPLY_ROLES.indexOf(role), wst = ['LANGTHAI', 'XULYTHAI', 'XULYCUOI'].indexOf(role);
  let water = lv.water;
  if (sup >= 0) water = lv.water + STEP * (C.SUPPLY_ROLES.length - 1 - sup);
  if (wst >= 0) water = lv.water - STEP * wst;
  return { water, crest: water + 500, bottom: lv.bottom };
}
// Ống tự chảy nhỏ nhất (uPVC) đạt Q ≤ 80% Q đầy với dốc i = max(0.3%, 1/D) làm tròn lên 0.05%
export function gravityPick(q, prefix = 'PVC') {
  for (const it of C.sizesOf('NUOC').filter(x => x.id.startsWith(prefix))) {
    const slope = Math.ceil(Math.max(0.3, 100 * iMin(it.inner)) * 20 - 1e-9) / 20;
    if (q <= 0.8 * qFull(it.inner, it.n, slope / 100)) return { it, slope };
  }
  const it = C.size('BT1500');
  return { it, slope: 0.3 };
}
// Ao phụ trợ theo gợi ý; đặt thành một hàng phía trên lưới ao nuôi
export function applyAuxPlan(s) {
  const r = computeAll(s);
  if (typeof r.project === 'string') return r.project;
  const cult = r.culturePonds.filter(p => !p.error);
  if (!cult.length) return 'Chưa có ao nuôi hợp lệ để gợi ý ao phụ trợ.';
  const plan = auxPlan(cult, r.project, s.rules);
  const maxY = Math.max(...cult.map(p => p.y + p.halfSize)), minX = Math.min(...cult.map(p => p.x - p.halfSize));
  const maxX = Math.max(...cult.map(p => p.x + p.halfSize));
  let x = minX, y = maxY;
  // chuỗi cấp: một hàng phía trên lưới ao nuôi; chuỗi thải + lắng bùn: một cột bên phải
  s.aux = plan.map(pl => {
    const role = C.AUX_ROLES.find(a => a.code === pl.role);
    const lv = auxLevels(pl.role, r.project.ground);
    const def = auxDefaults(pl.role), [len, wid] = sizeFor(pl.volume, 1.5, def.construction === 2 ? 0 : def.slope, lv.crest, lv.bottom, lv.water);
    pl = { ...pl, length: len, width: wid };
    const a = { ...def, name: role.prefix + '01', length: pl.length, width: pl.width, ground: r.project.ground, ...lv, suggestedVolume: pl.volume };
    if (def.construction === 2) a.slope = 0;
    a.angle = 0;
    if (C.SUPPLY_ROLES.includes(pl.role)) { a.x = x + pl.length / 2 + a.levee; a.y = maxY + 25000 + pl.width / 2; x += pl.length + 2 * a.levee + 8000; }
    else { a.x = maxX + 30000 + pl.length / 2 + a.levee; a.y = y - pl.width / 2 - a.levee; y -= pl.width + 2 * a.levee + 8000; }
    return a;
  });
  return null;
}
// Trạm thiết bị: bơm cấp, máy thổi, máy phát (chọn theo nhu cầu)
export function autoStations(s) {
  const r = computeAll(s), cat = catalogOf(s);
  const sup = r.ponds.find(p => p.role === 'SANSANG') || r.ponds.find(p => C.SUPPLY_ROLES.includes(p.role));
  const chua = r.ponds.find(p => p.role === 'CHUA');
  const base = chua ? [chua.x - chua.halfSize - 10000, chua.y] : [-30000, 0];
  const qPump = r.water ? r.water.qPump : 100;
  const pump = pickPump(cat, Math.max(qPump, 10), 8);
  const eq = [];
  if (pump) eq.push({ name: 'BN01', model: pump.item[0], qty: pump.count, x: base[0], y: base[1], role: 'Trạm bơm cấp' });
  const air = r.culturePonds.reduce((t, p) => t + (p.equip ? p.equip.air : 0), 0);
  if (air > 0) { const b = pickBlower(cat, air); if (b) eq.push({ name: 'TK01', model: b.item[0], qty: b.count, x: base[0], y: base[1] - 15000, role: 'Nhà máy thổi khí' }); }
  // trạm bơm thải: hố ga cuối nằm thấp hơn ao lắng thải → bơm
  const lastGa = r.gas.find(g => !g.error && g.outlet && r.ponds.some(p => p.name === g.outlet));
  if (lastGa) {
    const q = wasteQ(r, s);
    const wp = pickPump(cat, Math.max(q, 10), 8);
    if (wp) eq.push({ name: 'BT01', model: wp.item[0], qty: wp.count, x: lastGa.x + 6000, y: lastGa.y, role: 'Trạm bơm thải' });
  }
  s.equipment = eq;
  const r2 = computeAll(s), rules = { ...C.calcDefaults(), ...s.rules };
  const loads = r2.equipList.filter(e => e.kw > 0 && e.kind !== 'PHAT');
  const run = loads.reduce((t, e) => t + e.kw * e.qty, 0), motors = loads.map(e => e.kw);
  // máy phát nhỏ nhất vừa đủ chạy + khởi động trực tiếp động cơ lớn nhất (9.0)
  const gens = C.ofType(cat, 'PHAT').filter(x => x[5] > 0).sort((a, b) => a[5] - b[5]);
  let pick = gens.find(x => startCheck(x[5], run, motors, rules.kStart).ok), qty = 1;
  if (!pick) { const g = genset(cat, r2.schedule.kwTotal); pick = g.item; qty = g.count || 1; }
  if (pick) s.equipment.push({ name: 'MP01', model: pick[0], qty, x: base[0], y: base[1] - 30000, role: 'Nhà máy phát' });
}
// Lưu lượng bơm thải: max(ao lớn nhất tháo trong giờ bơm, nước thải ngày / giờ bơm)
function wasteQ(r, s) {
  const rules = { ...C.calcDefaults(), ...s.rules };
  const big = Math.max(0, ...r.culturePonds.filter(p => !p.error).map(p => p.volume));
  return Math.max(big / rules.pumpHours, r.water ? r.water.qOut / rules.pumpHours : 0);
}

// nối mép hai ao theo phương chính (ngang / dọc)
const edgeLink = (a, b) => {
  const hx = p => p.halfX ?? p.halfSize, hy = p => p.halfY ?? p.halfSize, dx = b.x - a.x, dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy)) { const sg = Math.sign(dx) || 1; return lroute([a.x + sg * hx(a), a.y], [b.x - sg * hx(b), b.y]); }
  const sg = Math.sign(dy) || 1; return lroute([a.x, a.y + sg * hy(a)], [b.x, b.y - sg * hy(b)]);
};
const lroute = (a, b) => (Math.abs(a[0] - b[0]) < 1 || Math.abs(a[1] - b[1]) < 1) ? [a, b] : [a, [b[0], a[1]], b];
// Tự nối mạng tuyến theo công nghệ (tf7 / 8.4): cấp, tự chảy, thải, xả, khí, điện
export function autoNetwork(s) {
  const r = computeAll(s);
  const P = name => r.ponds.find(p => p.name === name);
  const lines = [];
  let k = { CAP: 0, TUCHAY: 0, THAI: 0, XA: 0, KHI: 0, DIEN: 0 };
  const nm = net => C.net(net).prefix + String(++k[net]).padStart(2, '0');
  const pt = o => [o.x, o.y];
  const bom = s.equipment.find(e => C.item(catalogOf(s), e.model)?.[1] === 'BOM');
  const thoi = s.equipment.find(e => C.item(catalogOf(s), e.model)?.[1] === 'THOI');
  const phat = s.equipment.find(e => C.item(catalogOf(s), e.model)?.[1] === 'PHAT');
  // hành lang tuyến tới ao nuôi: trục đứng bên trái lưới ao → dải trống trên/dưới ao → mép ao (không cắt qua ao khác)
  const cultAll = r.culturePonds.filter(p => !p.error);
  const gx0 = cultAll.length ? Math.min(...cultAll.map(p => p.x - p.halfSize)) : 0, gy1 = cultAll.length ? Math.max(...cultAll.map(p => p.y + p.halfSize)) : 0;
  const corridor = (start, c, off, viaTop) => {
    const blockedTop = cultAll.some(o => o !== c && Math.abs(o.x - c.x) < o.halfSize + c.halfSize && o.y > c.y && o.y - o.halfSize < c.y + c.halfSize + 3000);
    const side = blockedTop ? -1 : 1, band = c.y + side * (c.halfSize + 1200 + off), riser = gx0 - 5000 - off;
    const pts = [start];
    if (viaTop) pts.push([start[0], gy1 + 8000 + off], [riser, gy1 + 8000 + off]); else pts.push([riser, start[1]]);
    pts.push([riser, band], [c.x, band], [c.x, c.y + side * (c.rimR || c.halfSize)]);
    return pts.filter((q, i) => !i || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > 1);
  };
  const supplyChain = C.SUPPLY_ROLES.map(role => r.ponds.find(p => p.role === role)).filter(Boolean);
  const wasteChain = ['LANGTHAI', 'XULYTHAI', 'XULYCUOI'].map(role => r.ponds.find(p => p.role === role)).filter(Boolean);
  const cult = r.culturePonds.filter(p => !p.error);
  const qDayPump = r.water ? r.water.qPump : 0;
  const waterPipe = q => (pickPipe('NUOC', 'PVC', q, 2) || C.size('PVC500')).id;
  // nguồn → ao chứa (bơm)
  if (supplyChain.length) {
    const first = supplyChain[0];
    lines.push({ name: nm('CAP'), net: 'CAP', from: 'NGUON', to: first.name, size: waterPipe(qDayPump), q: Math.round(qDayPump), slope: 0, zmode: 0, z: 0, h: 0, pts: lroute(bom ? pt(bom) : [first.x - 40000, first.y], [first.x - first.halfSize, first.y]) });
    for (let i = 1; i < supplyChain.length; i++) {
      const a = supplyChain[i - 1], b = supplyChain[i], g = gravityPick(qDayPump);
      lines.push({ name: nm('TUCHAY'), net: 'TUCHAY', from: a.name, to: b.name, size: g.it.id, q: Math.round(qDayPump), slope: g.slope, zmode: 2, z: 0, h: 300, pts: edgeLink(a, b) });
    }
    const last = supplyChain[supplyChain.length - 1];
    for (const c of cult) {
      const q = c.volume * s.project.exchange / 100 / s.rules.pumpHours * 3;
      lines.push({ name: nm('CAP'), net: 'CAP', from: last.name, to: c.name, size: waterPipe(q), q: Math.round(q), slope: 0, zmode: 0, z: 0, h: 0, pts: corridor([last.x, last.y - (last.halfY ?? last.halfSize)], c, 0, true) });
    }
  }
  // hố ga → hố ga / ao lắng thải (tự chảy)
  const pondQ = {};
  for (const c of cult) pondQ[c.name] = c.hydro && c.hydro.eval ? c.hydro.eval.q * 3600 : c.volume / 12;
  const bt = s.equipment.find(e => e.name === 'BT01');
  for (const g of r.gas.filter(g => !g.error)) {
    let dst = null, to = '';
    if (g.outlet) { dst = r.gas.find(x => x.name === g.outlet) || P(g.outlet); to = g.outlet; }
    if (!dst) continue;
    if (r.gas.some(x => x.name === g.outlet)) {
      // hố ga → hố ga: tự chảy
      const q = gaFlow(g.name, s.gas, pondQ), gp = gravityPick(q);
      lines.push({ name: nm('THAI'), net: 'THAI', from: g.name, to, size: gp.it.id, q: Math.round(q), slope: gp.slope, zmode: 0, z: Math.round(g.floor + 50), h: 0, pts: lroute([g.x, g.y], [dst.x, dst.y]) });
    } else {
      // hố ga cuối → ao lắng thải: ống áp lực từ trạm bơm thải
      const q = wasteQ(r, s);
      lines.push({ name: nm('CAP'), net: 'CAP', from: g.name, to, size: waterPipe(q), q: Math.round(q), slope: 0, zmode: 0, z: 0, h: 0, pts: lroute(bt ? [bt.x, bt.y] : [g.x, g.y], [dst.x, dst.y - dst.halfSize]) });
    }
  }
  const qW = r.water ? r.water.qOut / s.rules.pumpHours : 50;
  for (let i = 1; i < wasteChain.length; i++) {
    const a = wasteChain[i - 1], b = wasteChain[i], gp = gravityPick(qW);
    lines.push({ name: nm('TUCHAY'), net: 'TUCHAY', from: a.name, to: b.name, size: gp.it.id, q: Math.round(qW), slope: gp.slope, zmode: 2, z: 0, h: 300, pts: edgeLink(a, b) });
  }
  const outfall = wasteChain[wasteChain.length - 1];
  if (outfall) { const gp = gravityPick(qW); lines.push({ name: nm('XA'), net: 'XA', from: outfall.name, to: 'XA', size: gp.it.id, q: Math.round(qW), slope: gp.slope, zmode: 2, z: 0, h: 300, pts: [[outfall.x + (outfall.halfX ?? outfall.halfSize), outfall.y], [outfall.x + (outfall.halfX ?? outfall.halfSize) + 20000, outfall.y]] }); }
  // khí
  if (thoi) for (const c of cult) if (c.equip && c.equip.air > 0) {
    const it = pickPipe('KHI', 'KPVC', c.equip.air, 15) || C.size('KPVC200');
    lines.push({ name: nm('KHI'), net: 'KHI', from: thoi.name, to: c.name, size: it.id, q: Math.round(c.equip.air), slope: 0, zmode: 0, z: 0, h: 0, pts: corridor(pt(thoi), c, 700, false) });
  }
  // điện
  if (phat) {
    for (const c of cult) if (c.equip && c.equip.kw > 0) lines.push({ name: nm('DIEN'), net: 'DIEN', from: phat.name, to: c.name, size: 'CXVAUTO', q: +c.equip.kw.toFixed(2), slope: 0, zmode: 0, z: 0, h: 0, pts: corridor(pt(phat), c, 1400, false) });
    for (const e of s.equipment) { const it = C.item(catalogOf(s), e.model); if (e !== phat && it && it[4] > 0) lines.push({ name: nm('DIEN'), net: 'DIEN', from: phat.name, to: e.name, size: 'CXVAUTO', q: it[4] * e.qty, slope: 0, zmode: 0, z: 0, h: 0, pts: lroute(pt(phat), pt(e)) }); }
  }
  s.lines = lines;
  // cao độ đầu tuyến thải giữa các hố ga phụ thuộc đáy ga (đáy ga hạ lưu lại phụ thuộc tuyến vào) → lặp đến ổn định
  for (let k = 0; k < 4; k++) {
    const rr = computeAll(s);
    let changed = false;
    for (const l of s.lines) if (l.net === 'THAI' && l.zmode === 0) {
      const g = rr.gas.find(x => x.name === l.from && !x.error);
      if (g) { const z = Math.round(g.floor + 50); if (z !== l.z) { l.z = z; changed = true; } }
    }
    if (!changed) break;
  }
}

// ================= BỘ MÁY TÍNH TOÁN TỔNG =================
export function computeAll(s) {
  const issues = [];
  const cat = catalogOf(s);
  const rules = { ...C.calcDefaults(), ...s.rules };
  const project = projectData(s.project);
  if (typeof project === 'string') issues.push({ sev: 'LỖI', where: 'Dự án', msg: project });
  const proj = typeof project === 'string' ? null : project;

  // --- ao nuôi ---
  const culturePonds = s.culture.map(p => {
    const shape = cultureShape(p), model = buildPond(shape, cultureSpec(p));
    const base = { name: p.name, role: p.role, x: Number(p.x) || 0, y: Number(p.y) || 0, src: p, kind: 'AO' };
    if (model.error) { issues.push({ sev: 'LỖI', where: p.name, msg: model.error }); return { ...base, error: model.error, halfSize: 15000, area: 0, volume: 0 }; }
    const R = Math.max(...model.rim.map(q => Math.hypot(q[0], q[1])));
    const out = {
      ...base, model, area: model.areaWater, volume: model.volume, water: model.spec.water, bottom: model.zFloor, crest: model.spec.rim,
      halfSize: (model.outer ? Math.max(...model.outer.map(q => Math.hypot(q[0], q[1]))) : R), rimR: R,
    };
    // tuyến siphon → hố ga
    const ga = s.gas.find(g => g.name === p.ga);
    let route = null;
    if (ga) {
      const d = Math.hypot(ga.x - out.x, ga.y - out.y), half = ga.kind === 'Round' ? ga.diameter / 2 : Math.max(ga.length, ga.width) / 2;
      route = Math.max(d - half, outerRadius(shape, model.spec.flare, 0));
    }
    out.pipe = pipeDeveloped(model, route);
    out.routeLength = route;
    out.gaInvert = route != null ? pipeInvert(model.spec, route) : null;
    // thủy lực ống siphon (Bình Minh)
    const inp = hydroInput({ ...s.hydro, flowmode: 0, slope: model.spec.pipeGrade || 1, span: (out.pipe.length || 1) }, model.volume);
    if (typeof inp !== 'string') {
      const rec = recommend(inp);
      const cur = PIPE_CATALOG.filter(q => q[1] === (inp.family === 0 ? 'PVC-U' : 'HDPE PE100') && q[4] >= inp.pn && Math.abs(q[2] - model.spec.pipe) < 0.5)[0];
      const curEval = cur ? evaluate(cur, inp) : null;
      out.hydro = { input: inp, rec, current: curEval, eval: curEval || rec, report: hydroReport(inp, curEval && curEval.ok ? curEval : rec) };
      if (curEval && !curEval.ok) issues.push({ sev: 'CẢNH BÁO', where: p.name, msg: `Ống siphon OD${model.spec.pipe} không đạt thủy lực; đề nghị ${rec ? 'OD' + rec.pipe[2] : 'không có cỡ đạt'}` });
      if (!cur && rec && rec.pipe[2] > model.spec.pipe) issues.push({ sev: 'CẢNH BÁO', where: p.name, msg: `Ống siphon OD${model.spec.pipe} nhỏ hơn cỡ đề nghị OD${rec.pipe[2]}` });
    }
    // đào đắp
    try { const [cut, fill] = cultureEarth(model, rules.leveeSlope); out.cut = cut; out.fill = fill; } catch { out.cut = 0; out.fill = 0; }
    // thiết bị trong ao
    if (proj) {
      const fan = C.item(cat, p.fanModel), oxy = C.item(cat, p.oxyModel);
      const sg = suggest(p.name, out.area, stageYield(proj, p.role), fan, oxy, proj.aerationCode);
      const fanQty = p.fanQty != null && p.fanQty !== '' ? Number(p.fanQty) : sg.fanQty;
      let tube = p.tubeLength != null && p.tubeLength !== '' ? Number(p.tubeLength) : sg.tube;
      // vòng ống nano thực tế (ao tròn: vòng đồng tâm; khác: hàng song song)
      let rings = [], tubeKind = shape.kind === 'circle' ? 'TRON' : shape.kind === 'box' ? 'CHUNHAT' : 'TUDO';
      if (tube > 0) {
        if (tubeKind === 'CHUNHAT') { const wl = model.water; const lw = Math.max(...wl.map(q => q[0])) * 2, ww = Math.max(...wl.map(q => q[1])) * 2; const offs = lineOffsets(ww, 1500, 3000); let t = 0; rings = []; for (const y of offs) if (t < tube) { rings.push(y); t += (lw - 3000) / 1000; } tube = tubesLength('CHUNHAT', [lw, ww], rings); out.tubeGeom = [lw, ww]; }
        else { const rw = tubeKind === 'TRON' ? model.water[0][0] : Math.sqrt(out.area * 1e6 / Math.PI); rings = takeRings(ringRadii(rw, 1500, 3000, model.spec.pitMouth / 2 + 1000), tube); tube = tubesLength('TRON', rw, rings); }
      }
      const air = tubeAir(oxy, tube);
      out.equip = { fan: fan ? fan[0] : '', fanQty, fanKw: fan ? fan[4] * fanQty : 0, oxy: oxy ? oxy[0] : '', tube, rings, tubeKind, air, biomass: sg.biomass, kw: fan ? fan[4] * fanQty : 0, suggested: sg };
      const o2 = pondO2(out, proj, rules, out.equip.fanKw, air);
      out.o2 = o2;
      if (p.biomassKgM3 > 0) out.airNeed = airNeed(Number(p.biomassKgM3), out.volume, out.water, out.bottom, rules);
    }
    return out;
  });

  // --- ao phụ trợ ---
  const auxPonds = s.aux.map(a => {
    const d = auxData({ ...a, length: +a.length, width: +a.width, slope: +a.slope, crest: +a.crest, bottom: +a.bottom, water: +a.water, ground: +a.ground, levee: +a.levee, leveeSlope: +a.leveeSlope, baffles: +a.baffles, construction: +a.construction, inlet: +a.inlet, outlet: +a.outlet });
    const base = { name: a.name, role: a.role, x: +a.x || 0, y: +a.y || 0, angle: +a.angle || 0, src: a, kind: 'FARM_AO' };
    if (typeof d === 'string') { issues.push({ sev: 'LỖI', where: a.name, msg: d }); return { ...base, error: d, halfSize: 10000, area: 0, volume: 0 }; }
    const [cut, fill] = rectEarth(d.length, d.width, d.slope, d.crest, d.bottom, d.ground, d.levee, d.leveeSlope);
    return { ...base, data: d, area: d.areaWater, volume: d.volumeWater, water: d.water, bottom: d.bottom, crest: d.crest, cut, fill, halfSize: Math.max(d.length, d.width) / 2 + d.levee, halfX: d.length / 2, halfY: d.width / 2 };
  });
  const ponds = [...culturePonds, ...auxPonds].filter(p => !p.error);
  const names = new Set();
  for (const p of [...s.culture, ...s.aux]) { if (names.has(p.name)) issues.push({ sev: 'LỖI', where: p.name, msg: 'Trùng tên ao.' }); names.add(p.name); }

  // --- hố ga ---
  const gas = s.gas.map(g => {
    const inlets = culturePonds.filter(p => !p.error && p.src.ga === g.name && p.gaInvert != null).map(p => ({
      pond: p.name, invert: p.gaInvert, crown: p.gaInvert + p.model.spec.pipe * pipeFactor(p.model.spec), grade: p.model.spec.pipeGrade, outer: p.model.spec.pipe, inner: p.model.spec.pipe - 2 * 6, diameter: p.model.spec.pipe,
    }));
    // tuyến thải tự chảy từ hố ga thượng lưu đổ vào ga này
    for (const l of s.lines) if (l.to === g.name && C.net(l.net)?.gravity && Number(l.zmode) === 0 && l.pts && l.pts.length >= 2) {
      const it = C.size(l.size); if (!it || !it.inner) continue;
      const inv = zEnd(Number(l.z), pathLength(l.pts), Number(l.slope) || 0);
      inlets.push({ pond: l.name, invert: inv, crown: inv + it.od, grade: 0, outer: it.od, inner: it.inner, diameter: it.od });
    }
    const lv = gaLevels({ ...g, floor: null }, inlets);
    if (typeof lv === 'string') { issues.push({ sev: inlets.length ? 'LỖI' : 'CẢNH BÁO', where: g.name, msg: lv }); return { ...g, error: lv, inlets }; }
    return { ...lv, volumes: gaVolumes(lv) };
  });

  // --- thiết bị: trạm + trong ao ---
  const eqRows = [];
  for (const c of culturePonds) if (c.equip) {
    if (c.equip.fan && c.equip.fanQty > 0) eqRows.push({ pond: c.name, model: c.equip.fan, qty: c.equip.fanQty, biomass: c.equip.biomass });
    if (c.equip.oxy && c.equip.tube > 0) eqRows.push({ pond: c.name, model: c.equip.oxy, qty: 1, length: c.equip.tube, air: c.equip.air });
  }
  for (const e of s.equipment) eqRows.push({ pond: '', model: e.model, qty: Number(e.qty) || 1, station: e.name });
  const sched = schedule(eqRows, cat);
  const equipList = eqRows.map(r => { const it = C.item(cat, r.model); return { ...r, kind: it ? it[1] : '?', kw: it ? it[4] : null, cap: it ? it[5] : null, capUnit: it ? it[6] : '', item: it }; });
  const pumpsM3h = equipList.filter(e => e.kind === 'BOM' && e.capUnit === 'm3/h').reduce((t, e) => t + e.cap * e.qty, 0);

  // --- tuyến ---
  const findNode = name => {
    if (name === 'NGUON' && proj) return { name: 'NGUỒN', water: proj.tideLow, bottom: proj.tideLow - 1000, crest: proj.ground };
    const p = ponds.find(q => q.name === name); if (p) return { name: p.name, water: p.water, bottom: p.bottom, crest: p.crest };
    const g = gas.find(q => q.name === name && !q.error); if (g) return { name: g.name, water: g.floor + 200, bottom: g.floor, crest: g.top };
    return null;
  };
  const lines = s.lines.map(l => {
    const len = l.pts && l.pts.length >= 2 ? pathLength(l.pts) : (Number(l.length) || 0);
    let it = C.size(l.size);
    const src = findNode(l.from), dst = l.to === 'XA' ? null : findNode(l.to);
    if (l.net === 'DIEN' && it && it.id === 'CXVAUTO') it = cablePick(Number(l.q) || 0, len / 1000) || C.size('CXV240');
    const zs = l.zmode === 0 ? Number(l.z) : (src ? (l.zmode === 1 ? src.bottom + Number(l.h) : src.water - Number(l.h)) : Number(l.z));
    const ze = zEnd(zs, len, Number(l.slope) || 0);
    const checks = checkLine(l.net, it, len, zs, ze, Number(l.slope) || 0, Number(l.q) || 0, src, dst, proj);
    const errs = errorsOf(checks).length;
    for (const c of checks) if (c.sev !== 'OK') issues.push({ sev: c.sev, where: l.name, msg: c.msg });
    return { ...l, length: len / 1000, item: it, sizeLabel: it ? it.label : '?', zs, ze, checks, errors: errs, srcNode: src, dstNode: dst };
  });

  // --- tính toán farm ---
  let water = null, o2rows = [], en = null, pumps = [], wst = null, earth = null, chains = [], feeders = [], gens = [];
  if (proj) {
    water = waterBalance(ponds, proj, rules, pumpsM3h);
    for (const it of water.items) if (it.ok === false) issues.push({ sev: 'CẢNH BÁO', where: 'Cân bằng nước', msg: `${it.label}: ${it.value} → KHÔNG ĐẠT` });
    o2rows = culturePonds.filter(p => p.o2).map(p => ({ name: p.name, ...p.o2, ok: p.o2.total >= p.o2.need }));
    for (const r of o2rows) if (!r.ok) issues.push({ sev: 'CẢNH BÁO', where: r.name, msg: `Oxy cấp ${r.total.toFixed(2)} < cần ${r.need.toFixed(2)} kg O2/h` });
    en = energy(ponds, proj, rules, equipList.map(e => ({ kind: e.kind, kw: e.kw, qty: e.qty })));
    pumps = lines.filter(l => l.net === 'CAP').map(l => ({ ...supplyPump({ ...l, size: l.size, length: l.length, q: Number(l.q) }, l.from === 'NGUON' ? null : l.srcNode, l.dstNode, proj, rules, cat), from: l.from, to: l.to }));
    wst = waste(ponds, proj, rules);
    earth = earthSummary(ponds, rules);
    chains = chainLines(ponds);
    // bảng phụ tải / cáp (9.0)
    feeders = lines.filter(l => l.net === 'DIEN').map(l => {
      const kw = Number(l.q) || 0, ib = current(kw), In = cbFor(ib), it = l.item, izk = it && it.iz ? it.iz * rules.kCable : 0;
      const du = it && it.s ? vdrop(ib, l.length, it.s) : 0;
      return { name: l.name, from: l.from, to: l.to, kw, ib, In, cable: l.sizeLabel, izk, length: l.length, du, ok: In != null && In <= izk && du <= 5, device: C.isCulture((ponds.find(p => p.name === l.to) || {}).role) ? 'RCBO 30mA (thiết bị bên ao)' : 'MCCB + khởi động' };
    });
    for (const f of feeders) if (!f.ok) issues.push({ sev: 'CẢNH BÁO', where: f.name, msg: `Cáp ${f.cable}: In ${f.In} A / Iz·k ${f.izk.toFixed(0)} A / dU ${f.du.toFixed(2)}% chưa đạt điều kiện Ib ≤ In ≤ Iz·k` });
    for (const g of equipList.filter(e => e.kind === 'PHAT')) {
      const kva = g.qty * (g.cap || 0), motors = equipList.filter(e => e.kw > 0 && e.kind !== 'PHAT').map(e => e.kw);
      const run = equipList.filter(e => e.kw > 0 && e.kind !== 'PHAT').reduce((t, e) => t + e.kw * e.qty, 0);
      const chk = startCheck(kva, run, motors, rules.kStart);
      gens.push({ name: g.station, model: g.model, kva, run, ...chk });
      if (!chk.ok) issues.push({ sev: 'CẢNH BÁO', where: g.station, msg: `Máy phát ${kva} kVA < cần ${chk.need.toFixed(0)} kVA khi khởi động trực tiếp động cơ lớn nhất ${chk.big} kW` });
    }
  }
  // bơm: điểm làm việc, NPSH, PN
  const pumpStation = s.equipment.find(e => (C.item(cat, e.model) || [])[1] === 'BOM');
  let pumpOp = null;
  if (pumpStation && pumps.length && proj) {
    const own = pumps.filter(p => p.h != null && p.from === 'NGUON');
    const it = C.item(cat, pumpStation.model), crit = (own.length ? own : pumps.filter(p => p.h != null)).sort((a, b) => b.h - a.h)[0];
    if (crit) {
      const qr = it[5] * (Number(pumpStation.qty) || 1), total = (own.length ? own : pumps).reduce((t, p) => t + (p.q || 0), 0) || crit.q;
      const loss = crit.hf, stat = crit.hs;
      pumpOp = { station: pumpStation.name, model: it[0], ...pumpPoint(qr, it[7], rules.hShut, total, stat, loss), npsha: npshAvail(proj.ground, proj.tideLow), npshr: rules.npshr };
      pumpOp.pn = pnFor(pumpOp.hs);
      pumpOp.npshOk = pumpOp.npsha >= pumpOp.npshr + 0.5;
    }
  }

  // --- rãnh ---
  const ditches = s.ditches.map(d => { const r = ditchData({ ...d, b: +d.b, h: +d.h, m: +d.m, fb: +d.fb, i: +d.i, q: +d.q, ground: +d.ground }, d.pts || []); if (typeof r === 'string') issues.push({ sev: 'LỖI', where: d.name, msg: r }); return typeof r === 'string' ? { name: d.name, error: r } : { name: d.name, kind: d.kind, ...r }; });

  // --- vật tư ---
  const B = s.bom, bomRows = [];
  for (const c of culturePonds.filter(p => !p.error)) {
    const sp = c.model.spec, q = c.model.quantities;
    bomRows.push(row('Bạt lót ao', B.linerMaterial, B.linerSpec, 'm²', q.liner + (B.pitLiner ? q.pitLining : 0), B.linerWaste, c.name, 'Lưới 144 hướng: mái + đáy + bạt loe + cụp mép; hố siphon tùy chọn'));
    bomRows.push(B.pitType === 0
      ? row('Hố siphon', 'Composite', `D${sp.pitMouth}/${sp.pitBottom} H${sp.pitDepth}`, 'cái', 1, 0, c.name, 'Đếm theo cái')
      : row('Hố siphon', 'Bê tông', `D${sp.pitMouth}/${sp.pitBottom} H${sp.pitDepth} t=${B.pitWall} tb=${B.pitBase}`, 'm³', pitVolume(sp, B.pitWall, B.pitBase), 0, c.name, 'Vỏ nón cụt + bản đáy tròn; chưa trừ lỗ'));
    const pipeLabel = c.hydro && c.hydro.eval && Math.abs(c.hydro.eval.pipe[2] - sp.pipe) < 0.5 ? `Bình Minh ${c.hydro.eval.pipe[1]} OD${sp.pipe}x${c.hydro.eval.pipe[3]} PN${c.hydro.eval.pipe[4]}` : `OD ${sp.pipe} mm`;
    bomRows.push(row('Ống siphon ao', B.pipeMaterial, pipeLabel, 'm', c.pipe.length, B.pipeWaste, c.name, 'Chiều dài tim khai triển; ống cong gồm đoạn nâng'));
    if (c.pipe.elbows) bomRows.push(row('Co ống siphon', B.pipeMaterial, `OD ${sp.pipe} / 90°`, 'cái', c.pipe.elbows, 0, c.name, 'Hai co trên đường nâng'));
    if (B.wallThickness > 0) bomRows.push(row('Kết cấu thành ao', C.WALL_STRUCTURES[B.wallStructure] || B.wallStructure, `d=${B.wallThickness} mm`, 'm³', q.liner * B.wallThickness / 1000, 0, c.name, 'Diện tích bạt × chiều dày; sơ bộ'));
  }
  for (const a of auxPonds.filter(p => !p.error)) {
    const d = a.data, sl = (d.crest - d.bottom) * Math.sqrt(1 + d.slope ** 2);
    if (+d.construction === 1) bomRows.push(row('Bạt lót ao phụ trợ', B.linerMaterial, B.linerSpec, 'm²', (d.bottomLength * d.bottomWidth + (d.length + d.bottomLength) * sl + (d.width + d.bottomWidth) * sl + 2 * (d.length + d.width) * B.auxLinerAnchor) / 1e6, B.linerWaste, a.name, 'Đáy + 4 mái + neo mép'));
    if (+d.construction === 2) bomRows.push(row('Tường + đáy bê tông ao phụ trợ', B.gaMaterial, `t=${B.auxWall}`, 'm³', (2 * (d.length + d.width) * (d.crest - d.bottom) * B.auxWall + d.length * d.width * B.auxWall) / 1e9, 0, a.name, 'Tường đứng + bản đáy, chưa trừ lỗ'));
  }
  for (const g of gas.filter(x => !x.error)) for (const k of ['wall', 'base', 'cover']) if (g.volumes[k] > 0)
    bomRows.push(row({ wall: 'Thành hố ga', base: 'Bản đáy hố ga', cover: 'Nắp hố ga' }[k], B.gaMaterial, `${g.kind === 'Round' ? 'Tròn D' + g.diameter : g.length + 'x' + g.width} H=${g.volumes.height.toFixed(0)} t=${g.wall}`, 'm³', g.volumes[k], 0, g.name, 'Thể tích hình học; chưa trừ lỗ ống, thép, cốp pha'));
  const lq = lineQuantities(lines.map(l => ({ net: l.net, sizeLabel: l.sizeLabel, length: l.length, errors: l.errors })));
  for (const q of lq) bomRows.push(row('Tuyến: ' + q.netLabel, q.net === 'DIEN' ? 'Cu/XLPE' : q.sizeLabel.split(' ')[0], q.sizeLabel, 'm', q.length, q.net === 'DIEN' ? 5 : B.pipeWaste, `${q.count} tuyến`, q.material));
  for (const e of sched.groups) bomRows.push(row('Thiết bị: ' + C.equipTypeLabel(e.kind), e.label, e.model, 'cái', e.qty, 0, 'Bảng thiết bị', e.kw != null ? `${e.kw} kW/cái` : ''));
  const tr = {};
  for (const n of ['CAP', 'KHI', 'THAI', 'DIEN']) { const ls = lines.filter(l => l.net === n || (n === 'THAI' && ['TUCHAY', 'XA'].includes(l.net))); if (ls.length) { tr[n] = { ...trench(ls.map(l => ({ net: l.net, size: l.item ? l.item.id : l.size, length: l.length })), rules), fittings: fittings(ls.filter(l => l.pts).map(l => ({ pts: l.pts, size: l.size }))) }; } }
  for (const [n, t] of Object.entries(tr)) {
    bomRows.push(row('Đào rãnh ' + C.net(n).label, 'Đất', `sâu chôn ${rules.cover} mm`, 'm³', t.cut, 0, `${t.length.toFixed(0)} m`, 'Đào = L × B × H'));
    bomRows.push(row('Cát đệm rãnh ' + C.net(n).label, 'Cát', `${rules.sand} mm trên/dưới`, 'm³', t.sand, 0, `${t.length.toFixed(0)} m`, 'Cát = L × B × (D + 2 cát)'));
  }
  for (const d of ditches.filter(x => !x.error)) {
    bomRows.push(row('Đào ' + (C.DITCH_TYPES.find(t => t.code === d.kind) || {}).label, 'Đất', `b${d.b} h${d.h}→${d.he.toFixed(0)} 1:${d.m}`, 'm³', d.vcut, 0, d.name, 'Simpson chính xác cho mặt cắt bậc 2'));
    if (d.liningArea > 0) bomRows.push(row('Lót ' + d.lining, d.lining, '', 'm²', d.liningArea, 5, d.name, 'Đáy + 2 mái'));
  }

  const counts = { error: issues.filter(i => i.sev === 'LỖI').length, warn: issues.filter(i => i.sev === 'CẢNH BÁO').length };
  return {
    project, culturePonds, auxPonds, ponds, gas, equipList, schedule: sched, lines, lineQty: lq, chains, water, o2rows, energy: en, pumps, pumpOp, waste: wst, earth,
    feeders, gens, ditches, bom: bomRows, bomSummary: summarize(bomRows), trench: tr, issues, counts, rules, catalog: cat,
  };
}
