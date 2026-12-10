// Nội dung từng bước thiết kế (bảng nhập + kết quả). Mỗi bước trả về một phần tử DOM.
import { h, fmt, fm, field, numInput, textInput, selectInput, checkInput, btn, table, card, badge, verdict, kv, toast } from './dom.js';
import * as C from '../core/catalog.js';
import { projectInfoLines, auxDefaults } from '../core/farm.js';
import { cultureDefaults } from '../core/project.js';
import { gaDefaults, ditchDefaults } from '../core/ditch.js';
import { PIPE_CATALOG } from '../core/pipes.js';
import { catalogCsv, parseCatalogLine, FAN_TYPES, FAN_LAYOUTS, fanType, fanWheels } from '../core/equipment.js';
import { fanSymbol } from '../draw/scene.js';
import { s as svgEl } from './dom.js';
import { download } from './dom.js';
import { SOILS, parseLevels, levelsText } from '../core/site.js';
import { BUILDING_TYPES, btype, dims, MODES, LEAN_MERGE, buildingLabel } from '../core/buildings.js';
import { PRICE_FIELDS, ECON_FIELDS, priceDefaults, econDefaults, ganttSvg } from '../core/economics.js';

export const STEPS = [
  { key: 'project', title: 'Dự án', sub: 'Thông tin, mô hình nuôi', canvas: 'plan' },
  { key: 'site', title: 'Khu đất', sub: 'Ranh giới, địa hình, lũ, địa chất', canvas: 'plan' },
  { key: 'culture', title: 'Ao nuôi', sub: 'Hình học, bạt, siphon', canvas: 'plan' },
  { key: 'aux', title: 'Ao phụ trợ', sub: 'Chứa, lắng, xử lý', canvas: 'plan' },
  { key: 'ga', title: 'Hố ga', sub: 'Cao độ, khối lượng', canvas: 'plan' },
  { key: 'equipment', title: 'Thiết bị', sub: 'Quạt, oxy, bơm, máy phát', canvas: 'plan' },
  { key: 'build', title: 'Công trình', sub: 'Kho, nhà máy, TBA, nhà ở', canvas: 'plan' },
  { key: 'network', title: 'Tuyến & rãnh', sub: 'Cấp, thải, khí, điện', canvas: 'plan' },
  { key: 'calc', title: 'Tính toán', sub: 'Nước, oxy, điện, đất', wide: true },
  { key: 'econ', title: 'Kinh tế', sub: 'Kế hoạch SX, khái toán, hoàn vốn', wide: true },
  { key: 'bom', title: 'Vật tư', sub: 'Chi tiết & tổng hợp', wide: true },
  { key: 'check', title: 'Kiểm tra', sub: 'Lỗi & cảnh báo', wide: true },
  { key: 'report', title: 'Hồ sơ', sub: 'Xuất PDF, DXF, Excel', wide: true },
];

export function renderStep(app, key) {
  const f = { project, site, culture, aux, ga, equipment, build, network, calc, econ, bom, check, report }[key];
  return h('div', { class: 'view' }, f(app));
}
const head = (title, desc, ...actions) => h('div', { class: 'vhead' }, h('div', null, h('h2', null, title), desc ? h('p', null, desc) : null), actions.length ? h('div', { class: 'vact' }, actions) : null);
const form = (...kids) => h('div', { class: 'form' }, kids);
const grp = (title, ...kids) => h('fieldset', { class: 'grp' }, h('legend', null, title), h('div', { class: 'form' }, kids));
const N = (app, o, k, label, unit, hint, opt) => field(label, numInput(o, k, app.commit, opt), hint, unit);
const T = (app, o, k, label, opt) => field(label, textInput(o, k, app.commit, opt));
const S = (app, o, k, label, options, opt) => field(label, selectInput(o, k, options, app.commit, opt));
const err = msg => h('div', { class: 'alert bad' }, '⚠ ', msg);
const note = (msg, kind = '') => h('div', { class: 'alert ' + kind }, msg);
const sev = s => badge(s, s === 'LỖI' ? 'bad' : s === 'CẢNH BÁO' ? 'warn' : 'ok');
const listOpt = arr => arr.map((t, i) => [i, t]);
const NET_SHORT = { CAP: 'Cấp', TUCHAY: 'Tự chảy', THAI: 'Thải', XA: 'Xả', KHI: 'Khí', DIEN: 'Điện' };

// ============ 1. DỰ ÁN ============
function project(app) {
  const p = app.state.project, r = app.result, L = C.PROJECT_LISTS;
  const stageRows = { 0: [3], 1: [1, 3], 2: [1, 2, 3] }[p.stages] || [1, 3];
  const rowName = row => row === 1 ? 'Ương' : row === 2 ? 'Nuôi GĐ2' : (Number(p.stages) === 2 ? 'Nuôi GĐ3' : 'Nuôi thương phẩm');
  return [
    head('Thông tin dự án', 'Nhập thông tin chung, thủy văn và mô hình nuôi (tương đương TAOFARM GD1).'),
    typeof r.project === 'string' ? err(r.project) : null,
    grp('Thông tin chung', T(app, p, 'name', 'Tên dự án'), T(app, p, 'site', 'Địa điểm'), T(app, p, 'owner', 'Chủ đầu tư'), T(app, p, 'designer', 'Đơn vị thiết kế'),
      N(app, p, 'area', 'Diện tích khu đất', 'ha')),
    grp('Nguồn nước & thủy văn', S(app, p, 'source', 'Nguồn nước', listOpt(L.source), { number: true }), N(app, p, 'salinity', 'Độ mặn', '‰'),
      N(app, p, 'ground', 'Z đất tự nhiên', 'mm', 'Cao độ mặt đất tự nhiên, dùng làm mốc đào đắp'), N(app, p, 'tideHigh', 'Z triều cao', 'mm'), N(app, p, 'tideLow', 'Z triều thấp', 'mm')),
    grp('Mô hình nuôi', S(app, p, 'species', 'Đối tượng nuôi', listOpt(L.species), { number: true }), S(app, p, 'stages', 'Số giai đoạn', listOpt(L.stages), { number: true }),
      S(app, p, 'pondType', 'Loại ao nuôi', listOpt(L.pondType), { number: true }),
      Number(p.stages) ? S(app, p, 'nurseryType', 'Loại ao ương', listOpt(L.nurseryType), { number: true }) : null,
      Number(p.stages) ? field('Ao ương có mái che', checkInput(p, 'nurseryRoof', app.commit)) : null,
      S(app, p, 'aeration', 'Công nghệ oxy', listOpt(L.aeration), { number: true }), S(app, p, 'discharge', 'Nước thải', listOpt(L.discharge), { number: true }),
      N(app, p, 'exchange', 'Thay nước', '%/ngày'), N(app, p, 'cycles', 'Số vụ / năm', 'vụ')),
    modeCard(app),
    card('Thông số các giai đoạn', h('div', { class: 'tbl-wrap' }, h('table', { class: 'tbl inputs' },
      h('thead', null, h('tr', null, ['Giai đoạn', 'Số ngày', 'Mật độ (con/m²)', 'Tỷ lệ sống (%)', 'Cỡ thu (con/kg)'].map(t => h('th', null, t)))),
      h('tbody', null, stageRows.map(row => h('tr', null, h('td', null, rowName(row)), ['d', 'm', 's', 'c'].map(k => h('td', null, numInput(p, k + row, app.commit))))))))),
    typeof r.project === 'object' ? card('Tóm tắt dự án', h('ul', { class: 'lines' }, projectInfoLines(r.project).map(t => h('li', null, t)))) : null,
    card('Bắt đầu nhanh', h('p', { class: 'muted' }, 'Thiết kế tự động sẽ chọn ống siphon đạt thủy lực, gợi ý 9 loại ao phụ trợ theo thể tích, chọn trạm bơm / máy thổi / máy phát và tự nối mạng tuyến.'),
      h('div', { class: 'row' }, btn('⚙ Thiết kế tự động toàn bộ', () => app.auto('all'), 'primary'), btn('Nạp dự án mẫu', () => app.loadSample()), btn('Dự án mới', () => app.newProject()))),
  ];
}

// ============ CHẾ ĐỘ BỐ TRÍ (ĐẦY ĐỦ / TỐI GIẢN) ============
function modeCard(app) {
  const s = app.state, r = app.result, cur = Number(s.project.mode) || 0;
  const sel = h('select', null, MODES.map(([v, t]) => h('option', { value: String(v), selected: cur === v }, t)));
  sel.addEventListener('change', () => app.setMode(Number(sel.value)));
  return card('Chế độ bố trí', field('Chế độ', sel, 'Đổi chế độ sẽ thiết kế lại ao phụ trợ, trạm, tuyến, công trình'),
    h('p', null, 'Đang áp dụng: ', r.lean ? badge('TỐI GIẢN', 'ok') : badge('ĐẦY ĐỦ'), r.lean
      ? ' — 3 ao phụ trợ (chứa + lắng + lọc; xử lý + sẵn sàng; lắng + xử lý thải), công trình gộp: nhà điều hành – ở – ăn – kiểm nghiệm, kho thức ăn – hóa chất – dụng cụ, nhà máy chung, cổng khử trùng – bảo vệ.'
      : ' — 9 ao phụ trợ theo TAOFARM, mỗi công trình riêng.'),
    h('p', { class: 'muted small' }, 'Tối giản phù hợp hộ nhỏ, farm thử nghiệm: giảm số ao, bờ bao, diện tích xây dựng và vốn đầu tư; vẫn giữ đủ thể tích dự trữ nước cấp, nước đã xử lý, thời gian lưu nước thải và các điều kiện an toàn sinh học (kho hóa chất, phòng kiểm nghiệm là phòng riêng trong nhà gộp).'),
    Array.isArray(s.project.auxRoles) && s.project.auxRoles.length ? h('p', { class: 'small' }, `Ao phụ trợ đang chọn tay ${s.project.auxRoles.length}/9 (bấm ⚙ Tự động để chọn lại).`) : null,
    h('div', { class: 'row' }, btn('So sánh Đầy đủ / Tối giản', () => { app.compare(); app.go('econ'); })));
}
function auxSelNote(app) {
  const p = app.state.project, custom = Array.isArray(p.auxRoles) && p.auxRoles.length, roles = new Set(app.state.aux.flatMap(a => a.merged || [a.role]));
  const off = C.AUX_ORDER.filter(k => !roles.has(k));
  return note(h('span', null, custom ? `Ao phụ trợ chọn tay: ${p.auxRoles.length}/9 chức năng${p.auxMerge === false ? ', không gộp thể tích' : ', ao bỏ được gộp thể tích'}. ` : `Ao phụ trợ theo chế độ ${app.result.lean ? 'tối giản' : 'đầy đủ'}. `,
    off.length ? `Không bố trí: ${off.map(k => C.roleLabel(k).replace(/^Ao /, '')).join(', ')}${off.includes('LANGBUN') ? ' (bùn ra sân phơi)' : ''}.` : 'Đủ 9 chức năng.'), custom ? '' : 'ok');
}
function compareCard(app) {
  const c = app._cmp; if (!c) return card('So sánh Đầy đủ / Tối giản', h('p', { class: 'muted' }, 'Thiết kế thử hai chế độ trên bản sao dự án (không thay đổi dự án đang mở) và so sánh vốn đầu tư, chiếm đất, hiệu quả.'), btn('So sánh ngay', () => app.compare(), 'primary'));
  const [F, L, U] = c.rows, d = (a, b) => b - a, pc = (a, b) => a ? ` (${b - a >= 0 ? '+' : ''}${fmt(100 * (b - a) / a, 1)} %)` : '';
  const row = (label, f, n = 0, u = '') => [label, F.error ? '—' : fmt(f(F), n) + u, L.error ? '—' : fmt(f(L), n) + u, F.error || L.error ? '' : (d(f(F), f(L)) >= 0 ? '+' : '') + fmt(d(f(F), f(L)), n) + pc(f(F), f(L)), ...(U ? [U.error ? '—' : fmt(f(U), n) + u] : [])];
  const rows = [row('Số ao phụ trợ', x => x.aux), row('Mặt nước ao phụ trợ', x => x.auxArea, 0, ' m²'), row('V nước ao phụ trợ', x => x.auxVol, 0, ' m³'), row('Số công trình', x => x.buildings), row('Diện tích xây dựng', x => x.bldArea, 0, ' m²'),
    row('Diện tích khu đất', x => x.land, 0, ' m²'), row('Tổng đầu tư', x => x.capex / 1e6, 0, ' tr.đ'), row('Chi phí / vụ', x => x.opex / 1e6, 0, ' tr.đ'), row('Lãi / vụ', x => x.profit / 1e6, 0, ' tr.đ'), row('Hoàn vốn', x => x.payback || 0, 1, ' năm'),
    row('Lỗi / cảnh báo', x => x.errors), row('Hạng mục cân bằng nước không đạt', x => x.water)];
  const groups = [...new Set([...Object.keys(F.byGroup || {}), ...Object.keys(L.byGroup || {}), ...Object.keys((U && U.byGroup) || {})])];
  return card('So sánh Đầy đủ / Tối giản', h('p', { class: 'muted small' }, `Tính lúc ${c.at} (${c.ms} ms) trên bản sao dự án.${U ? ' Cột cuối: ao phụ trợ đang chọn tay.' : ''}`),
    table([{ t: 'Chỉ tiêu', k: 0 }, { t: 'Đầy đủ', k: 1 }, { t: 'Tối giản', k: 2 }, { t: 'Chênh lệch', k: 3 }, ...(U ? [{ t: 'Lựa chọn hiện tại', k: 4 }] : [])], rows, { compact: true }),
    h('details', null, h('summary', null, 'Đầu tư theo nhóm (tr.đ)'), table([{ t: 'Nhóm', k: 0 }, { t: 'Đầy đủ', k: 1, n: 0 }, { t: 'Tối giản', k: 2, n: 0 }, ...(U ? [{ t: 'Lựa chọn', k: 3, n: 0 }] : [])], groups.map(g => [g, (F.byGroup[g] || 0) / 1e6, (L.byGroup[g] || 0) / 1e6, ...(U ? [(U.byGroup[g] || 0) / 1e6] : [])]), { compact: true })),
    h('div', { class: 'row' }, btn('Áp dụng Đầy đủ', () => app.setMode(1)), btn('Áp dụng Tối giản', () => app.setMode(2), 'primary'), btn('Tính lại', () => app.compare())));
}

// ============ KHU ĐẤT ============
const nullNum = app => (o, k, v) => app.commit(o, k, v === '' || v == null ? null : Number(v));
const NN = (app, o, k, label, unit, hint) => field(label, numInput(o, k, app.commit, { nullable: true, placeholder: 'chưa có' }), hint, unit);
function ptsText(pts) { return (pts || []).map(p => p.map(v => Math.round(v)).join(' ')).join('; '); }
function parsePts(t) { return String(t || '').split(/[;\n]+/).map(x => x.trim().split(/[\s,]+/).map(Number)).filter(p => p.length >= 2 && p.every(Number.isFinite)).map(p => [p[0], p[1]]); }
function site(app) {
  const s = app.state, r = app.result, st = s.site, sc = r.site;
  const bta = h('textarea', { rows: 4, placeholder: '0 0; 200000 0; 200000 150000; 0 150000' }, ptsText(st.boundary));
  bta.addEventListener('change', () => { const p = parsePts(bta.value); if (p.length && p.length < 3) return toast('Ranh giới cần ≥ 3 mốc', 'bad'); app.mutate(() => { st.boundary = p; st.autoBoundary = false; }, p.length ? `Đã cập nhật ranh giới ${p.length} mốc` : 'Đã xóa ranh giới'); });
  const lta = h('textarea', { rows: 6, placeholder: 'x y z (mm) mỗi dòng, ví dụ:\n0 0 800\n100000 0 650' }, levelsText(st.levels));
  lta.addEventListener('change', () => app.mutate(() => { st.levels = parseLevels(lta.value); }, 'Đã cập nhật điểm cao độ — nhấn "Áp cao độ cho ao" để tính lại đào đắp'));
  const soilSel = h('select', null, h('option', { value: '', selected: st.soil == null || st.soil === '' }, '— chưa khảo sát —'), SOILS.map((x, i) => h('option', { value: String(i), selected: String(st.soil) === String(i) }, x.label)));
  soilSel.addEventListener('change', () => nullNum(app)(st, 'soil', soilSel.value));
  const lu = sc && sc.landUse, lev = sc && sc.leveling, sw = sc && sc.storm;
  const pct = x => lu && lu.landM2 ? fmt(100 * x / lu.landM2, 1) + ' %' : '—';
  return [
    head('Khu đất, địa hình, thủy văn, địa chất', 'Ranh giới, khoảng lùi, điểm cao độ khảo sát, lũ / triều cường, nước ngầm, địa chất, mưa và điều kiện cơ sở nuôi.',
      btn('Vẽ ranh giới (B)', () => { app.canvas.setTool('boundary'); toast('Nhấp các mốc trên bản vẽ, nhấp đúp để khép kín', ''); }), btn('Tự tạo ranh giới', () => app.auto('boundary')), btn('Căn bố cục vào giữa', () => app.auto('center')),
      btn('Áp cao độ cho ao', () => app.auto('terrain')), btn('Tạo rãnh thoát mưa', () => app.auto('drain'))),
    grp('Ranh giới & khoảng lùi', field('Mốc ranh giới "x y; x y; …" (mm)', bta, 'Tọa độ hệ bản vẽ; để trống = chưa có'), N(app, st, 'setback', 'Khoảng lùi tới ranh giới', 'mm', 'Từ mép bờ ao / công trình tới ranh'), N(app, st, 'margin', 'Lề khi tự tạo ranh giới', 'mm')),
    grp('Địa hình & san nền', field('Điểm cao độ khảo sát "x y z" (mm)', lta, `${(st.levels || []).length} điểm — nội suy IDW cho từng ao`),
      NN(app, st, 'platform', 'Cao độ san nền khu trống', 'mm', 'Trống = tự lấy trung bình địa hình'), NN(app, st, 'padLevel', 'Cao độ nền công trình', 'mm', 'Trống = tự đặt Z lũ + an toàn khi có số liệu lũ')),
    grp('Thủy văn', NN(app, st, 'flood', 'Z lũ / triều cường lớn nhất', 'mm'), N(app, st, 'freeboard', 'Chiều cao an toàn trên lũ', 'mm'), NN(app, st, 'groundwater', 'Z mực nước ngầm cao nhất', 'mm'),
      N(app, st, 'rainHour', 'Mưa giờ lớn nhất', 'mm/h'), N(app, st, 'rainDay', 'Mưa ngày lớn nhất', 'mm'), N(app, st, 'runoff', 'Hệ số dòng chảy', '')),
    grp('Địa chất & hạ tầng ngoài', field('Loại đất nền', soilSel, st.soil != null && st.soil !== '' ? SOILS[st.soil].note : 'Chọn sau khi có khảo sát địa chất'),
      NN(app, st, 'gridKm', 'Khoảng cách tới lưới trung thế', 'km', '0 = không có lưới, chạy máy phát'), field('Đã có kết quả phân tích nước nguồn', checkInput(st, 'waterTest', app.commit)), field('Có đường vào cho xe tải', checkInput(st, 'roadAccess', app.commit))),
    grp('An toàn sinh học', field('Hàng rào bao', checkInput(st, 'fence', app.commit)), field('Rào chắn cua', checkInput(st, 'crabFence', app.commit)), field('Lưới chắn chim', checkInput(st, 'birdNet', app.commit)), field('Khu khử trùng cổng', checkInput(st, 'disinfect', app.commit))),
    sc ? h('div', { class: 'cols' },
      h('div', null,
        card('Sử dụng đất', kv([['Diện tích khu đất', `${fmt(lu.landM2, 0)} m² (${fmt(lu.landM2 / 1e4, 2)} ha)${lu.boundary ? '' : ' — theo diện tích nhập'}`], ['Chu vi (hàng rào)', fmt(lu.perimeter, 0) + ' m'],
          ['Mặt nước ao nuôi', `${fmt(lu.cultW, 0)} m² (${pct(lu.cultW)})`], ['Mặt nước ao phụ trợ', `${fmt(lu.auxW, 0)} m² (${pct(lu.auxW)})`], ['Chiếm đất ao (gồm bờ)', `${fmt(lu.pondFoot, 0)} m² (${pct(lu.pondFoot)})`],
          ['Công trình', `${fmt(lu.bldA, 0)} m² (${pct(lu.bldA)})`], ['Đất còn lại (đường, cây xanh, dự trữ)', `${fmt(lu.free, 0)} m² (${pct(lu.free)})`]])),
        lev ? card('San nền khu trống', kv([['Cao độ san nền', fm(lev.platform) + ' m'], ['Diện tích san', fmt(lev.area, 0) + ' m²'], ['Đào / đắp', `${fmt(lev.cut, 0)} / ${fmt(lev.fill, 0)} m³`], ['Đắp tôn nền công trình', fmt(sc.padFill || 0, 0) + ' m³']])) : note('Nhập điểm cao độ để tính san nền.'),
        card('Nước mưa', kv([['Diện tích thu nước (ngoài ao)', fmt(sw.area || 0, 0) + ' m²'], ['Q mưa thiết kế', fmt(sw.q, 3) + ' m³/s'], ['Rãnh đề nghị', `B ${fm(sw.b)} × H ${fm(sw.h)} m, mái 1:1`], ['Rãnh hiện có', sw.capacity != null ? h('span', null, fmt(sw.capacity, 3) + ' m³/s ', verdict(sw.ok)) : 'chưa có rãnh thoát mưa']]))),
      h('div', null,
        card('Điều kiện cơ sở nuôi / an toàn sinh học', table([{ t: 'Yêu cầu', k: 'label' }, { t: 'Kết quả', f: c => c.ok == null ? badge('chưa rõ') : verdict(c.ok) }, { t: 'Ghi chú', k: 'note' }], sc.compliance, { compact: true }),
          h('p', { class: 'muted small' }, 'Tham chiếu QCVN 02-19:2014/BNNPTNT (cơ sở nuôi tôm nước lợ) — kiểm tra định tính, cần đối chiếu văn bản hiện hành.')),
        card(`Thông tin quan trọng còn thiếu (${sc.missing.length})`, sc.missing.length ? table([{ t: 'Thông tin', k: 'label' }, { t: 'Dùng để', k: 'why' }], sc.missing, { compact: true }) : note('Đã đủ thông tin cơ bản.', 'ok')))) : null,
  ];
}

// ============ CÔNG TRÌNH ============
function build(app) {
  const s = app.state, r = app.result, sel = app.sel && app.sel.type === 'bld' ? s.buildings.find(b => b.name === app.sel.name) : null, nd = r.buildingNeeds;
  const addB = type => app.mutate(() => {
    const t = btype(type), n = s.buildings.filter(b => b.type === type).length + 1, [w, l] = dims(type === 'KHAC' ? 20 : 24);
    let k = n; while (s.buildings.some(b => b.name === t.prefix + String(k).padStart(2, '0'))) k++;
    const bb = r.site && r.site.footprints.length ? r.site.footprints.flatMap(f => f.pts) : [[0, 0]];
    const y = Math.min(...bb.map(p => p[1])) - 20000;
    s.buildings.push({ name: t.prefix + String(k).padStart(2, '0'), type, w, l, x: Math.min(...bb.map(p => p[0])), y, angle: 0, note: '' });
    app.sel = { type: 'bld', name: t.prefix + String(k).padStart(2, '0') };
  }, 'Đã thêm công trình — kéo trên bản vẽ để đặt vị trí');
  const have = new Map(); for (const b of s.buildings) have.set(b.type, (have.get(b.type) || 0) + (+b.w) * (+b.l) / 1e6);
  const addSel = h('select', null, BUILDING_TYPES.map(t => h('option', { value: t.code }, t.label)));
  return [
    head('Công trình phụ trợ & hạ tầng', 'Kho, nhà máy thổi / bơm / máy phát, trạm biến áp, phòng kiểm nghiệm, nhà điều hành, nhà ở, khu khử trùng, sân phơi bùn — tính theo quy mô farm.',
      btn('⚙ Gợi ý & bố trí tự động', () => app.auto('buildings'), 'primary')),
    nd ? h('div', { class: 'kpis' }, h('div', { class: 'kpi' }, h('b', null, nd.staff.total), h('span', null, `Nhân sự (${nd.staff.workers} CN + ${nd.staff.base} QL)`)),
      h('div', { class: 'kpi' }, h('b', null, fmt(nd.feedDay, 0)), h('span', null, 'kg thức ăn / ngày cao điểm')), h('div', { class: 'kpi' }, h('b', null, fmt(nd.kw, 0)), h('span', null, 'kW lắp đặt')),
      h('div', { class: 'kpi' }, h('b', null, nd.tba.kva), h('span', null, 'kVA trạm biến áp đề nghị'))) : null,
    nd && nd.lean ? note('Chế độ tối giản: các công trình nhỏ được gộp (phòng riêng trong nhà chung). Đổi chế độ ở bước Dự án.', 'ok') : null,
    nd ? card('Nhu cầu công trình theo quy mô', table([{ t: 'Công trình', f: x => buildingLabel(x) }, { t: 'Cần m²', k: 'area', n: 0 }, { t: 'Đã bố trí m²', f: x => have.get(x.type) || 0, n: 0 }, { t: '', f: x => verdict((have.get(x.type) || 0) >= x.area * 0.9) }, { t: 'Cơ sở tính', k: 'basis' }], nd.list, { compact: true })) : null,
    card(`Danh sách công trình (${s.buildings.length})`, h('div', { class: 'row' }, addSel, btn('+ Thêm', () => addB(addSel.value))),
      table([{ t: 'Tên', k: 'name' }, { t: 'Loại', f: b => buildingLabel(b) }, { t: 'Dài m', f: b => +b.w / 1000, n: 1 }, { t: 'Rộng m', f: b => +b.l / 1000, n: 1 }, { t: 'Diện tích m²', f: b => (+b.w) * (+b.l) / 1e6, n: 0 }, { t: 'X', f: b => +b.x / 1000, n: 1 }, { t: 'Y', f: b => +b.y / 1000, n: 1 }],
        s.buildings, { onRow: b => app.select({ type: 'bld', name: b.name }, { keepCanvas: true }), selected: b => sel && b.name === sel.name, foot: ['Tổng', '', '', '', s.buildings.reduce((t, b) => t + (+b.w) * (+b.l) / 1e6, 0), '', ''] })),
    sel ? [h('div', { class: 'selhead' }, h('h3', null, sel.name), h('div', { class: 'row' }, btn('Xóa', () => app.deleteSelected(), 'danger'))),
      grp('Thông số', T(app, sel, 'name', 'Tên'), S(app, sel, 'type', 'Loại', BUILDING_TYPES.map(t => [t.code, t.label])), N(app, sel, 'w', 'Kích thước theo X', 'mm'), N(app, sel, 'l', 'Kích thước theo Y', 'mm'),
        N(app, sel, 'x', 'Tâm X', 'mm'), N(app, sel, 'y', 'Tâm Y', 'mm'), N(app, sel, 'angle', 'Góc xoay', '°'), T(app, sel, 'note', 'Ghi chú'))]
      : note('Chọn một công trình trong danh sách hoặc trên bản vẽ (kéo để di chuyển).'),
  ];
}

// ============ KHÁI TOÁN & HIỆU QUẢ ============
function econ(app) {
  const s = app.state, r = app.result;
  if (!r.capex || !r.finance) return [head('Khái toán & hiệu quả'), err('Cần dữ liệu dự án hợp lệ.')];
  const cp = r.capex, f = r.finance, pl = r.plan, ty = x => fmt(x / 1e6, 0);
  const fieldsBy = (defs, obj) => [...new Set(defs.map(d => d[4]))].map(g => grp(g, defs.filter(d => d[4] === g).map(d => field(d[3], numInput(obj, d[0], app.commit), `Mặc định ${fmt(d[1], 0)}`, d[2]))));
  return [
    head('Khái toán đầu tư & hiệu quả kinh tế', 'Khái toán theo khối lượng thiết kế × đơn giá tham khảo (sửa được), chi phí vận hành, doanh thu, hoàn vốn và độ nhạy. Chỉ dùng để so sánh phương án, không thay dự toán theo định mức.'),
    h('div', { class: 'kpis' }, h('div', { class: 'kpi' }, h('b', null, fmt(cp.total / 1e9, 2)), h('span', null, 'tỷ đồng tổng đầu tư')),
      h('div', { class: 'kpi' }, h('b', null, fmt(f.prod, 0)), h('span', null, 'kg tôm / vụ')), h('div', { class: 'kpi' }, h('b', null, fmt(f.costPerKg, 0)), h('span', null, 'đ/kg giá thành')),
      h('div', { class: 'kpi ' + (f.profit > 0 ? 'ok' : 'bad') }, h('b', null, ty(f.profit)), h('span', null, 'triệu đ lãi / vụ')),
      h('div', { class: 'kpi ' + (f.payback && f.payback <= 5 ? 'ok' : 'warn') }, h('b', null, f.payback ? fmt(f.payback, 1) : '—'), h('span', null, 'năm hoàn vốn'))),
    compareCard(app),
    pl ? card('Kế hoạch sản xuất', kv([['Chu kỳ 1 vụ (nuôi + chuẩn bị)', pl.cycleDays + ' ngày'], ['Số vụ tối đa / năm', pl.maxCycles], ['Con giống / vụ', fmt(pl.plPerCycle, 0) + ' con'], ['Sản lượng / năm', fmt(pl.prodYear, 0) + ' kg']]),
      table([{ t: 'Giai đoạn', k: 'label' }, { t: 'Số ao', k: 'ponds' }, { t: 'S m²', k: 'area', n: 0 }, { t: 'Thả (con)', k: 'stock', n: 0 }, { t: 'Ra (con)', k: 'out', n: 0 }, { t: 'Lứa / vụ sau', k: 'batches' }, { t: 'Cung / cần', f: x => x.ratio == null ? '—' : h('span', null, fmt(x.ratio, 2) + ' ', verdict(x.ratio >= 1)) }], pl.flow, { compact: true }),
      pl.flow.some(x => x.ratio != null && x.ratio < 1) ? h('div', { class: 'row' }, btn('Cân đối số ao giữa các giai đoạn', () => app.auto('balance'))) : null,
      h('div', { html: ganttSvg(pl) })) : null,
    h('div', { class: 'cols' },
      h('div', null,
        card('Tổng hợp đầu tư (triệu đồng)', table([{ t: 'Nhóm', k: 0 }, { t: 'Giá trị', k: 1, n: 0 }, { t: '%', f: x => 100 * x[1] * 1e6 / cp.total, n: 1 }], Object.entries(cp.byGroup).map(([k, v]) => [k, v / 1e6]), { compact: true, foot: ['Tổng', cp.total / 1e6, 100] })),
        card('Chi phí & doanh thu mỗi vụ', table([{ t: 'Khoản', k: 'item' }, { t: 'Triệu đ', f: x => x.amount / 1e6, n: 1 }, { t: 'đ/kg', k: 'perKg', n: 0 }], f.items, { compact: true, foot: ['Tổng chi phí', f.opex / 1e6, f.costPerKg] }),
          kv([['Doanh thu', ty(f.revenue) + ' triệu đ'], ['Lợi nhuận / vụ', ty(f.profit) + ' triệu đ'], ['Lợi nhuận / năm', ty(f.year) + ' triệu đ'], ['Biên lợi nhuận', f.margin != null ? fmt(100 * f.margin, 1) + ' %' : '—'], ['ROI / năm', f.roi != null ? fmt(100 * f.roi, 1) + ' %' : '—'], ['Giá bán hòa vốn', fmt(f.breakEvenPrice, 0) + ' đ/kg']])),
        card('Độ nhạy', table([{ t: 'Kịch bản', k: 'label' }, { t: 'Sản lượng kg', k: 'prod', n: 0 }, { t: 'Lãi / vụ (tr.đ)', f: x => x.profit / 1e6, n: 0 }, { t: 'Giá thành đ/kg', k: 'costPerKg', n: 0 }], f.scenarios, { compact: true, rowClass: x => x.profit < 0 ? 'bad' : '' }))),
      h('div', null,
        card('Chi tiết khái toán', table([{ t: 'Nhóm', k: 'group' }, { t: 'Hạng mục', k: 'item' }, { t: 'ĐV', k: 'unit' }, { t: 'KL', k: 'qty', n: 1 }, { t: 'Đơn giá', k: 'price', n: 0 }, { t: 'Thành tiền (tr.đ)', f: x => x.amount / 1e6, n: 1 }], cp.lines, { compact: true })),
        card('Thông số sản xuất & giá', h('details', null, h('summary', null, 'Sửa (' + ECON_FIELDS.length + ')'), fieldsBy(ECON_FIELDS, s.econ), btn('Khôi phục mặc định', () => app.mutate(() => { s.econ = econDefaults(); }, 'Đã khôi phục')))),
        card('Bảng đơn giá', h('details', null, h('summary', null, 'Sửa đơn giá (' + PRICE_FIELDS.length + ')'), fieldsBy(PRICE_FIELDS, s.prices), btn('Khôi phục mặc định', () => app.mutate(() => { s.prices = priceDefaults(); }, 'Đã khôi phục')))))),
  ];
}

// ============ 2. AO NUÔI ============
const SHAPES = [['circle', 'Tròn'], ['box', 'Chữ nhật bo góc'], ['poly', 'Đa giác bất kỳ']];
function culture(app) {
  const s = app.state, r = app.result, sel = app.sel && app.sel.type === 'culture' ? s.culture.find(p => p.name === app.sel.name) : null;
  const g = app._grid || (app._grid = { rows: 2, cols: 3, gapX: 6000, gapY: 6000 });
  const setGridValue = (obj, key, value) => { obj[key] = value; };
  const gapInputs = ['gapX', 'gapY'].map(key => numInput(g, key, setGridValue, { nullable: true }));
  const res = sel ? r.culturePonds.find(p => p.name === sel.name) : null;
  return [
    head('Ao nuôi', 'Ao tròn / chữ nhật / đa giác lót bạt, hố siphon trung tâm và ống siphon về hố ga (TAOAO 9.1).',
      btn('+ Thêm ao', () => app.addPondAt([(sel ? +sel.x : 0) + 40000, sel ? +sel.y : 0])), btn('Áp dụng ống đề nghị', () => app.auto('pipes'))),
    card('Tạo lưới ao', h('p', { class: 'muted' }, sel ? `Ao ${sel.name} là ô đầu tiên và là gốc lưới (X = ${sel.x}, Y = ${sel.y} mm).` : 'Chọn một ao nuôi để làm gốc lưới.'),
      form(field('Số hàng', numInput(g, 'rows', setGridValue)), field('Số cột', numInput(g, 'cols', setGridValue)),
        field('Khoảng hở giữa bờ theo X', gapInputs[0], null, 'mm'),
        field('Khoảng hở giữa bờ theo Y', gapInputs[1], null, 'mm')),
      h('div', { class: 'row' }, btn('Tạo lưới', () => {
        if (!sel) return toast('Chọn một ao nuôi để làm gốc lưới.', 'bad');
        const rows = Math.max(1, Math.round(g.rows)), cols = Math.max(1, Math.round(g.cols));
        if (rows * cols > 200) return toast('Tối đa 200 ao mỗi lần', 'bad');
        const gapTexts = gapInputs.map(input => input.value.trim());
        const [gapX, gapY] = gapTexts.map(value => Number(value.replace(',', '.')));
        if (gapTexts.includes('') || ![gapX, gapY].every(gap => Number.isFinite(gap) && gap >= 0)) return toast('Khoảng hở X và Y phải là số không âm', 'bad');
        app.grid(sel, rows, cols, gapX, gapY);
      }, 'primary'))),
    card(`Danh sách ao nuôi (${s.culture.length})`, table([
      { t: 'Tên', k: 'name' }, { t: 'Loại', f: p => C.roleLabel(p.role) }, { t: 'Hình', f: p => p.error ? badge('LỖI', 'bad') : p.model.shape.kind === 'circle' ? 'D' + fmt(p.model.shape.r * 2 / 1000, 1) : p.model.shape.kind === 'box' ? fmt(p.model.shape.w / 1000, 1) + '×' + fmt(p.model.shape.h / 1000, 1) : 'Đa giác' },
      { t: 'S nước m²', k: 'area', n: 0 }, { t: 'V nước m³', k: 'volume', n: 0 }, { t: 'Bạt m²', f: p => p.model ? p.model.quantities.liner : null, n: 0 },
      { t: 'Ống', f: p => p.error ? '' : 'OD' + p.model.spec.pipe }, { t: 'Hố ga', f: p => p.src.ga || '—' },
    ], r.culturePonds, { onRow: p => app.select({ type: 'culture', name: p.name }, { keepCanvas: true }), selected: p => sel && p.name === sel.name, foot: ['Tổng', '', '', r.culturePonds.reduce((t, p) => t + (p.area || 0), 0), r.culturePonds.reduce((t, p) => t + (p.volume || 0), 0), r.culturePonds.reduce((t, p) => t + (p.model ? p.model.quantities.liner : 0), 0), '', ''] })),
    sel ? pondForm(app, sel, res) : note('Chọn một ao trong danh sách hoặc trên bản vẽ để sửa thông số. Dùng công cụ "Đặt ao nuôi" (P) để thêm ao bằng chuột.'),
  ];
}
function pondForm(app, p, c) {
  const s = app.state, cat = app.result.catalog;
  const fans = C.ofType(cat, 'QUAT').map(x => [x[0], `${x[3]} (${x[4]} kW) · ${FAN_TYPES[fanType(x)].short}`]), oxys = C.ofType(cat, 'OXY').map(x => [x[0], x[3]]);
  const pipes = [...new Set(PIPE_CATALOG.filter(q => q[1] === 'PVC-U').map(q => q[2]))].sort((a, b) => a - b);
  const copyAll = () => app.mutate(() => {
    const skip = new Set(['name', 'x', 'y', 'ga', 'copyGroup']);
    for (const q of s.culture) if (q !== p && q.role === p.role) for (const [k, v] of Object.entries(p)) if (!skip.has(k)) q[k] = JSON.parse(JSON.stringify(v));
  }, 'Đã áp dụng thông số cho các ao cùng loại');
  return [
    h('div', { class: 'selhead' }, h('h3', null, 'Ao ', p.name), h('div', { class: 'row' }, btn('Xem chi tiết', () => app.canvas.setMode('pond')), btn('Gán tính năng', () => app.canvas.setTool('assign')), btn('Áp dụng cho ao cùng loại', copyAll), btn('Xóa', () => app.deleteSelected(), 'danger'))),
    c && c.error ? err(c.error) : null,
    grp('Chung', T(app, p, 'name', 'Tên ao'), S(app, p, 'role', 'Loại ao', C.CULTURE_ROLES.map(x => [x.code, x.label])), S(app, p, 'kind', 'Hình dạng', SHAPES),
      p.kind === 'circle' ? N(app, p, 'diameter', 'Đường kính miệng', 'mm') : null,
      p.kind === 'box' ? [N(app, p, 'width', 'Dài (X)', 'mm'), N(app, p, 'height', 'Rộng (Y)', 'mm'), N(app, p, 'round', 'Bán kính bo góc', 'mm')] : null,
      p.kind === 'poly' ? field('Đỉnh đa giác (x y; …) mm', textInput(p, 'points', app.commit, { area: true, rows: 4, placeholder: '-15000 -10000; 15000 -10000; 15000 10000; -15000 10000' }), 'Tọa độ tương đối tâm hố siphon (0,0)') : null,
      N(app, p, 'x', 'Tâm X', 'mm'), N(app, p, 'y', 'Tâm Y', 'mm')),
    grp('Cao độ & mái', N(app, p, 'ground', 'Z đất tự nhiên', 'mm'), N(app, p, 'rim', 'Z miệng ao', 'mm'), N(app, p, 'water', 'Z mực nước', 'mm'),
      N(app, p, 'wallHeight', 'Chiều cao thành', 'mm', 'Chiều cao mái tại mép; tự đổi sang chiều sâu tổng theo dốc đáy'), N(app, p, 'bank', 'Góc mái', '°'), N(app, p, 'grade', 'Dốc đáy về tâm', '%')),
    grp('Bạt & hố siphon', N(app, p, 'flare', 'Bạt loe ra ngoài', 'mm'), N(app, p, 'drop', 'Cụp mép bạt', 'mm'),
      N(app, p, 'pitMouth', 'Đường kính miệng hố', 'mm'), N(app, p, 'pitBottom', 'Đường kính đáy hố', 'mm'), N(app, p, 'pitDepth', 'Sâu hố siphon', 'mm')),
    grp('Ống siphon', S(app, p, 'pipe', 'OD ống (Bình Minh PVC-U)', pipes.map(d => [d, 'OD ' + d]), { number: true }), N(app, p, 'pipeGrade', 'Dốc ống', '%'),
      S(app, p, 'outlet', 'Kiểu cửa ống', [['Ngang', 'Ngang (xuyên vách hố)'], ['Cong', 'Cong (nâng từ đáy hố)']]),
      N(app, p, 'pipeCenterHeight', 'Tâm ống cách đáy hố', 'mm'), N(app, p, 'extension', 'Ống kéo dài (khi không có ga)', 'mm'),
      S(app, p, 'ga', 'Hố ga nhận', [['', '— không —'], ...s.gas.map(g => [g.name, g.name])])),
    fanGroup(app, p, c, fans),
    grp('Oxy đáy & sinh khối',
      S(app, p, 'oxyModel', 'Oxy đáy', [['', '— không —'], ...oxys]), N(app, p, 'tubeLength', 'Ống nano (trống = tự tính)', 'm', null, { nullable: true }),
      N(app, p, 'biomassKgM3', 'Sinh khối thiết kế (9.0)', 'kg/m³', 'Nhập để tính lưu lượng khí cần theo OCR', { nullable: true })),
    c && !c.error ? pondResults(c) : null,
  ];
}
// Nhóm quạt nước: loại, số lượng, bố trí, thông số + sơ đồ xem trước
function fanGroup(app, p, c, fans) {
  const it = C.item(app.result.catalog, p.fanModel), ft = fanType(it), T = ft ? FAN_TYPES[ft] : null, e = c && !c.error ? c.equip : null;
  const isBox = p.kind === 'box';
  const lays = FAN_LAYOUTS.map(([k, t]) => [k, (k === 'goc' || k === 'canh') && !isBox ? t + ' — chỉ ao chữ nhật' : t]);
  return grp('Quạt nước',
    S(app, p, 'fanModel', 'Loại / model quạt', [['', '— không dùng quạt —'], ...fans]),
    T ? h('div', { class: 'fan-type small' }, h('b', null, T.label), ' — ', T.desc, ` Hệ số oxy so với dàn cánh: ${fmt(T.saeK, 2)}.`) : null,
    N(app, p, 'fanQty', 'Số quạt (trống = tự tính)', 'cái', e ? `Tự tính: ${e.suggested.fanQty} quạt theo HP/tấn sinh khối` : null, { nullable: true }),
    T ? S(app, p, 'fanLayout', 'Kiểu bố trí', lays) : null,
    T && ft !== 'PHUN' ? S(app, p, 'fanDir', 'Chiều dòng chảy', [['ccw', 'Ngược chiều kim đồng hồ'], ['cw', 'Cùng chiều kim đồng hồ']]) : null,
    T ? N(app, p, 'fanOffset', 'Khoảng cách tâm quạt tới mép nước', 'mm', 'Bố trí vòng / góc / cạnh: tính từ mép mặt nước vào trong') : null,
    T ? N(app, p, 'fanStart', 'Góc xoay vị trí quạt đầu tiên', '°', 'Xoay cả vòng quạt (ao tròn, bố trí vòng / tâm / rải đều)') : null,
    T && ft !== 'PHUN' ? N(app, p, 'fanSkew', 'Góc lệch hướng đẩy vào tâm', '°', `Trống = mặc định (${ft === 'TUABIN' ? 25 : 0}°). Dương: đẩy chếch vào tâm, gom chất thải về hố siphon`, { nullable: true }) : null,
    T && T.wheels ? N(app, p, 'fanWheels', 'Số bánh cánh trên dàn', 'bánh', `Trống = theo model (${fanWheels(it)} bánh)`, { nullable: true }) : null,
    e && e.fans.length ? fanPreview(c) : null);
}
function fanPreview(c) {
  const e = c.equip, items = [];
  e.fans.forEach((f, i) => items.push(...fanSymbol(e.fanType, f, e.fanWheels, 0, 0, null, { label: 'Q' + (i + 1) })));
  const water = c.model.water, rim = c.model.rim, all = [...rim, ...items.flatMap(o => o.pts || (o.c ? [o.c] : []))];
  const xs = all.map(q => q[0]), ys = all.map(q => q[1]), pad = 1500;
  const x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
  const P = pts => pts.map(q => `${q[0]},${-q[1]}`).join(' ');
  const els = [svgEl('polygon', { points: P(rim), fill: '#d8eef7', stroke: '#0b5d7a', 'stroke-width': 250 }), svgEl('polygon', { points: P(water), fill: 'none', stroke: '#2a9df4', 'stroke-dasharray': '800 500', 'stroke-width': 120 }),
    svgEl('circle', { cx: 0, cy: 0, r: c.model.spec.pitMouth / 2, fill: '#fff', stroke: '#333', 'stroke-width': 100 })];
  for (const o of items) {
    if (o.t === 'circle') els.push(svgEl('circle', { cx: o.c[0], cy: -o.c[1], r: o.r, fill: o.fill || 'none', stroke: '#a04000', 'stroke-width': 60 }));
    else if (o.t === 'poly') els.push(svgEl(o.closed ? 'polygon' : 'polyline', { points: P(o.pts), fill: o.closed ? o.fill || 'none' : 'none', stroke: '#a04000', 'stroke-width': o.closed ? 50 : 90 }));
    else if (o.t === 'text') els.push(svgEl('text', { x: o.c[0], y: -o.c[1], 'font-size': 900, 'text-anchor': 'middle', fill: '#0f2433' }, o.text));
  }
  return h('div', { class: 'fan-preview' }, svgEl('svg', { viewBox: `${x0} ${-y1} ${x1 - x0} ${y1 - y0}`, role: 'img', 'aria-label': 'Sơ đồ bố trí quạt' }, els),
    h('div', { class: 'small muted' }, `Sơ đồ bố trí: ${e.fanQty} × ${e.fan} (${FAN_TYPES[e.fanType].short}${e.fanWheels ? ', ' + e.fanWheels + ' bánh' : ''}) — ${(FAN_LAYOUTS.find(x => x[0] === e.fanLayout) || ['', ''])[1].toLowerCase()}. Mũi tên: hướng đẩy nước.`));
}
function pondResults(c) {
  const m = c.model, q = m.quantities, h2 = c.hydro;
  return [
    card('Kết quả hình học', kv([
      ['Diện tích miệng', fmt(m.areaRim, 1) + ' m²'], ['Diện tích mặt nước', fmt(m.areaWater, 1) + ' m²'], ['Diện tích đáy', fmt(m.areaBottom, 1) + ' m²'],
      ['Thể tích nước', fmt(m.volume, 1) + ' m³'], ['Chiều sâu tổng (miệng → đáy tại hố)', fm(m.spec.depth) + ' m'], ['Z đáy tại miệng hố', fm(m.zFloor) + ' m'], ['Z đáy hố siphon', fm(m.zPit) + ' m'],
    ])),
    card('Bạt lót (m²)', table([{ t: 'Hạng mục', k: 'k' }, { t: 'Diện tích', k: 'v', n: 1 }], [
      { k: 'Mái', v: q.bank }, { k: 'Đáy', v: q.bottom }, { k: 'Bạt loe', v: q.flare }, { k: 'Cụp mép', v: q.fold }, { k: 'Tổng bạt ao', v: q.liner }, { k: 'Lót hố siphon (tùy chọn)', v: q.pitLining },
    ], { compact: true })),
    card('Ống siphon & hố ga', kv([
      ['Chiều dài khai triển', fmt(c.pipe.length, 2) + ' m'], ['Số co', c.pipe.elbows], ['Khoảng cách tâm → hố ga', c.routeLength != null ? fmt(c.routeLength / 1000, 2) + ' m' : 'chưa gán hố ga'],
      ['Z đáy ống tại hố ga', c.gaInvert != null ? fm(c.gaInvert) + ' m' : '—'], ['Đào / đắp ao', `${fmt(c.cut, 1)} / ${fmt(c.fill, 1)} m³`],
    ])),
    h2 ? card('Thủy lực ống siphon', h2.current ? h('p', null, 'Ống hiện tại: ', verdict(h2.current.ok), ` v = ${fmt(h2.current.velocity, 2)} m/s, y/D = ${fmt(h2.current.fill, 2)}`) : null,
      h2.rec ? h('p', null, 'Đề nghị: ', h('b', null, `${h2.rec.pipe[1]} OD${h2.rec.pipe[2]}×${h2.rec.pipe[3]} PN${h2.rec.pipe[4]}`)) : err('Không có cỡ ống trong catalogue đạt yêu cầu.'),
      h('details', null, h('summary', null, 'Cơ sở tính toán'), h('ul', { class: 'lines small' }, (h2.report || []).map(t => h('li', null, t))))) : null,
    c.equip ? card('Thiết bị & oxy', kv([
      ['Sinh khối cuối vụ', fmt(c.equip.biomass, 0) + ' kg'], ['Quạt', `${c.equip.fanQty} × ${c.equip.fan} (${fmt(c.equip.fanKw, 1)} kW)${c.equip.fanType ? ' — ' + FAN_TYPES[c.equip.fanType].short : ''}`], ['Ống nano', `${fmt(c.equip.tube, 0)} m, ${c.equip.rings.length} vòng/hàng`], ['Khí cấp', fmt(c.equip.air, 0) + ' m³/h'],
      c.o2 ? ['Oxy cần / cấp', h('span', null, `${fmt(c.o2.need, 2)} / ${fmt(c.o2.total, 2)} kg O₂/h `, verdict(c.o2.total >= c.o2.need))] : null,
      c.airNeed ? ['Khí cần theo OCR (9.0)', fmt(c.airNeed.air, 0) + ' m³/h'] : null,
    ])) : null,
  ];
}

// ============ 3. AO PHỤ TRỢ ============
function aux(app) {
  const s = app.state, r = app.result, sel = app.sel && app.sel.type === 'aux' ? s.aux.find(a => a.name === app.sel.name) : null;
  const res = sel ? r.auxPonds.find(a => a.name === sel.name) : null;
  const add = role => { const rl = C.AUX_ROLES.find(x => x.code === role), name = app.nextName([...s.aux, ...s.culture], rl.prefix); const maxY = Math.max(0, ...r.ponds.map(p => p.y + (p.halfSize || 0))); app.mutate(() => s.aux.push({ ...auxDefaults(role), name, x: 0, y: maxY + 40000, angle: 0 })); app.select({ type: 'aux', name }, { keepCanvas: true }); };
  const addSel = { role: 'CHUA' };
  return [
    head('Ao phụ trợ', 'Ao chứa, lắng, lọc, xử lý, sẵn sàng, lắng bùn, lắng thải, xử lý thải, xử lý cuối (TAOFARM GD2).', btn('⚙ Chọn ao phụ trợ & thiết kế lại', () => app.auto('aux'), 'primary')),
    auxSelNote(app),
    card('Thêm ao phụ trợ', h('div', { class: 'row' }, selectInput(addSel, 'role', C.AUX_ROLES.map(x => [x.code, x.label]), (o, k, v) => { o[k] = v; }), btn('+ Thêm', () => add(addSel.role)))),
    card(`Danh sách (${s.aux.length})`, table([
      { t: 'Tên', k: 'name' }, { t: 'Chức năng', f: a => C.auxTitle(a.src) }, { t: 'Kết cấu', f: a => a.data ? a.data.constructionLabel : badge('LỖI', 'bad') },
      { t: 'Kích thước m', f: a => a.data ? `${fmt(a.data.length / 1000, 1)}×${fmt(a.data.width / 1000, 1)}` : '' }, { t: 'Z nước', f: a => a.data ? fm(a.data.water) : '' },
      { t: 'V nước m³', k: 'volume', n: 0 }, { t: 'V gợi ý', f: a => a.src.suggestedVolume, n: 0 }, { t: 'Đào m³', k: 'cut', n: 0 }, { t: 'Đắp m³', k: 'fill', n: 0 },
    ], r.auxPonds, { onRow: a => app.select({ type: 'aux', name: a.name }, { keepCanvas: true }), selected: a => sel && a.name === sel.name })),
    r.chains.length ? card('Trình tự cao độ mực nước', h('ul', { class: 'lines' }, r.chains.map(c => h('li', null, c.ok ? '✔ ' : '✘ ', c.text, c.ok ? '' : ' — cần bơm')))) : null,
    sel ? [
      h('div', { class: 'selhead' }, h('h3', null, sel.name), h('div', { class: 'row' }, btn('Xem mặt cắt', () => app.canvas.setMode('aux')), btn('Xóa', () => app.deleteSelected(), 'danger'))),
      res && res.error ? err(res.error) : null,
      grp('Chung', T(app, sel, 'name', 'Tên'), S(app, sel, 'role', 'Chức năng', C.AUX_ROLES.map(x => [x.code, x.label])), S(app, sel, 'construction', 'Kết cấu', listOpt(C.CONSTRUCTIONS), { number: true }),
        N(app, sel, 'x', 'Tâm X', 'mm'), N(app, sel, 'y', 'Tâm Y', 'mm'), N(app, sel, 'angle', 'Góc xoay', '°')),
      grp('Kích thước & cao độ', N(app, sel, 'length', 'Dài miệng (đỉnh bờ trong)', 'mm'), N(app, sel, 'width', 'Rộng miệng', 'mm'),
        N(app, sel, 'round', 'Bán kính bo góc R tại miệng', 'mm', 'Nhập 0 để giữ góc vuông. R phải nhỏ hơn nửa cạnh ngắn.'), N(app, sel, 'slope', 'Mái trong 1:m', ''),
        N(app, sel, 'ground', 'Z đất tự nhiên', 'mm'), N(app, sel, 'crest', 'Z đỉnh bờ', 'mm'), N(app, sel, 'water', 'Z mực nước', 'mm'), N(app, sel, 'bottom', 'Z đáy', 'mm')),
      grp('Bờ bao & dòng chảy', N(app, sel, 'levee', 'Bề rộng mặt bờ', 'mm'), N(app, sel, 'leveeSlope', 'Mái ngoài 1:m', ''), N(app, sel, 'baffles', 'Số vách ngăn', 'vách'),
        S(app, sel, 'inlet', 'Cửa vào', listOpt(C.SIDES), { number: true }), S(app, sel, 'outlet', 'Cửa ra', listOpt(C.SIDES), { number: true })),
      res && res.data ? card('Kết quả', kv([
        ['Đáy', `${fmt(res.data.bottomLength / 1000, 2)} × ${fmt(res.data.bottomWidth / 1000, 2)} m`], ['Mặt nước', `${fmt(res.data.waterLength / 1000, 2)} × ${fmt(res.data.waterWidth / 1000, 2)} m`],
        ['Sâu nước', fm(res.data.waterDepth) + ' m'], ['S nước / S đáy', `${fmt(res.data.areaWater, 1)} / ${fmt(res.data.areaBottom, 1)} m²`],
        ['V nước / V toàn bộ', `${fmt(res.data.volumeWater, 1)} / ${fmt(res.data.volumeTotal, 1)} m³`], ['Đường dòng chảy', fmt(res.data.flowPath, 1) + ' m'],
        ['Chân mái ngoài', `${fmt(res.data.toeLength / 1000, 2)} × ${fmt(res.data.toeWidth / 1000, 2)} m`], ['Đào / đắp', `${fmt(res.cut, 1)} / ${fmt(res.fill, 1)} m³`],
      ])) : null,
    ] : note('Chọn một ao phụ trợ để sửa. Bấm "Chọn ao phụ trợ & thiết kế lại" để chọn loại ao cần có và tự tính thể tích, kích thước.'),
  ];
}

// ============ 4. HỐ GA ============
function ga(app) {
  const s = app.state, r = app.result, sel = app.sel && app.sel.type === 'ga' ? s.gas.find(g => g.name === app.sel.name) : null;
  const res = sel ? r.gas.find(g => g.name === sel.name) : null;
  const dests = [['', '— không —'], ...s.gas.filter(g => g !== sel).map(g => [g.name, 'Hố ga ' + g.name]), ...s.aux.map(a => [a.name, `${a.name} (${C.roleLabel(a.role)})`])];
  const toggle = name => app.mutate(() => { const pond = s.culture.find(p => p.name === name); if (!pond) return; pond.ga = pond.ga === sel.name ? '' : sel.name; sel.ponds = s.culture.filter(p => p.ga === sel.name).map(p => p.name); for (const g of s.gas) if (g !== sel) g.ponds = s.culture.filter(p => p.ga === g.name).map(p => p.name); });
  return [
    head('Hố ga thu nước thải', 'Cao độ sàn ga theo ống siphon thấp nhất, khối lượng bê tông thành / đáy / nắp (TAOAO 2 – hố ga).',
      btn('+ Thêm hố ga', () => app.addGaAt([sel ? +sel.x + 10000 : 0, sel ? +sel.y : 0]))),
    card(`Danh sách (${s.gas.length})`, table([
      { t: 'Tên', k: 'name' }, { t: 'Loại', f: g => g.kind === 'Round' ? 'Tròn D' + g.diameter : `${g.length}×${g.width}` }, { t: 'Số ống vào', f: g => (g.inlets || []).length },
      { t: 'Z đỉnh', f: g => fm(g.top) }, { t: 'Z sàn', f: g => g.error ? badge('LỖI', 'bad') : fm(g.floor) }, { t: 'Cao H m', f: g => g.volumes ? fm(g.volumes.height) : '' },
      { t: 'BT thành m³', f: g => g.volumes ? g.volumes.wall : null, n: 2 }, { t: 'Đổ về', f: g => g.outlet || '—' },
    ], r.gas, { onRow: g => app.select({ type: 'ga', name: g.name }, { keepCanvas: true }), selected: g => sel && g.name === sel.name })),
    sel ? [
      h('div', { class: 'selhead' }, h('h3', null, 'Hố ga ', sel.name), h('div', { class: 'row' }, btn('Xem mặt cắt', () => app.canvas.setMode('ga')), btn('Xóa', () => app.deleteSelected(), 'danger'))),
      res && res.error ? err(res.error) : null,
      grp('Kích thước', T(app, sel, 'name', 'Tên'), S(app, sel, 'kind', 'Loại', [['Box', 'Hộp chữ nhật'], ['Round', 'Tròn']]),
        sel.kind === 'Round' ? N(app, sel, 'diameter', 'Đường kính trong', 'mm') : [N(app, sel, 'length', 'Dài trong', 'mm'), N(app, sel, 'width', 'Rộng trong', 'mm')],
        N(app, sel, 'wall', 'Dày thành', 'mm'), N(app, sel, 'base', 'Dày đáy', 'mm'), field('Có nắp', checkInput(sel, 'hasLid', app.commit)), N(app, sel, 'cover', 'Dày nắp', 'mm')),
      grp('Cao độ & vị trí', N(app, sel, 'top', 'Z đỉnh ga', 'mm'), N(app, sel, 'sump', 'Hố lắng dưới ống thấp nhất', 'mm'), N(app, sel, 'x', 'Tâm X', 'mm'), N(app, sel, 'y', 'Tâm Y', 'mm'), N(app, sel, 'angle', 'Góc xoay', '°'),
        S(app, sel, 'outlet', 'Đổ về (hạ lưu)', dests)),
      card('Ao nuôi đổ vào ga này', h('div', { class: 'chips' }, s.culture.map(p => h('button', { type: 'button', class: 'chip' + (p.ga === sel.name ? ' on' : ''), onclick: () => toggle(p.name) }, p.name)))),
      res && !res.error ? card('Ống vào & cao độ', table([{ t: 'Từ', k: 'pond' }, { t: 'OD', k: 'outer', n: 0 }, { t: 'Z đáy ống m', f: i => fm(i.invert, 3) }, { t: 'Z đỉnh ống m', f: i => fm(i.crown, 3) }], res.inlets, { compact: true }),
        kv([['Z sàn ga', fm(res.floor, 3) + ' m'], ['Z đáy móng', fm(res.bottom, 3) + ' m'], ['Chiều cao ga', fm(res.volumes.height, 2) + ' m'], ['BT thành / đáy / nắp', `${fmt(res.volumes.wall, 2)} / ${fmt(res.volumes.base, 2)} / ${fmt(res.volumes.cover, 2)} m³`]])) : null,
    ] : note('Chọn hố ga để sửa. Dùng công cụ "Đặt hố ga" (G) trên bản vẽ để thêm bằng chuột.'),
  ];
}

// ============ 5. THIẾT BỊ ============
function equipment(app) {
  const s = app.state, r = app.result, cat = r.catalog, sc = r.schedule, sel = app.sel && app.sel.type === 'eq' ? s.equipment.find(e => e.name === app.sel.name) : null;
  const cs = { type: 'BOM' };
  const addSt = () => { const t = C.EQUIP_TYPES.find(x => x.code === cs.type), it = C.ofType(cat, cs.type)[0]; if (!it) return toast('Catalogue không có loại này', 'bad'); const name = app.nextName(s.equipment, t.prefix); app.mutate(() => s.equipment.push({ name, model: it[0], qty: 1, x: -30000, y: 0, role: t.label })); app.select({ type: 'eq', name }, { keepCanvas: true }); };
  const importCsv = () => {
    const inp = h('input', { type: 'file', accept: '.csv,.txt' });
    inp.addEventListener('change', async () => {
      const f = inp.files[0]; if (!f) return;
      const rows = (await f.text()).split(/\r?\n/).map(parseCatalogLine).filter(Boolean);
      if (!rows.length) return toast('Không đọc được dòng catalogue nào (định dạng: mã;loại;hãng;model;kW;…)', 'bad');
      app.mutate(() => { s.catalogExtra = [...s.catalogExtra.filter(x => !rows.some(y => y[0] === x[0])), ...rows]; }, `Đã nạp ${rows.length} dòng catalogue`);
    });
    inp.click();
  };
  return [
    head('Thiết bị', 'Quạt nước, oxy đáy, máy thổi khí, bơm, máy phát — chọn theo sinh khối và catalogue (TAOFARM GD3, 9.0).', btn('⚙ Chọn trạm tự động', () => app.auto('stations'), 'primary')),
    card('Trạm thiết bị', h('div', { class: 'row' }, selectInput(cs, 'type', C.EQUIP_TYPES.map(t => [t.code, t.label]), (o, k, v) => { o[k] = v; }), btn('+ Thêm trạm', addSt)),
      table([{ t: 'Tên', k: 'name' }, { t: 'Vai trò', k: 'role' }, { t: 'Model', f: e => { const it = C.item(cat, e.model); return it ? `${it[2]} ${it[3]}` : e.model + ' (?)'; } }, { t: 'SL', k: 'qty', n: 0 }, { t: 'kW/cái', f: e => (C.item(cat, e.model) || [])[4], n: 1 }],
        s.equipment, { onRow: e => app.select({ type: 'eq', name: e.name }, { keepCanvas: true }), selected: e => sel && e.name === sel.name })),
    sel ? grp('Trạm ' + sel.name, T(app, sel, 'name', 'Tên'), T(app, sel, 'role', 'Vai trò'),
      S(app, sel, 'model', 'Model', cat.filter(x => x[1] === (C.item(cat, sel.model) || [])[1]).map(x => [x[0], `${x[2]} ${x[3]} — ${x[4] ?? '?'} kW, ${x[5] ?? ''} ${x[6]}`])),
      N(app, sel, 'qty', 'Số lượng', 'cái'), N(app, sel, 'x', 'X', 'mm'), N(app, sel, 'y', 'Y', 'mm'), h('div', { class: 'row' }, btn('Xóa trạm', () => app.deleteSelected(), 'danger'))) : null,
    card('Thiết bị theo ao', table([
      { t: 'Ao', k: 'name' }, { t: 'Sinh khối kg', f: c => c.equip ? c.equip.biomass : null, n: 0 }, { t: 'Quạt', f: c => c.equip ? `${c.equip.fanQty} × ${c.equip.fan}` : '' },
      { t: 'HP/tấn', f: c => { const x = sc.hpCheck.find(y => y.pond === c.name); return x ? fmt(x.hpPerTon, 2) + ' ' + x.verdict : ''; } },
      { t: 'Ống nano m', f: c => c.equip ? c.equip.tube : null, n: 0 }, { t: 'Khí m³/h', f: c => c.equip ? c.equip.air : null, n: 0 }, { t: 'kW', f: c => c.equip ? c.equip.kw : null, n: 1 },
    ], r.culturePonds.filter(c => !c.error), { onRow: c => app.select({ type: 'culture', name: c.name }) })),
    card('Bảng tổng hợp thiết bị', table([{ t: 'Loại', f: g => C.equipTypeLabel(g.kind) }, { t: 'Model', k: 'model' }, { t: 'Mô tả', k: 'label' }, { t: 'SL', k: 'qty', n: 0 }, { t: 'kW/cái', k: 'kw', n: 1 }, { t: 'kW tổng', f: g => g.kind === 'PHAT' ? null : (g.kw || 0) * g.qty, n: 1 }], sc.groups),
      kv([['Tổng công suất (không tính máy phát)', fmt(sc.kwTotal, 1) + ' kW'], ['Máy phát tối thiểu (kVA = kW·0,8/0,8)', sc.gen.item ? `${fmt(sc.gen.need, 0)} kVA → ${sc.gen.item[2]} ${sc.gen.item[3]} × ${sc.gen.count}` : '—'],
        ['Ống nano toàn farm', fmt(sc.tube, 0) + ' m'], ['Khí cần / khí cấp', h('span', null, `${fmt(sc.air, 0)} / ${fmt(sc.airSupply, 0)} m³/h `, badge(sc.airVerdict, sc.airVerdict === 'ĐẠT' ? 'ok' : 'bad'))]]),
      r.gens.length ? table([{ t: 'Máy phát', k: 'name' }, { t: 'kVA', k: 'kva', n: 0 }, { t: 'Tải chạy kW', k: 'run', n: 1 }, { t: 'ĐC lớn nhất kW', k: 'big', n: 1 }, { t: 'kVA cần khi khởi động', k: 'need', n: 0 }, { t: 'Kết luận', f: g => verdict(g.ok) }], r.gens, { compact: true }) : null),
    card('Catalogue thiết bị (' + cat.length + ' dòng)', h('p', { class: 'muted' }, 'Bổ sung thiết bị hãng khác bằng CSV dấu chấm phẩy: mã;loại;hãng;model;kW;công suất;đơn vị;công suất 2;đơn vị 2;kích thước;ghi chú;nguồn. Cùng mã sẽ thay thế dòng có sẵn.'),
      h('div', { class: 'row' }, btn('Nạp CSV catalogue', importCsv), btn('Tải catalogue CSV', () => download('catalogue-thiet-bi.csv', '﻿' + catalogCsv(cat), 'text/csv')), s.catalogExtra.length ? btn(`Bỏ ${s.catalogExtra.length} dòng đã nạp`, () => app.mutate(() => { s.catalogExtra = []; })) : null),
      h('details', null, h('summary', null, 'Xem catalogue'), table([{ t: 'Mã', f: x => x[0] }, { t: 'Loại', f: x => x[1] }, { t: 'Hãng', f: x => x[2] }, { t: 'Model', f: x => x[3] }, { t: 'kW', f: x => x[4], n: 1 }, { t: 'Công suất', f: x => x[5] != null ? `${x[5]} ${x[6]}` : '' }, { t: 'Nguồn', f: x => x[11] }], cat, { compact: true }))),
  ];
}

// ============ 6. TUYẾN & RÃNH ============
function network(app) {
  const s = app.state, r = app.result;
  const selL = app.sel && app.sel.type === 'line' ? s.lines.find(l => l.name === app.sel.name) : null;
  const selD = app.sel && app.sel.type === 'ditch' ? s.ditches.find(d => d.name === app.sel.name) : null;
  const resL = selL ? r.lines.find(l => l.name === selL.name) : null, resD = selD ? r.ditches.find(d => d.name === selD.name) : null;
  const nodes = [['', '—'], ['NGUON', 'Nguồn nước'], ['XA', 'Cửa xả'], ...r.ponds.map(p => [p.name, p.name]), ...s.gas.map(g => [g.name, g.name]), ...s.equipment.map(e => [e.name, e.name])];
  const filt = app._netFilter || (app._netFilter = { net: '' });
  const rows = r.lines.filter(l => !filt.net || l.net === filt.net);
  return [
    head('Mạng tuyến & rãnh', 'Cấp nước áp lực, tự chảy, thải, xả, khí, điện 3 pha — kiểm tra cao độ, độ dốc, vận tốc, sụt áp (TAOFARM GD4, 8.4, 9.0).',
      btn('⚙ Tự nối mạng', () => app.auto('network'), 'primary'), btn('Vẽ tuyến', () => app.canvas.setTool('line')), btn('Vẽ rãnh', () => app.canvas.setTool('ditch'))),
    card(`Tuyến (${s.lines.length})`, h('div', { class: 'row' }, 'Lọc: ', selectInput(filt, 'net', [['', 'Tất cả'], ...C.NETS.map(n => [n.code, n.label])], (o, k, v) => { o[k] = v; app.render(); })),
      table([
        { t: 'Tên', k: 'name' }, { t: 'Loại', f: l => h('span', { class: 'net', style: { borderColor: C.net(l.net).color, color: C.net(l.net).color } }, NET_SHORT[l.net] || l.net) }, { t: 'Từ → đến', f: l => `${l.from || '?'} → ${l.to || '?'}` }, { t: 'Cỡ', f: l => l.sizeLabel.replace('uPVC ', '').replace('Cống BTCT ', 'BT ') },
        { t: 'L m', k: 'length', n: 1 }, { t: 'Q / P', f: l => l.q ? `${fmt(l.q, l.net === 'DIEN' ? 1 : 0)} ${l.net === 'DIEN' ? 'kW' : 'm³/h'}` : '—' },
        { t: 'Kiểm tra', f: l => l.errors ? badge(l.errors + ' lỗi', 'bad') : l.checks.some(c => c.sev === 'CẢNH BÁO') ? badge('cảnh báo', 'warn') : badge('đạt', 'ok') },
      ], rows, { onRow: l => app.select({ type: 'line', name: l.name }, { keepCanvas: true }), selected: l => selL && l.name === selL.name })),
    selL ? [
      h('div', { class: 'selhead' }, h('h3', null, 'Tuyến ', selL.name), h('div', { class: 'row' }, btn('Xóa', () => app.deleteSelected(), 'danger'))),
      grp('Thông số', T(app, selL, 'name', 'Tên'), S(app, selL, 'net', 'Loại tuyến', C.NETS.map(n => [n.code, n.label])), S(app, selL, 'from', 'Điểm đầu', nodes), S(app, selL, 'to', 'Điểm cuối', nodes),
        S(app, selL, 'size', 'Cỡ ống / cáp', C.sizesOf(C.net(selL.net).group).map(z => [z.id, z.label])),
        N(app, selL, 'q', selL.net === 'DIEN' ? 'Công suất tải' : selL.net === 'KHI' ? 'Lưu lượng khí' : 'Lưu lượng', selL.net === 'DIEN' ? 'kW' : 'm³/h'),
        C.net(selL.net).gravity ? [N(app, selL, 'slope', 'Độ dốc', '%'), S(app, selL, 'zmode', 'Cách lấy Z đầu', [[0, 'Nhập Z đầu'], [1, 'Đáy ao đầu + h'], [2, 'Mực nước ao đầu − h']], { number: true }),
          Number(selL.zmode) === 0 ? N(app, selL, 'z', 'Z đáy ống đầu', 'mm') : N(app, selL, 'h', 'h', 'mm')] : null),
      resL ? card('Kết quả kiểm tra', kv([['Chiều dài', fmt(resL.length, 2) + ' m'], C.net(selL.net).gravity ? ['Z đầu → Z cuối', `${fm(resL.zs, 3)} → ${fm(resL.ze, 3)} m`] : null]),
        h('ul', { class: 'checks' }, resL.checks.map(c => h('li', null, sev(c.sev), ' ', c.msg)))) : null,
    ] : null,
    card(`Rãnh / mương (${s.ditches.length})`, table([
      { t: 'Tên', k: 'name' }, { t: 'Loại', f: d => (C.DITCH_TYPES.find(t => t.code === d.kind) || {}).label || '' }, { t: 'L m', f: d => d.length / 1000, n: 1 }, { t: 'b×h', f: d => d.error ? badge('LỖI', 'bad') : `${d.b}×${d.h}` },
      { t: 'Q max m³/h', k: 'qmax', n: 0 }, { t: 'Đào m³', k: 'vcut', n: 1 }, { t: 'Đạt', f: d => verdict(d.ok) },
    ], r.ditches.map(d => ({ ...d, length: d.length || 0 })), { onRow: d => app.select({ type: 'ditch', name: d.name }, { keepCanvas: true }), selected: d => selD && d.name === selD.name })),
    selD ? [
      h('div', { class: 'selhead' }, h('h3', null, 'Rãnh ', selD.name), h('div', { class: 'row' }, btn('Xóa', () => app.deleteSelected(), 'danger'))),
      resD && resD.error ? err(resD.error) : null,
      grp('Mặt cắt hình thang', T(app, selD, 'name', 'Tên'), S(app, selD, 'kind', 'Loại', C.DITCH_TYPES.map(t => [t.code, t.label])), N(app, selD, 'b', 'Bề rộng đáy b', 'mm'), N(app, selD, 'h', 'Sâu đầu rãnh h', 'mm'),
        N(app, selD, 'm', 'Mái 1:m', ''), N(app, selD, 'fb', 'Độ cao an toàn', 'mm'), N(app, selD, 'i', 'Độ dốc', '%'), S(app, selD, 'lining', 'Gia cố', C.LININGS.map((l, i) => [i, `${l[0]} (n=${l[1]})`]), { number: true }),
        N(app, selD, 'ground', 'Z mặt đất', 'mm'), S(app, selD, 'dir', 'Chiều chảy', [[0, 'Theo chiều vẽ'], [1, 'Ngược chiều vẽ']], { number: true }), N(app, selD, 'q', 'Q thiết kế', 'm³/h')),
      resD && !resD.error ? card('Kết quả rãnh', kv([['Chiều dài', fmt(resD.length / 1000, 1) + ' m'], ['Z đáy đầu → cuối', `${fm(resD.zs, 3)} → ${fm(resD.ze, 3)} m`], ['Bề rộng mặt đầu → cuối', `${fmt(resD.topS / 1000, 2)} → ${fmt(resD.topE / 1000, 2)} m`],
        ['Q max (Manning, trừ độ cao an toàn)', fmt(resD.qmax, 0) + ' m³/h'], ['Vận tốc', fmt(resD.v, 2) + ' m/s'], ['Đào đất', fmt(resD.vcut, 1) + ' m³'], ['Diện tích gia cố', fmt(resD.liningArea, 1) + ' m²'], ['Kết luận', verdict(resD.ok)]])) : null,
    ] : null,
  ];
}

// ============ 7. TÍNH TOÁN ============
function calc(app) {
  const s = app.state, r = app.result, ru = s.rules;
  if (typeof r.project === 'string') return [head('Tính toán farm'), err('Dữ liệu dự án chưa hợp lệ: ' + r.project)];
  const groups = [...new Set(C.CALC_FIELDS.map(f => f[5]))];
  const w = r.water, e = r.energy, ws = r.waste, ea = r.earth, po = r.pumpOp;
  return [
    head('Tính toán farm', 'Cân bằng nước, oxy, điện năng, bơm, chất thải, đào đắp (TAOFARM GD5) và kiểm tra 9.0.'),
    h('div', { class: 'cols' },
      h('div', null,
        card('1. Cân bằng nước', table([{ t: 'Hạng mục', k: 'label' }, { t: 'Giá trị', k: 'value' }, { t: '', f: i => i.ok == null ? '' : verdict(i.ok) }], w.items, { compact: true })),
        card('2. Oxy theo ao', table([{ t: 'Ao', k: 'name' }, { t: 'Sinh khối kg', k: 'biomass', n: 0 }, { t: 'Nhu cầu', k: 'demand', n: 2 }, { t: 'Cần (×an toàn)', k: 'need', n: 2 }, { t: 'Quạt', k: 'sFan', n: 2 }, { t: 'Nano', k: 'sAir', n: 2 }, { t: 'Tổng cấp', k: 'total', n: 2 }, { t: '', f: x => verdict(x.ok) }], r.o2rows, { compact: true }), h('p', { class: 'muted small' }, 'Đơn vị kg O₂/h. Nhu cầu = sinh khối × thức ăn % × O₂/kg thức ăn / 24.')),
        card('3. Điện năng', kv([['Công suất lắp đặt', fmt(e.kw, 1) + ' kW'], ['Điện năng / ngày', fmt(e.day, 0) + ' kWh'], ['Điện năng / vụ (' + e.days + ' ngày)', fmt(e.kwh, 0) + ' kWh'], ['Chi phí điện / vụ', fmt(e.cost, 0) + ' đ'], ['Điện năng / năm', fmt(e.year, 0) + ' kWh'], ['Sản lượng / vụ', fmt(e.prod, 0) + ' kg'], ['kWh / kg tôm', fmt(e.kwhPerKg, 2)], ['Chi phí điện / kg tôm', fmt(e.costPerKg, 0) + ' đ']])),
        card('4. Bơm cấp theo tuyến', table([{ t: 'Tuyến', k: 'name' }, { t: 'Cỡ', k: 'sizeLabel' }, { t: 'L m', k: 'length', n: 0 }, { t: 'Q m³/h', k: 'q', n: 0 }, { t: 'H tĩnh m', k: 'hs', n: 2 }, { t: 'Tổn thất m', k: 'hf', n: 2 }, { t: 'H m', k: 'h', n: 2 }, { t: 'kW', k: 'kw', n: 2 }, { t: 'Bơm đề nghị', f: p => p.error || (p.pick ? p.pick[0] : 'không có') }], r.pumps, { compact: true }),
          po ? kv([['Trạm', `${po.station} — ${po.model}`], ['Điểm làm việc', `Q = ${fmt(po.q, 0)} m³/h, H = ${fmt(po.h, 2)} m`], ['Cột áp đóng van', fmt(po.hs, 2) + ' m → ống PN' + po.pn], ['NPSH có / cần', h('span', null, `${fmt(po.npsha, 2)} / ${fmt(po.npshr, 2)} m `, verdict(po.npshOk))]]) : null),
      ),
      h('div', null,
        card('5. Chất thải / bùn mỗi vụ', kv([['Sản lượng', fmt(ws.prod, 0) + ' kg'], ['Thức ăn (FCR)', fmt(ws.feed, 0) + ' kg'], ['Bùn khô', fmt(ws.dry, 0) + ' kg'], ['Bùn ướt (~2% chất khô)', fmt(ws.wet, 1) + ' m³'], ['Nitơ thải', fmt(ws.nitrogen, 0) + ' kg'], ['Ao lắng bùn', ws.vBun ? h('span', null, `${fmt(ws.vBun, 0)} m³ = ${fmt(ws.cyclesStored, 1)} vụ `, verdict(ws.ok)) : 'chưa có']])),
        card('6. Đào đắp', kv([['Đào', fmt(ea.cut, 0) + ' m³'], ['Đắp', fmt(ea.fill, 0) + ' m³'], ['Đất cần (× đầm nén ' + ru.compact + ')', fmt(ea.need, 0) + ' m³'], ['Cân bằng', h('b', null, ea.balance >= 0 ? `dư ${fmt(ea.balance, 0)} m³` : `thiếu ${fmt(-ea.balance, 0)} m³ (mua thêm đất)`)]]),
          table([{ t: 'Ao', k: 'name' }, { t: 'Đào m³', k: 'cut', n: 1 }, { t: 'Đắp m³', k: 'fill', n: 1 }], r.ponds, { compact: true })),
        card('7. Phụ tải & cáp (9.0)', table([{ t: 'Tuyến', k: 'name' }, { t: '→', k: 'to' }, { t: 'kW', k: 'kw', n: 1 }, { t: 'Ib A', k: 'ib', n: 1 }, { t: 'CB A', k: 'In', n: 0 }, { t: 'Cáp', k: 'cable' }, { t: 'Iz·k', k: 'izk', n: 0 }, { t: 'dU %', k: 'du', n: 2 }, { t: 'Bảo vệ', k: 'device' }, { t: '', f: f => verdict(f.ok) }], r.feeders, { compact: true })),
        card('8. Rãnh chôn ống / cáp', table([{ t: 'Mạng', f: ([k]) => C.net(k).label }, { t: 'L m', f: ([, t]) => t.length, n: 0 }, { t: 'Đào m³', f: ([, t]) => t.cut, n: 1 }, { t: 'Cát m³', f: ([, t]) => t.sand, n: 1 }, { t: 'Lấp m³', f: ([, t]) => t.backfill, n: 1 }, { t: 'Co / tê', f: ([, t]) => `${t.fittings.elbow} / ${t.fittings.tee}` }], Object.entries(r.trench), { compact: true })),
        card('Hệ số tính toán', h('details', null, h('summary', null, 'Sửa hệ số (' + C.CALC_FIELDS.length + ')'),
          groups.map(g => grp(g, C.CALC_FIELDS.filter(f => f[5] === g).map(f => field(f[4], numInput(ru, f[0], (o, k, v) => { if (v < f[2] || v > f[3]) return toast(`${f[4]}: ngoài khoảng ${f[2]} .. ${f[3]}`, 'bad'); app.commit(o, k, v); }), `Mặc định ${f[1]}; khoảng ${f[2]} .. ${f[3]}`)))),
          btn('Khôi phục mặc định', () => app.mutate(() => { s.rules = C.calcDefaults(); }, 'Đã khôi phục hệ số mặc định')))),
        card('Thủy lực ống siphon (chung)', grp('Giả thiết', N(app, s.hydro, 'hours', 'Thời gian tháo cạn', 'h'), N(app, s.hydro, 'factor', 'Hệ số k', ''), S(app, s.hydro, 'method', 'Phương pháp', [[0, 'Manning (chảy không áp)'], [1, 'Darcy-Weisbach (có áp)']], { number: true }),
          S(app, s.hydro, 'family', 'Họ ống', [[0, 'PVC-U'], [1, 'HDPE PE100']], { number: true }), N(app, s.hydro, 'pn', 'PN tối thiểu', 'bar'), N(app, s.hydro, 'rough', 'n Manning', ''), N(app, s.hydro, 'fill', 'y/D tối đa', ''), N(app, s.hydro, 'vmax', 'v tối đa', 'm/s'), N(app, s.hydro, 'head', 'Cột nước sẵn có (Darcy)', 'm'))),
      )),
  ];
}

// ============ 8. VẬT TƯ ============
function bom(app) {
  const s = app.state, r = app.result, B = s.bom, mode = app._bomMode || (app._bomMode = { v: 'sum' });
  const rows = mode.v === 'sum' ? r.bomSummary : r.bom;
  return [
    head('Bảng thống kê vật tư', 'Bạt, hố siphon, ống, hố ga, tuyến, thiết bị, rãnh — có hao hụt (TAOAOBOM + TAOAOHO).', btn('Xuất Excel', () => app.exportAs('xlsx'), 'primary'), btn('Xuất CSV', () => app.exportAs('csv'))),
    grp('Thiết lập vật tư', T(app, B, 'linerMaterial', 'Vật liệu bạt'), T(app, B, 'linerSpec', 'Quy cách bạt'), N(app, B, 'linerWaste', 'Hao hụt bạt', '%'), T(app, B, 'pipeMaterial', 'Vật liệu ống'), N(app, B, 'pipeWaste', 'Hao hụt ống', '%'),
      S(app, B, 'pitType', 'Hố siphon', [[0, 'Composite (đếm cái)'], [1, 'Bê tông (m³)']], { number: true }), N(app, B, 'pitWall', 'Dày thành hố BT', 'mm'), N(app, B, 'pitBase', 'Dày đáy hố BT', 'mm'), field('Tính bạt lót hố siphon', checkInput(B, 'pitLiner', app.commit)),
      T(app, B, 'gaMaterial', 'Vật liệu hố ga'), S(app, B, 'wallStructure', 'Kết cấu thành ao', Object.entries(C.WALL_STRUCTURES)), N(app, B, 'wallThickness', 'Dày kết cấu thành (0 = bỏ)', 'mm'),
      N(app, B, 'auxLinerAnchor', 'Neo bạt ao phụ trợ', 'mm'), N(app, B, 'auxWall', 'Dày tường ao phụ trợ BT', 'mm')),
    card('Bảng vật tư', h('div', { class: 'row' }, h('div', { class: 'seg' }, [['sum', 'Tổng hợp'], ['det', 'Chi tiết theo ao / hạng mục']].map(([k, t]) => h('button', { type: 'button', class: mode.v === k ? 'on' : '', onclick: () => { mode.v = k; app.render(); } }, t)))),
      table([{ t: 'STT', f: (x, i) => i + 1 }, { t: 'Hạng mục', k: 'item' }, { t: 'Vật liệu', k: 'material' }, { t: 'Quy cách', k: 'spec' }, { t: 'ĐV', k: 'unit' }, { t: 'KL tịnh', k: 'net', n: 2 }, { t: 'HH %', k: 'waste', n: 0 }, { t: 'KL đặt hàng', k: 'order', n: 2 }, { t: 'Nguồn', k: 'source' }, { t: 'Cơ sở tính', k: 'basis', cls: 'small' }], rows)),
  ];
}

// ============ 9. KIỂM TRA ============
function check(app) {
  const r = app.result, find = name => {
    const s = app.state;
    if (s.culture.some(p => p.name === name)) return { type: 'culture', name };
    if (s.aux.some(p => p.name === name)) return { type: 'aux', name };
    if (s.gas.some(p => p.name === name)) return { type: 'ga', name };
    if (s.lines.some(p => p.name === name)) return { type: 'line', name };
    if (s.ditches.some(p => p.name === name)) return { type: 'ditch', name };
    if (s.equipment.some(p => p.name === name)) return { type: 'eq', name };
    if ((s.buildings || []).some(p => p.name === name)) return { type: 'bld', name };
    return null;
  };
  const list = [...r.issues].sort((a, b) => (a.sev === 'LỖI' ? 0 : 1) - (b.sev === 'LỖI' ? 0 : 1));
  return [
    head('Kiểm tra thiết kế', 'Tổng hợp lỗi (phải sửa) và cảnh báo (nên xem xét) từ tất cả các bước (TFKIEMTRA).'),
    h('div', { class: 'kpis' }, h('div', { class: 'kpi ' + (r.counts.error ? 'bad' : 'ok') }, h('b', null, r.counts.error), h('span', null, 'Lỗi')), h('div', { class: 'kpi ' + (r.counts.warn ? 'warn' : 'ok') }, h('b', null, r.counts.warn), h('span', null, 'Cảnh báo')),
      h('div', { class: 'kpi' }, h('b', null, r.lines.filter(l => !l.errors).length + '/' + r.lines.length), h('span', null, 'Tuyến đạt')), h('div', { class: 'kpi' }, h('b', null, r.o2rows.filter(x => x.ok).length + '/' + r.o2rows.length), h('span', null, 'Ao đủ oxy'))),
    list.length ? card('Danh sách', table([{ t: 'Mức', f: i => sev(i.sev) }, { t: 'Đối tượng', k: 'where' }, { t: 'Nội dung', k: 'msg' }], list, { onRow: i => { const ref = find(i.where); if (ref) app.select(ref); else if (i.where === 'Dự án') app.go('project'); else if (i.where === 'Khu đất' || i.where === 'An toàn sinh học') app.go('site'); else if (i.where === 'Kế hoạch sản xuất') app.go('econ'); else app.go('calc'); } })) : note('✔ Thiết kế không có lỗi hay cảnh báo.', 'ok'),
    r.site && r.site.missing.length ? card(`Thông tin quan trọng còn thiếu (${r.site.missing.length})`, table([{ t: 'Thông tin', k: 'label' }, { t: 'Dùng để', k: 'why' }], r.site.missing, { compact: true, onRow: () => app.go('site') })) : null,
    r.site ? card('Điều kiện cơ sở nuôi / an toàn sinh học', table([{ t: 'Yêu cầu', k: 'label' }, { t: 'Kết quả', f: c => c.ok == null ? badge('chưa rõ') : verdict(c.ok) }, { t: 'Ghi chú', k: 'note' }], r.site.compliance, { compact: true })) : null,
    r.chains.length ? card('Trình tự cao độ mực nước', h('ul', { class: 'lines' }, r.chains.map(c => h('li', null, c.ok ? '✔ ' : '✘ ', c.text, c.ok ? '' : ' — đoạn này cần bơm')))) : null,
  ];
}

// ============ 10. HỒ SƠ ============
function report(app) {
  const r = app.result, s = app.state;
  const item = (icon, title, desc, kind, primary) => h('div', { class: 'exp' }, h('div', { class: 'exp-ic' }, icon), h('div', null, h('b', null, title), h('p', null, desc)), btn('Xuất', () => app.exportAs(kind), primary ? 'primary' : ''));
  return [
    head('Hồ sơ thiết kế', 'Xuất toàn bộ hồ sơ: thuyết minh tính toán (PDF), bản vẽ (DXF cho AutoCAD), bảng tính (Excel).'),
    r.counts.error ? note(`Thiết kế còn ${r.counts.error} lỗi — hồ sơ vẫn xuất được nhưng sẽ ghi rõ các lỗi trong phần Kiểm tra.`, 'warn') : null,
    h('div', { class: 'exports' },
      item('📄', 'Thuyết minh tính toán (PDF)', 'Bìa, mục lục, dự án, khu đất – địa hình – thủy văn – địa chất, ao nuôi, ao phụ trợ, hố ga, thiết bị, mạng tuyến, công trình phụ trợ, tính toán farm, kế hoạch sản xuất, vật tư, khái toán – hiệu quả, an toàn sinh học, vận hành – bảo trì, kiểm tra, thông tin còn thiếu, danh mục bản vẽ. Mở bản in rồi chọn "Lưu dạng PDF".', 'pdf', true),
      item('📐', 'Bản vẽ AutoCAD (DXF)', 'Bộ 7 tờ có khung tên: KT-01 tổng mặt bằng, KT-02 cấp nước, KT-03 thoát – thải, KT-04 điện – khí, KT-05 chi tiết ao nuôi, KT-06 ao phụ trợ – hố ga, KT-07 bảng thống kê. Lớp FARM_*, đơn vị mm.', 'dxf'),
      item('📊', 'Bảng tính Excel (XLSX)', 'Các sheet: Dự án, Khu đất, Ao nuôi, Ao phụ trợ, Hố ga, Thiết bị, Tuyến, Rãnh, Công trình, Tính toán, Kế hoạch SX, Vật tư, Khái toán, Hiệu quả, Kiểm tra.', 'xlsx'),
      item('🌐', 'Thuyết minh HTML', 'Bản thuyết minh dạng trang web để gửi email / lưu trữ.', 'html'),
      item('🧾', 'Vật tư CSV', 'Bảng vật tư tổng hợp dạng CSV (mở bằng Excel).', 'csv'),
      item('💾', 'Dữ liệu dự án (JSON)', 'Lưu toàn bộ dữ liệu để mở lại sau bằng Tệp → Mở dự án.', 'json'),
    ),
    card('Thống kê nhanh', kv([
      ['Ao nuôi', `${r.culturePonds.length} ao, S nước ${fmt(r.culturePonds.reduce((t, p) => t + (p.area || 0), 0), 0)} m², V ${fmt(r.culturePonds.reduce((t, p) => t + (p.volume || 0), 0), 0)} m³`],
      ['Ao phụ trợ', `${r.auxPonds.length} ao, V ${fmt(r.auxPonds.reduce((t, p) => t + (p.volume || 0), 0), 0)} m³`],
      ['Bạt lót', fmt(r.bomSummary.filter(b => b.item.startsWith('Bạt')).reduce((t, b) => t + b.order, 0), 0) + ' m² (đặt hàng)'],
      ['Tuyến', `${r.lines.length} tuyến, ${fmt(r.lines.reduce((t, l) => t + l.length, 0), 0)} m`],
      ['Công suất điện', fmt(r.schedule.kwTotal, 1) + ' kW'], r.capex ? ['Tổng đầu tư (khái toán)', fmt(r.capex.total / 1e9, 2) + ' tỷ đồng'] : null, r.finance && r.finance.payback ? ['Hoàn vốn', fmt(r.finance.payback, 1) + ' năm'] : null, ['Lỗi / cảnh báo', `${r.counts.error} / ${r.counts.warn}`],
    ])),
  ];
}
export { cultureDefaults, gaDefaults, ditchDefaults };
