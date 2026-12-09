// AQ FRAM DESIGN — kế hoạch sản xuất (lịch vụ, cân đối ương – nuôi), khái toán đầu tư, chi phí vận hành, hiệu quả, độ nhạy.
// Đơn giá mặc định chỉ để tham khảo (VNĐ, mặt bằng giá ước tính); người dùng phải cập nhật theo báo giá thực tế.
import { btype } from './buildings.js';

// [khóa, mặc định, đơn vị, nhãn, nhóm]
export const PRICE_FIELDS = [
  ['earthCut', 45000, 'đ/m³', 'Đào đất bằng máy', 'Đất'],
  ['earthFill', 65000, 'đ/m³', 'Đắp đất đầm chặt', 'Đất'],
  ['soilBuy', 180000, 'đ/m³', 'Đất mua thêm (gồm vận chuyển)', 'Đất'],
  ['sand', 350000, 'đ/m³', 'Cát đệm ống', 'Đất'],
  ['liner', 48000, 'đ/m²', 'Bạt HDPE (gồm hàn, lắp)', 'Ao'],
  ['roundWall', 450000, 'đ/m²', 'Vách ao tròn nổi (khung thép + lưới + công)', 'Ao'],
  ['compaction', 15000, 'đ/m²', 'Đầm nén, gia cố đáy và mái ao đất', 'Ao'],
  ['concrete', 3200000, 'đ/m³', 'Bê tông cốt thép (gồm cốp pha, thép)', 'Ao'],
  ['pit', 3500000, 'đ/cái', 'Hố siphon composite', 'Ao'],
  ['pipeK', 10, 'đ/(mm²·m)', 'Ống nhựa: đơn giá ≈ k × OD²', 'Tuyến'],
  ['cableK', 16000, 'đ/(mm²·m)', 'Cáp điện: đơn giá ≈ k × tiết diện pha', 'Tuyến'],
  ['fitting', 10, '%', 'Phụ kiện, van, co, tê (% giá ống)', 'Tuyến'],
  ['ductK', 2500, 'đ/(mm·m)', 'Cống BTCT: đơn giá ≈ k × D', 'Tuyến'],
  ['fanKw', 5000000, 'đ/kW', 'Quạt nước', 'Thiết bị'],
  ['blowerKw', 6500000, 'đ/kW', 'Máy thổi khí', 'Thiết bị'],
  ['pumpKw', 4500000, 'đ/kW', 'Bơm nước', 'Thiết bị'],
  ['genKva', 3800000, 'đ/kVA', 'Máy phát điện', 'Thiết bị'],
  ['oxyKw', 20000000, 'đ/kW', 'Máy tạo oxy', 'Thiết bị'],
  ['treatKw', 8000000, 'đ/kW', 'Thiết bị xử lý nước', 'Thiết bị'],
  ['tube', 28000, 'đ/m', 'Ống nano / vi bọt', 'Thiết bị'],
  ['panel', 12, '%', 'Tủ điện, lắp đặt điện (% giá thiết bị)', 'Thiết bị'],
  ['tbaKva', 1400000, 'đ/kVA', 'Trạm biến áp trọn gói', 'Điện'],
  ['mvLine', 650000000, 'đ/km', 'Đường dây trung thế đấu nối', 'Điện'],
  ['bWarehouse', 3200000, 'đ/m²', 'Kho, xưởng, nhà thiết bị', 'Công trình'],
  ['bHouse', 5500000, 'đ/m²', 'Nhà ở, điều hành, nhà ăn, bảo vệ', 'Công trình'],
  ['bLab', 6500000, 'đ/m²', 'Phòng thí nghiệm', 'Công trình'],
  ['bYard', 700000, 'đ/m²', 'Sân bê tông (phơi bùn, khử trùng)', 'Công trình'],
  ['fence', 450000, 'đ/m', 'Hàng rào bao', 'Hạ tầng'],
  ['crab', 60000, 'đ/m', 'Rào chắn cua', 'Hạ tầng'],
  ['birdNet', 22000, 'đ/m²', 'Lưới chắn chim (gồm cột, dây)', 'Hạ tầng'],
  ['greenhouse', 280000, 'đ/m²', 'Nhà màng ao ương', 'Hạ tầng'],
  ['ditchLining', 250000, 'đ/m²', 'Lót rãnh (bê tông / bạt)', 'Hạ tầng'],
  ['consult', 6, '%', 'Khảo sát, thiết kế, quản lý dự án', 'Khác'],
  ['contingency', 10, '%', 'Dự phòng', 'Khác'],
];
export const ECON_FIELDS = [
  ['plPrice', 140, 'đ/con', 'Giá con giống (post-larvae)', 'Sản xuất'],
  ['feedPrice', 32000, 'đ/kg', 'Giá thức ăn', 'Sản xuất'],
  ['shrimpPrice', 120000, 'đ/kg', 'Giá bán tôm ở cỡ thu hoạch', 'Sản xuất'],
  ['chemPct', 15, '% thức ăn', 'Hóa chất, chế phẩm sinh học', 'Sản xuất'],
  ['salary', 8500000, 'đ/người/tháng', 'Lương bình quân', 'Sản xuất'],
  ['pondsPerWorker', 4, 'ao/người', 'Số ao nuôi do 1 công nhân phụ trách', 'Sản xuất'],
  ['staffBase', 3, 'người', 'Quản lý, kỹ thuật, bảo vệ', 'Sản xuất'],
  ['prepDays', 15, 'ngày', 'Cải tạo, chuẩn bị ao giữa 2 vụ', 'Sản xuất'],
  ['feedStoreDays', 15, 'ngày', 'Dự trữ thức ăn trong kho', 'Sản xuất'],
  ['maintPct', 3, '%/năm', 'Bảo trì (% vốn thiết bị, bạt, ống)', 'Tài chính'],
  ['otherPct', 5, '%', 'Chi phí khác (% chi phí biến đổi)', 'Tài chính'],
  ['life', 8, 'năm', 'Thời gian khấu hao bình quân', 'Tài chính'],
  ['interest', 0, '%/năm', 'Lãi vay tính trên vốn đầu tư', 'Tài chính'],
];
const defaultsOf = F => Object.fromEntries(F.map(f => [f[0], f[1]]));
export const priceDefaults = () => defaultsOf(PRICE_FIELDS);
export const econDefaults = () => defaultsOf(ECON_FIELDS);

// ---- kế hoạch sản xuất ----
const ROLE_OF = { UONG: 'UONG', GD2: 'GD2', NUOI: 'NUOI' };
export function productionPlan(proj, r, econ) {
  const issues = [], stages = proj.stageList, last = stages[stages.length - 1];
  const areaOf = role => r.culturePonds.filter(p => !p.error && p.role === role).reduce((t, p) => t + p.area, 0);
  const cycleDays = last.days + econ.prepDays, maxCycles = Math.floor(365 / cycleDays);
  if (proj.cycles > maxCycles) issues.push({ sev: 'CẢNH BÁO', where: 'Kế hoạch sản xuất', msg: `${proj.cycles} vụ/năm vượt khả năng: mỗi vụ ${last.days} ngày nuôi + ${econ.prepDays} ngày chuẩn bị = ${cycleDays} ngày → tối đa ${maxCycles} vụ/năm.` });
  // cân đối giữa các giai đoạn: con ra của giai đoạn trước × số lứa trong 1 vụ giai đoạn sau ≥ con cần thả
  const flow = [];
  for (let i = 0; i < stages.length; i++) {
    const st = stages[i], area = areaOf(ROLE_OF[st.role]);
    const stock = area * st.density, out = stock * st.survival / 100;
    flow.push({ ...st, area, stock, out, ponds: r.culturePonds.filter(p => !p.error && p.role === st.role).length });
    if (!area) issues.push({ sev: 'CẢNH BÁO', where: 'Kế hoạch sản xuất', msg: `Mô hình ${proj.stagesText} nhưng chưa có ao cho giai đoạn "${st.label}" (vai trò ${st.role}).` });
  }
  for (let i = 0; i + 1 < flow.length; i++) {
    const a = flow[i], b = flow[i + 1];
    const batches = Math.max(1, Math.floor((b.days + econ.prepDays) / (a.days + 5)));
    a.batches = batches; a.supply = a.out * batches; a.need = b.stock; a.ratio = b.stock > 0 ? a.supply / b.stock : null;
    if (a.area && b.area && a.ratio < 1) issues.push({ sev: 'CẢNH BÁO', where: 'Kế hoạch sản xuất', msg: `"${a.label}" chỉ cung cấp ${fmtN(a.supply)} con / vụ "${b.label}" (${batches} lứa) < cần thả ${fmtN(b.stock)} con → thêm ${Math.ceil((1 - a.ratio) * a.ponds / Math.max(a.ratio, 0.01))} ao hoặc tăng mật độ.` });
  }
  const first = flow.find(f => f.area) || flow[0];
  const plPerCycle = first.stock * (first.batches || 1);
  const prod = areaOf('NUOI') * proj.yield;
  // lịch 1 năm: các lứa nối tiếp, giai đoạn sau bắt đầu khi giai đoạn trước kết thúc
  const bars = [];
  let t0 = 0;
  for (let c = 0; c < Math.max(1, Math.min(proj.cycles, maxCycles + 1)); c++) {
    let t = t0;
    stages.forEach((st, i) => { if (i < stages.length - 1) { bars.push({ row: st.label, start: t, end: t + st.days, kind: 'stage', crop: c + 1 }); t += st.days; } });
    bars.push({ row: last.label, start: t, end: t + last.days, kind: 'stage', crop: c + 1 });
    bars.push({ row: last.label, start: t + last.days, end: t + last.days + econ.prepDays, kind: 'prep', crop: c + 1 });
    t0 = t + last.days + econ.prepDays - (t - t0);
  }
  return { cycleDays, maxCycles, flow, plPerCycle, plYear: plPerCycle * proj.cycles, prod, prodYear: prod * proj.cycles, bars, issues };
}
const fmtN = x => Math.round(x).toLocaleString('vi-VN');

// ---- khái toán đầu tư ----
const od2 = it => (it && (it.od || it.inner)) ? (it.od || it.inner) ** 2 : 0;
export function capex(r, s, P) {
  const L = [], add = (group, item, unit, qty, price, note = '') => { if (qty > 0 && price > 0) L.push({ group, item, unit, qty, price, amount: qty * price, note }); };
  const bom = r.bom;
  const sumBom = (pred, k = 'order') => bom.filter(pred).reduce((t, b) => t + b[k], 0);
  // 1. đất
  if (r.earth) {
    add('Đất', 'Đào đất ao', 'm³', r.earth.cut, P.earthCut);
    add('Đất', 'Đắp bờ, đầm chặt', 'm³', r.earth.need, P.earthFill);
    if (r.earth.balance < 0) add('Đất', 'Mua đất bù thiếu', 'm³', -r.earth.balance, P.soilBuy);
  }
  if (r.site && r.site.leveling) { add('Đất', 'San nền: đào', 'm³', r.site.leveling.cut, P.earthCut); add('Đất', 'San nền: đắp', 'm³', r.site.leveling.fill, P.earthFill); }
  if (r.site && r.site.padFill) add('Đất', 'Đắp tôn nền công trình', 'm³', r.site.padFill, P.earthFill);
  add('Đất', 'Đào rãnh chôn ống / cáp', 'm³', sumBom(b => b.item.startsWith('Đào rãnh'), 'net'), P.earthCut);
  add('Đất', 'Cát đệm rãnh', 'm³', sumBom(b => b.item.startsWith('Cát đệm'), 'net'), P.sand);
  add('Đất', 'Đào rãnh / mương hở', 'm³', sumBom(b => b.item.startsWith('Đào ') && !b.item.startsWith('Đào rãnh chôn') && !b.item.startsWith('Đào rãnh '), 'net'), P.earthCut);
  // 2. ao
  add('Ao', 'Bạt HDPE (ao nuôi + phụ trợ)', 'm²', sumBom(b => b.item.startsWith('Bạt')), P.liner);
  add('Ao', 'Vách ao tròn nổi', 'm²', sumBom(b => b.item === 'Vách ao tròn nổi', 'net'), P.roundWall);
  add('Ao', 'Đầm nén, gia cố ao đất', 'm²', sumBom(b => b.item.startsWith('Đầm nén'), 'net'), P.compaction);
  add('Ao', 'Hố siphon composite', 'cái', sumBom(b => b.item === 'Hố siphon' && b.unit === 'cái', 'net'), P.pit);
  add('Ao', 'Bê tông (hố ga, hố siphon BT, bể, tường)', 'm³', sumBom(b => b.unit === 'm³' && /hố ga|Hố siphon|bê tông|Bê tông|Kết cấu/i.test(b.item + b.material) && !b.item.startsWith('Đào') && !b.item.startsWith('Cát'), 'net'), P.concrete);
  add('Ao', 'Lót rãnh', 'm²', sumBom(b => b.item.startsWith('Lót '), 'net'), P.ditchLining);
  // 3. tuyến ống / cáp
  let pipes = 0, cables = 0, pipeLen = 0, cableLen = 0;
  for (const c of r.culturePonds) if (!c.error && c.pipe) { pipes += c.pipe.length * c.model.spec.pipe ** 2 * P.pipeK; pipeLen += c.pipe.length; }
  for (const l of r.lines) {
    if (!l.item) continue;
    if (l.net === 'DIEN') { cables += l.length * (l.item.s || 16) * P.cableK; cableLen += l.length; }
    else { const k = l.item.id.startsWith('BT') ? P.ductK * l.item.od : od2(l.item) * P.pipeK; pipes += l.length * k; pipeLen += l.length; }
  }
  add('Tuyến', `Ống nước, ống khí (${pipeLen.toFixed(0)} m)`, 'trọn gói', 1, pipes * (1 + P.fitting / 100), `gồm ${P.fitting}% phụ kiện`);
  add('Tuyến', `Cáp điện (${cableLen.toFixed(0)} m)`, 'trọn gói', 1, cables);
  // 4. thiết bị
  let eq = 0;
  const priceOf = e => {
    if (e.kind === 'QUAT') return (e.kw || 0) * P.fanKw;
    if (e.kind === 'THOI') return (e.kw || 0) * P.blowerKw;
    if (e.kind === 'BOM') return (e.kw || 0) * P.pumpKw;
    if (e.kind === 'PHAT') return (e.cap || 0) * P.genKva;
    if (e.kind === 'TAOOXY') return (e.kw || 0) * P.oxyKw;
    if (e.kind === 'XULY') return (e.kw || 0) * P.treatKw;
    if (e.kind === 'OXY') return (e.length || 0) * P.tube;
    return 0;
  };
  const groups = new Map();
  for (const e of r.equipList) { const k = e.kind + '|' + e.model; const g = groups.get(k) || { e, qty: 0 }; g.qty += e.kind === 'OXY' ? 1 : e.qty; if (e.kind === 'OXY') g.len = (g.len || 0) + (e.length || 0); groups.set(k, g); }
  for (const { e, qty, len } of groups.values()) {
    if (e.kind === 'OXY') { add('Thiết bị', `Ống nano ${e.model}`, 'm', len, P.tube); eq += len * P.tube; continue; }
    const pr = priceOf(e); add('Thiết bị', `${e.item ? e.item[3] : e.model} (${e.kind})`, 'cái', qty, pr); eq += qty * pr;
  }
  add('Thiết bị', 'Tủ điện, lắp đặt điện', 'trọn gói', 1, eq * P.panel / 100, `${P.panel}% giá thiết bị`);
  // 5. điện lưới
  const tba = r.buildingNeeds ? r.buildingNeeds.tba : null;
  if (tba && (s.buildings || []).some(b => b.type === 'TBA')) add('Điện', `Trạm biến áp ${tba.kva} kVA`, 'kVA', tba.kva, P.tbaKva);
  if (s.site && Number(s.site.gridKm) > 0) add('Điện', 'Đường dây trung thế đấu nối', 'km', Number(s.site.gridKm), P.mvLine);
  // 6. công trình phụ trợ
  for (const b of s.buildings || []) { const t = btype(b.type); if (t.cost) add('Công trình', `${b.name} — ${t.label}`, 'm²', (+b.w) * (+b.l) / 1e6, P[t.cost]); }
  // 7. hạ tầng an toàn sinh học
  const lu = r.site ? r.site.landUse : null, st = s.site || {};
  if (lu) {
    if (st.fence) add('Hạ tầng', 'Hàng rào bao', 'm', lu.perimeter, P.fence);
    if (st.crabFence) add('Hạ tầng', 'Rào chắn cua', 'm', lu.perimeter, P.crab);
  }
  if (st.birdNet) add('Hạ tầng', 'Lưới chắn chim ao nuôi', 'm²', r.culturePonds.filter(p => !p.error).reduce((t, p) => t + p.footArea, 0) * 1.15, P.birdNet);
  if (s.project.nurseryRoof && Number(s.project.stages) > 0) add('Hạ tầng', 'Nhà màng ao ương', 'm²', r.culturePonds.filter(p => !p.error && p.role === 'UONG').reduce((t, p) => t + p.footArea, 0) * 1.3, P.greenhouse);
  const direct = L.reduce((t, x) => t + x.amount, 0);
  L.push({ group: 'Khác', item: 'Khảo sát, thiết kế, quản lý dự án', unit: '%', qty: P.consult, price: direct / 100, amount: direct * P.consult / 100 });
  const sub = direct * (1 + P.consult / 100);
  L.push({ group: 'Khác', item: 'Dự phòng', unit: '%', qty: P.contingency, price: sub / 100, amount: sub * P.contingency / 100 });
  const total = sub * (1 + P.contingency / 100);
  const byGroup = {}; for (const x of L) byGroup[x.group] = (byGroup[x.group] || 0) + x.amount;
  const durable = (byGroup['Thiết bị'] || 0) + L.filter(x => x.item.startsWith('Bạt') || x.group === 'Tuyến').reduce((t, x) => t + x.amount, 0);
  return { lines: L, direct, total, byGroup, durable };
}

// ---- chi phí vận hành, doanh thu, hiệu quả ----
export function finance(r, s, plan, cap, E) {
  const proj = r.project, cycles = proj.cycles;
  const prod = plan.prod, feedKg = prod * r.rules.fcr;
  const staff = r.buildingNeeds ? r.buildingNeeds.staff.total : 0;
  const months = plan.cycleDays / 30;
  const items = [
    ['Con giống', plan.plPerCycle * E.plPrice],
    ['Thức ăn', feedKg * E.feedPrice],
    ['Hóa chất, chế phẩm', feedKg * E.feedPrice * E.chemPct / 100],
    ['Điện', r.energy ? r.energy.cost : 0],
    ['Nhân công', staff * E.salary * months],
  ];
  const variable = items.reduce((t, x) => t + x[1], 0);
  items.push(['Chi phí khác', variable * E.otherPct / 100]);
  items.push(['Bảo trì', cap.durable * E.maintPct / 100 / Math.max(1, cycles)]);
  items.push(['Khấu hao', cap.total / Math.max(1, E.life) / Math.max(1, cycles)]);
  if (E.interest > 0) items.push(['Lãi vay', cap.total * E.interest / 100 / Math.max(1, cycles)]);
  const opex = items.reduce((t, x) => t + x[1], 0);
  const revenue = prod * E.shrimpPrice;
  const profit = revenue - opex, year = profit * cycles;
  const cashYear = (profit + cap.total / Math.max(1, E.life) / Math.max(1, cycles)) * cycles;
  const out = {
    prod, feedKg, staff, items: items.map(([k, v]) => ({ item: k, amount: v, perKg: prod > 0 ? v / prod : null })), opex, revenue, profit, year,
    costPerKg: prod > 0 ? opex / prod : null, margin: revenue > 0 ? profit / revenue : null,
    payback: cashYear > 0 ? cap.total / cashYear : null, roi: cap.total > 0 ? year / cap.total : null,
    breakEvenPrice: prod > 0 ? opex / prod : null,
  };
  // độ nhạy: giá bán −10 %, FCR +0,2, tỷ lệ sống −10 điểm (sản lượng giảm tương ứng), giá thức ăn +10 %
  const sv = proj.stageList[proj.stageList.length - 1].survival;
  const scen = (label, kProd, kPrice, dFcr, kFeed) => {
    const p2 = prod * kProd, f2 = p2 * (r.rules.fcr + dFcr), feedCost = f2 * E.feedPrice * kFeed;
    const var2 = plan.plPerCycle * E.plPrice + feedCost * (1 + E.chemPct / 100) + (r.energy ? r.energy.cost : 0) + staff * E.salary * months;
    const op = var2 * (1 + E.otherPct / 100) + cap.durable * E.maintPct / 100 / Math.max(1, cycles) + cap.total / Math.max(1, E.life) / Math.max(1, cycles) + (E.interest > 0 ? cap.total * E.interest / 100 / Math.max(1, cycles) : 0);
    const rev = p2 * E.shrimpPrice * kPrice;
    return { label, prod: p2, revenue: rev, opex: op, profit: rev - op, costPerKg: p2 > 0 ? op / p2 : null };
  };
  out.scenarios = [
    scen('Cơ sở', 1, 1, 0, 1),
    scen('Giá bán −10 %', 1, 0.9, 0, 1),
    scen('FCR +0,2', 1, 1, 0.2, 1),
    scen('Tỷ lệ sống −10 điểm', Math.max(0, (sv - 10) / sv), 1, 0, 1),
    scen('Giá thức ăn +10 %', 1, 1, 0, 1.1),
    scen('Bất lợi kép (giá −10 %, sống −10)', Math.max(0, (sv - 10) / sv), 0.9, 0, 1),
  ];
  return out;
}

// Biểu đồ lịch sản xuất 1 năm (chuỗi SVG, dùng chung cho giao diện và thuyết minh)
export function ganttSvg(plan, W = 760) {
  const rows = [...new Set(plan.bars.map(b => b.row))], end = Math.max(365, ...plan.bars.map(b => b.end));
  const L = 120, rowH = 26, H = 30 + rows.length * rowH + 10, sx = d => L + (W - L - 10) * d / end;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let g = '';
  for (let m = 0; m <= Math.ceil(end / 30); m++) { const x = sx(m * 30); g += `<line x1="${x}" y1="22" x2="${x}" y2="${H - 6}" stroke="#e3e8ef"/>` + (m < Math.ceil(end / 30) ? `<text x="${x + 3}" y="16" font-size="10" fill="#667">T${m + 1}</text>` : ''); }
  const x365 = sx(365); g += `<line x1="${x365}" y1="20" x2="${x365}" y2="${H - 6}" stroke="#c0392b" stroke-dasharray="4 3"/>`;
  rows.forEach((row, i) => { g += `<text x="4" y="${30 + i * rowH + 16}" font-size="11" fill="#223">${esc(row)}</text>`; });
  const pal = ['#1f77b4', '#2ca02c', '#9467bd', '#17becf', '#8c564b', '#e377c2'];
  for (const b of plan.bars) {
    const i = rows.indexOf(b.row), y = 30 + i * rowH + 4, x = sx(b.start), w = Math.max(2, sx(b.end) - x);
    const fill = b.kind === 'prep' ? '#d9dee6' : pal[(b.crop - 1) % pal.length];
    g += `<rect x="${x}" y="${y}" width="${w}" height="${rowH - 8}" rx="3" fill="${fill}"${b.end > 365 && b.kind !== 'prep' ? ' fill-opacity="0.45"' : ''}/>`;
    if (w > 26 && b.kind !== 'prep') g += `<text x="${x + w / 2}" y="${y + 13}" font-size="10" fill="#fff" text-anchor="middle">V${b.crop}</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;font-family:Arial,sans-serif">${g}</svg>`;
}
