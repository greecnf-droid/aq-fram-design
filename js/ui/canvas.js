// Khung vẽ tương tác: mặt bằng tổng thể (kéo thả, vẽ tuyến / rãnh, đặt ao / hố ga, đo) và bản vẽ chi tiết.
import { h, fmt } from './dom.js';
import * as C from '../core/catalog.js';
import { sitePlan, pondPlan, pondSection, auxSection, gaSection, bounds } from '../draw/scene.js';
import { sceneMarkup, fitView } from '../draw/svg.js';

const TOOLS = [
  ['select', 'Chọn / kéo', '⬚', 'V'], ['pan', 'Di chuyển khung nhìn', '✥', 'H'], ['line', 'Vẽ tuyến ống / cáp', '╱', 'L'],
  ['ditch', 'Vẽ rãnh / mương', '≋', 'R'], ['boundary', 'Vẽ ranh giới khu đất', '⬠', 'B'], ['pond', 'Đặt ao nuôi', '◯', 'P'], ['ga', 'Đặt hố ga', '▣', 'G'], ['measure', 'Đo khoảng cách', '↔', 'M'],
  ['assign', 'Gán tính năng', '⇥', 'I'],
];
const LAYER_TOGGLES = [['labels', 'Nhãn'], ['detail', 'Chi tiết ao'], ['equip', 'Thiết bị'], ['siphon', 'Ống siphon'], ['flare', 'Bạt loe'], ['site', 'Ranh giới'], ['levels', 'Điểm cao độ'], ['bld', 'Công trình'], ['ditch', 'Rãnh'], ...C.NETS.map(n => ['NET_' + n.code, n.label.split(' ')[0] === 'Cấp' && n.code === 'DIEN' ? 'Điện' : n.label])];

export class Canvas {
  constructor(app, host) {
    this.app = app; this.host = host;
    this.mode = 'plan'; this.tool = 'select'; this.net = 'CAP';
    this.layers = {}; this.view = null; this.draft = null; this.measure = null; this.drag = null;
    this.build();
  }
  build() {
    const tabs = h('div', { class: 'cv-tabs' }, [['plan', 'Mặt bằng tổng thể'], ['pond', 'Chi tiết ao nuôi'], ['aux', 'Mặt cắt ao phụ trợ'], ['ga', 'Mặt cắt hố ga']].map(([k, t]) =>
      h('button', { class: 'cv-tab', 'data-mode': k, onclick: () => this.setMode(k) }, t)));
    this.toolbar = h('div', { class: 'cv-tools' },
      TOOLS.map(([k, t, ic, key]) => h('button', { class: 'tool', 'data-tool': k, title: `${t} (${key})`, onclick: () => this.setTool(k) }, h('span', { class: 'ic' }, ic), h('span', { class: 'tl' }, t))),
      h('span', { class: 'sep' }),
      this.netSel = h('select', { title: 'Loại tuyến khi vẽ', onchange: e => { this.net = e.target.value; } }, C.NETS.map(n => h('option', { value: n.code }, n.label))),
      h('span', { class: 'sep' }),
      h('button', { class: 'tool', title: 'Phóng to', onclick: () => this.zoom(1.25) }, '+'),
      h('button', { class: 'tool', title: 'Thu nhỏ', onclick: () => this.zoom(0.8) }, '−'),
      h('button', { class: 'tool', title: 'Vừa khung (F)', onclick: () => this.fit() }, '⤢'),
      this.layerBtn = h('button', { class: 'tool', title: 'Lớp hiển thị', onclick: () => this.layerMenu.classList.toggle('open') }, '☰ Lớp'),
      this.layerMenu = h('div', { class: 'layer-menu' }, LAYER_TOGGLES.map(([k, t]) => h('label', null, h('input', { type: 'checkbox', checked: true, onchange: e => { this.layers[k] = e.target.checked; this.render(); } }), ' ', t))),
    );
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('class', 'cv-svg');
    this.hint = h('div', { class: 'cv-hint' });
    this.coord = h('div', { class: 'cv-coord' });
    this.scaleBar = h('div', { class: 'cv-scale' });
    this.stage = h('div', { class: 'cv-stage' }, this.svg, this.hint, this.coord, this.scaleBar);
    this.host.append(h('div', { class: 'cv-head' }, tabs), this.toolbar, this.stage);
    this.bind();
    new ResizeObserver(() => { if (!this.view || !this.userMoved) this.fit(); else this.render(); }).observe(this.stage);
    this.setTool('select');
  }
  setMode(m) { this.mode = m; this.view = null; this.draft = null; this.measure = null; this.fit(); this.syncUi(); }
  setTool(t) {
    if (t === 'assign') {
      const ref = this.app.sel;
      const source = ref?.type === 'culture' ? this.app.objectOf(ref) : null;
      if (!source) { this.app.pondPropertySource = null; toast('Chọn ao nguồn rồi bật công cụ Gán tính năng.', 'bad'); return; }
      this.app.pondPropertySource = source;
    } else {
      this.app.pondPropertySource = null;
    }
    if (this.mode !== 'plan' && !['select', 'pan', 'measure'].includes(t)) this.setMode('plan');
    this.tool = t; this.draft = null; this.measure = null; this.syncUi(); this.render();
  }
  syncUi() {
    for (const b of this.host.querySelectorAll('.cv-tab')) b.classList.toggle('on', b.dataset.mode === this.mode);
    for (const b of this.toolbar.querySelectorAll('[data-tool]')) b.classList.toggle('on', b.dataset.tool === this.tool);
    this.netSel.style.display = this.tool === 'line' ? '' : 'none';
    this.netSel.value = this.net;
    const H = {
      select: 'Nhấp để chọn đối tượng; kéo để di chuyển ao / hố ga / trạm. Lăn chuột để thu phóng, kéo nền để di chuyển.',
      pan: 'Kéo để di chuyển khung nhìn.',
      line: 'Nhấp các điểm của tuyến (nhấp vào ao / hố ga / trạm để nối). Nhấp đúp hoặc Enter để kết thúc, Esc để hủy.',
      ditch: 'Nhấp các điểm tim rãnh. Nhấp đúp hoặc Enter để kết thúc, Esc để hủy.',
      boundary: 'Nhấp lần lượt các mốc ranh giới khu đất (≥ 3 điểm). Nhấp đúp hoặc Enter để khép kín, Esc để hủy.',
      pond: 'Nhấp vào vị trí tâm ao nuôi mới (sao chép thông số ao đang chọn).',
      ga: 'Nhấp vào vị trí hố ga mới.', measure: 'Nhấp 2 điểm để đo khoảng cách.',
      assign: 'Chọn lần lượt các ao đích trên bản vẽ hoặc trong danh sách. Nhấn Esc để kết thúc.',
    };
    this.hint.textContent = this.mode === 'plan' ? H[this.tool] : 'Bản vẽ chi tiết của đối tượng đang chọn. Lăn chuột để thu phóng.';
  }
  items() {
    const r = this.app.result, s = this.app.state, sel = this.app.sel;
    if (this.mode === 'plan') return sitePlan(r, s, { layers: this.layers });
    if (this.mode === 'pond') {
      const c = r.culturePonds.find(p => sel && sel.type === 'culture' && p.name === sel.name) || r.culturePonds.find(p => !p.error);
      if (!c || c.error) return [{ layer: 'TEXT', t: 'text', c: [0, 0], text: c ? c.name + ': ' + c.error : 'Chưa có ao nuôi', h: 1500 }];
      const plan = pondPlan(c, r), sec = pondSection(c, 3), [, py0] = bounds(plan), [sx0, sy0, sx1, sy1] = bounds(sec);
      const dy = py0 - 6000 - sy1;
      return [...plan, ...sec.map(it => shift(it, 0, dy))];
    }
    if (this.mode === 'aux') {
      const a = r.auxPonds.find(p => sel && sel.type === 'aux' && p.name === sel.name) || r.auxPonds.find(p => !p.error);
      return a && !a.error ? auxSection(a, 3) : [{ layer: 'TEXT', t: 'text', c: [0, 0], text: 'Chưa có ao phụ trợ hợp lệ', h: 1500 }];
    }
    const g = r.gas.find(x => sel && sel.type === 'ga' && x.name === sel.name) || r.gas.find(x => !x.error);
    return g && !g.error ? gaSection(g, 1) : [{ layer: 'TEXT', t: 'text', c: [0, 0], text: 'Chưa có hố ga hợp lệ', h: 300 }];
  }
  fit() {
    const w = this.stage.clientWidth || 800, hh = this.stage.clientHeight || 600;
    this.view = fitView(this.items(), w, hh, 40); this.userMoved = false;
    this.render();
  }
  zoom(f, cx, cy) {
    if (!this.view) return;
    const w = this.stage.clientWidth, hh = this.stage.clientHeight;
    cx = cx ?? w / 2; cy = cy ?? hh / 2;
    const v = this.view, k = Math.min(5, Math.max(1e-5, v.k * f)), r = k / v.k;
    this.view = { k, ox: cx - (cx - v.ox) * r, oy: cy - (cy - v.oy) * r }; this.userMoved = true;
    this.render();
  }
  toModel(e) { const b = this.svg.getBoundingClientRect(), v = this.view; return [(e.clientX - b.left - v.ox) / v.k, (v.oy - (e.clientY - b.top)) / v.k]; }
  render() {
    if (!this.view) return;
    const items = this.items();
    let extra = '';
    const v = this.view, X = x => v.ox + x * v.k, Y = y => v.oy - y * v.k;
    if (this.mode === 'plan' && this.layers.grid !== false) extra += this.gridMarkup();
    if (this.draft && this.draft.pts.length) {
      const pts = [...this.draft.pts, this.cursor || this.draft.pts[this.draft.pts.length - 1]];
      const col = this.draft.kind === 'ditch' ? '#8e5a2b' : this.draft.kind === 'boundary' ? '#c0392b' : C.net(this.draft.net).color;
      extra += `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]) + ' ' + Y(p[1])).join('')}" fill="none" stroke="${col}" stroke-width="2.5" stroke-dasharray="6 4"/>`;
      for (const p of this.draft.pts) extra += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4" fill="${col}"/>`;
    }
    if (this.measure && this.measure.a) {
      const a = this.measure.a, b = this.measure.b || this.cursor || a, d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      extra += `<path d="M${X(a[0])} ${Y(a[1])}L${X(b[0])} ${Y(b[1])}" stroke="#d63031" stroke-width="2"/><text x="${(X(a[0]) + X(b[0])) / 2}" y="${(Y(a[1]) + Y(b[1])) / 2 - 10}" fill="#d63031" font-size="13" font-weight="600" text-anchor="middle">${fmt(d / 1000, 2)} m</text>`;
    }
    this.svg.innerHTML = extra + sceneMarkup(items, v, { selected: this.app.sel, minText: this.mode === 'plan' ? 7 : 5 });
    this.updateScale();
  }
  gridMarkup() {
    const v = this.view, w = this.stage.clientWidth, hh = this.stage.clientHeight;
    const target = 80 / v.k, pow = Math.pow(10, Math.floor(Math.log10(target)));
    const step = [1, 2, 5, 10].map(m => m * pow).find(s => s >= target) || pow * 10;
    const x0 = Math.floor(-v.ox / v.k / step) * step, x1 = (w - v.ox) / v.k, y0 = Math.floor((v.oy - hh) / v.k / step) * step, y1 = v.oy / v.k;
    let d = '';
    for (let x = x0; x <= x1; x += step) d += `M${(v.ox + x * v.k).toFixed(1)} 0V${hh}`;
    for (let y = y0; y <= y1; y += step) d += `M0 ${(v.oy - y * v.k).toFixed(1)}H${w}`;
    return `<path d="${d}" stroke="#e6edf2" stroke-width="1"/>`;
  }
  updateScale() {
    const v = this.view, target = 120 / v.k, pow = Math.pow(10, Math.floor(Math.log10(target)));
    const step = [1, 2, 5].map(m => m * pow).find(s => s >= target * 0.6) || pow * 10;
    this.scaleBar.innerHTML = `<span style="width:${(step * v.k).toFixed(0)}px"></span>${step >= 1000 ? fmt(step / 1000, step >= 10000 ? 0 : 1) + ' m' : fmt(step, 0) + ' mm'}`;
  }
  hitObject(p) {
    // tìm đối tượng có thể nối (ao, hố ga, trạm) chứa / gần điểm p
    const r = this.app.result, s = this.app.state, near = 2500;
    for (const e of s.equipment) if (Math.abs(p[0] - e.x) < 2500 + near && Math.abs(p[1] - e.y) < 2000 + near) return { type: 'eq', name: e.name, x: e.x, y: e.y };
    for (const g of s.gas) if (Math.hypot(p[0] - g.x, p[1] - g.y) < 1500 + near) return { type: 'ga', name: g.name, x: g.x, y: g.y };
    for (const c of r.culturePonds) if (Math.hypot(p[0] - c.x, p[1] - c.y) < (c.rimR || c.halfSize || 10000)) return { type: 'culture', name: c.name, x: c.x, y: c.y };
    for (const a of r.auxPonds) {
      const dx = p[0] - a.x, dy = p[1] - a.y;
      const round = a.data?.round || 0;
      const angle = round ? a.angle * Math.PI / 180 : 0;
      const c = Math.cos(angle), s = Math.sin(angle);
      const x = Math.abs(dx * c + dy * s), y = Math.abs(-dx * s + dy * c);
      const halfX = a.halfX || a.halfSize, halfY = a.halfY || a.halfSize;
      if (x >= halfX || y >= halfY) continue;
      if (round && Math.hypot(Math.max(0, x - halfX + round), Math.max(0, y - halfY + round)) > round) continue;
      return { type: 'aux', name: a.name, x: a.x, y: a.y };
    }
    return null;
  }
  bind() {
    const svg = this.svg;
    svg.addEventListener('wheel', e => { e.preventDefault(); const b = svg.getBoundingClientRect(); this.zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - b.left, e.clientY - b.top); }, { passive: false });
    svg.addEventListener('mousedown', e => {
      if (!this.view) return;
      const p = this.toModel(e), tgt = e.target.closest('[data-type]');
      if (e.button === 1 || this.tool === 'pan' || (this.tool === 'select' && !tgt) || e.button === 2) {
        this.drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, v: { ...this.view }, moved: false };
        if (this.tool === 'select' && !tgt && e.button === 0) this.drag.clear = true;
        return;
      }
      if (this.tool === 'select' && tgt) {
        const ref = { type: tgt.dataset.type, name: tgt.dataset.name };
        this.app.select(ref, { keepCanvas: true });
        const obj = this.mode === 'plan' ? this.app.objectOf(ref) : null;
        if (obj && ['culture', 'aux', 'ga', 'eq', 'bld'].includes(ref.type)) this.drag = { kind: 'move', ref, obj, start: p, ox: obj.x, oy: obj.y, moved: false };
        return;
      }
    });
    window.addEventListener('mousemove', e => {
      if (!this.view) return;
      const b = svg.getBoundingClientRect();
      const inside = e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
      if (inside || this.drag) { const p = this.toModel(e); this.coord.textContent = `X ${fmt(p[0] / 1000, 2)}  Y ${fmt(p[1] / 1000, 2)} m`; this.cursor = p; }
      if (!this.drag) { if ((this.draft || (this.measure && this.measure.a && !this.measure.b)) && inside) this.render(); return; }
      if (this.drag.kind === 'pan') {
        const dx = e.clientX - this.drag.sx, dy = e.clientY - this.drag.sy;
        if (Math.abs(dx) + Math.abs(dy) > 3) this.drag.moved = true;
        this.view = { ...this.drag.v, ox: this.drag.v.ox + dx, oy: this.drag.v.oy + dy }; this.userMoved = true; this.render();
      } else if (this.drag.kind === 'move') {
        const p = this.toModel(e), dx = p[0] - this.drag.start[0], dy = p[1] - this.drag.start[1];
        if (Math.abs(dx) + Math.abs(dy) > 2 / this.view.k) this.drag.moved = true;
        if (this.drag.moved) {
          const snap = e.altKey ? 1 : 500;
          this.drag.obj.x = Math.round((this.drag.ox + dx) / snap) * snap; this.drag.obj.y = Math.round((this.drag.oy + dy) / snap) * snap;
          this.app.preview();
        }
      }
    });
    window.addEventListener('mouseup', () => {
      const d = this.drag; this.drag = null;
      if (!d) return;
      if (d.kind === 'pan' && d.clear && !d.moved) this.app.select(null, { keepCanvas: true });
      if (d.kind === 'move' && d.moved) {
        const nx = d.obj.x, ny = d.obj.y; d.obj.x = d.ox; d.obj.y = d.oy;
        this.app.moveObject(d.ref, nx, ny);
      }
    });
    svg.addEventListener('contextmenu', e => e.preventDefault());
    svg.addEventListener('click', e => {
      if (!this.view || this.mode !== 'plan') return;
      const p = this.toModel(e), snap = 100, q = [Math.round(p[0] / snap) * snap, Math.round(p[1] / snap) * snap];
      if (this.tool === 'line' || this.tool === 'ditch' || this.tool === 'boundary') {
        if (!this.draft) this.draft = { kind: this.tool, net: this.net, pts: [], from: null, to: null };
        const hit = this.tool === 'line' ? this.hitObject(p) : null;
        if (hit && !this.draft.pts.length) { this.draft.from = hit.name; this.draft.pts.push([hit.x, hit.y]); }
        else if (hit && this.draft.pts.length) { this.draft.to = hit.name; this.draft.pts.push([hit.x, hit.y]); if (e.detail < 2) this.finishDraft(); }
        else this.draft.pts.push(q);
        this.render();
      } else if (this.tool === 'assign') {
        const target = e.target.closest('[data-type="culture"]');
        if (target) this.app.select({ type: 'culture', name: target.dataset.name }, { keepCanvas: true });
      } else if (this.tool === 'pond') { this.app.addPondAt(q); }
      else if (this.tool === 'ga') { this.app.addGaAt(q); }
      else if (this.tool === 'measure') {
        if (!this.measure || this.measure.b) this.measure = { a: p }; else this.measure.b = p;
        this.render();
      }
    });
    svg.addEventListener('dblclick', e => { if (this.draft) { e.preventDefault(); this.finishDraft(); } });
    window.addEventListener('keydown', e => {
      if (e.target.closest('input,textarea,select')) return;
      if (e.key === 'Escape') {
        this.layerMenu.classList.remove('open');
        if (this.tool === 'assign') this.setTool('select');
        else { this.draft = null; this.measure = null; this.render(); }
      }
      if (e.key === 'Enter' && this.draft) this.finishDraft();
      const t = TOOLS.find(x => x[3].toLowerCase() === e.key.toLowerCase());
      if (t && !e.ctrlKey && !e.metaKey) this.setTool(t[0]);
      if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey) this.fit();
      if (e.key === 'Delete' && this.app.sel) this.app.deleteSelected();
    });
  }
  finishDraft() {
    const d = this.draft; this.draft = null;
    if (!d) return;
    const pts = d.pts.filter((p, i) => !i || Math.hypot(p[0] - d.pts[i - 1][0], p[1] - d.pts[i - 1][1]) > 1);
    if (pts.length < 2) { this.render(); return; }
    if (d.kind === 'boundary') { if (pts.length < 3) { this.render(); return; } this.app.setBoundary(pts); }
    else if (d.kind === 'ditch') this.app.addDitch(pts); else this.app.addLine(d.net, pts, d.from, d.to);
  }
}
function shift(it, dx, dy) {
  const o = { ...it };
  if (it.pts) o.pts = it.pts.map(p => [p[0] + dx, p[1] + dy]);
  if (it.c) o.c = [it.c[0] + dx, it.c[1] + dy];
  return o;
}
export { shift };
