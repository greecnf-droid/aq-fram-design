// Bảng dữ liệu dùng chung cho Excel / CSV / thuyết minh: mỗi bảng = {name, cols:[tiêu đề], rows:[[giá trị]]}
import * as C from '../core/catalog.js';
import { projectInfoLines } from '../core/farm.js';
import { APP } from '../core/project.js';

const r2 = (x, d = 2) => x == null || !Number.isFinite(Number(x)) ? '' : Math.round(Number(x) * 10 ** d) / 10 ** d;
const m = (mm, d = 3) => mm == null ? '' : r2(mm / 1000, d);

export function sheets(r, s) {
  const out = [];
  const p = typeof r.project === 'object' ? r.project : null;
  out.push({ name: 'Dự án', cols: ['Hạng mục', 'Nội dung'], rows: [
    ['Phần mềm', `${APP.name} ${APP.version}`], ['Tên dự án', s.project.name], ['Địa điểm', s.project.site], ['Chủ đầu tư', s.project.owner], ['Đơn vị thiết kế', s.project.designer], ['Ngày xuất', new Date().toLocaleDateString('vi-VN')],
    ...(p ? projectInfoLines(p).map((t, i) => [i ? '' : 'Tóm tắt', t]) : [['Lỗi dữ liệu dự án', r.project]]),
  ] });
  out.push({ name: 'Ao nuôi', cols: ['Tên', 'Loại', 'Hình dạng', 'X (m)', 'Y (m)', 'Z miệng', 'Z nước', 'Z đáy tại hố', 'S miệng m²', 'S nước m²', 'S đáy m²', 'V nước m³', 'Bạt mái m²', 'Bạt đáy m²', 'Bạt loe m²', 'Cụp mép m²', 'Tổng bạt m²', 'Ống OD', 'Ống dài m', 'Hố ga', 'Z đáy ống tại ga', 'Ống đề nghị', 'Đào m³', 'Đắp m³', 'Số quạt', 'Ống nano m', 'Khí m³/h', 'O2 cần kg/h', 'O2 cấp kg/h', 'Lỗi'],
    rows: r.culturePonds.map(c => c.error ? [c.name, C.roleLabel(c.role), '', m(c.x, 2), m(c.y, 2), ...Array(24).fill(''), c.error] : [
      c.name, C.roleLabel(c.role), c.model.shape.kind === 'circle' ? `Tròn D${r2(c.model.shape.r * 2 / 1000, 2)} m` : c.model.shape.kind === 'box' ? `Chữ nhật ${r2(c.model.shape.w / 1000, 2)}×${r2(c.model.shape.h / 1000, 2)} m` : 'Đa giác',
      m(c.x, 2), m(c.y, 2), m(c.model.spec.rim), m(c.model.spec.water), m(c.model.zFloor), r2(c.model.areaRim), r2(c.model.areaWater), r2(c.model.areaBottom), r2(c.model.volume),
      r2(c.model.quantities.bank), r2(c.model.quantities.bottom), r2(c.model.quantities.flare), r2(c.model.quantities.fold), r2(c.model.quantities.liner),
      c.model.spec.pipe, r2(c.pipe.length), c.src.ga || '', m(c.gaInvert), c.hydro && c.hydro.rec ? `${c.hydro.rec.pipe[1]} OD${c.hydro.rec.pipe[2]} PN${c.hydro.rec.pipe[4]}` : '',
      r2(c.cut, 1), r2(c.fill, 1), c.equip ? c.equip.fanQty : '', c.equip ? r2(c.equip.tube, 0) : '', c.equip ? r2(c.equip.air, 0) : '', c.o2 ? r2(c.o2.need) : '', c.o2 ? r2(c.o2.total) : '', '']) });
  out.push({ name: 'Ao phụ trợ', cols: ['Tên', 'Chức năng', 'Kết cấu', 'Dài m', 'Rộng m', 'Mái 1:m', 'Z bờ', 'Z nước', 'Z đáy', 'Z đất', 'Đáy dài m', 'Đáy rộng m', 'S nước m²', 'V nước m³', 'V toàn bộ m³', 'V gợi ý m³', 'Vách ngăn', 'Bờ m', 'Đào m³', 'Đắp m³', 'Lỗi'],
    rows: r.auxPonds.map(a => a.error ? [a.name, C.roleLabel(a.role), ...Array(18).fill(''), a.error] : [a.name, C.roleLabel(a.role), a.data.constructionLabel, m(a.data.length, 2), m(a.data.width, 2), a.data.slope, m(a.data.crest), m(a.data.water), m(a.data.bottom), m(a.data.ground), m(a.data.bottomLength, 2), m(a.data.bottomWidth, 2), r2(a.data.areaWater), r2(a.data.volumeWater), r2(a.data.volumeTotal), r2(a.src.suggestedVolume, 0), a.data.baffles, m(a.data.levee, 1), r2(a.cut, 1), r2(a.fill, 1), '']) });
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
  const bomCols = ['STT', 'Hạng mục', 'Vật liệu', 'Quy cách', 'Đơn vị', 'KL tịnh', 'Hao hụt %', 'KL đặt hàng', 'Nguồn', 'Cơ sở tính'];
  const bomRow = (b, i) => [i + 1, b.item, b.material, b.spec, b.unit, r2(b.net, 3), b.waste, r2(b.order, 3), b.source, b.basis];
  out.push({ name: 'Vật tư tổng hợp', cols: bomCols, rows: r.bomSummary.map(bomRow) });
  out.push({ name: 'Vật tư chi tiết', cols: bomCols, rows: r.bom.map(bomRow) });
  out.push({ name: 'Kiểm tra', cols: ['Mức', 'Đối tượng', 'Nội dung'], rows: r.issues.length ? r.issues.map(i => [i.sev, i.where, i.msg]) : [['OK', '', 'Không có lỗi / cảnh báo']] });
  return out;
}

const csvCell = v => { const t = v == null ? '' : String(v); return /[;"\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
export function toCsv(sheet) { return '﻿' + [sheet.cols, ...sheet.rows].map(r => r.map(v => csvCell(typeof v === 'number' ? String(v).replace('.', ',') : v)).join(';')).join('\r\n'); }
export function bomCsv(r) { return toCsv(sheets(r, { project: {}, equipment: [] }).find(x => x.name === 'Vật tư tổng hợp')); }
