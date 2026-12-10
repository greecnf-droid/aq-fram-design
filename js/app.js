// AQ FRAM DESIGN — ứng dụng chính: trạng thái, hoàn tác, tự lưu, điều hướng các bước, liên kết khung vẽ.
import { h, toast, download, slug, confirmBox } from './ui/dom.js';
import { uiLanguage } from './ui/lang.js';
import * as C from './core/catalog.js';
import { APP, newState, sampleState, computeAll, cultureDefaults, applyAuxPlan, autoStations, autoNetwork, adoptSiphonPipes, addCultureGrid, designAll, compareModes, pondCopyGroup, auxOptions, auxSelectionError, AUX_PRESET, autoGas, linkGaOutlets, autoBoundary, autoDrain, applyTerrain, autoBuild, balanceStages, centerInBoundary, TEMPLATES } from './core/project.js';
import { siteDefaults, footprints, footprintAreaOverlap } from './core/site.js';
import { offsetLine } from './draw/scene.js';
import { priceDefaults, econDefaults } from './core/economics.js';
import { gaDefaults, ditchDefaults } from './core/ditch.js';
import { Canvas } from './ui/canvas.js';
import { STEPS, renderStep } from './ui/views.js';
import { exportDxf } from './export/dxf.js';
import { exportXlsx } from './export/xlsx.js';
import { openReport, reportHtml } from './export/report.js';
import { bomCsv } from './export/files.js';

const KEY = 'aqfram.state.v1';
const POND_PROPERTIES = new Set(Object.keys(cultureDefaults()).filter(key => !['name', 'x', 'y', 'ga'].includes(key)));

class App {
  constructor() {
    this.undoStack = []; this.redoStack = []; this.sel = null; this.step = 'project';
    this.state = this.load() || sampleState();
    this.result = computeAll(this.state);
    this.buildShell();
    this.canvas = new Canvas(this, this.cvHost);
    this.render();
    window.addEventListener('keydown', e => {
      if (e.target.closest('input,textarea,select')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? this.redo() : this.undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); this.redo(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); this.saveFile(); }
    });
  }
  load() {
    try { const t = localStorage.getItem(KEY); if (!t) return null; const s = JSON.parse(t); return this.normalize(s); } catch { return null; }
  }
  normalize(s) {
    const base = newState();
    const out = { ...base, ...s, project: { ...base.project, ...s.project }, rules: { ...base.rules, ...s.rules }, bom: { ...base.bom, ...s.bom }, hydro: { ...base.hydro, ...s.hydro },
      site: { ...siteDefaults(), ...(s.site || {}) }, prices: { ...priceDefaults(), ...(s.prices || {}) }, econ: { ...econDefaults(), ...(s.econ || {}) } };
    for (const k of ['culture', 'aux', 'gas', 'equipment', 'lines', 'ditches', 'catalogExtra', 'buildings']) if (!Array.isArray(out[k])) out[k] = [];
    out.culture = out.culture.map(p => ({ ...cultureDefaults(p.name), ...p }));
    out.aux = out.aux.map(p => ({ ...p, round: p.round ?? 0 }));
    return out;
  }
  persist() { try { localStorage.setItem(KEY, JSON.stringify(this.state)); this.saved.textContent = 'Đã tự lưu ' + new Date().toLocaleTimeString('vi-VN'); } catch { this.saved.textContent = 'Không tự lưu được (bộ nhớ trình duyệt đầy)'; } }

  // ----- thay đổi dữ liệu -----
  snapshot() { this.undoStack.push(JSON.stringify(this.state)); if (this.undoStack.length > 80) this.undoStack.shift(); this.redoStack = []; }
  commit = (obj, key, value) => {
    if (obj[key] === value) return;
    const ponds = this.state.culture;
    const peers = obj.copyGroup && POND_PROPERTIES.has(key) && ponds.includes(obj)
      ? ponds.filter(p => p !== obj && p.copyGroup === obj.copyGroup && p[key] !== value)
      : [];
    const updatePeers = peers.length > 0 && confirmBox('Áp dụng thay đổi vừa sửa cho các ao còn lại trong nhóm sao chép hoặc lưới?');
    this.snapshot();
    const oldName = key === 'name' ? obj.name : null;
    obj[key] = value;
    if (updatePeers) for (const pond of peers) pond[key] = value;
    if (oldName && oldName !== value) this.rename(oldName, value);
    this.refresh();
  };
  mutate(fn, msg) {
    this.snapshot();
    let res;
    try { res = fn(); } catch (e) { this.undoStack.pop(); toast('Lỗi: ' + (e.message || e), 'bad'); return; }
    if (typeof res === 'string') { this.undoStack.pop(); toast(res, 'bad'); return; }
    this.refresh();
    if (msg) toast(msg, 'ok');
    return res;
  }
  refresh() { this.result = computeAll(this.state); this.persist(); this.render(); }
  preview() { this.result = computeAll(this.state); this.canvas.render(); }
  undo() { if (!this.undoStack.length) return toast('Không còn thao tác để hoàn tác'); this.redoStack.push(JSON.stringify(this.state)); this.state = JSON.parse(this.undoStack.pop()); this.refresh(); }
  redo() { if (!this.redoStack.length) return toast('Không còn thao tác để làm lại'); this.undoStack.push(JSON.stringify(this.state)); this.state = JSON.parse(this.redoStack.pop()); this.refresh(); }
  rename(from, to) {
    const s = this.state;
    for (const l of s.lines) { if (l.from === from) l.from = to; if (l.to === from) l.to = to; }
    for (const c of s.culture) if (c.ga === from) c.ga = to;
    for (const g of s.gas) { g.ponds = (g.ponds || []).map(p => p === from ? to : p); if (g.outlet === from) g.outlet = to; }
    if (this.sel && this.sel.name === from) this.sel = { ...this.sel, name: to };
  }

  // ----- chọn / đối tượng -----
  objectOf(ref) {
    if (!ref) return null;
    const s = this.state, list = { culture: s.culture, aux: s.aux, ga: s.gas, eq: s.equipment, line: s.lines, ditch: s.ditches, bld: s.buildings }[ref.type];
    return list ? list.find(o => o.name === ref.name) : null;
  }
  select(ref, opt = {}) {
    if (this.canvas.tool === 'assign') {
      const source = this.pondPropertySource;
      if (!this.state.culture.includes(source)) this.canvas.setTool('select');
      else if (ref?.type === 'culture') {
        const target = this.objectOf(ref);
        if (target && target !== source) {
          this.mutate(() => {
            for (const key of POND_PROPERTIES) target[key] = source[key];
          }, 'Đã gán thông số cho ao đích');
        }
        return;
      }
    }
    this.sel = ref;
    const stepOf = { culture: 'culture', aux: 'aux', ga: 'ga', eq: 'equipment', line: 'network', ditch: 'network', bld: 'build', site: 'site' };
    if (ref && stepOf[ref.type] && !['calc', 'bom', 'report', 'econ'].includes(this.step)) this.step = stepOf[ref.type];
    this.render(opt);
    if (ref) requestAnimationFrame(() => { const el = this.main.querySelector('.selhead'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  }
  go(step) { this.step = step; const v = STEPS.find(x => x.key === step); if (v.canvas && this.canvas.mode !== v.canvas) this.canvas.setMode(v.canvas); this.render(); this.main.scrollTop = 0; }
  moveObject(ref, x, y) {
    const o = this.objectOf(ref); if (!o) return;
    this.mutate(() => {
      const dx = x - o.x, dy = y - o.y;
      o.x = x; o.y = y;
      // tuyến nối vào đối tượng đi theo
      for (const l of this.state.lines) if (l.pts && l.pts.length >= 2) {
        if (l.from === o.name) { l.pts[0] = [l.pts[0][0] + dx, l.pts[0][1] + dy]; if (l.pts.length === 3) l.pts[1] = [l.pts[2][0], l.pts[0][1]]; }
        if (l.to === o.name) { const n = l.pts.length - 1; l.pts[n] = [l.pts[n][0] + dx, l.pts[n][1] + dy]; if (l.pts.length === 3) l.pts[1] = [l.pts[2][0], l.pts[0][1]]; }
      }
    });
  }
  nextName(list, prefix) { let n = 1; const names = new Set(list.map(o => o.name)); while (names.has(prefix + String(n).padStart(2, '0'))) n++; return prefix + String(n).padStart(2, '0'); }
  addPondAt(p) {
    const s = this.state, tpl = (this.sel && this.sel.type === 'culture' && this.objectOf(this.sel)) || s.culture[0] || cultureDefaults();
    const name = this.nextName([...s.culture, ...s.aux], C.rolePrefix(tpl.role || 'NUOI'));
    this.mutate(() => {
      const copy = { ...cultureDefaults(), ...JSON.parse(JSON.stringify(tpl)), name, x: p[0], y: p[1], ga: tpl.ga || '' };
      copy.copyGroup = pondCopyGroup(s, tpl);
      s.culture.push(copy);
    });
    if (this.canvas.tool === 'assign') this.canvas.setTool('select');
    this.select({ type: 'culture', name }, { keepCanvas: true });
  }
  addGaAt(p) {
    const s = this.state, name = this.nextName(s.gas, 'G');
    this.mutate(() => { s.gas.push({ ...gaDefaults(), name, x: p[0], y: p[1], ponds: [], outlet: '' }); });
    this.select({ type: 'ga', name }, { keepCanvas: true });
  }
  addLine(net, pts, from, to) {
    const s = this.state, n = C.net(net), name = this.nextName(s.lines, n.prefix);
    const size = { CAP: 'PVC114', TUCHAY: 'PVC200', THAI: 'PVC200', XA: 'PVC200', KHI: 'KPVC90', DIEN: 'CXVAUTO' }[net];
    this.mutate(() => { s.lines.push({ name, net, from: from || '', to: to || '', size, q: 0, slope: n.gravity ? 0.3 : 0, zmode: n.gravity && from ? 2 : 0, z: 0, h: n.gravity ? 300 : 0, pts }); });
    this.select({ type: 'line', name }, { keepCanvas: true });
    toast(`Đã vẽ tuyến ${name}. Nhập lưu lượng / tải ở bảng bên trái để kiểm tra.`, 'ok');
  }
  setMode(mode) {
    const label = { 0: 'Tự động', 1: 'Đầy đủ', 2: 'Tối giản' }[mode];
    if (!confirmBox(`Chuyển sang chế độ "${label}" và thiết kế lại ao phụ trợ, trạm, tuyến, công trình? Lựa chọn ao phụ trợ tự chọn (nếu có) sẽ trở về mặc định của chế độ. (Hoàn tác được bằng Ctrl+Z)`)) { this.render(); return; }
    this._cmp = null;
    const r = this.mutate(() => { this.state.project.mode = mode; this.state.project.auxRoles = null; return designAll(this.state); }, `Đã chuyển chế độ ${label} và thiết kế lại`);
    this.canvas.fit(); return r;
  }
  // Hộp thoại chọn ao phụ trợ trước khi thiết kế tự động
  askAux(kind = 'all') {
    const s = this.state, o = auxOptions(s);
    if (typeof o === 'string') { if (kind === 'all') return this.mutate(() => designAll(s)); return toast(o, 'bad'); }
    const L = C.PROJECT_LISTS, p = s.project, sel = new Set(o.rows.filter(x => x.checked).map(x => x.role));
    const merge = h('input', { type: 'checkbox', checked: o.merge });
    const LV = { need: ['Nên có', 'ok'], opt: ['Tùy chọn', ''], no: ['Không cần', 'warn'] };
    const boxes = {}, msg = h('div', { class: 'aux-msg' }), go = h('button', { class: 'btn primary', type: 'button' }, kind === 'all' ? 'Thiết kế tự động' : 'Áp dụng & thiết kế lại');
    const sync = () => {
      for (const [k, b] of Object.entries(boxes)) b.checked = sel.has(k);
      const e = auxSelectionError([...sel]);
      msg.className = 'aux-msg' + (e ? ' bad' : '');
      msg.textContent = e || `Chọn ${sel.size}/9 ao. ${merge.checked ? 'Thể tích ao bỏ được gộp vào ao còn lại (giữ đủ dự trữ, lưu thải).' : 'Không gộp thể tích: phần kiểm tra cân bằng nước có thể báo chưa đạt.'} Lắng bùn bỏ → dùng sân phơi bùn.`;
      go.disabled = !!e;
    };
    merge.addEventListener('change', sync);
    const preset = list => { sel.clear(); list.forEach(k => sel.add(k)); sync(); };
    const rows = o.rows.map(x => {
      const b = h('input', { type: 'checkbox' }); boxes[x.role] = b;
      b.addEventListener('change', () => { b.checked ? sel.add(x.role) : sel.delete(x.role); sync(); });
      return h('tr', { class: 'lv-' + x.level }, h('td', null, h('label', { class: 'aux-name' }, b, ' ', h('b', null, x.label))), h('td', { class: 'small' }, x.desc),
        h('td', null, h('span', { class: 'badge ' + LV[x.level][1] }, LV[x.level][0]), h('div', { class: 'small muted' }, x.why)), h('td', { class: 'r' }, Math.round(x.volume).toLocaleString('vi-VN')));
    });
    const close = () => { back.remove(); document.removeEventListener('keydown', esc, true); };
    const esc = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    go.addEventListener('click', () => {
      const roles = C.AUX_ORDER.filter(k => sel.has(k)), m = merge.checked; close();
      const r = this.mutate(() => { s.project.auxRoles = roles; s.project.auxMerge = m; return designAll(s); }, `Đã chọn ${roles.length} ao phụ trợ và thiết kế tự động`);
      this._cmp = null; this.canvas.fit(); return r;
    });
    const back = h('div', { class: 'modal-back', onclick: e => { if (e.target === back) close(); } },
      h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Chọn ao phụ trợ' },
        h('div', { class: 'modal-head' }, h('h2', null, 'Chọn ao phụ trợ'), h('button', { class: 'btn', type: 'button', onclick: close, title: 'Đóng (Esc)' }, '✕')),
        h('p', { class: 'muted' }, `Điều kiện dự án: nguồn nước ${L.source[p.source] || '—'}; nước thải: ${L.discharge[p.discharge] || '—'}; thay nước ${p.exchange} %/ngày; chế độ ${o.lean ? 'tối giản' : 'đầy đủ'}. Gợi ý dựa trên các điều kiện này — chọn theo yêu cầu và điều kiện thực tế.`),
        h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => preset(o.recommended) }, '★ Theo điều kiện (khuyến nghị)'), h('button', { class: 'btn', type: 'button', onclick: () => preset(AUX_PRESET.full) }, 'Đầy đủ 9 ao'), h('button', { class: 'btn', type: 'button', onclick: () => preset(AUX_PRESET.lean) }, 'Tối giản 3 ao')),
        h('div', { class: 'tbl-wrap' }, h('table', { class: 'tbl aux-pick' }, h('thead', null, h('tr', null, h('th', null, 'Ao'), h('th', null, 'Chức năng'), h('th', null, 'Gợi ý'), h('th', { class: 'r' }, 'V gợi ý m³'))), h('tbody', null, rows))),
        h('label', { class: 'aux-merge' }, merge, ' Gộp thể tích ao bị bỏ vào ao còn lại cùng chuỗi (khuyến nghị)'),
        msg, h('div', { class: 'modal-foot' }, h('button', { class: 'btn', type: 'button', onclick: close }, 'Hủy'), go)));
    document.body.appendChild(back); document.addEventListener('keydown', esc, true); sync(); go.focus();
  }
  compare() {
    try { const t0 = Date.now(); this._cmp = { rows: compareModes(this.state), at: new Date().toLocaleTimeString('vi-VN'), ms: Date.now() - t0 }; }
    catch (e) { toast('Lỗi so sánh: ' + (e.message || e), 'bad'); return; }
    this.render();
  }
  setBoundary(pts) {
    this.mutate(() => { this.state.site.boundary = pts.map(p => [Math.round(p[0]), Math.round(p[1])]); this.state.site.autoBoundary = false; }, `Đã vẽ ranh giới ${pts.length} mốc`);
    this.go('site');
  }
  loadTemplate(key) {
    const t = TEMPLATES.find(x => x.key === key); if (!t) return;
    if (!confirmBox(`Nạp mẫu "${t.label}"? Dự án hiện tại vẫn hoàn tác được bằng Ctrl+Z.`)) return;
    this.snapshot(); this.state = this.normalize(t.build()); this.sel = null; this.step = 'project'; this.refresh(); this.canvas.fit();
    toast('Đã nạp mẫu: ' + t.label, 'ok');
  }
  addDitch(pts) {
    const s = this.state, name = this.nextName(s.ditches, 'RC');
    this.mutate(() => { s.ditches.push({ ...ditchDefaults('CAP', s.project.ground), name, pts }); });
    this.select({ type: 'ditch', name }, { keepCanvas: true });
  }
  deleteSelected() {
    const ref = this.sel; if (!ref) return;
    const s = this.state, key = { culture: 'culture', aux: 'aux', ga: 'gas', eq: 'equipment', line: 'lines', ditch: 'ditches', bld: 'buildings' }[ref.type];
    if (!key || !confirmBox(`Xóa ${ref.name} khỏi dự án? (có thể hoàn tác bằng Ctrl+Z)`)) return;
    this.mutate(() => { s[key] = s[key].filter(o => o.name !== ref.name); });
    this.sel = null; this.render();
  }

  // ----- tệp -----
  newProject() { if (!confirmBox('Tạo dự án mới? Dự án hiện tại vẫn hoàn tác được bằng Ctrl+Z.')) return; this.snapshot(); this.state = newState(); this.sel = null; this.step = 'project'; this.refresh(); this.canvas.fit(); }
  loadSample() { if (!confirmBox('Nạp dự án mẫu (6 ao tròn D30)? Dự án hiện tại vẫn hoàn tác được.')) return; this.snapshot(); this.state = sampleState(); this.sel = null; this.refresh(); this.canvas.fit(); toast('Đã nạp dự án mẫu', 'ok'); }
  saveFile() { download(`${slug(this.state.project.name)}.aqfram.json`, JSON.stringify(this.state, null, 1), 'application/json'); toast('Đã lưu tệp dự án (.aqfram.json)', 'ok'); }
  openFile() {
    const inp = h('input', { type: 'file', accept: '.json,.aqfram' });
    inp.addEventListener('change', async () => {
      const f = inp.files[0]; if (!f) return;
      try { const s = JSON.parse(await f.text()); if (!s.project) throw new Error('Không phải tệp dự án AQ FRAM DESIGN'); this.snapshot(); this.state = this.normalize(s); this.sel = null; this.refresh(); this.canvas.fit(); toast('Đã mở ' + f.name, 'ok'); }
      catch (e) { toast('Không mở được tệp: ' + e.message, 'bad'); }
    });
    inp.click();
  }
  exportAs(kind) {
    const r = this.result, s = this.state, base = slug(s.project.name);
    try {
      if (kind === 'dxf') { download(base + '.dxf', exportDxf(r, s), 'application/dxf'); toast('Đã xuất bản vẽ DXF (mở bằng AutoCAD)', 'ok'); }
      if (kind === 'xlsx') { download(base + '.xlsx', exportXlsx(r, s), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); toast('Đã xuất bảng tính Excel', 'ok'); }
      if (kind === 'pdf') openReport(r, s);
      if (kind === 'html') { download(base + '-thuyet-minh.html', reportHtml(r, s), 'text/html'); toast('Đã xuất thuyết minh HTML', 'ok'); }
      if (kind === 'csv') { download(base + '-vat-tu.csv', bomCsv(r), 'text/csv'); toast('Đã xuất bảng vật tư CSV', 'ok'); }
      if (kind === 'json') this.saveFile();
    } catch (e) { console.error(e); toast('Xuất tệp lỗi: ' + e.message, 'bad'); }
  }
  // các thao tác tự động dùng ở nhiều bước
  auto(kind) {
    const s = this.state;
    if (kind === 'aux') return this.askAux('aux');
    if (kind === 'stations') return this.mutate(() => autoStations(s), 'Đã chọn trạm bơm / máy thổi / máy phát');
    if (kind === 'network') return this.mutate(() => autoNetwork(s), 'Đã tự nối mạng tuyến');
    if (kind === 'pipes') { let n = 0; this.mutate(() => { n = adoptSiphonPipes(s); }); return toast(n ? `Đã đổi ống siphon cho ${n} ao` : 'Tất cả ống siphon đã đạt', 'ok'); }
    if (kind === 'all') return this.askAux('all');
    if (kind === 'all-now') { const r = this.mutate(() => designAll(s), 'Đã thiết kế tự động: hố ga, ống siphon, ao phụ trợ, trạm, mạng tuyến, công trình, ranh giới, rãnh mưa'); this.canvas.fit(); return r; }
    if (kind === 'regas') return this.mutate(() => { const e = autoGas(s); if (e) return e; linkGaOutlets(s); adoptSiphonPipes(s); }, 'Đã bố trí lại hố ga theo cụm ao (nhấn "Tự nối mạng" để vẽ lại tuyến)');
    if (kind === 'boundary') { const r = this.mutate(() => autoBoundary(s), 'Đã tạo ranh giới bao quanh công trình'); this.canvas.fit(); return r; }
    if (kind === 'center') return this.mutate(() => centerInBoundary(s), 'Đã căn bố cục vào giữa ranh giới');
    if (kind === 'drain') return this.mutate(() => autoDrain(s), 'Đã tạo rãnh thoát nước mưa theo ranh giới');
    if (kind === 'terrain') return this.mutate(() => applyTerrain(s), 'Đã áp cao độ đất tự nhiên cho từng ao theo điểm khảo sát');
    if (kind === 'buildings') return this.mutate(() => autoBuild(s), 'Đã gợi ý và bố trí công trình phụ trợ');
    if (kind === 'balance') { let n = 0; this.mutate(() => { n = balanceStages(s); return typeof n === 'string' ? n : null; }); return toast(n ? `Đã thêm ${n} ao để cân đối giai đoạn — nhấn ⚙ Tự động để bố trí lại hố ga, tuyến` : 'Các giai đoạn đã cân đối', 'ok'); }
  }
  grid(tpl, rows, cols, gapX, gapY) {
    const s = this.state;
    if (!s.culture.includes(tpl)) return toast('Chọn một ao nuôi để làm gốc lưới.', 'bad');
    const base = [Number(tpl.x), Number(tpl.y)];
    if (!base.every(Number.isFinite)) return toast('Tọa độ gốc lưới không hợp lệ.', 'bad');
    const origin = this.result.culturePonds.find(pond => pond.src === tpl);
    if (!origin || origin.error) return toast(origin?.error || 'Chọn một ao nuôi để làm gốc lưới.', 'bad');

    const firstNew = s.culture.length;
    if (rows * cols > 1) {
      const added = this.mutate(() => {
        const error = addCultureGrid(s, tpl, rows, cols, gapX, base, gapY, true);
        return error || true;
      });
      if (!added) return;
      this.canvas.fit();
    }
    const members = new Set([tpl, ...s.culture.slice(firstNew)]);
    const grid = [], others = [];
    for (const footprint of footprints(this.result, s, true)) {
      (members.has(footprint.src) ? grid : others).push(footprint);
    }
    for (const ditch of s.ditches) {
      const halfWidth = (Number(ditch.b) + 2 * Number(ditch.m) * Number(ditch.h)) / 2;
      if (!ditch.pts || ditch.pts.length < 2 || !Number.isFinite(halfWidth) || halfWidth <= 0) continue;
      const left = offsetLine(ditch.pts, halfWidth), right = offsetLine(ditch.pts, -halfWidth);
      for (let i = 1; i < left.length; i++) {
        others.push({ name: ditch.name, pts: [left[i - 1], left[i], right[i], right[i - 1]] });
      }
    }
    const overlaps = new Set();
    for (let i = 0; i < grid.length; i++) {
      const pond = grid[i];
      for (const other of [...grid.slice(i + 1), ...others]) {
        if (footprintAreaOverlap(pond.pts, other.pts)) overlaps.add(`${pond.name} ↔ ${other.name}`);
      }
    }
    if (overlaps.size) {
      window.alert(`${uiLanguage.translate('Cảnh báo chồng lắp trong lưới ao')}\n${[...overlaps].join('\n')}`);
    }
    toast(`Lưới gồm ${members.size} ao, trong đó có ao gốc.`, 'ok');
  }

  // ----- giao diện -----
  buildShell() {
    const menu = (label, items) => {
      const m = h('div', { class: 'menu' }, h('button', { class: 'btn ghost', type: 'button', onclick: e => { e.stopPropagation(); for (const x of document.querySelectorAll('.menu.open')) if (x !== m) x.classList.remove('open'); m.classList.toggle('open'); } }, label),
        h('div', { class: 'menu-list' }, items.map(([t, f, sub]) => h('button', { type: 'button', onclick: () => { m.classList.remove('open'); f(); } }, h('b', null, t), sub ? h('small', null, sub) : null))));
      return m;
    };
    document.addEventListener('click', () => { for (const x of document.querySelectorAll('.menu.open')) x.classList.remove('open'); });
    this.title = h('span', { class: 'proj' });
    this.saved = h('span', { class: 'saved' });
    const header = h('header', { class: 'top' },
      h('div', { class: 'brand' }, h('span', { class: 'logo' }, h('svg', { html: '' })), h('div', null, h('b', null, APP.name), h('small', null, 'Thiết kế farm tôm ao tròn lót bạt · v' + APP.version))),
      this.title,
      h('div', { class: 'actions' },
        h('select', { class: 'btn ghost', 'aria-label': 'Ngôn ngữ', title: 'Ngôn ngữ', onchange: event => uiLanguage.select(event.currentTarget.value) },
          h('option', { value: 'vi', lang: 'vi', 'data-ui-language': true, selected: uiLanguage.current === 'vi' }, 'Tiếng Việt'),
          h('option', { value: 'en', lang: 'en', 'data-ui-language': true, selected: uiLanguage.current === 'en' }, 'English')),
        menu('Tệp ▾', [['Dự án mới', () => this.newProject()], ...TEMPLATES.map(t => ['Mẫu: ' + t.label, () => this.loadTemplate(t.key), t.sub]), ['Mở dự án…', () => this.openFile(), '.aqfram.json'], ['Lưu dự án', () => this.saveFile(), 'Ctrl+S'], ['Nạp dự án mẫu', () => this.loadSample(), '6 ao tròn D30, hố ga, ao phụ trợ']]),
        h('button', { class: 'btn ghost', type: 'button', title: 'Hoàn tác (Ctrl+Z)', onclick: () => this.undo() }, '↶'),
        h('button', { class: 'btn ghost', type: 'button', title: 'Làm lại (Ctrl+Y)', onclick: () => this.redo() }, '↷'),
        h('button', { class: 'btn ghost', type: 'button', title: 'Thiết kế tự động toàn bộ', onclick: () => this.auto('all') }, '⚙ Tự động'),
        menu('Xuất hồ sơ ▾', [['Thuyết minh PDF', () => this.exportAs('pdf'), 'Mở bản in → Lưu dạng PDF'], ['Bản vẽ AutoCAD (DXF)', () => this.exportAs('dxf'), 'Mặt bằng, mặt cắt, bảng'], ['Bảng tính Excel (XLSX)', () => this.exportAs('xlsx'), 'Toàn bộ bảng tính toán'], ['Thuyết minh HTML', () => this.exportAs('html')], ['Vật tư CSV', () => this.exportAs('csv')], ['Dữ liệu dự án (JSON)', () => this.exportAs('json')]]),
      ));
    header.querySelector('.logo').innerHTML = '<svg viewBox="0 0 32 32" width="30" height="30"><circle cx="16" cy="16" r="14" fill="#0e8fa8"/><circle cx="16" cy="16" r="9" fill="none" stroke="#fff" stroke-width="2"/><circle cx="16" cy="16" r="3" fill="#fff"/><path d="M16 16 L29 9" stroke="#ffd166" stroke-width="2.2"/></svg>';
    this.nav = h('nav', { class: 'steps' });
    this.main = h('main', { class: 'panel' });
    this.cvHost = h('div', { class: 'canvas' });
    this.issuesBox = h('div', { class: 'issues' });
    this.status = h('footer', { class: 'status' });
    this.work = h('div', { class: 'work' }, this.main, this.cvHost);
    document.body.append(header, h('div', { class: 'body' }, this.nav, this.work), this.status);
  }
  render(opt = {}) {
    const r = this.result, s = this.state;
    this.title.replaceChildren(s.project.name || h('span', { class: 'proj-untitled' }, '(chưa đặt tên)'));
    document.title = `${s.project.name} — ${APP.name}`;
    // điều hướng
    const cnt = this.countsByStep();
    this.nav.replaceChildren(...STEPS.map((st, i) => h('button', { class: 'step' + (st.key === this.step ? ' on' : ''), type: 'button', onclick: () => this.go(st.key) },
      h('span', { class: 'no' }, String(i + 1)), h('span', { class: 'st' }, h('b', null, st.title), h('small', null, st.sub)),
      cnt[st.key] ? h('span', { class: 'cnt ' + (cnt[st.key].e ? 'e' : 'w'), title: `${cnt[st.key].e} lỗi, ${cnt[st.key].w} cảnh báo` }, String(cnt[st.key].e || cnt[st.key].w)) : null)));
    // bảng nội dung bước
    const view = STEPS.find(x => x.key === this.step);
    this.work.classList.toggle('wide', !!view.wide);
    const scroll = this.main.scrollTop;
    this.main.replaceChildren(renderStep(this, this.step));
    this.main.scrollTop = scroll;
    // khung vẽ
    this.canvas.render();
    // thanh trạng thái
    const c = r.counts;
    this.status.replaceChildren(
      h('span', null, `${s.culture.length} ao nuôi · ${s.aux.length} ao phụ trợ · ${s.gas.length} hố ga · ${s.lines.length} tuyến · ${s.equipment.length} trạm`),
      h('button', { class: 'st-issues ' + (c.error ? 'e' : c.warn ? 'w' : 'ok'), type: 'button', onclick: () => this.go('check') }, c.error || c.warn ? `${c.error} lỗi · ${c.warn} cảnh báo` : '✔ Không có lỗi'),
      this.saved);
  }
  countsByStep() {
    const r = this.result, s = this.state, out = {};
    const where = new Map();
    for (const c of s.culture) where.set(c.name, 'culture');
    for (const a of s.aux) where.set(a.name, 'aux');
    for (const g of s.gas) where.set(g.name, 'ga');
    for (const e of s.equipment) where.set(e.name, 'equipment');
    for (const l of s.lines) where.set(l.name, 'network');
    for (const d of s.ditches) where.set(d.name, 'network');
    for (const b of s.buildings || []) where.set(b.name, 'build');
    where.set('Khu đất', 'site'); where.set('An toàn sinh học', 'site'); where.set('Kế hoạch sản xuất', 'econ');
    for (const i of r.issues) {
      const k = i.where === 'Dự án' ? 'project' : where.get(i.where) || 'calc';
      out[k] = out[k] || { e: 0, w: 0 };
      if (i.sev === 'LỖI') out[k].e++; else out[k].w++;
    }
    if (r.issues.length) out.check = { e: r.counts.error, w: r.counts.warn };
    return out;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.aq = new App();
  uiLanguage.start();
});
