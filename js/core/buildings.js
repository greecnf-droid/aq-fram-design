// AQ FRAM DESIGN — công trình phụ trợ: nhu cầu diện tích theo quy mô farm, kích thước, tự bố trí, trạm biến áp, nhân sự.
export const BUILDING_TYPES = [
  { code: 'KHO_TA', label: 'Kho thức ăn', prefix: 'KTA', color: '#b9770e', cost: 'bWarehouse' },
  { code: 'KHO_HC', label: 'Kho hóa chất, chế phẩm', prefix: 'KHC', color: '#8e44ad', cost: 'bWarehouse' },
  { code: 'NHA_THOI', label: 'Nhà đặt máy thổi khí', prefix: 'NTK', color: '#e17055', cost: 'bWarehouse' },
  { code: 'NHA_BOM', label: 'Nhà trạm bơm', prefix: 'NTB', color: '#0984e3', cost: 'bWarehouse' },
  { code: 'NHA_PHAT', label: 'Nhà máy phát điện', prefix: 'NMP', color: '#d63031', cost: 'bWarehouse' },
  { code: 'TBA', label: 'Trạm biến áp', prefix: 'TBA', color: '#c0392b', cost: null },
  { code: 'LAB', label: 'Phòng kiểm tra nước, bệnh', prefix: 'LAB', color: '#00b894', cost: 'bLab' },
  { code: 'VP', label: 'Nhà điều hành', prefix: 'NDH', color: '#2d3436', cost: 'bHouse' },
  { code: 'NHA_O', label: 'Nhà ở công nhân', prefix: 'NOC', color: '#636e72', cost: 'bHouse' },
  { code: 'NHA_AN', label: 'Nhà ăn + khu vệ sinh', prefix: 'NAV', color: '#6c5ce7', cost: 'bHouse' },
  { code: 'KHU_KT', label: 'Khu khử trùng xe, người (cổng)', prefix: 'KKT', color: '#00cec9', cost: 'bYard' },
  { code: 'BAO_VE', label: 'Nhà bảo vệ', prefix: 'NBV', color: '#2d3436', cost: 'bHouse' },
  { code: 'SAN_BUN', label: 'Sân phơi / chứa bùn', prefix: 'SPB', color: '#a0522d', cost: 'bYard' },
  { code: 'XUONG', label: 'Xưởng sửa chữa, kho dụng cụ', prefix: 'XSC', color: '#7f8c8d', cost: 'bWarehouse' },
  { code: 'KHAC', label: 'Công trình khác', prefix: 'CT', color: '#95a5a6', cost: 'bWarehouse' },
];
export const btype = code => BUILDING_TYPES.find(t => t.code === code) || BUILDING_TYPES[BUILDING_TYPES.length - 1];
export const TBA_SIZES = [50, 75, 100, 160, 180, 250, 320, 400, 560, 630, 750, 800, 1000, 1250, 1600, 2000, 2500];

// Kích thước chữ nhật (tỷ lệ 1 : 1,5, làm tròn 0,5 m) cho diện tích A m² → [rộng, dài] mm
export function dims(A) {
  const w = Math.max(2, Math.ceil(Math.sqrt(A / 1.5) * 2) / 2), l = Math.max(w, Math.ceil(A / w * 2) / 2);
  return [w * 1000, l * 1000];
}
// Nhân sự: công nhân theo số ao nuôi + bộ phận quản lý / kỹ thuật / bảo vệ
export function staffing(nCulture, econ) { const workers = Math.ceil(nCulture / Math.max(1, econ.pondsPerWorker)), base = Math.min(econ.staffBase, 1 + Math.floor(nCulture / 8)); return { workers, base, total: workers + base }; }
// Trạm biến áp: S = P lắp đặt × hệ số đồng thời / cosφ × 1,1 dự phòng
export function transformer(kw, demand = 0.8, pf = 0.8) { const need = kw * demand / pf * 1.1; return { need, kva: TBA_SIZES.find(x => x >= need) || Math.ceil(need / 100) * 100 }; }

// Chế độ bố trí: 0 tự động, 1 đầy đủ, 2 tối giản
export const MODES = [[0, 'Tự động (tối giản khi ≤ 6 ao nuôi và ≤ 3.000 m² mặt nước)'], [1, 'Đầy đủ: 9 ao phụ trợ, công trình riêng'], [2, 'Tối giản: 3 ao phụ trợ, gộp công trình']];
export const LEAN_LIMIT = { ponds: 6, area: 3000 };
export function isLean(s, r) {
  const m = Number(s.project && s.project.mode) || 0;
  if (m === 1) return false;
  if (m === 2) return true;
  const c = (r.culturePonds || []).filter(p => !p.error);
  return c.length > 0 && c.length <= LEAN_LIMIT.ponds && c.reduce((t, p) => t + (p.area || 0), 0) <= LEAN_LIMIT.area;
}
// Gộp công trình ở chế độ tối giản: [loại chính, loại gộp vào, hệ số diện tích (dùng chung lối đi, vách), mô tả]
export const LEAN_MERGE = [
  ['VP', ['LAB', 'NHA_O', 'NHA_AN'], 0.8, 'Nhà điều hành + ở + ăn + phòng kiểm nghiệm (phòng riêng)'],
  ['KHO_TA', ['KHO_HC', 'XUONG'], 0.9, 'Kho thức ăn + kho hóa chất (vách ngăn, cửa riêng) + dụng cụ'],
  ['NHA_PHAT', ['NHA_THOI', 'NHA_BOM'], 0.85, 'Nhà máy chung: máy phát + máy thổi + bơm'],
  ['KHU_KT', ['BAO_VE'], 1, 'Cổng: khử trùng xe, người + bảo vệ'],
];
export function mergeLean(list) {
  const out = [], used = new Set();
  for (const [main, others, k, label] of LEAN_MERGE) {
    const grp = list.filter(x => x.type === main || others.includes(x.type));
    if (grp.length < 2) continue;
    const type = grp.some(x => x.type === main) ? main : grp[0].type;
    grp.forEach(x => used.add(x));
    out.push({ type, area: grp.reduce((t, x) => t + x.area, 0) * k, basis: `${label}: ${grp.map(x => `${btype(x.type).label} ${Math.round(x.area)} m²`).join(' + ')}${k < 1 ? ` × ${k}` : ''}`, includes: grp.map(x => x.type).filter(t => t !== type) });
  }
  return [...out, ...list.filter(x => !used.has(x))];
}
export const buildingLabel = b => btype(b.type).label + ((b.includes || []).length ? ' + ' + b.includes.map(t => btype(t).label.toLowerCase()).join(' + ') : '');

// Nhu cầu công trình theo quy mô farm (r: kết quả computeAll, chưa có công trình)
export function buildingNeeds(r, s, econ) {
  const cult = r.culturePonds.filter(p => !p.error), n = cult.length;
  const st = staffing(n, econ);
  const biomass = r.o2rows.reduce((t, x) => t + x.biomass, 0);
  const feedDay = biomass * (r.rules.feed || 2.5) / 100;
  const cultW = cult.reduce((t, p) => t + p.area, 0);
  const qty = kind => r.equipList.filter(e => e.kind === kind).reduce((t, e) => t + e.qty, 0);
  const genKva = r.equipList.filter(e => e.kind === 'PHAT').reduce((t, e) => t + e.qty * (e.cap || 0), 0);
  const kw = r.schedule ? r.schedule.kwTotal : 0, tba = transformer(kw);
  const out = [];
  const add = (type, area, basis) => { if (area > 0) out.push({ type, area, basis }); };
  add('KHO_TA', Math.max(20, feedDay * econ.feedStoreDays / 1000 / 0.8 * 1.4), `Thức ăn cao điểm ${feedDay.toFixed(0)} kg/ngày × ${econ.feedStoreDays} ngày dự trữ, xếp 0,8 t/m², +40 % lối đi`);
  add('KHO_HC', Math.max(12, cultW * 0.004), '0,4 m² / 100 m² mặt nước ao nuôi, tối thiểu 12 m²');
  if (qty('THOI')) add('NHA_THOI', Math.max(12, 6 * qty('THOI') + 8), `${qty('THOI')} máy thổi × 6 m² + 8 m² lối thao tác`);
  if (qty('BOM')) add('NHA_BOM', Math.max(12, 6 * qty('BOM') + 6), `${qty('BOM')} bơm × 6 m² + 6 m²`);
  if (genKva) add('NHA_PHAT', genKva <= 60 ? 15 : genKva <= 150 ? 25 : genKva <= 400 ? 36 : 50, `Máy phát ${genKva} kVA`);
  if (kw > 0 && s.site && s.site.gridKm !== 0) add('TBA', 16, `P lắp đặt ${kw.toFixed(0)} kW → S cần ${tba.need.toFixed(0)} kVA → máy ${tba.kva} kVA`);
  const small = n <= 4;
  add('LAB', small ? 9 : n <= 12 ? 16 : 30, 'Kiểm tra pH, kiềm, NH3, NO2, vi khuẩn, PCR nhanh');
  add('VP', small ? 12 : 24 + 3 * st.base, small ? 'Phòng điều hành nhỏ' : `24 m² + 3 m² × ${st.base} người quản lý / kỹ thuật`);
  add('NHA_O', Math.max(12, st.total * 8), `${st.total} người × 8 m²`);
  add('NHA_AN', 12 + st.total * 1.5, `12 m² + 1,5 m² × ${st.total} người`);
  if (!s.site || s.site.disinfect !== false) add('KHU_KT', 24, 'Hố nhúng bánh xe 4 × 3 m + khu thay đồ, rửa tay');
  add('BAO_VE', 9, 'Nhà bảo vệ tại cổng');
  add('SAN_BUN', Math.max(small ? 10 : 20, (r.waste ? r.waste.wet : 0) / 0.4), `Bùn ướt ${(r.waste ? r.waste.wet : 0).toFixed(1)} m³/vụ, phơi dày 0,4 m`);
  add('XUONG', small ? 12 : 24, 'Sửa chữa quạt, bơm; kho phụ tùng, bạt');
  const lean = isLean(s, r);
  return { list: lean ? mergeLean(out) : out, lean, staff: st, feedDay, tba, kw };
}

// Tự bố trí: các hàng phía dưới toàn bộ ao / trạm, cách 25 m; công trình cổng (bảo vệ, khử trùng) ở đầu hàng
export function autoBuildings(s, r, econ) {
  const need = buildingNeeds(r, s, econ);
  const objs = [...r.culturePonds.filter(p => !p.error).map(p => [p.x - p.halfSize, p.y - p.halfSize, p.x + p.halfSize]),
    ...r.auxPonds.filter(p => !p.error).map(a => [a.x - a.halfSize, a.y - a.halfSize, a.x + a.halfSize]),
    ...s.gas.map(g => [g.x - 2000, g.y - 2000, g.x + 2000]), ...s.equipment.map(e => [e.x - 2500, e.y - 2000, e.x + 2500])];
  const x0 = objs.length ? Math.min(...objs.map(o => o[0])) : 0, x1 = objs.length ? Math.max(...objs.map(o => o[2])) : 60000;
  const y0 = objs.length ? Math.min(...objs.map(o => o[1])) : 0;
  const order = ['BAO_VE', 'KHU_KT', 'VP', 'NHA_O', 'NHA_AN', 'LAB', 'KHO_TA', 'KHO_HC', 'XUONG', 'NHA_PHAT', 'TBA', 'NHA_THOI', 'NHA_BOM', 'SAN_BUN'];
  const list = need.list.slice().sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
  let x = x0, y = y0 - 25000, rowH = 0;
  const used = {};
  s.buildings = list.map(n => {
    const t = btype(n.type), [w, l] = dims(n.area);
    if (x + l > x1 && x > x0) { x = x0; y -= rowH + 6000; rowH = 0; }
    used[t.prefix] = (used[t.prefix] || 0) + 1;
    const b = { name: t.prefix + String(used[t.prefix]).padStart(2, '0'), type: n.type, w: l, l: w, x: x + l / 2, y: y - w / 2, angle: 0, note: n.basis };
    if (n.includes && n.includes.length) b.includes = n.includes.slice();
    x += l + 4000; rowH = Math.max(rowH, w);
    return b;
  });
  return need;
}
