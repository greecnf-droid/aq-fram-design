// AQ FRAM DESIGN — thủy lực ống (TAOAO 9.1 mục 10: Manning / Darcy-Weisbach, catalogue Bình Minh; GD5 Hazen-Williams, bơm).
import { PIPE_CATALOG } from './pipes.js';
import { ofType } from './catalog.js';

export const G = 9.80665;
export const NU = 1.004e-6; // m2/s nước ~20°C

// Tiết diện ướt ống tròn chảy không đầy: fill = y/D
export function section(D, fill) {
  const theta = 2 * Math.acos(Math.max(-1, Math.min(1, 1 - 2 * fill)));
  const area = D * D / 8 * (theta - Math.sin(theta));
  const wetted = D * theta / 2;
  return { area, R: area / wetted, theta };
}
export function manning(D, fill, slope, n) { const s = section(D, fill); return s.area * Math.pow(s.R, 2 / 3) * Math.sqrt(slope) / n; }
export function normalFill(D, q, slope, n, max) {
  let lo = 1e-6, hi = max;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (manning(D, mid, slope, n) < q) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
// Hệ số ma sát Swamee-Jain; tầng f=64/Re; chuyển tiếp max(0.04, f)
export function friction(Re, rel) {
  if (Re <= 0) return 0;
  if (Re < 2000) return 64 / Re;
  const f = 0.25 / Math.pow(Math.log10(rel / 3.7 + 5.74 / Math.pow(Re, 0.9)), 2);
  return Re < 4000 ? Math.max(0.04, f) : f;
}
export function darcy(D, q, L, eps, K) {
  const v = q / (Math.PI * D * D / 4), Re = v * D / NU, f = friction(Re, eps / D);
  return { head: (f * L / D + K) * v * v / (2 * G), v, f, Re };
}

export const HYDRO_DEFAULTS = { flowmode: 0, hours: 12, manualq: 100, factor: 1.2, method: 0, family: 0, pn: 6, slope: 1, rough: 0.013, fill: 0.7, head: 1.5, span: 30, loss: 2, eps: 0.0015, vmax: 3 };

// Kiểm tra đầu vào, trả về chuỗi lỗi hoặc input đã chuẩn hóa (ao7:input)
export function hydroInput(values, volume) {
  const v = { ...HYDRO_DEFAULTS, ...values };
  if (!(v.factor >= 1 && v.factor <= 10 && v.pn > 0 && v.vmax > 0)) return 'Hệ số k ≥ 1; PN > 0; vmax > 0.';
  if (v.flowmode === 0 && !(volume > 0 && v.hours > 0)) return 'Thiếu thể tích / thời gian tháo. Nhập Q thiết kế.';
  if (v.flowmode === 1 && !(v.manualq > 0)) return 'Lưu lượng thiết kế phải > 0 m3/h.';
  if (v.method === 0 && !(v.slope > 0 && v.slope <= 20 && v.rough >= 0.008 && v.rough <= 0.1 && v.fill >= 0.1 && v.fill <= 0.8))
    return 'Manning: độ dốc 0..20%; n = 0.008..0.1; y/D = 0.1..0.8.';
  if (v.method === 1 && !(v.head > 0 && v.span > 0 && v.loss >= 0 && v.eps >= 0)) return 'Darcy: nhập cột áp H > 0, chiều dài L > 0 (m), K ≥ 0, ε ≥ 0 (mm).';
  const q = v.factor * (v.flowmode === 0 ? volume / v.hours : v.manualq) / 3600;
  return { ...v, q, volume, slopeF: v.slope / 100, epsM: v.eps / 1000 };
}
export const pipeId = p => (p[2] - 2 * p[3]);
export const pipeLabel = p => `${p[1]} OD${fmt(p[2])} x ${fmt(p[3])} | ID ${fmt(pipeId(p))} | PN${fmt(p[4])}`;
function fmt(x) { return Number.isInteger(x) ? String(x) : x.toFixed(1); }

export function evaluate(pipe, input) {
  const D = pipeId(pipe) / 1000, q = input.q;
  let capacity = null, fill = null, velocity, losses = null, ok;
  if (input.method === 0) {
    capacity = manning(D, input.fill, input.slopeF, input.rough);
    fill = normalFill(D, Math.min(q, capacity), input.slopeF, input.rough, input.fill);
    velocity = q / section(D, fill).area;
    ok = q <= capacity;
  } else {
    losses = darcy(D, q, input.span, input.epsM, input.loss);
    velocity = losses.v;
    ok = losses.head <= input.head;
  }
  return { pipe, id: D * 1000, capacity, fill, velocity, losses, q, ok: ok && pipe[4] >= input.pn && velocity <= input.vmax };
}
export function familyName(input) { return input.family === 0 ? 'PVC-U' : 'HDPE PE100'; }
export function recommend(input, catalog = PIPE_CATALOG) {
  const fam = familyName(input);
  for (const p of catalog) {
    if (p[1] !== fam || p[4] < input.pn) continue;
    const t = evaluate(p, input);
    if (t.ok) return t;
  }
  return null;
}
export function hydroReport(input, ev) {
  const L = [
    'CƠ SỞ TÍNH THỦY LỰC / HYDRAULIC DESIGN BASIS',
    `Q = k·V/(3600·t) hoặc k·Qnhập/3600 = ${input.q.toFixed(6)} m³/s = ${(input.q * 3600).toFixed(1)} m³/h`,
    `V = ${input.volume ? input.volume.toFixed(1) : 'N/A'} m³; t = ${input.hours} h; k = ${input.factor}`,
    'V = ∫max(Znước − Zđáy, 0)·dA — 144 hướng × 64 khoảng Simpson, gồm hố siphon.',
    'ID = (OD − 2·e)/1000 [m]. Khả năng dùng ĐƯỜNG KÍNH TRONG, bản vẽ dùng OD [mm].',
  ];
  if (input.method === 0) L.push('Manning SI: Qcap = (1/n)·A·R^(2/3)·√S; θ = 2·acos(1 − 2y/D); A = D²(θ − sinθ)/8; P = Dθ/2; R = A/P.',
    `n = ${input.rough}; y/D max = ${input.fill}; S = ${input.slopeF.toFixed(5)}. Dòng đều mặt thoáng.`);
  else L.push('Darcy-Weisbach SI: h = (f·L/D + K)·v²/(2g); v = 4Q/(πD²); g = 9.80665; Re = vD/ν, ν = 1.004e-6.',
    'Rối: f = 0.25/[log10(ε/3.7D + 5.74/Re^0.9)]²; tầng f = 64/Re.',
    `L = ${input.span} m; Hmin = ${input.head} m; K = ${input.loss}; ε = ${input.eps} mm. Ống đầy, đã mồi.`);
  if (ev) {
    const p = ev.pipe;
    L.push(`CHỌN: ${pipeLabel(p)}`, `Tiêu chuẩn: ${p[5]} — tham chiếu ${p[1] === 'HDPE PE100' ? 'ISO 4427-2:2019' : 'ISO 1452-2:2009'}`, `Nguồn: ${p[6]}`,
      `v = ${ev.velocity.toFixed(3)} m/s; vmax = ${input.vmax} m/s; PNmin = ${input.pn}`,
      input.method === 0 ? `Qcap = ${(ev.capacity * 3600).toFixed(1)} m³/h; y/D thực = ${ev.fill.toFixed(3)}` : `Tổn thất = ${ev.losses.head.toFixed(4)} m; f = ${ev.losses.f.toFixed(5)}`,
      ev.ok ? 'ĐẠT theo giả thiết nhập.' : 'KHÔNG ĐẠT tiêu chí lưu lượng / tổn thất / vận tốc / PN.',
      ev.velocity < 0.6 ? 'Vận tốc thấp (< 0.6 m/s): xem xét lắng cặn và yêu cầu súc rửa.' : 'Kiểm tra tổn thất cửa vào, cửa ra, rác trước khi áp dụng.');
  } else L.push('KHÔNG CÓ CỠ ỐNG ĐẠT. Điều chỉnh thiết kế hoặc chia lưu lượng.');
  return L;
}

// Hazen-Williams (m cột nước): 10.67 L Q^1.852 / (C^1.852 D^4.87)
export function hazenLoss(qM3h, lenM, innerMm, C) {
  if (qM3h <= 0 || innerMm <= 0) return 0;
  return 10.67 * lenM * Math.pow(qM3h / 3600, 1.852) / (Math.pow(C, 1.852) * Math.pow(innerMm / 1000, 4.87));
}
export const pumpKw = (qM3h, headM, eff) => 9.81 * (qM3h / 3600) * headM / eff;
export function pumpHeadOk(it, head) {
  return it[6] === 'm3/h' && typeof it[5] === 'number' && it[5] > 0 && it[8] === 'm' && typeof it[7] === 'number' && it[7] >= head && typeof it[4] === 'number' && it[4] > 0;
}
export function pumpPick(catalog, q, head) {
  let best = null;
  for (const it of ofType(catalog, 'BOM')) if (pumpHeadOk(it, head) && it[5] >= q && (!best || it[4] < best[4])) best = it;
  return best;
}
// Bơm: chọn nhiều máy nếu một máy không đủ (tf7:pick-pump)
export function pickPump(catalog, q, head) {
  const best = pumpPick(catalog, q, head);
  if (best) return { item: best, count: 1 };
  let big = null;
  for (const it of ofType(catalog, 'BOM')) if (pumpHeadOk(it, head) && (!big || it[5] > big[5])) big = it;
  return big ? { item: big, count: Math.ceil(q / big[5] - 1e-9) } : null;
}
// Điểm làm việc bơm: H = Hs − (Hs−Hr)(Q/Qr)²; hệ: H = Hstatic + h(Q/Qtk)² (tf21:pump-point)
export function pumpPoint(qr, hr, hShut, qDesign, staticH, lossDesign) {
  const hs = hShut * hr;
  if (hs <= staticH) return { q: 0, h: hs, hs, static: staticH };
  const q = qr * Math.sqrt((hs - staticH) / ((hs - hr) + lossDesign * (qr / qDesign) ** 2));
  return { q, h: staticH + lossDesign * (q / qDesign) ** 2, hs, static: staticH };
}
// NPSH có sẵn (m): 10.33 − chiều cao hút − 0.5 tổn thất hút − 0.43 áp hơi 30°C
export const npshAvail = (groundMm, srcWaterMm) => 10.33 - (groundMm + 200 - srcWaterMm) / 1000 - 0.5 - 0.43;
// Cấp áp lực ống PN theo 1.5 × H đóng van
export function pnFor(h) { const bar = 1.5 * h / 10.2; return [4, 6, 8, 10, 12.5, 16].find(x => x >= bar) || 16; }
