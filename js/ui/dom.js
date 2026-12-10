import { uiLanguage } from './lang.js';
// Tiện ích DOM nhỏ gọn cho giao diện AQ FRAM DESIGN (không dùng thư viện ngoài).
export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  add(el, kids);
  return el;
}
function add(el, kids) {
  for (const c of kids) {
    if (c == null || c === false) continue;
    if (Array.isArray(c)) add(el, c);
    else el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}
export const svgNS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs, ...kids) {
  const el = document.createElementNS(svgNS, tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Định dạng số kiểu Việt Nam: phân nhóm bằng dấu chấm, thập phân dấu phẩy
export function fmt(x, d = 2) {
  if (x == null || x === '' || !Number.isFinite(Number(x))) return '—';
  return Number(x).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
}
export const fm = (mm, d = 2) => fmt(mm / 1000, d); // mm → m
export const num = v => { const x = typeof v === 'string' ? Number(v.replace(',', '.')) : Number(v); return Number.isFinite(x) ? x : 0; };

// Ô nhập liên kết với đối tượng dữ liệu. onChange(key, value) do app cung cấp.
export function field(label, input, hint, unit) {
  return h('label', { class: 'fld' }, h('span', { class: 'fld-l' }, label, hint ? h('i', { class: 'hint', title: hint }, '?') : null), h('span', { class: 'fld-i' }, input, unit ? h('em', { class: 'unit' }, unit) : null));
}
export function numInput(obj, key, commit, opts = {}) {
  const el = h('input', { type: 'text', inputmode: 'decimal', value: obj[key] == null ? '' : String(obj[key]), placeholder: opts.placeholder || '', class: opts.cls || '' });
  el.addEventListener('change', () => {
    const t = el.value.trim();
    if (t === '' && opts.nullable) { commit(obj, key, null); return; }
    const v = Number(t.replace(',', '.'));
    if (!Number.isFinite(v)) { el.classList.add('bad'); el.title = 'Hãy nhập số'; return; }
    el.classList.remove('bad');
    commit(obj, key, v);
  });
  return el;
}
export function textInput(obj, key, commit, opts = {}) {
  const el = h(opts.area ? 'textarea' : 'input', { type: 'text', value: obj[key] ?? '', placeholder: opts.placeholder || '', rows: opts.rows || null });
  if (opts.area) el.value = obj[key] ?? '';
  el.addEventListener('change', () => commit(obj, key, el.value));
  return el;
}
export function selectInput(obj, key, options, commit, opts = {}) {
  const el = h('select', null, options.map(o => {
    const [v, t] = Array.isArray(o) ? o : [o, o];
    return h('option', { value: String(v), selected: String(obj[key]) === String(v) }, t);
  }));
  el.addEventListener('change', () => { const raw = el.value; commit(obj, key, opts.number ? Number(raw) : raw); });
  return el;
}
export function checkInput(obj, key, commit) {
  const el = h('input', { type: 'checkbox', checked: !!obj[key] });
  el.addEventListener('change', () => commit(obj, key, el.checked));
  return el;
}
export function btn(text, onclick, cls = '', title = '') { return h('button', { class: 'btn ' + cls, onclick, title: title || null, type: 'button' }, text); }

// Bảng dữ liệu: cols [{t: tiêu đề, k: khóa | f: (row)=>nội dung, n: số chữ số thập phân, cls}]
export function table(cols, rows, opts = {}) {
  const head = h('tr', null, cols.map(c => h('th', { class: c.num != null || c.n != null ? 'r' : '' }, c.t)));
  const body = rows.map((r, i) => {
    const tr = h('tr', { class: (opts.rowClass ? opts.rowClass(r, i) : '') + (opts.selected && opts.selected(r) ? ' sel' : '') },
      cols.map(c => {
        let v = c.f ? c.f(r, i) : r[c.k];
        if (c.n != null && (typeof v === 'number' || v == null)) v = fmt(v, c.n);
        return h('td', { class: (c.n != null ? 'r ' : '') + (c.cls || '') }, v instanceof Node ? v : v == null ? '' : String(v));
      }));
    if (opts.onRow) { tr.classList.add('click'); tr.addEventListener('click', () => opts.onRow(r, i)); }
    return tr;
  });
  const foot = opts.foot ? h('tfoot', null, h('tr', null, cols.map((c, i) => {
    const v = opts.foot[i]; return h('td', { class: c.n != null ? 'r' : '' }, typeof v === 'number' ? fmt(v, c.n ?? 2) : v ?? '');
  }))) : null;
  return h('div', { class: 'tbl-wrap' + (opts.compact ? ' compact' : '') }, h('table', { class: 'tbl' }, h('thead', null, head), h('tbody', null, body), foot));
}
export function card(title, ...kids) { return h('section', { class: 'card' }, title ? h('h3', null, title) : null, ...kids); }
export function badge(text, kind) { return h('span', { class: 'badge ' + (kind || '') }, text); }
export function verdict(ok) { return ok == null ? badge('—') : ok ? badge('ĐẠT', 'ok') : badge('KHÔNG ĐẠT', 'bad'); }
export function kv(pairs) { return h('dl', { class: 'kv' }, pairs.filter(Boolean).map(([k, v]) => [h('dt', null, k), h('dd', null, v instanceof Node ? v : String(v ?? '—'))])); }

export function download(name, data, mime = 'application/octet-stream') {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
export function toast(msg, kind = '') {
  let box = document.getElementById('toasts');
  if (!box) { box = h('div', { id: 'toasts' }); document.body.appendChild(box); }
  const t = h('div', { class: 'toast ' + kind }, msg);
  box.appendChild(t);
  setTimeout(() => t.classList.add('out'), 3200);
  setTimeout(() => t.remove(), 3800);
}
export function confirmBox(msg) { return window.confirm(uiLanguage.translate(msg)); }
export const slug = t => String(t || 'du-an').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\w-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').toLowerCase();
