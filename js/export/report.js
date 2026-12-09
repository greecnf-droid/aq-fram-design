// Thuyết minh thiết kế (HTML in được → PDF): bìa, 10 chương, bản vẽ SVG nhúng, phụ lục hệ số.
import * as C from '../core/catalog.js';
import { projectInfoLines } from '../core/farm.js';
import { APP } from '../core/project.js';
import { sitePlan, pondPlan, pondSection, auxSection, gaSection } from '../draw/scene.js';
import { staticSvg } from '../draw/svg.js';

const e = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nf = (x, d = 2) => x == null || x === '' || !Number.isFinite(Number(x)) ? '—' : Number(x).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
const zm = (mm, d = 2) => mm == null ? '—' : nf(mm / 1000, d);
const ok = v => v == null ? '' : v ? '<span class="ok">ĐẠT</span>' : '<span class="bad">KHÔNG ĐẠT</span>';
function tbl(cols, rows, foot) {
  return `<table><thead><tr>${cols.map(c => `<th>${e(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(v => `<td${typeof v === 'number' ? ' class="r"' : ''}>${typeof v === 'string' && v.startsWith('<span') ? v : e(v)}</td>`).join('')}</tr>`).join('')}</tbody>${foot ? `<tfoot><tr>${foot.map(v => `<td${typeof v === 'number' ? ' class="r"' : ''}>${e(v)}</td>`).join('')}</tr></tfoot>` : ''}</table>`;
}
const kvs = pairs => `<table class="kv">${pairs.filter(Boolean).map(([k, v]) => `<tr><th>${e(k)}</th><td>${String(v).startsWith('<span') ? v : e(v)}</td></tr>`).join('')}</table>`;
const H = (n, vi, en) => `<h2 id="c${n}"><span>${n}.</span> ${e(vi)} <small>/ ${e(en)}</small></h2>`;
const fig = (svg, cap) => `<figure>${svg}<figcaption>${e(cap)}</figcaption></figure>`;

export function reportHtml(r, s) {
  const p = typeof r.project === 'object' ? r.project : null, today = new Date().toLocaleDateString('vi-VN');
  const cult = r.culturePonds.filter(c => !c.error), c0 = cult[0];
  const sum = (arr, k) => arr.reduce((t, x) => t + (x[k] || 0), 0);
  const parts = [];
  // Bìa
  parts.push(`<section class="cover"><div class="brand">${e(APP.name)}</div><div class="kind">THUYẾT MINH THIẾT KẾ KỸ THUẬT<br><small>DESIGN CALCULATION REPORT</small></div>
  <h1>${e(s.project.name)}</h1><p class="site">${e(s.project.site || '')}</p>
  ${kvs([['Chủ đầu tư / Owner', s.project.owner || '—'], ['Đơn vị thiết kế / Designer', s.project.designer || '—'], ['Hạng mục / Scope', 'Ao nuôi tôm lót bạt, ao phụ trợ, hố ga, thiết bị, mạng tuyến, vật tư'], ['Ngày lập / Date', today], ['Phần mềm / Software', `${APP.name} ${APP.version} (dựa trên ${APP.basedOn})`]])}
  <p class="note">Tài liệu được lập tự động từ mô hình tính toán. Kỹ sư thiết kế chịu trách nhiệm kiểm tra giả thiết, số liệu đầu vào và kết quả trước khi phát hành.</p></section>`);
  // Mục lục
  const toc = [['Thông tin dự án', 'Project information'], ['Mặt bằng tổng thể', 'Site layout'], ['Ao nuôi', 'Culture ponds'], ['Ao phụ trợ', 'Auxiliary ponds'], ['Hố ga', 'Manholes'], ['Thiết bị', 'Equipment'], ['Mạng tuyến & rãnh', 'Pipe, cable & ditch networks'], ['Tính toán farm', 'Farm calculations'], ['Vật tư', 'Bill of materials'], ['Kiểm tra thiết kế', 'Design check'], ['Phụ lục: hệ số & phương pháp', 'Appendix: parameters & methods']];
  parts.push(`<section class="toc"><h2>MỤC LỤC <small>/ CONTENTS</small></h2><ol>${toc.map(([a, b], i) => `<li><a href="#c${i + 1}">${e(a)}</a> <small>/ ${e(b)}</small></li>`).join('')}</ol></section>`);
  // 1
  parts.push(`<section>${H(1, 'Thông tin dự án', 'Project information')}${p ? `<ul>${projectInfoLines(p).map(t => `<li>${e(t)}</li>`).join('')}</ul>
    ${tbl(['Giai đoạn', 'Số ngày', 'Mật độ con/m²', 'Tỷ lệ sống %', 'Cỡ thu con/kg'], p.stageList.map(x => [x.label, x.days, x.density, x.survival, x.size]))}` : `<p class="bad">Dữ liệu dự án lỗi: ${e(r.project)}</p>`}</section>`);
  // 2
  const site = sitePlan(r, s, { layers: { detail: false } });
  parts.push(`<section>${H(2, 'Mặt bằng tổng thể', 'Site layout')}${fig(staticSvg(site, 1000, 700, { minText: 5 }), 'Hình 1. Mặt bằng tổng thể farm (tọa độ mm, gốc tại tâm ao đầu tiên).')}
    ${kvs([['Số ao nuôi / ương', `${r.culturePonds.length} ao — S nước ${nf(sum(r.culturePonds, 'area'), 0)} m², V nước ${nf(sum(r.culturePonds, 'volume'), 0)} m³`], ['Số ao phụ trợ', `${r.auxPonds.length} ao — V nước ${nf(sum(r.auxPonds, 'volume'), 0)} m³`], ['Hố ga', r.gas.length], ['Trạm thiết bị', s.equipment.map(x => x.name + ' (' + (x.role || '') + ')').join(', ') || '—'], ['Tuyến', `${r.lines.length} tuyến, tổng ${nf(sum(r.lines, 'length'), 0)} m`]])}</section>`);
  // 3
  let pondDetail = '';
  if (c0) {
    const plan = pondPlan(c0, r), sec = pondSection(c0, 3);
    pondDetail = fig(staticSvg(plan, 1000, 620), `Hình 2. Mặt bằng ao điển hình ${c0.name}.`) + fig(staticSvg(sec, 1000, 420), `Hình 3. Mặt cắt A-A ao ${c0.name} (tỷ lệ đứng ×3).`);
  }
  parts.push(`<section>${H(3, 'Ao nuôi', 'Culture ponds')}
    <p>Hình học ao được tính trên lưới 144 hướng quanh tâm hố siphon; thể tích nước tích phân Simpson 64 khoảng mỗi hướng, gồm hố siphon. Bạt lót = mái + đáy + bạt loe + cụp mép (lưới tam giác hóa). Chiều cao thành được đổi sang chiều sâu tổng theo độ dốc đáy về tâm.</p>
    ${tbl(['Ao', 'Loại', 'Hình dạng', 'Z miệng', 'Z nước', 'S nước m²', 'V m³', 'Bạt m²', 'Ống', 'L ống m', 'Hố ga', 'Z ống tại ga'], cult.map(c => [c.name, C.roleLabel(c.role), c.model.shape.kind === 'circle' ? 'D' + nf(c.model.shape.r / 500, 1) + ' m' : c.model.shape.kind === 'box' ? nf(c.model.shape.w / 1000, 1) + '×' + nf(c.model.shape.h / 1000, 1) + ' m' : 'Đa giác', zm(c.model.spec.rim), zm(c.model.spec.water), nf(c.area, 1), nf(c.volume, 1), nf(c.model.quantities.liner, 1), 'OD' + c.model.spec.pipe, nf(c.pipe.length, 1), c.src.ga || '—', zm(c.gaInvert, 3)]),
    ['Tổng', '', '', '', '', nf(sum(cult, 'area'), 1), nf(sum(cult, 'volume'), 1), nf(cult.reduce((t, c) => t + c.model.quantities.liner, 0), 1), '', '', '', ''])}
    ${r.culturePonds.filter(c => c.error).map(c => `<p class="bad">${e(c.name)}: ${e(c.error)}</p>`).join('')}
    ${pondDetail}
    ${c0 && c0.hydro ? `<h3>Thủy lực ống siphon ao ${e(c0.name)} / Siphon pipe hydraulics</h3><ul class="small">${c0.hydro.report.map(t => `<li>${e(t)}</li>`).join('')}</ul>` : ''}</section>`);
  // 4
  const a0 = r.auxPonds.find(a => !a.error);
  parts.push(`<section>${H(4, 'Ao phụ trợ', 'Auxiliary ponds')}
    <p>Thể tích gợi ý: ao chứa ≥ max(ngày dự trữ × nước cấp/ngày, ao nuôi lớn nhất); ao lắng, lọc, xử lý = 1 ngày cấp; ao sẵn sàng ≥ ao nuôi lớn nhất; ao lắng thải ≥ ao nuôi lớn nhất (xả thu hoạch); tối thiểu 200 m³. Thể tích lăng trụ cụt theo Simpson.</p>
    ${tbl(['Ao', 'Chức năng', 'Kết cấu', 'Kích thước m', 'Mái', 'Z bờ', 'Z nước', 'Z đáy', 'V nước m³', 'V gợi ý', 'Đào m³', 'Đắp m³'], r.auxPonds.map(a => a.error ? [a.name, C.roleLabel(a.role), 'LỖI: ' + a.error, '', '', '', '', '', '', '', '', ''] : [a.name, C.roleLabel(a.role), a.data.constructionLabel, `${nf(a.data.length / 1000, 1)}×${nf(a.data.width / 1000, 1)}`, '1:' + a.data.slope, zm(a.data.crest), zm(a.data.water), zm(a.data.bottom), nf(a.volume, 0), nf(a.src.suggestedVolume, 0), nf(a.cut, 0), nf(a.fill, 0)]))}
    ${a0 ? fig(staticSvg(auxSection(a0, 3), 1000, 300), `Hình 4. Mặt cắt ngang ao ${a0.name} (tỷ lệ đứng ×3).`) : ''}
    <h3>Trình tự cao độ mực nước</h3><ul>${r.chains.map(c => `<li>${c.ok ? '✔' : '✘'} ${e(c.text)}${c.ok ? '' : ' — đoạn này dùng bơm'}</li>`).join('')}</ul></section>`);
  // 5
  const g0 = r.gas.find(g => !g.error);
  parts.push(`<section>${H(5, 'Hố ga', 'Manholes')}
    <p>Z sàn ga = Z đáy ống vào thấp nhất − chiều sâu hố lắng; kiểm tra đỉnh ống vào thấp hơn đáy nắp. Khối lượng bê tông tính hình học, chưa trừ lỗ ống.</p>
    ${tbl(['Hố ga', 'Kích thước', 'Số ống vào', 'Z đỉnh', 'Z sàn', 'Z đáy móng', 'Cao m', 'BT thành m³', 'BT đáy m³', 'BT nắp m³', 'Đổ về'], r.gas.map(g => g.error ? [g.name, '', '', '', 'LỖI: ' + g.error, '', '', '', '', '', g.outlet || ''] : [g.name, g.kind === 'Round' ? 'D' + g.diameter : g.length + '×' + g.width, g.inlets.length, zm(g.top, 3), zm(g.floor, 3), zm(g.bottom, 3), zm(g.volumes.height), nf(g.volumes.wall), nf(g.volumes.base), nf(g.volumes.cover), g.outlet || '—']))}
    ${g0 ? fig(staticSvg(gaSection(g0, 1), 800, 360), `Hình 5. Mặt cắt hố ga ${g0.name}.`) : ''}</section>`);
  // 6
  const sc = r.schedule;
  parts.push(`<section>${H(6, 'Thiết bị', 'Equipment')}
    <p>Quạt nước theo ${C.EQUIP_RULES.quatHpPerTon} HP/tấn sinh khối; ống nano ${C.EQUIP_RULES.tubeMPerTon} m/tấn, máy thổi ${C.EQUIP_RULES.tubeMPerHp} m ống/HP; máy phát kVA = kW × ${C.EQUIP_RULES.demandFactor} / ${C.EQUIP_RULES.powerFactor}, kiểm tra khởi động trực tiếp động cơ lớn nhất.</p>
    ${tbl(['Loại', 'Model', 'Mô tả', 'SL', 'kW/cái', 'kW tổng'], sc.groups.map(g => [C.equipTypeLabel(g.kind), g.model, g.label, g.qty, nf(g.kw, 1), g.kind === 'PHAT' ? '' : nf((g.kw || 0) * g.qty, 1)]), ['Tổng', '', '', '', '', nf(sc.kwTotal, 1)])}
    ${tbl(['Ao', 'Sinh khối kg', 'Quạt', 'HP/tấn', 'Nano m', 'Khí m³/h', 'O₂ cần kg/h', 'O₂ cấp kg/h', 'Kết luận'], cult.filter(c => c.equip).map(c => { const hp = sc.hpCheck.find(x => x.pond === c.name); return [c.name, nf(c.equip.biomass, 0), `${c.equip.fanQty} × ${c.equip.fan}`, hp ? nf(hp.hpPerTon, 2) : '', nf(c.equip.tube, 0), nf(c.equip.air, 0), c.o2 ? nf(c.o2.need) : '', c.o2 ? nf(c.o2.total) : '', c.o2 ? ok(c.o2.total >= c.o2.need) : '']; }))}
    ${kvs([['Khí cần / khí cấp', `${nf(sc.air, 0)} / ${nf(sc.airSupply, 0)} m³/h — ${sc.airVerdict}`], ...r.gens.map(g => [`Máy phát ${g.name} (${g.model})`, `${g.kva} kVA; tải chạy ${nf(g.run, 1)} kW; cần ${nf(g.need, 0)} kVA khi khởi động ĐC ${g.big} kW — ${g.ok ? 'ĐẠT' : 'KHÔNG ĐẠT'}`])])}</section>`);
  // 7
  parts.push(`<section>${H(7, 'Mạng tuyến & rãnh', 'Pipe, cable & ditch networks')}
    <p>Tuyến tự chảy: dốc ≥ max(0,05%; 1/D), Q ≤ 80% Q đầy (Manning), có cột nước giữa hai ao, Z cuối không thấp hơn đáy ao đích. Tuyến áp lực: vận tốc 0,5 – 2,5 m/s. Khí: v ≤ 15 m/s. Điện 3 pha 380 V: Iz ≥ 1,25·I, sụt áp ≤ 5%.</p>
    ${tbl(['Tuyến', 'Loại', 'Từ → đến', 'Cỡ', 'L m', 'Q / P', 'Dốc %', 'Z đầu → cuối', 'Kết quả'], r.lines.map(l => [l.name, C.net(l.net).label, `${l.from} → ${l.to}`, l.sizeLabel, nf(l.length, 1), l.q || '', C.net(l.net).gravity ? nf(l.slope, 2) : '', C.net(l.net).gravity ? `${zm(l.zs)} → ${zm(l.ze)}` : '', l.errors ? `<span class="bad">${l.errors} lỗi</span>` : l.checks.some(c => c.sev === 'CẢNH BÁO') ? '<span class="warn">cảnh báo</span>' : '<span class="ok">đạt</span>']))}
    <h3>Khối lượng tuyến</h3>${tbl(['Loại', 'Cỡ', 'Số tuyến', 'Dài m', 'Vật tư'], r.lineQty.map(q => [q.netLabel, q.sizeLabel, q.count, nf(q.length, 1), q.material]))}
    ${r.ditches.length ? `<h3>Rãnh / mương</h3>${tbl(['Rãnh', 'Dài m', 'b×h mm', 'Mái', 'Dốc %', 'Z đáy đầu → cuối', 'Q max m³/h', 'v m/s', 'Đào m³', 'Kết luận'], r.ditches.map(d => d.error ? [d.name, 'LỖI: ' + d.error, '', '', '', '', '', '', '', ''] : [d.name, nf(d.length / 1000, 1), `${d.b}×${d.h}`, '1:' + d.m, d.i, `${zm(d.zs)} → ${zm(d.ze)}`, nf(d.qmax, 0), nf(d.v), nf(d.vcut, 1), ok(d.ok)]))}` : ''}</section>`);
  // 8
  if (p) {
    const po = r.pumpOp;
    parts.push(`<section>${H(8, 'Tính toán farm', 'Farm calculations')}
      <h3>8.1 Cân bằng nước / Water balance</h3>${tbl(['Hạng mục', 'Giá trị', 'Kết luận'], r.water.items.map(i => [i.label, i.value, ok(i.ok)]))}
      <h3>8.2 Oxy / Oxygen (kg O₂/h)</h3>${tbl(['Ao', 'Sinh khối kg', 'Nhu cầu', 'Cần (× an toàn)', 'Quạt', 'Nano', 'Tổng cấp', 'Kết luận'], r.o2rows.map(o => [o.name, nf(o.biomass, 0), nf(o.demand), nf(o.need), nf(o.sFan), nf(o.sAir), nf(o.total), ok(o.ok)]))}
      <h3>8.3 Điện năng / Energy</h3>${kvs([['Công suất lắp đặt', nf(r.energy.kw, 1) + ' kW'], ['Điện năng / ngày', nf(r.energy.day, 0) + ' kWh'], [`Điện năng / vụ (${r.energy.days} ngày)`, nf(r.energy.kwh, 0) + ' kWh'], ['Chi phí điện / vụ', nf(r.energy.cost, 0) + ' đ'], ['kWh / kg tôm', nf(r.energy.kwhPerKg)], ['Chi phí điện / kg tôm', nf(r.energy.costPerKg, 0) + ' đ']])}
      <h3>8.4 Bơm / Pumps</h3>${tbl(['Tuyến', 'Cỡ', 'L m', 'Q m³/h', 'H tĩnh m', 'Tổn thất m', 'H m', 'kW', 'Bơm đề nghị'], r.pumps.map(x => [x.name, x.sizeLabel || '', nf(x.length, 0), x.q || '', nf(x.hs), nf(x.hf), nf(x.h), nf(x.kw), x.error || (x.pick ? x.pick[0] : 'không có')]))}
      ${po ? kvs([['Điểm làm việc ' + po.station, `Q = ${nf(po.q, 0)} m³/h; H = ${nf(po.h)} m`], ['Cột áp đóng van', `${nf(po.hs)} m → ống PN${po.pn}`], ['NPSH có / cần', `${nf(po.npsha)} / ${nf(po.npshr)} m — ${po.npshOk ? 'ĐẠT' : 'KHÔNG ĐẠT'}`]]) : ''}
      <h3>8.5 Chất thải / Waste per cycle</h3>${kvs([['Sản lượng', nf(r.waste.prod, 0) + ' kg'], ['Thức ăn', nf(r.waste.feed, 0) + ' kg'], ['Bùn khô / ướt', `${nf(r.waste.dry, 0)} kg / ${nf(r.waste.wet, 1)} m³`], ['Nitơ thải', nf(r.waste.nitrogen, 0) + ' kg'], ['Ao lắng bùn', r.waste.vBun ? `${nf(r.waste.vBun, 0)} m³ = ${nf(r.waste.cyclesStored, 1)} vụ` : 'chưa có']])}
      <h3>8.6 Đào đắp / Earthworks</h3>${kvs([['Đào', nf(r.earth.cut, 0) + ' m³'], ['Đắp', nf(r.earth.fill, 0) + ' m³'], ['Đất cần (× đầm nén)', nf(r.earth.need, 0) + ' m³'], ['Cân bằng', r.earth.balance >= 0 ? `dư ${nf(r.earth.balance, 0)} m³` : `thiếu ${nf(-r.earth.balance, 0)} m³`]])}
      <h3>8.7 Phụ tải & cáp / Feeders</h3>${tbl(['Tuyến', 'Đến', 'kW', 'Ib A', 'CB A', 'Cáp', 'Iz·k A', 'dU %', 'Bảo vệ', 'Kết luận'], r.feeders.map(f => [f.name, f.to, nf(f.kw, 1), nf(f.ib, 1), f.In ?? '', f.cable, nf(f.izk, 0), nf(f.du), f.device, ok(f.ok)]))}
      <h3>8.8 Rãnh chôn ống / Trenches</h3>${tbl(['Mạng', 'Dài m', 'Đào m³', 'Cát m³', 'Lấp m³', 'Co / tê'], Object.entries(r.trench).map(([k, t]) => [C.net(k).label, nf(t.length, 0), nf(t.cut, 1), nf(t.sand, 1), nf(t.backfill, 1), `${t.fittings.elbow} / ${t.fittings.tee}`]))}</section>`);
  }
  // 9
  parts.push(`<section>${H(9, 'Vật tư', 'Bill of materials')}${tbl(['STT', 'Hạng mục', 'Vật liệu', 'Quy cách', 'ĐV', 'KL tịnh', 'HH %', 'KL đặt hàng', 'Cơ sở tính'], r.bomSummary.map((b, i) => [i + 1, b.item, b.material, b.spec, b.unit, nf(b.net), b.waste, nf(b.order), b.basis]))}</section>`);
  // 10
  parts.push(`<section>${H(10, 'Kiểm tra thiết kế', 'Design check')}<p>Tổng: <b>${r.counts.error}</b> lỗi, <b>${r.counts.warn}</b> cảnh báo.</p>${r.issues.length ? tbl(['Mức', 'Đối tượng', 'Nội dung'], r.issues.map(i => [i.sev, i.where, i.msg])) : '<p class="ok">Không có lỗi hay cảnh báo.</p>'}</section>`);
  // 11
  parts.push(`<section>${H(11, 'Phụ lục: hệ số & phương pháp', 'Appendix: parameters & methods')}${tbl(['Nhóm', 'Hệ số', 'Giá trị'], C.CALC_FIELDS.map(f => [f[5], f[4], r.rules[f[0]]]))}
    <ul class="small"><li>Thủy lực ống siphon: Manning chảy không áp đầy một phần (θ, A, R), hoặc Darcy-Weisbach với hệ số ma sát Swamee-Jain; chọn cỡ nhỏ nhất đạt trong catalogue Bình Minh (PVC-U TCVN 8491 / HDPE PE100).</li>
    <li>Tổn thất tuyến bơm: Hazen-Williams × 1,1 (tổn thất cục bộ); công suất bơm P = ρgQH/η.</li><li>Ao phụ trợ: thể tích lăng trụ cụt (Simpson), bờ bao chân mái ngoài = b + m × (Z bờ − Z đất).</li>
    <li>Rãnh: mặt cắt hình thang, Manning, khối lượng đào tích phân giải tích theo chiều sâu biến đổi tuyến tính.</li><li>Điện: I = P/(√3·U·cosφ), sụt áp ΔU% = √3·I·(ρL/S)·cosφ/U·100.</li></ul></section>`);
  const css = `@page{size:A4;margin:16mm 14mm}*{box-sizing:border-box}body{font:10.5pt/1.45 "Segoe UI",Arial,sans-serif;color:#13232f;margin:0}main{max-width:190mm;margin:auto;padding:8mm 0}
  .bar{position:sticky;top:0;background:#0b2a3c;color:#fff;padding:10px 16px;display:flex;gap:12px;align-items:center;z-index:2}.bar button{background:#0e8fa8;color:#fff;border:0;border-radius:6px;padding:8px 14px;font-weight:600;cursor:pointer}
  section{page-break-before:always}section.cover{page-break-before:auto;min-height:250mm;display:flex;flex-direction:column;justify-content:center;border:2px solid #0b4f6c;padding:18mm}
  .cover .brand{font-size:13pt;letter-spacing:.2em;color:#0e8fa8;font-weight:700}.cover .kind{font-size:18pt;font-weight:700;margin:10mm 0 4mm;color:#0b2a3c}.cover .kind small{font-size:11pt;color:#557}.cover h1{font-size:26pt;margin:6mm 0 2mm;color:#0b4f6c}.cover .site{font-size:13pt;margin:0 0 10mm}.note{color:#667;font-size:9pt;margin-top:12mm}
  h2{font-size:14pt;color:#0b4f6c;border-bottom:2px solid #0e8fa8;padding-bottom:2mm;margin:0 0 4mm}h2 span{color:#0e8fa8}h2 small,h3 small{color:#789;font-weight:400}h3{font-size:11.5pt;margin:6mm 0 2mm;color:#0b2a3c}
  table{width:100%;border-collapse:collapse;margin:2mm 0 4mm;font-size:8.6pt;page-break-inside:auto}th,td{border:1px solid #b8c6d0;padding:1.2mm 1.6mm;vertical-align:top}th{background:#e8f1f5;text-align:left}td.r{text-align:right;white-space:nowrap}tfoot td{font-weight:700;background:#f4f8fa}tr{page-break-inside:avoid}
  table.kv{width:auto;min-width:60%}table.kv th{width:45%;font-weight:600}.ok{color:#1f7a45;font-weight:600}.bad{color:#b42318;font-weight:600}.warn{color:#b26a00;font-weight:600}.small{font-size:8.6pt}
  figure{margin:3mm 0 5mm;page-break-inside:avoid;border:1px solid #d6e0e6}figure svg{display:block}figcaption{font-size:9pt;color:#456;padding:1.5mm 3mm;background:#f4f8fa;border-top:1px solid #d6e0e6}
  .toc ol{font-size:11pt;line-height:2}.toc a{color:#0b4f6c;text-decoration:none}@media print{.bar{display:none}main{padding:0}}`;
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Thuyết minh — ${e(s.project.name)}</title><style>${css}</style></head><body><div class="bar"><b>${e(APP.name)}</b><span>Thuyết minh thiết kế — ${e(s.project.name)}</span><button onclick="print()">In / Lưu PDF</button></div><main>${parts.join('\n')}</main></body></html>`;
}

export function openReport(r, s) {
  const html = reportHtml(r, s);
  const w = window.open('', '_blank');
  if (!w) { const blob = new Blob([html], { type: 'text/html' }); location.href = URL.createObjectURL(blob); return; }
  w.document.open(); w.document.write(html); w.document.close();
  setTimeout(() => { try { w.focus(); w.print(); } catch { /* người dùng tự bấm In */ } }, 700);
}
