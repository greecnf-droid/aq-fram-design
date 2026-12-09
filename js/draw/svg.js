// Vẽ cảnh (scene.js) ra SVG: dùng cho màn hình (tương tác) và cho hồ sơ in (SVG tĩnh).
import { LAYERS, bounds } from './scene.js';
import { esc } from '../ui/dom.js';

const DASH = { true: '7 5', center: '14 4 3 4', dot: '2 4' };

// view: {k: px/mm, ox, oy} — X = ox + x·k, Y = oy − y·k
export function fitView(items, w, h, pad = 30) {
  const [x0, y0, x1, y1] = bounds(items);
  const k = Math.min((w - 2 * pad) / Math.max(1, x1 - x0), (h - 2 * pad) / Math.max(1, y1 - y0));
  return { k, ox: w / 2 - (x0 + x1) / 2 * k, oy: h / 2 + (y0 + y1) / 2 * k };
}

export function sceneMarkup(items, view, opt = {}) {
  const X = x => (view.ox + x * view.k).toFixed(1), Y = y => (view.oy - y * view.k).toFixed(1);
  const sel = opt.selected, out = [];
  const isSel = it => sel && it.ref && it.ref.type === sel.type && it.ref.name === sel.name;
  for (const it of items) {
    const L = LAYERS[it.layer] || LAYERS.TEXT, color = it.color || L.color;
    const selected = isSel(it);
    const stroke = selected ? '#ff7a00' : color;
    const sw = (it.w || 1) * (selected ? 1.8 : 1) * (opt.lineScale || 1);
    const dash = it.dash ? `stroke-dasharray="${DASH[it.dash] || DASH.true}"` : '';
    const data = it.ref ? `data-type="${it.ref.type}" data-name="${esc(it.ref.name)}"` : '';
    if (it.t === 'poly') {
      const d = it.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]) + ' ' + Y(p[1])).join('') + (it.closed ? 'Z' : '');
      out.push(`<path d="${d}" fill="${it.closed && it.fill ? it.fill : 'none'}" stroke="${stroke}" stroke-width="${sw}" ${dash} ${data} vector-effect="non-scaling-stroke"/>`);
    } else if (it.t === 'circle') {
      out.push(`<circle cx="${X(it.c[0])}" cy="${Y(it.c[1])}" r="${Math.max(0.5, it.r * view.k).toFixed(1)}" fill="${it.fill || 'none'}" stroke="${stroke}" stroke-width="${sw}" ${dash} ${data}/>`);
    } else if (it.t === 'text') {
      let px = it.h * view.k * (opt.textScale || 1);
      const min = opt.minText ?? 6;
      if (px < min) { if (it.bold && px >= min * 0.3) px = min; else if (!opt.clampText) continue; else px = min; }
      px = Math.min(px, opt.maxText || 64);
      const anchor = it.align === 'left' ? 'start' : it.align === 'right' ? 'end' : 'middle';
      let a = it.rot ? -it.rot * 180 / Math.PI : 0;
      if (a > 90) a -= 180; if (a < -90) a += 180;
      const tf = a ? `transform="rotate(${a.toFixed(1)} ${X(it.c[0])} ${Y(it.c[1])})"` : '';
      out.push(`<text x="${X(it.c[0])}" y="${Y(it.c[1])}" font-size="${px.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle" fill="${selected ? '#ff7a00' : color}" ${it.bold ? 'font-weight="600"' : ''} ${tf} ${data} class="lbl">${esc(it.text)}</text>`);
    }
  }
  return out.join('');
}

// SVG tĩnh vừa khung (dùng trong hồ sơ in / PDF)
export function staticSvg(items, w = 1000, h = 640, opt = {}) {
  const view = fitView(items, w, h, opt.pad ?? 24);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" style="background:#fff;font-family:Segoe UI,Arial,sans-serif">${sceneMarkup(items, view, { minText: 4.5, clampText: false, ...opt })}</svg>`;
}
