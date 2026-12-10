// Bảng dữ liệu dùng chung cho Excel / CSV / thuyết minh: mỗi bảng = {name, cols:[tiêu đề], rows:[[giá trị]]}
import * as C from '../core/catalog.js';
import { projectInfoLines } from '../core/farm.js';
import { APP } from '../core/project.js';
import { SOILS } from '../core/site.js';
import { btype, buildingLabel } from '../core/buildings.js';
import { ECON_FIELDS } from '../core/economics.js';

const r2 = (x, d = 2) => x == null || !Number.isFinite(Number(x)) ? '' : Math.round(Number(x) * 10 ** d) / 10 ** d;
const m = (mm, d = 3) => mm == null ? '' : r2(mm / 1000, d);

export function sheets(r, s) {
  const out = [];
  const p = typeof r.project === 'object' ? r.project : null;
  out.push({ name: 'Dự án', cols: ['Hạng mục', 'Nội dung'], rows: [
    ['Phần mềm', `${APP.name} ${APP.version}`], ['Chế độ bố trí', `${r.lean ? 'Tối giản' : 'Đầy đủ'}${Number(s.project.mode) ? '' : ' (tự động)'}`], ['Ao phụ trợ', `${(r.auxPonds || []).length} ao${Array.isArray(s.project.auxRoles) && s.project.auxRoles.length ? ' — chọn tay: ' + s.project.auxRoles.join(', ') + (s.project.auxMerge === false ? ' (không gộp thể tích)' : ' (gộp thể tích ao bỏ)') : ''}`], ['Tên dự án', s.project.name], ['Địa điểm', s.project.site], ['Chủ đầu tư', s.project.owner], ['Đơn vị thiết kế', s.project.designer], ['Ngày xuất', new Date().toLocaleDateString('vi-VN')],
    ...(p ? projectInfoLines(p).map((t, i) => [i ? '' : 'Tóm tắt', t]) : [['Lỗi dữ liệu dự án', r.project]]),
  ] });
  if (r.site) {
    const st = s.site || {}, sc = r.site, lu = sc.landUse, lev = sc.leveling, sw = sc.storm;
    out.push({ name: 'Khu đất', cols: ['Hạng mục', 'Giá trị', 'Ghi chú'], rows: [
      ['SỬ DỤNG ĐẤT'], ['Diện tích khu đất m²', r2(lu.landM2, 0), lu.boundary ? `${(st.boundary || []).length} mốc ranh giới` : 'theo diện tích nhập'], ['Chu vi m', r2(lu.perimeter, 0)],
      ['Mặt nước ao nuôi m²', r2(lu.cultW, 0)], ['Mặt nước ao phụ trợ m²', r2(lu.auxW, 0)], ['Chiếm đất ao m²', r2(lu.pondFoot, 0)], ['Công trình m²', r2(lu.bldA, 0)], ['Đất còn lại m²', r2(lu.free, 0)], [],
      ['ĐỊA HÌNH'], ['Số điểm cao độ', (st.levels || []).length], ...(lev ? [['Cao độ san nền m', m(lev.platform)], ['Diện tích san m²', r2(lev.area, 0)], ['Đào san nền m³', r2(lev.cut, 0)], ['Đắp san nền m³', r2(lev.fill, 0)]] : []),
      ['Cao độ nền công trình m', st.padLevel == null ? 'chưa có' : m(st.padLevel)], ['Đắp tôn nền công trình m³', r2(sc.padFill || 0, 0)], [],
      ['THỦY VĂN'], ['Z lũ / triều cường m', st.flood == null ? 'chưa có' : m(st.flood)], ['Chiều cao an toàn m', m(st.freeboard)], ['Z nước ngầm cao nhất m', st.groundwater == null ? 'chưa có' : m(st.groundwater)],
      ['Mưa giờ mm/h', st.rainHour], ['Mưa ngày mm', st.rainDay], ['Q mưa thiết kế m³/s', r2(sw.q, 3)], ['Rãnh đề nghị B×H m', `${m(sw.b, 2)} × ${m(sw.h, 2)}`], [],
      ['ĐỊA CHẤT'], ['Loại đất', st.soil == null || st.soil === '' ? 'chưa khảo sát' : SOILS[st.soil].label, st.soil == null || st.soil === '' ? '' : SOILS[st.soil].note], [],
      ['ĐIỀU KIỆN CƠ SỞ NUÔI'], ...sc.compliance.map(c => [c.label, c.ok == null ? 'chưa rõ' : c.ok ? 'ĐẠT' : 'KHÔNG ĐẠT', c.note]), [],
      ['THÔNG TIN CÒN THIẾU'], ...sc.missing.map(x => [x.label, '', x.why]),
      ...((st.boundary || []).length ? [[], ['MỐC RANH GIỚI', 'X (m)', 'Y (m)'], ...st.boundary.map((q, i) => ['M' + (i + 1), m(q[0], 2), m(q[1], 2)])] : []),
    ] });
  }
  out.push({ name: 'Ao nuôi', cols: ['Tên', 'Loại', 'Hình dạng', 'X (m)', 'Y (m)', 'Z miệng', 'Z nước', 'Z đáy tại hố', 'S miệng m²', 'S nước m²', 'S đáy m²', 'V nước m³', 'Bạt mái m²', 'Bạt đáy m²', 'Bạt loe m²', 'Cụp mép m²', 'Tổng bạt m²', 'Ống OD', 'Ống dài m', 'Hố ga', 'Z đáy ống tại ga', 'Ống đề nghị', 'Đào m³', 'Đắp m³', 'Số quạt', 'Ống nano m', 'Khí m³/h', 'O2 cần kg/h', 'O2 cấp kg/h', 'Lỗi'],
    rows: r.culturePonds.map(c => c.error ? [c.name, C.roleLabel(c.role), '', m(c.x, 2), m(c.y, 2), ...Array(24).fill(''), c.error] : [
      c.name, C.roleLabel(c.role), c.model.shape.kind === 'circle' ? `Tròn D${r2(c.model.shape.r * 2 / 1000, 2)} m` : c.model.shape.kind === 'box' ? `Chữ nhật ${r2(c.model.shape.w / 1000, 2)}×${r2(c.model.shape.h / 1000, 2)} m` : 'Đa giác',
      m(c.x, 2), m(c.y, 2), m(c.model.spec.rim), m(c.model.spec.water), m(c.model.zFloor), r2(c.model.areaRim), r2(c.model.areaWater), r2(c.model.areaBottom), r2(c.model.volume),
      r2(c.model.quantities.bank), r2(c.model.quantities.bottom), r2(c.model.quantities.flare), r2(c.model.quantities.fold), r2(c.model.quantities.liner),
      c.model.spec.pipe, r2(c.pipe.length), c.src.ga || '', m(c.gaInvert), c.hydro && c.hydro.rec ? `${c.hydro.rec.pipe[1]} OD${c.hydro.rec.pipe[2]} PN${c.hydro.rec.pipe[4]}` : '',
      r2(c.cut, 1), r2(c.fill, 1), c.equip ? c.equip.fanQty : '', c.equip ? r2(c.equip.tube, 0) : '', c.equip ? r2(c.equip.air, 0) : '', c.o2 ? r2(c.o2.need) : '', c.o2 ? r2(c.o2.total) : '', '']) });
  out.push({ name: 'Ao phụ trợ', cols: ['Tên', 'Chức năng', 'Kết cấu', 'Dài m', 'Rộng m', 'Mái 1:m', 'Z bờ', 'Z nước', 'Z đáy', 'Z đất', 'Đáy dài m', 'Đáy rộng m', 'S nước m²', 'V nước m³', 'V toàn bộ m³', 'V gợi ý m³', 'Vách ngăn', 'Bờ m', 'Đào m³', 'Đắp m³', 'Lỗi'],
    rows: r.auxPonds.map(a => a.error ? [a.name, C.auxTitle(a.src), ...Array(18).fill(''), a.error] : [a.name, C.auxTitle(a.src), a.data.constructionLabel, m(a.data.length, 2), m(a.data.width, 2), a.data.slope, m(a.data.crest), m(a.data.water), m(a.data.bottom), m(a.data.ground), m(a.data.bottomLength, 2), m(a.data.bottomWidth, 2), r2(a.data.areaWater), r2(a.data.volumeWater), r2(a.data.volumeTotal), r2(a.src.suggestedVolume, 0), a.data.baffles, m(a.data.levee, 1), r2(a.cut, 1), r2(a.fill, 1), '']) });
  out.push({ name: 'Hố ga', cols: ['Tên', 'Loại', 'Kích thước trong', 'Dày thành', 'Z đỉnh', 'Z sàn', 'Z đáy móng', 'Cao m', 'Số ống vào', 'Ống vào (Z đáy)', 'BT thành m³', 'BT đáy m³', 'BT nắp m³', 'Đổ về', 'Lỗi'],
    rows: r.gas.map(g => [g.name, g.kind === 'Round' ? 'Tròn' : 'Hộp', g.kind === 'Round' ? `D${g.diameter}` : `${g.length}×${g.width}`, g.wall, m(g.top), g.error ? '' : m(g.floor), g.error ? '' : m(g.bottom), g.volumes ? m(g.volumes.height, 2) : '', (g.inlets || []).length,
      (g.inlets || []).map(i => `${i.pond}: ${m(i.invert)}`).join('; '), g.volumes ? r2(g.volumes.wall) : '', g.volumes ? r2(g.volumes.base) : '', g.volumes ? r2(g.volumes.cover) : '', g.outlet || '', g.error || '']) });
  out.push({ name: 'Thiết bị', cols: ['Loại', 'Model', 'Mô tả', 'Số lượng', 'kW/cái', 'kW tổng'], rows: [
    ...r.schedule.groups.map(g => [C.equipTypeLabel(g.kind), g.model, g.label, g.qty, r2(g.kw, 2), g.kind === 'PHAT' ? '' : r2((g.kw || 0) * g.qty, 2)]),
    [], ['Tổng công suất (không tính máy phát)', '', '', '', '', r2(r.schedule.kwTotal, 2)], ['Ống nano toàn farm (m)', '', '', '', '', r2(r.schedule.tube, 0)], ['Khí cần / cấp (m³/h)', '', '', '', '', `${r2(r.schedule.air, 0)} / ${r2(r.schedule.airSupply, 0)} ${r.schedule.airVerdict}`],
    ...r.gens.map(g => [`Máy phát ${g.name}`, g.model, `${g.kva} kVA; tải chạy ${r2(g.run, 1)} kW; cần khi khởi động ${r2(g.need, 0)} kVA`, '', '', g.ok ? 'ĐẠT' : 'KHÔNG ĐẠT']),
    [], ['Trạm', 'Model', 'Vai trò', 'Số lượng', 'X (m)', 'Y (m)'], ...s.equipment.map(e => [e.name, e.model, e.role || '', e.qty, m(e.x, 2), m(e.y, 2)]),
  ] });
  out.push({ name: 'Tuyến', cols: ['Tên', 'Loại tuyến', 'Từ', 'Đến', 'Cỡ', 'Dài m', 'Q (m³/h) / P (kW)', 'Dốc %', 'Z đầu', 'Z cuối', 'Số lỗi', 'Kết quả kiểm tra'],
    rows: r.lines.map(l => [l.name, C.net(l.net).label, l.from, l.to, l.sizeLabel, r2(l.length), l.q, C.net(l.net).gravity ? l.slope : '', C.net(l.net).gravity ? m(l.zs) : '', C.net(l.net).gravity ? m(l.ze) : '', l.errors, l.checks.map(c => `[${c.sev}] ${c.msg}`).join(' | ')]) });
  out.push({ name: 'Khối lượng tuyến', cols: ['Loại tuyến', 'Cỡ', 'Số tuyến', 'Tổng dài m', 'Vật tư', 'Số lỗi'], rows: r.lineQty.map(q => [q.netLabel, q.sizeLabel, q.count, r2(q.length), q.material, q.errors]) });
  out.push({ name: 'Rãnh', cols: ['Tên', 'Loại', 'Dài m', 'b mm', 'h mm', 'Mái', 'Dốc %', 'Gia cố', 'Z đáy đầu', 'Z đáy cuối', 'Q max m³/h', 'v m/s', 'Đào m³', 'Gia cố m²', 'Đạt'],
    rows: r.ditches.map(d => d.error ? [d.name, '', '', '', '', '', '', '', '', '', '', '', '', '', d.error] : [d.name, (C.DITCH_TYPES.find(t => t.code === d.kind) || {}).label, r2(d.length / 1000), d.b, d.h, d.m, d.i, d.lining, m(d.zs), m(d.ze), r2(d.qmax, 0), r2(d.v), r2(d.vcut, 1), r2(d.liningArea, 1), d.ok == null ? '' : d.ok ? 'ĐẠT' : 'KHÔNG ĐẠT']) });
  if ((r.buildings || []).length || r.buildingNeeds) out.push({ name: 'Công trình', cols: ['Ký hiệu', 'Công trình', 'Dài m', 'Rộng m', 'Diện tích m²', 'X (m)', 'Y (m)', 'Ghi chú'], rows: [
    ...(r.buildings || []).map(b => [b.name, b.typeLabel, m(b.w, 2), m(b.l, 2), r2(b.area, 1), m(b.x, 2), m(b.y, 2), b.note || '']),
    ...(r.buildingNeeds ? [[], ['NHU CẦU THEO QUY MÔ', 'Công trình', 'Cần m²', '', '', '', '', 'Cơ sở tính'], ...r.buildingNeeds.list.map(x => ['', buildingLabel(x), r2(x.area, 0), '', '', '', '', x.basis]),
      [], ['Nhân sự', r.buildingNeeds.staff.total], ['Trạm biến áp đề nghị kVA', r.buildingNeeds.tba.kva]] : []),
  ] });
  if (p) {
    const rows = [['CÂN BẰNG NƯỚC'], ...r.water.items.map(i => [i.label, i.value, i.ok == null ? '' : i.ok ? 'ĐẠT' : 'KHÔNG ĐẠT']), [],
      ['OXY THEO AO (kg O2/h)', 'Sinh khối kg', 'Nhu cầu', 'Cần', 'Quạt', 'Nano', 'Tổng', 'Kết luận'], ...r.o2rows.map(o => [o.name, r2(o.biomass, 0), r2(o.demand), r2(o.need), r2(o.sFan), r2(o.sAir), r2(o.total), o.ok ? 'ĐẠT' : 'KHÔNG ĐẠT']), [],
      ['ĐIỆN NĂNG'], ['Công suất lắp đặt kW', r2(r.energy.kw, 1)], ['kWh/ngày', r2(r.energy.day, 0)], ['kWh/vụ', r2(r.energy.kwh, 0)], ['Chi phí/vụ (đ)', r2(r.energy.cost, 0)], ['kWh/kg tôm', r2(r.energy.kwhPerKg)], ['Chi phí điện/kg (đ)', r2(r.energy.costPerKg, 0)], [],
      ['BƠM THEO TUYẾN', 'Cỡ', 'L m', 'Q m³/h', 'H tĩnh m', 'Tổn thất m', 'H m', 'kW', 'Bơm đề nghị'], ...r.pumps.map(x => [x.name, x.sizeLabel, r2(x.length, 1), x.q, r2(x.hs), r2(x.hf), r2(x.h), r2(x.kw), x.error || (x.pick ? x.pick[0] : '')]),
      ...(r.pumpOp ? [['Điểm làm việc ' + r.pumpOp.station, `Q=${r2(r.pumpOp.q, 0)} m³/h; H=${r2(r.pumpOp.h)} m; H đóng van ${r2(r.pumpOp.hs)} m → PN${r.pumpOp.pn}; NPSH có ${r2(r.pumpOp.npsha)} / cần ${r.pumpOp.npshr} m ${r.pumpOp.npshOk ? 'ĐẠT' : 'KHÔNG ĐẠT'}`]] : []), [],
      ['CHẤT THẢI / VỤ'], ['Sản lượng kg', r2(r.waste.prod, 0)], ['Thức ăn kg', r2(r.waste.feed, 0)], ['Bùn khô kg', r2(r.waste.dry, 0)], ['Bùn ướt m³', r2(r.waste.wet, 1)], ['Nitơ kg', r2(r.waste.nitrogen, 0)], [],
      ['ĐÀO ĐẮP'], ['Đào m³', r2(r.earth.cut, 0)], ['Đắp m³', r2(r.earth.fill, 0)], ['Đất cần m³', r2(r.earth.need, 0)], ['Cân bằng m³ (+ dư / − thiếu)', r2(r.earth.balance, 0)], [],
      ['PHỤ TẢI & CÁP', 'Đến', 'kW', 'Ib A', 'CB A', 'Cáp', 'Iz·k A', 'dU %', 'Bảo vệ', 'Kết luận'], ...r.feeders.map(f => [f.name, f.to, f.kw, r2(f.ib, 1), f.In, f.cable, r2(f.izk, 0), r2(f.du), f.device, f.ok ? 'ĐẠT' : 'KHÔNG ĐẠT']), [],
      ['RÃNH CHÔN ỐNG', 'Dài m', 'Đào m³', 'Cát m³', 'Lấp m³'], ...Object.entries(r.trench).map(([k, t]) => [C.net(k).label, r2(t.length, 0), r2(t.cut, 1), r2(t.sand, 1), r2(t.backfill, 1)]), [],
      ['HỆ SỐ TÍNH TOÁN'], ...C.CALC_FIELDS.map(f => [f[4], r.rules[f[0]]])];
    out.push({ name: 'Tính toán', cols: ['Hạng mục', 'Giá trị', '', '', '', '', '', '', '', ''], rows });
  }
  if (r.plan) out.push({ name: 'Kế hoạch SX', cols: ['Giai đoạn', 'Số ao', 'S nước m²', 'Ngày', 'Mật độ con/m²', 'Thả (con)', 'Sống %', 'Ra (con)', 'Lứa / vụ sau', 'Cung / cần'], rows: [
    ...r.plan.flow.map(x => [x.label, x.ponds, r2(x.area, 0), x.days, x.density, r2(x.stock, 0), x.survival, r2(x.out, 0), x.batches || '', x.ratio == null ? '' : r2(x.ratio, 2)]),
    [], ['Chu kỳ 1 vụ (ngày)', r.plan.cycleDays], ['Số vụ tối đa / năm', r.plan.maxCycles], ['Con giống / vụ', r2(r.plan.plPerCycle, 0)], ['Sản lượng / vụ kg', r2(r.plan.prod, 0)], ['Sản lượng / năm kg', r2(r.plan.prodYear, 0)],
    [], ['LỊCH', 'Vụ', 'Bắt đầu (ngày)', 'Kết thúc (ngày)', 'Loại'], ...r.plan.bars.map(b => [b.row, b.crop, b.start, b.end, b.kind === 'prep' ? 'Chuẩn bị ao' : 'Nuôi']),
  ] });
  const bomCols = ['STT', 'Hạng mục', 'Vật liệu', 'Quy cách', 'Đơn vị', 'KL tịnh', 'Hao hụt %', 'KL đặt hàng', 'Nguồn', 'Cơ sở tính'];
  const bomRow = (b, i) => [i + 1, b.item, b.material, b.spec, b.unit, r2(b.net, 3), b.waste, r2(b.order, 3), b.source, b.basis];
  out.push({ name: 'Vật tư tổng hợp', cols: bomCols, rows: r.bomSummary.map(bomRow) });
  out.push({ name: 'Vật tư chi tiết', cols: bomCols, rows: r.bom.map(bomRow) });
  if (r.capex) out.push({ name: 'Khái toán', cols: ['Nhóm', 'Hạng mục', 'Đơn vị', 'Khối lượng', 'Đơn giá (đ)', 'Thành tiền (đ)', 'Ghi chú'], rows: [
    ...r.capex.lines.map(x => [x.group, x.item, x.unit, r2(x.qty, 2), r2(x.price, 0), r2(x.amount, 0), x.note || '']),
    [], ['TỔNG HỢP THEO NHÓM'], ...Object.entries(r.capex.byGroup).map(([k, v]) => [k, '', '', '', '', r2(v, 0)]), ['TỔNG ĐẦU TƯ', '', '', '', '', r2(r.capex.total, 0)],
  ] });
  if (r.finance) { const fi = r.finance; out.push({ name: 'Hiệu quả', cols: ['Khoản mục', 'Giá trị (đ)', 'đ/kg tôm', '', '', ''], rows: [
    ['CHI PHÍ MỖI VỤ'], ...fi.items.map(x => [x.item, r2(x.amount, 0), r2(x.perKg, 0)]), ['Tổng chi phí', r2(fi.opex, 0), r2(fi.costPerKg, 0)], [],
    ['Sản lượng / vụ (kg)', r2(fi.prod, 0)], ['Doanh thu / vụ', r2(fi.revenue, 0)], ['Lợi nhuận / vụ', r2(fi.profit, 0)], ['Lợi nhuận / năm', r2(fi.year, 0)], ['Biên lợi nhuận %', fi.margin == null ? '' : r2(100 * fi.margin, 1)],
    ['ROI / năm %', fi.roi == null ? '' : r2(100 * fi.roi, 1)], ['Hoàn vốn (năm)', fi.payback == null ? 'không hoàn vốn' : r2(fi.payback, 1)], ['Giá bán hòa vốn đ/kg', r2(fi.breakEvenPrice, 0)], [],
    ['ĐỘ NHẠY', 'Sản lượng kg', 'Doanh thu', 'Chi phí', 'Lãi / vụ', 'Giá thành đ/kg'], ...fi.scenarios.map(x => [x.label, r2(x.prod, 0), r2(x.revenue, 0), r2(x.opex, 0), r2(x.profit, 0), r2(x.costPerKg, 0)]), [],
    ['THÔNG SỐ'], ...ECON_FIELDS.map(f => [f[3] + ' (' + f[2] + ')', (s.econ || {})[f[0]] ?? f[1]]),
  ] }); }
  out.push({ name: 'Kiểm tra', cols: ['Mức', 'Đối tượng', 'Nội dung'], rows: r.issues.length ? r.issues.map(i => [i.sev, i.where, i.msg]) : [['OK', '', 'Không có lỗi / cảnh báo']] });
  return out;
}

const csvCell = v => { const t = v == null ? '' : String(v); return /[;"\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
export function toCsv(sheet) { return '﻿' + [sheet.cols, ...sheet.rows].map(r => r.map(v => csvCell(typeof v === 'number' ? String(v).replace('.', ',') : v)).join(';')).join('\r\n'); }
export function bomCsv(r) { return toCsv(sheets(r, { project: {}, equipment: [] }).find(x => x.name === 'Vật tư tổng hợp')); }
