// Thuyết minh thiết kế (HTML in được → PDF): bìa, mục lục, 19 chương (đánh số tự động), bản vẽ SVG nhúng, phụ lục hệ số.
import * as C from '../core/catalog.js';
import { projectInfoLines } from '../core/farm.js';
import { APP } from '../core/project.js';
import { sitePlan, pondPlan, pondSection, auxSection, gaSection } from '../draw/scene.js';
import { staticSvg } from '../draw/svg.js';
import { ganttSvg } from '../core/economics.js';
import { SOILS } from '../core/site.js';
import { btype, buildingLabel } from '../core/buildings.js';
import { DRAWING_SHEETS } from './dxf.js';
import { FAN_TYPES, FAN_LAYOUTS } from '../core/equipment.js';
const fanLayoutLabel = k => ((FAN_LAYOUTS.find(x => x[0] === k) || ['', ''])[1]).replace(/ \(.*\)$/, '').replace(/,.*$/, '').toLowerCase();

const e = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nf = (x, d = 2) => x == null || x === '' || !Number.isFinite(Number(x)) ? '—' : Number(x).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
const zm = (mm, d = 2) => mm == null ? '—' : nf(mm / 1000, d);
const ok = v => v == null ? '' : v ? '<span class="ok">ĐẠT</span>' : '<span class="bad">KHÔNG ĐẠT</span>';
function tbl(cols, rows, foot) {
  return `<table><thead><tr>${cols.map(c => `<th>${e(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(v => `<td${typeof v === 'number' ? ' class="r"' : ''}>${typeof v === 'string' && v.startsWith('<span') ? v : e(v)}</td>`).join('')}</tr>`).join('')}</tbody>${foot ? `<tfoot><tr>${foot.map(v => `<td${typeof v === 'number' ? ' class="r"' : ''}>${e(v)}</td>`).join('')}</tr></tfoot>` : ''}</table>`;
}
const kvs = pairs => `<table class="kv">${pairs.filter(Boolean).map(([k, v]) => `<tr><th>${e(k)}</th><td>${String(v).startsWith('<span') ? v : e(v)}</td></tr>`).join('')}</table>`;
let CH = 0, TOC = [];
const H = (vi, en) => { CH++; TOC.push([vi, en]); return `<h2 id="c${CH}"><span>${CH}.</span> ${e(vi)} <small>/ ${e(en)}</small></h2>`; };
const fig = (svg, cap) => `<figure>${svg}<figcaption>${e(cap)}</figcaption></figure>`;

function auxNote(r, s) {
  const have = new Set(s.aux.flatMap(a => a.merged || [a.role])), off = C.AUX_ORDER.filter(k => !have.has(k)), mg = s.aux.filter(a => a.merged && a.merged.length > 1);
  if (!off.length && !mg.length) return '';
  const custom = Array.isArray(s.project.auxRoles) && s.project.auxRoles.length;
  return `<p><b>Lựa chọn ao phụ trợ${custom ? ' (theo yêu cầu, điều kiện thực tế)' : r.lean ? ' (chế độ tối giản)' : ''}:</b></p><ul>${mg.map(a => `<li>${e(a.name)}: ${e(C.auxTitle(a))} — thể tích gộp các chức năng.</li>`).join('')}
    ${off.length ? `<li>Không bố trí riêng: ${e(off.map(k => C.roleLabel(k)).join(', '))}${off.includes('LANGBUN') ? '; bùn đưa ra sân phơi bùn' : ''}.</li>` : ''}
    ${custom && s.project.auxMerge === false ? '<li>Không gộp thể tích ao bỏ: xem phần cân bằng nước để kiểm tra dự trữ và thời gian lưu thải.</li>' : '<li>Thể tích vẫn đảm bảo dự trữ nước cấp, nước đã xử lý và thời gian lưu nước thải (xem cân bằng nước).</li>'}</ul>`;
}
export function reportHtml(r, s) {
  const p = typeof r.project === 'object' ? r.project : null, today = new Date().toLocaleDateString('vi-VN');
  const cult = r.culturePonds.filter(c => !c.error), c0 = cult[0];
  const sum = (arr, k) => arr.reduce((t, x) => t + (x[k] || 0), 0);
  const parts = [];
  CH = 0; TOC = [];
  const st = s.site || {}, sc = r.site, money = x => nf(x / 1e6, 0);
  // Bìa
  parts.push(`<section class="cover"><div class="brand">${e(APP.name)}</div><div class="kind">THUYẾT MINH THIẾT KẾ KỸ THUẬT<br><small>DESIGN CALCULATION REPORT</small></div>
  <h1>${e(s.project.name)}</h1><p class="site">${e(s.project.site || '')}</p>
  ${kvs([['Chủ đầu tư / Owner', s.project.owner || '—'], ['Đơn vị thiết kế / Designer', s.project.designer || '—'], ['Hạng mục / Scope', 'Khu đất, ao nuôi, ao phụ trợ, hố ga, thiết bị, mạng tuyến, công trình phụ trợ, kế hoạch sản xuất, vật tư, khái toán'], ['Ngày lập / Date', today], ['Phần mềm / Software', `${APP.name} ${APP.version} (dựa trên ${APP.basedOn})`]])}
  <p class="note">Tài liệu được lập tự động từ mô hình tính toán. Kỹ sư thiết kế chịu trách nhiệm kiểm tra giả thiết, số liệu đầu vào và kết quả trước khi phát hành.</p></section>`);
  // Mục lục (điền sau khi đánh số chương)
  const tocAt = parts.length; parts.push('');
  // 1
  parts.push(`<section>${H('Thông tin dự án', 'Project information')}<p>Chế độ bố trí: <b>${r.lean ? 'Tối giản' : 'Đầy đủ'}</b>${Number(s.project.mode) ? '' : ' (tự động theo quy mô)'} — ${r.auxPonds.length} ao phụ trợ${Array.isArray(s.project.auxRoles) && s.project.auxRoles.length ? ' (chọn theo yêu cầu, điều kiện thực tế)' : ''}, ${r.lean ? 'công trình gộp' : 'công trình riêng'}.</p>${p ? `<ul>${projectInfoLines(p).map(t => `<li>${e(t)}</li>`).join('')}</ul>
    ${tbl(['Giai đoạn', 'Số ngày', 'Mật độ con/m²', 'Tỷ lệ sống %', 'Cỡ thu con/kg'], p.stageList.map(x => [x.label, x.days, x.density, x.survival, x.size]))}` : `<p class="bad">Dữ liệu dự án lỗi: ${e(r.project)}</p>`}</section>`);
  // 2
  const site = sitePlan(r, s, { layers: { detail: false } });
  parts.push(`<section>${H('Mặt bằng tổng thể', 'Site layout')}${fig(staticSvg(site, 1000, 700, { minText: 5 }), 'Hình 1. Mặt bằng tổng thể farm (tọa độ mm, gốc tại tâm ao đầu tiên).')}
    ${kvs([['Số ao nuôi / ương', `${r.culturePonds.length} ao — S nước ${nf(sum(r.culturePonds, 'area'), 0)} m², V nước ${nf(sum(r.culturePonds, 'volume'), 0)} m³`], ['Số ao phụ trợ', `${r.auxPonds.length} ao — V nước ${nf(sum(r.auxPonds, 'volume'), 0)} m³`], ['Hố ga', r.gas.length], ['Trạm thiết bị', s.equipment.map(x => x.name + ' (' + (x.role || '') + ')').join(', ') || '—'], ['Tuyến', `${r.lines.length} tuyến, tổng ${nf(sum(r.lines, 'length'), 0)} m`]])}</section>`);
  // Khu đất
  if (sc) {
    const lu = sc.landUse, lev = sc.leveling, sw = sc.storm, soil = st.soil != null && st.soil !== '' ? SOILS[st.soil] : null, pc = x => lu.landM2 ? nf(100 * x / lu.landM2, 1) + ' %' : '—';
    parts.push(`<section>${H('Khu đất, địa hình, thủy văn, địa chất', 'Site, topography, hydrology, geotechnics')}
    <h3>Ranh giới & sử dụng đất</h3>${kvs([['Ranh giới', lu.boundary ? `${st.boundary.length} mốc, chu vi ${nf(lu.perimeter, 0)} m` : 'Chưa có tọa độ ranh giới — lấy theo diện tích nhập'], ['Diện tích khu đất', `${nf(lu.landM2, 0)} m² (${nf(lu.landM2 / 1e4, 2)} ha)`], ['Khoảng lùi tới ranh', zm(st.setback, 1) + ' m'],
      ['Mặt nước ao nuôi', `${nf(lu.cultW, 0)} m² (${pc(lu.cultW)})`], ['Mặt nước ao phụ trợ', `${nf(lu.auxW, 0)} m² (${pc(lu.auxW)})`], ['Chiếm đất ao (gồm bờ)', `${nf(lu.pondFoot, 0)} m² (${pc(lu.pondFoot)})`], ['Công trình', `${nf(lu.bldA, 0)} m² (${pc(lu.bldA)})`], ['Đường nội bộ, cây xanh, dự trữ', `${nf(lu.free, 0)} m² (${pc(lu.free)})`]])}
    ${lu.boundary ? tbl(['Mốc', 'X (m)', 'Y (m)'], st.boundary.map((q, i) => ['M' + (i + 1), nf(q[0] / 1000, 2), nf(q[1] / 1000, 2)])) : ''}
    <h3>Địa hình & san nền</h3>${(st.levels || []).length ? kvs([['Điểm cao độ khảo sát', st.levels.length + ' điểm (nội suy nghịch đảo khoảng cách cho từng ao)'], ['Cao độ đất thấp nhất / cao nhất', `${zm(Math.min(...st.levels.map(q => q[2])))} / ${zm(Math.max(...st.levels.map(q => q[2])))} m`],
      lev ? ['Cao độ san nền khu trống', zm(lev.platform) + ' m'] : null, lev ? ['Diện tích san nền', nf(lev.area, 0) + ' m²'] : null, lev ? ['Đào / đắp san nền', `${nf(lev.cut, 0)} / ${nf(lev.fill, 0)} m³`] : null,
      st.padLevel != null ? ['Cao độ nền công trình', zm(st.padLevel) + ' m — đắp tôn ' + nf(sc.padFill || 0, 0) + ' m³'] : null]) : '<p class="warn">Chưa có số liệu khảo sát địa hình: cao độ đất lấy bằng một giá trị Z đất tự nhiên cho toàn khu.</p>'}
    <h3>Thủy văn</h3>${kvs([['Z triều cao / thấp', `${zm(s.project.tideHigh)} / ${zm(s.project.tideLow)} m`], ['Z lũ / triều cường lớn nhất', st.flood != null ? zm(st.flood) + ' m' : 'chưa có số liệu'], ['Chiều cao an toàn', zm(st.freeboard) + ' m'],
      ['Mực nước ngầm cao nhất', st.groundwater != null ? zm(st.groundwater) + ' m' : 'chưa có số liệu'], ['Mưa giờ / ngày lớn nhất', `${nf(st.rainHour, 0)} mm/h / ${nf(st.rainDay, 0)} mm`],
      ['Q mưa thiết kế (phần đất ngoài ao)', `${nf(sw.q, 3)} m³/s — hệ số dòng chảy ${st.runoff}, diện tích ${nf(sw.area || 0, 0)} m²`], ['Rãnh thoát mưa đề nghị', `B ${zm(sw.b)} × H ${zm(sw.h)} m, mái 1:1, i = 0,1 %`],
      ['Rãnh hiện có', sw.capacity != null ? `${nf(sw.capacity, 3)} m³/s ${ok(sw.ok)}` : 'chưa có']])}
    <h3>Địa chất</h3>${soil ? kvs([['Loại đất nền', soil.label], ['Mái tối thiểu khuyến nghị', '1:' + soil.slope], ['Khuyến nghị', soil.note]]) : '<p class="warn">Chưa có khảo sát địa chất: mái dốc, chống thấm, nền móng khung ao và hố ga đang dùng giá trị mặc định — phải kiểm tra lại khi có hồ sơ khảo sát.</p>'}
    </section>`);
  }
  // 3
  let pondDetail = '';
  if (c0) {
    const plan = pondPlan(c0, r), sec = pondSection(c0, 3);
    pondDetail = fig(staticSvg(plan, 1000, 620), `Hình 2. Mặt bằng ao điển hình ${c0.name}.`) + fig(staticSvg(sec, 1000, 420), `Hình 3. Mặt cắt A-A ao ${c0.name} (tỷ lệ đứng ×3).`);
  }
  parts.push(`<section>${H('Ao nuôi', 'Culture ponds')}
    <p>Hình học ao được tính trên lưới 144 hướng quanh tâm hố siphon; thể tích nước tích phân Simpson 64 khoảng mỗi hướng, gồm hố siphon. Bạt lót = mái + đáy + bạt loe + cụp mép (lưới tam giác hóa). Chiều cao thành được đổi sang chiều sâu tổng theo độ dốc đáy về tâm.</p>
    ${tbl(['Ao', 'Loại', 'Hình dạng', 'Z miệng', 'Z nước', 'S nước m²', 'V m³', 'Bạt m²', 'Ống', 'L ống m', 'Hố ga', 'Z ống tại ga'], cult.map(c => [c.name, C.roleLabel(c.role), c.model.shape.kind === 'circle' ? 'D' + nf(c.model.shape.r / 500, 1) + ' m' : c.model.shape.kind === 'box' ? nf(c.model.shape.w / 1000, 1) + '×' + nf(c.model.shape.h / 1000, 1) + ' m' : 'Đa giác', zm(c.model.spec.rim), zm(c.model.spec.water), nf(c.area, 1), nf(c.volume, 1), nf(c.model.quantities.liner, 1), 'OD' + c.model.spec.pipe, nf(c.pipe.length, 1), c.src.ga || '—', zm(c.gaInvert, 3)]),
    ['Tổng', '', '', '', '', nf(sum(cult, 'area'), 1), nf(sum(cult, 'volume'), 1), nf(cult.reduce((t, c) => t + c.model.quantities.liner, 0), 1), '', '', '', ''])}
    ${r.culturePonds.filter(c => c.error).map(c => `<p class="bad">${e(c.name)}: ${e(c.error)}</p>`).join('')}
    ${pondDetail}
    ${c0 && c0.hydro ? `<h3>Thủy lực ống siphon ao ${e(c0.name)} / Siphon pipe hydraulics</h3><ul class="small">${c0.hydro.report.map(t => `<li>${e(t)}</li>`).join('')}</ul>` : ''}</section>`);
  // 4
  const a0 = r.auxPonds.find(a => !a.error);
  parts.push(`<section>${H('Ao phụ trợ', 'Auxiliary ponds')}${auxNote(r, s)}
    <p>Thể tích gợi ý: ao chứa ≥ max(ngày dự trữ × nước cấp/ngày, ao nuôi lớn nhất); ao lắng, lọc, xử lý = 1 ngày cấp; ao sẵn sàng ≥ ao nuôi lớn nhất; ao lắng thải ≥ ao nuôi lớn nhất (xả thu hoạch); tối thiểu 200 m³. Thể tích lăng trụ cụt theo Simpson.</p>
    ${tbl(['Ao', 'Chức năng', 'Kết cấu', 'Kích thước m', 'Mái', 'Z bờ', 'Z nước', 'Z đáy', 'V nước m³', 'V gợi ý', 'Đào m³', 'Đắp m³'], r.auxPonds.map(a => a.error ? [a.name, C.auxTitle(a.src), 'LỖI: ' + a.error, '', '', '', '', '', '', '', '', ''] : [a.name, C.auxTitle(a.src), a.data.constructionLabel, `${nf(a.data.length / 1000, 1)}×${nf(a.data.width / 1000, 1)}`, '1:' + a.data.slope, zm(a.data.crest), zm(a.data.water), zm(a.data.bottom), nf(a.volume, 0), nf(a.src.suggestedVolume, 0), nf(a.cut, 0), nf(a.fill, 0)]))}
    ${a0 ? fig(staticSvg(auxSection(a0, 3), 1000, 300), `Hình 4. Mặt cắt ngang ao ${a0.name} (tỷ lệ đứng ×3).`) : ''}
    <h3>Trình tự cao độ mực nước</h3><ul>${r.chains.map(c => `<li>${c.ok ? '✔' : '✘'} ${e(c.text)}${c.ok ? '' : ' — đoạn này dùng bơm'}</li>`).join('')}</ul></section>`);
  // 5
  const g0 = r.gas.find(g => !g.error);
  parts.push(`<section>${H('Hố ga', 'Manholes')}
    <p>Z sàn ga = Z đáy ống vào thấp nhất − chiều sâu hố lắng; kiểm tra đỉnh ống vào thấp hơn đáy nắp. Khối lượng bê tông tính hình học, chưa trừ lỗ ống.</p>
    ${tbl(['Hố ga', 'Kích thước', 'Số ống vào', 'Z đỉnh', 'Z sàn', 'Z đáy móng', 'Cao m', 'BT thành m³', 'BT đáy m³', 'BT nắp m³', 'Đổ về'], r.gas.map(g => g.error ? [g.name, '', '', '', 'LỖI: ' + g.error, '', '', '', '', '', g.outlet || ''] : [g.name, g.kind === 'Round' ? 'D' + g.diameter : g.length + '×' + g.width, g.inlets.length, zm(g.top, 3), zm(g.floor, 3), zm(g.bottom, 3), zm(g.volumes.height), nf(g.volumes.wall), nf(g.volumes.base), nf(g.volumes.cover), g.outlet || '—']))}
    ${g0 ? fig(staticSvg(gaSection(g0, 1), 800, 360), `Hình 5. Mặt cắt hố ga ${g0.name}.`) : ''}</section>`);
  // 6
  const sch = r.schedule;
  parts.push(`<section>${H('Thiết bị', 'Equipment')}
    <p>Quạt nước theo ${C.EQUIP_RULES.quatHpPerTon} HP/tấn sinh khối; ống nano ${C.EQUIP_RULES.tubeMPerTon} m/tấn, máy thổi ${C.EQUIP_RULES.tubeMPerHp} m ống/HP; máy phát kVA = kW × ${C.EQUIP_RULES.demandFactor} / ${C.EQUIP_RULES.powerFactor}, kiểm tra khởi động trực tiếp động cơ lớn nhất. O₂ của quạt = kW × SAE × hệ số loại quạt (dàn cánh, dàn dài 1,0; tuabin 0,75; phun mưa 0,6); vị trí và hướng đẩy từng quạt thể hiện trên bản vẽ chi tiết ao nuôi.</p>
    ${tbl(['Loại', 'Model', 'Mô tả', 'SL', 'kW/cái', 'kW tổng'], sch.groups.map(g => [C.equipTypeLabel(g.kind), g.model, g.label, g.qty, nf(g.kw, 1), g.kind === 'PHAT' ? '' : nf((g.kw || 0) * g.qty, 1)]), ['Tổng', '', '', '', '', nf(sch.kwTotal, 1)])}
    ${tbl(['Ao', 'Sinh khối kg', 'Quạt', 'HP/tấn', 'Nano m', 'Khí m³/h', 'O₂ cần kg/h', 'O₂ cấp kg/h', 'Kết luận'], cult.filter(c => c.equip).map(c => { const hp = sch.hpCheck.find(x => x.pond === c.name); return [c.name, nf(c.equip.biomass, 0), `${c.equip.fanQty} × ${c.equip.fan}${c.equip.fanType ? ` (${FAN_TYPES[c.equip.fanType].short}, ${fanLayoutLabel(c.equip.fanLayout)})` : ''}`, hp ? nf(hp.hpPerTon, 2) : '', nf(c.equip.tube, 0), nf(c.equip.air, 0), c.o2 ? nf(c.o2.need) : '', c.o2 ? nf(c.o2.total) : '', c.o2 ? ok(c.o2.total >= c.o2.need) : '']; }))}
    ${kvs([['Khí cần / khí cấp', `${nf(sch.air, 0)} / ${nf(sch.airSupply, 0)} m³/h — ${sch.airVerdict}`], ...r.gens.map(g => [`Máy phát ${g.name} (${g.model})`, `${g.kva} kVA; tải chạy ${nf(g.run, 1)} kW; cần ${nf(g.need, 0)} kVA khi khởi động ĐC ${g.big} kW — ${g.ok ? 'ĐẠT' : 'KHÔNG ĐẠT'}`])])}</section>`);
  // 7
  parts.push(`<section>${H('Mạng tuyến & rãnh', 'Pipe, cable & ditch networks')}
    <p>Tuyến tự chảy: dốc ≥ max(0,05%; 1/D), Q ≤ 80% Q đầy (Manning), có cột nước giữa hai ao, Z cuối không thấp hơn đáy ao đích. Tuyến áp lực: vận tốc 0,5 – 2,5 m/s. Khí: v ≤ 15 m/s. Điện 3 pha 380 V: Iz ≥ 1,25·I, sụt áp ≤ 5%.</p>
    ${tbl(['Tuyến', 'Loại', 'Từ → đến', 'Cỡ', 'L m', 'Q / P', 'Dốc %', 'Z đầu → cuối', 'Kết quả'], r.lines.map(l => [l.name, C.net(l.net).label, `${l.from} → ${l.to}`, l.sizeLabel, nf(l.length, 1), l.q || '', C.net(l.net).gravity ? nf(l.slope, 2) : '', C.net(l.net).gravity ? `${zm(l.zs)} → ${zm(l.ze)}` : '', l.errors ? `<span class="bad">${l.errors} lỗi</span>` : l.checks.some(c => c.sev === 'CẢNH BÁO') ? '<span class="warn">cảnh báo</span>' : '<span class="ok">đạt</span>']))}
    <h3>Khối lượng tuyến</h3>${tbl(['Loại', 'Cỡ', 'Số tuyến', 'Dài m', 'Vật tư'], r.lineQty.map(q => [q.netLabel, q.sizeLabel, q.count, nf(q.length, 1), q.material]))}
    ${r.ditches.length ? `<h3>Rãnh / mương</h3>${tbl(['Rãnh', 'Dài m', 'b×h mm', 'Mái', 'Dốc %', 'Z đáy đầu → cuối', 'Q max m³/h', 'v m/s', 'Đào m³', 'Kết luận'], r.ditches.map(d => d.error ? [d.name, 'LỖI: ' + d.error, '', '', '', '', '', '', '', ''] : [d.name, nf(d.length / 1000, 1), `${d.b}×${d.h}`, '1:' + d.m, d.i, `${zm(d.zs)} → ${zm(d.ze)}`, nf(d.qmax, 0), nf(d.v), nf(d.vcut, 1), ok(d.ok)]))}` : ''}</section>`);
  // Công trình phụ trợ
  if (r.buildingNeeds || (r.buildings || []).length) {
    const nd = r.buildingNeeds, have = new Map(); for (const b of r.buildings || []) have.set(b.type, (have.get(b.type) || 0) + b.area);
    parts.push(`<section>${H('Công trình phụ trợ & hạ tầng', 'Support buildings & infrastructure')}
    ${nd ? kvs([['Nhân sự vận hành', `${nd.staff.total} người (${nd.staff.workers} công nhân + ${nd.staff.base} quản lý / kỹ thuật)`], ['Thức ăn cao điểm', nf(nd.feedDay, 0) + ' kg/ngày'], ['Công suất điện lắp đặt', nf(nd.kw, 1) + ' kW'],
      ['Trạm biến áp đề nghị', `${nd.tba.kva} kVA (S cần ${nf(nd.tba.need, 0)} kVA, hệ số đồng thời 0,8, cosφ 0,8, dự phòng 10 %)`], ['Lưới điện trung thế', st.gridKm == null || st.gridKm === '' ? 'chưa có số liệu' : st.gridKm === 0 ? 'không có — chạy máy phát' : `cách ${st.gridKm} km`]]) : ''}
    ${nd ? `<h3>Nhu cầu theo quy mô</h3>${tbl(['Công trình', 'Cần m²', 'Đã bố trí m²', 'Kết luận', 'Cơ sở tính'], nd.list.map(x => [buildingLabel(x), nf(x.area, 0), nf(have.get(x.type) || 0, 0), ok((have.get(x.type) || 0) >= x.area * 0.9), x.basis]))}` : ''}
    ${(r.buildings || []).length ? `<h3>Danh sách công trình</h3>${tbl(['Ký hiệu', 'Công trình', 'Dài m', 'Rộng m', 'Diện tích m²', 'Tâm X, Y (m)'], r.buildings.map(b => [b.name, b.typeLabel, nf(b.w / 1000, 1), nf(b.l / 1000, 1), nf(b.area, 0), `${nf(b.x / 1000, 1)}, ${nf(b.y / 1000, 1)}`]), ['Tổng', '', '', '', nf(r.buildings.reduce((t, b) => t + b.area, 0), 0), ''])}` : '<p class="warn">Chưa bố trí công trình phụ trợ.</p>'}
    <h3>Hạ tầng bao</h3>${kvs([['Hàng rào bao', st.fence ? 'Có' : 'Không'], ['Rào chắn cua', st.crabFence ? 'Có' : 'Không'], ['Lưới chắn chim ao nuôi', st.birdNet ? 'Có' : 'Không'], ['Khu khử trùng cổng', st.disinfect ? 'Có' : 'Không'], ['Đường vào cho xe tải', st.roadAccess ? 'Có' : 'Chưa']])}
    <p class="small">Kích thước công trình là quy mô sơ bộ để bố trí mặt bằng và khái toán; kết cấu, kiến trúc, điện nước trong nhà, PCCC lập ở hồ sơ riêng.</p></section>`);
  }
  // 8
  if (p) {
    const po = r.pumpOp;
    parts.push(`<section>${H('Tính toán farm', 'Farm calculations')}
      <h3>${CH}.1 Cân bằng nước / Water balance</h3>${tbl(['Hạng mục', 'Giá trị', 'Kết luận'], r.water.items.map(i => [i.label, i.value, ok(i.ok)]))}
      <h3>${CH}.2 Oxy / Oxygen (kg O₂/h)</h3>${tbl(['Ao', 'Sinh khối kg', 'Nhu cầu', 'Cần (× an toàn)', 'Quạt', 'Nano', 'Tổng cấp', 'Kết luận'], r.o2rows.map(o => [o.name, nf(o.biomass, 0), nf(o.demand), nf(o.need), nf(o.sFan), nf(o.sAir), nf(o.total), ok(o.ok)]))}
      <h3>${CH}.3 Điện năng / Energy</h3>${kvs([['Công suất lắp đặt', nf(r.energy.kw, 1) + ' kW'], ['Điện năng / ngày', nf(r.energy.day, 0) + ' kWh'], [`Điện năng / vụ (${r.energy.days} ngày)`, nf(r.energy.kwh, 0) + ' kWh'], ['Chi phí điện / vụ', nf(r.energy.cost, 0) + ' đ'], ['kWh / kg tôm', nf(r.energy.kwhPerKg)], ['Chi phí điện / kg tôm', nf(r.energy.costPerKg, 0) + ' đ']])}
      <h3>${CH}.4 Bơm / Pumps</h3>${tbl(['Tuyến', 'Cỡ', 'L m', 'Q m³/h', 'H tĩnh m', 'Tổn thất m', 'H m', 'kW', 'Bơm đề nghị'], r.pumps.map(x => [x.name, x.sizeLabel || '', nf(x.length, 0), x.q || '', nf(x.hs), nf(x.hf), nf(x.h), nf(x.kw), x.error || (x.pick ? x.pick[0] : 'không có')]))}
      ${po ? kvs([['Điểm làm việc ' + po.station, `Q = ${nf(po.q, 0)} m³/h; H = ${nf(po.h)} m`], ['Cột áp đóng van', `${nf(po.hs)} m → ống PN${po.pn}`], ['NPSH có / cần', `${nf(po.npsha)} / ${nf(po.npshr)} m — ${po.npshOk ? 'ĐẠT' : 'KHÔNG ĐẠT'}`]]) : ''}
      <h3>${CH}.5 Chất thải / Waste per cycle</h3>${kvs([['Sản lượng', nf(r.waste.prod, 0) + ' kg'], ['Thức ăn', nf(r.waste.feed, 0) + ' kg'], ['Bùn khô / ướt', `${nf(r.waste.dry, 0)} kg / ${nf(r.waste.wet, 1)} m³`], ['Nitơ thải', nf(r.waste.nitrogen, 0) + ' kg'], ['Ao lắng bùn', r.waste.vBun ? `${nf(r.waste.vBun, 0)} m³ = ${nf(r.waste.cyclesStored, 1)} vụ` : 'chưa có']])}
      <h3>${CH}.6 Đào đắp / Earthworks</h3>${kvs([['Đào', nf(r.earth.cut, 0) + ' m³'], ['Đắp', nf(r.earth.fill, 0) + ' m³'], ['Đất cần (× đầm nén)', nf(r.earth.need, 0) + ' m³'], ['Cân bằng', r.earth.balance >= 0 ? `dư ${nf(r.earth.balance, 0)} m³` : `thiếu ${nf(-r.earth.balance, 0)} m³`]])}
      <h3>${CH}.7 Phụ tải & cáp / Feeders</h3>${tbl(['Tuyến', 'Đến', 'kW', 'Ib A', 'CB A', 'Cáp', 'Iz·k A', 'dU %', 'Bảo vệ', 'Kết luận'], r.feeders.map(f => [f.name, f.to, nf(f.kw, 1), nf(f.ib, 1), f.In ?? '', f.cable, nf(f.izk, 0), nf(f.du), f.device, ok(f.ok)]))}
      <h3>${CH}.8 Rãnh chôn ống / Trenches</h3>${tbl(['Mạng', 'Dài m', 'Đào m³', 'Cát m³', 'Lấp m³', 'Co / tê'], Object.entries(r.trench).map(([k, t]) => [C.net(k).label, nf(t.length, 0), nf(t.cut, 1), nf(t.sand, 1), nf(t.backfill, 1), `${t.fittings.elbow} / ${t.fittings.tee}`]))}</section>`);
  }
  // Kế hoạch sản xuất
  if (r.plan) {
    const pl = r.plan;
    parts.push(`<section>${H('Kế hoạch sản xuất', 'Production plan')}
    ${kvs([['Chu kỳ 1 vụ', `${pl.cycleDays} ngày (nuôi + ${s.econ ? s.econ.prepDays : ''} ngày chuẩn bị ao)`], ['Số vụ thiết kế / tối đa', `${p.cycles} / ${pl.maxCycles} vụ/năm`], ['Con giống mỗi vụ', nf(pl.plPerCycle, 0) + ' con'], ['Con giống / năm', nf(pl.plYear, 0) + ' con'], ['Sản lượng / vụ', nf(pl.prod, 0) + ' kg'], ['Sản lượng / năm', nf(pl.prodYear, 0) + ' kg']])}
    <h3>Cân đối giữa các giai đoạn</h3>${tbl(['Giai đoạn', 'Số ao', 'S nước m²', 'Thả (con)', 'Ra (con)', 'Lứa cho 1 vụ sau', 'Cung / cần', 'Kết luận'], pl.flow.map(x => [x.label, x.ponds, nf(x.area, 0), nf(x.stock, 0), nf(x.out, 0), x.batches || '—', x.ratio == null ? '—' : nf(x.ratio, 2), x.ratio == null ? '' : ok(x.ratio >= 1)]))}
    ${fig(ganttSvg(pl, 900), 'Hình. Lịch sản xuất một năm (V = vụ; xám = phơi, vệ sinh, chuẩn bị ao; vạch đỏ = hết năm).')}</section>`);
  }
  // 9
  parts.push(`<section>${H('Vật tư', 'Bill of materials')}${tbl(['STT', 'Hạng mục', 'Vật liệu', 'Quy cách', 'ĐV', 'KL tịnh', 'HH %', 'KL đặt hàng', 'Cơ sở tính'], r.bomSummary.map((b, i) => [i + 1, b.item, b.material, b.spec, b.unit, nf(b.net), b.waste, nf(b.order), b.basis]))}</section>`);
  // Khái toán & hiệu quả
  if (r.capex && r.finance) {
    const cp = r.capex, fi = r.finance;
    parts.push(`<section>${H('Khái toán đầu tư & hiệu quả kinh tế', 'Cost estimate & economics')}
    <p class="small">Khái toán = khối lượng thiết kế × đơn giá tham khảo (sửa được trong phần mềm). Dùng để so sánh phương án, lập kế hoạch vốn; không thay dự toán lập theo định mức, đơn giá địa phương.</p>
    <h3>Tổng hợp đầu tư (triệu đồng)</h3>${tbl(['Nhóm', 'Giá trị', 'Tỷ lệ %'], Object.entries(cp.byGroup).map(([k, v]) => [k, money(v), nf(100 * v / cp.total, 1)]), ['TỔNG', money(cp.total), '100'])}
    <h3>Chi tiết khái toán</h3>${tbl(['Nhóm', 'Hạng mục', 'ĐV', 'Khối lượng', 'Đơn giá (đ)', 'Thành tiền (tr.đ)'], cp.lines.map(x => [x.group, x.item, x.unit, nf(x.qty, 1), nf(x.price, 0), nf(x.amount / 1e6, 1)]))}
    <h3>Chi phí vận hành & doanh thu mỗi vụ</h3>${tbl(['Khoản mục', 'Triệu đồng', 'đ/kg tôm'], fi.items.map(x => [x.item, nf(x.amount / 1e6, 1), nf(x.perKg, 0)]), ['Tổng chi phí', nf(fi.opex / 1e6, 1), nf(fi.costPerKg, 0)])}
    ${kvs([['Sản lượng / vụ', nf(fi.prod, 0) + ' kg'], ['Doanh thu / vụ', money(fi.revenue) + ' triệu đ'], ['Lợi nhuận / vụ', money(fi.profit) + ' triệu đ'], ['Lợi nhuận / năm', money(fi.year) + ' triệu đ'],
      ['Biên lợi nhuận', fi.margin != null ? nf(100 * fi.margin, 1) + ' %' : '—'], ['ROI / năm', fi.roi != null ? nf(100 * fi.roi, 1) + ' %' : '—'], ['Thời gian hoàn vốn', fi.payback ? nf(fi.payback, 1) + ' năm' : 'không hoàn vốn ở giả thiết hiện tại'], ['Giá bán hòa vốn', nf(fi.breakEvenPrice, 0) + ' đ/kg']])}
    <h3>Phân tích độ nhạy</h3>${tbl(['Kịch bản', 'Sản lượng kg', 'Doanh thu tr.đ', 'Chi phí tr.đ', 'Lãi / vụ tr.đ', 'Giá thành đ/kg'], fi.scenarios.map(x => [x.label, nf(x.prod, 0), money(x.revenue), money(x.opex), money(x.profit), nf(x.costPerKg, 0)]))}</section>`);
  }
  // An toàn sinh học
  if (sc) parts.push(`<section>${H('An toàn sinh học & điều kiện cơ sở nuôi', 'Biosecurity & farm conditions')}
    ${tbl(['Yêu cầu', 'Kết quả', 'Ghi chú'], sc.compliance.map(c => [c.label, c.ok == null ? 'chưa rõ' : ok(c.ok), c.note]))}
    <h3>Biện pháp an toàn sinh học tối thiểu</h3><ul>
    <li>Một cổng ra vào duy nhất có hố nhúng bánh xe, rửa – khử trùng tay chân, thay đồ; ghi sổ khách.</li>
    <li>Nước cấp qua ao chứa / lắng, lọc lưới 300–500 µm, xử lý diệt khuẩn, kiểm tra trước khi cấp; không dùng chung kênh cấp – thoát.</li>
    <li>Con giống có xét nghiệm PCR (đốm trắng, EHP, AHPND…), thuần độ mặn, ghi nguồn gốc lô.</li>
    <li>Rào chắn cua, lưới chắn chim; dụng cụ riêng cho từng ao hoặc khử trùng sau mỗi lần dùng.</li>
    <li>Nước thải, bùn qua lắng / xử lý; khi có dịch: cách ly ao, xử lý hóa chất trước khi xả, báo cơ quan thú y.</li>
    <li>Quan trắc pH, kiềm, oxy, NH₃, NO₂, vi khuẩn Vibrio định kỳ; lưu hồ sơ nhật ký nuôi.</li></ul>
    <p class="small">Đối chiếu QCVN 02-19:2014/BNNPTNT và văn bản hiện hành của địa phương trước khi phát hành hồ sơ.</p></section>`);
  // Vận hành & bảo trì
  {
    const fans = r.culturePonds.filter(c => c.equip).reduce((t, c) => t + c.equip.fanQty, 0), tube = r.culturePonds.filter(c => c.equip).reduce((t, c) => t + c.equip.tube, 0);
    const kinds = new Set(s.equipment.map(x => x.role));
    parts.push(`<section>${H('Hướng dẫn vận hành & bảo trì', 'Operation & maintenance')}
    <h3>Vận hành hằng ngày</h3>${tbl(['Công việc', 'Tần suất', 'Ghi chú'], [
      ['Xi phông đáy ao qua hố siphon → hố ga', '2–4 lần/ngày', 'Mở van từng ao, xả tới khi nước trong; kiểm tra mực nước ga không tràn ngược'],
      ['Chạy quạt / sục khí', '24/24 h cuối vụ', `${fans} quạt, ${nf(tube, 0)} m ống nano; giữ DO ≥ 4 mg/L, tăng quạt ban đêm và lúc trời âm u`],
      ['Đo pH, DO, nhiệt độ', '2 lần/ngày (5–6 h, 14–15 h)', 'Ghi nhật ký; DO < 4 mg/L → tăng sục khí, giảm ăn'],
      ['Đo kiềm, NH₃, NO₂, độ mặn', '1–2 lần/tuần', 'Bổ sung khoáng, vôi theo kết quả'],
      ['Cấp / thay nước', `theo thiết kế ${p ? p.exchange : ''} %/ngày`, 'Chỉ cấp nước đã qua ao chứa / lắng và xử lý'],
      ['Cho ăn, kiểm tra nhá', '4–6 lần/ngày', 'Điều chỉnh theo sức ăn, FCR thiết kế ' + r.rules.fcr],
    ])}
    <h3>Bảo trì định kỳ</h3>${tbl(['Thiết bị / hạng mục', 'Công việc', 'Chu kỳ'], [
      ['Quạt nước', 'Kiểm tra hộp số, dầu, phao, cánh', 'Hằng tuần; thay dầu 1.000 h'],
      kinds.has('THOI') || kinds.has('KHI') ? ['Máy thổi khí', 'Vệ sinh lọc gió, kiểm tra dây curoa / ổ bi, áp suất', 'Hằng tuần; bảo dưỡng 2.000 h'] : null,
      ['Máy phát điện', 'Chạy thử có tải, kiểm tra nhiên liệu, ắc quy, ATS', 'Hằng tuần 15–30 phút; dầu 250 h'],
      ['Bơm cấp', 'Kiểm tra rò rỉ, độ rung, tủ điện, van 1 chiều', 'Hằng tháng'],
      ['Ống nano, đường khí', 'Ngâm axit / rửa tắc, kiểm tra rò', 'Mỗi vụ'],
      ['Bạt ao, khung ao tròn', 'Kiểm tra rách, mối hàn, bulông, gỉ', 'Mỗi vụ (khi phơi ao)'],
      ['Hố ga, ống siphon, rãnh', 'Nạo vét bùn, kiểm tra nắp, nứt', 'Mỗi vụ'],
      ['Ao lắng, ao xử lý thải', 'Nạo vét bùn ra sân phơi', 'Khi bùn > 1/3 chiều sâu'],
      ['Tủ điện, cáp', 'Siết đầu cốt, đo cách điện, thử RCD', '6 tháng'],
    ].filter(Boolean))}
    <h3>Xử lý sự cố</h3><ul><li>Mất điện: máy phát khởi động trong ≤ 5 phút, ưu tiên quạt / máy thổi ao có sinh khối cao.</li><li>Tôm nổi đầu: tăng sục khí, ngưng cho ăn, thay 10–20 % nước đã xử lý.</li><li>Tôm bệnh, chết rải rác: cách ly ao, lấy mẫu xét nghiệm, không xả nước chưa xử lý.</li></ul></section>`);
  }
  // 10
  parts.push(`<section>${H('Kiểm tra thiết kế', 'Design check')}<p>Tổng: <b>${r.counts.error}</b> lỗi, <b>${r.counts.warn}</b> cảnh báo.</p>${r.issues.length ? tbl(['Mức', 'Đối tượng', 'Nội dung'], r.issues.map(i => [i.sev, i.where, i.msg])) : '<p class="ok">Không có lỗi hay cảnh báo.</p>'}</section>`);
  // Thông tin còn thiếu & giới hạn
  parts.push(`<section>${H('Thông tin còn thiếu & phạm vi hồ sơ', 'Missing data & scope limits')}
    ${sc && sc.missing.length ? `<h3>Số liệu đầu vào cần bổ sung</h3>${tbl(['Thông tin', 'Dùng để'], sc.missing.map(x => [x.label, x.why]))}` : '<p class="ok">Đã đủ số liệu đầu vào cơ bản.</p>'}
    <h3>Hạng mục ngoài phạm vi phần mềm (lập hồ sơ riêng)</h3><ul>
    <li>Khảo sát địa hình, địa chất chính thức (khoan, thí nghiệm) và tính lún, ổn định mái, nền móng khung ao tròn.</li>
    <li>Thiết kế kết cấu BTCT (bể, hố ga lớn, nhà), kiến trúc, PCCC, điện chiếu sáng – chống sét.</li>
    <li>Đánh giá tác động môi trường / kế hoạch bảo vệ môi trường, giấy phép xả thải, cấp nước mặt / nước ngầm.</li>
    <li>Dự toán theo định mức, đơn giá nhà nước hoặc báo giá nhà cung cấp; hồ sơ mời thầu.</li>
    <li>Thủ tục đất đai, xác nhận vùng nuôi, cấp mã số cơ sở nuôi.</li></ul></section>`);
  // Danh mục bản vẽ
  parts.push(`<section>${H('Danh mục bản vẽ', 'Drawing list')}${tbl(['Số hiệu', 'Tên bản vẽ', 'Nội dung'], DRAWING_SHEETS.map(d => [d[0], d[1], d[2]]))}
    <p class="small">Các tờ được xuất trong một tệp DXF (AutoCAD, đơn vị mm), xếp cạnh nhau, mỗi tờ có khung và khung tên; lớp FARM_* theo đối tượng. Hình trong thuyết minh này là bản rút gọn.</p></section>`);
  // 11
  parts.push(`<section>${H('Phụ lục: hệ số & phương pháp', 'Appendix: parameters & methods')}${tbl(['Nhóm', 'Hệ số', 'Giá trị'], C.CALC_FIELDS.map(f => [f[5], f[4], r.rules[f[0]]]))}
    <ul class="small"><li>Thủy lực ống siphon: Manning chảy không áp đầy một phần (θ, A, R), hoặc Darcy-Weisbach với hệ số ma sát Swamee-Jain; chọn cỡ nhỏ nhất đạt trong catalogue Bình Minh (PVC-U TCVN 8491 / HDPE PE100).</li>
    <li>Tổn thất tuyến bơm: Hazen-Williams × 1,1 (tổn thất cục bộ); công suất bơm P = ρgQH/η.</li><li>Ao phụ trợ: thể tích lăng trụ cụt (Simpson), bờ bao chân mái ngoài = b + m × (Z bờ − Z đất).</li>
    <li>Rãnh: mặt cắt hình thang, Manning, khối lượng đào tích phân giải tích theo chiều sâu biến đổi tuyến tính.</li><li>Điện: I = P/(√3·U·cosφ), sụt áp ΔU% = √3·I·(ρL/S)·cosφ/U·100.</li></ul></section>`);
  parts[tocAt] = `<section class="toc"><h2>MỤC LỤC <small>/ CONTENTS</small></h2><ol>${TOC.map(([a, b], i) => `<li><a href="#c${i + 1}">${e(a)}</a> <small>/ ${e(b)}</small></li>`).join('')}</ol></section>`;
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
