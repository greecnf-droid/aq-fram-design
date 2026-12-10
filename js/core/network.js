// AQ FRAM DESIGN — mạng tuyến farm: cấp nước, tự chảy, thải, xả, khí, điện (GD4, 8.4, 9.0).
import { NETS, NET_RULES, CB_RATINGS, size as sizeOf, sizesOf, net as netOf } from './catalog.js';
import { ceil } from './equipment.js';

export const pathLength = pts => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
export const iMin = inner => Math.max(0.0005, 1 / inner);
export const pipeArea = inner => Math.PI * inner * inner / 4e6;
// Manning ống tròn chảy đầy (m3/h): Q = A R^(2/3) i^(1/2) / n, R = D/4
export const qFull = (inner, n, i) => 3600 / n * pipeArea(inner) * Math.pow(inner / 4000, 2 / 3) * Math.sqrt(i);
export const velocity = (q, inner) => q / 3600 / pipeArea(inner);
// Dòng 3 pha I = P/(√3 U cosφ); sụt áp % = √3 I (ρL/S) cosφ / U × 100
export const current = (kw, r = NET_RULES) => kw * 1000 / (Math.sqrt(3) * r.volt * r.cosphi);
export const vdrop = (amp, lenM, s, r = NET_RULES) => 100 * Math.sqrt(3) * amp * (r.rho * lenM / s) * r.cosphi / r.volt;
export const cbFor = ib => CB_RATINGS.find(x => x >= ib) || null;
// Cáp nhỏ nhất thỏa Iz ≥ 1.25 I và sụt áp ≤ 5% (GD4)
export function cablePick(kw, lenM, r = NET_RULES) {
  const amp = current(kw, r);
  return sizesOf('DIEN').find(it => it.s > 0 && it.iz >= r.cableMargin * amp && vdrop(amp, lenM, it.s, r) <= r.vdropMax) || null;
}
// Cáp theo CB: Ib ≤ In ≤ Iz·k và sụt áp (9.0)
export function cablePickCB(kw, lenM, kCable, r = NET_RULES) {
  const ib = current(kw, r), In = cbFor(ib);
  if (!In) return null;
  return sizesOf('DIEN').find(it => it.s > 0 && it.iz * kCable >= In && vdrop(ib, lenM, it.s, r) <= r.vdropMax) || null;
}
// Ống nhỏ nhất (mã bắt đầu bằng prefix) có vận tốc ≤ vmax
export const pickPipe = (group, prefix, q, vmax) => sizesOf(group).find(it => it.id.startsWith(prefix) && it.inner && velocity(q, it.inner) <= vmax) || null;
export const upsize = it => { const pre = it.id.replace(/[\d.]+$/, ''); const list = sizesOf(it.group).filter(x => x.id.replace(/[\d.]+$/, '') === pre); const i = list.indexOf(it); return list[i + 1] || null; };
export const zEnd = (zs, len, slope) => zs - len * slope / 100;
export function zStart(mode, z, h, src) {
  if (mode === 0) return z;
  if (!src) return 'Điểm đầu tuyến không nằm trong ao nào: không lấy được Z theo ao.';
  return mode === 1 ? src.bottom + h : src.water - h;
}
const m = mm => (mm / 1000).toFixed(2);

// Kiểm tra một tuyến (tf4:check) → [{sev:'LỖI'|'CẢNH BÁO'|'OK', msg}]
export function checkLine(netCode, it, len, zs, ze, slope, q, src, dst, project, r = NET_RULES) {
  const out = [], add = (sev, msg) => out.push({ sev, msg });
  const nt = netOf(netCode);
  if (!nt || !it) { add('LỖI', 'Loại tuyến hoặc cỡ ống/cáp không hợp lệ.'); return out; }
  if (nt.gravity) {
    const i = slope / 100, im = iMin(it.inner);
    if (i < im) add('CẢNH BÁO', `Dốc i=${slope.toFixed(2)}% < i min ${(100 * im).toFixed(2)}% (quy tắc 1/D): dễ lắng cặn`);
    else add('OK', `Dốc i=${slope.toFixed(2)}% ≥ i min ${(100 * im).toFixed(2)}%`);
    if (src) {
      if (zs > src.water) add('LỖI', `Z đầu ${m(zs)} cao hơn mực nước ao ${src.name} (${m(src.water)}): nước không vào ống`);
      if (netCode === 'THAI' && zs > src.bottom + r.drainTol) add('CẢNH BÁO', `Z đầu cao hơn đáy ao ${src.name} (${m(src.bottom)}) > 0.3 m: không tháo cạn được`);
    }
    if (dst && dst.bottom != null && ze < dst.bottom) add('LỖI', `Z cuối ${m(ze)} thấp hơn đáy ao ${dst.name} (${m(dst.bottom)})`);
    if (src && dst && dst.water != null) {
      const head = src.water - Math.max(dst.water, ze);
      if (head <= 0) add('LỖI', `Không có cột nước: mực nước ${src.name} ${m(src.water)} ≤ ${dst.name} / miệng ra ${m(Math.max(dst.water, ze))} → cần bơm`);
      else add('OK', `Cột nước tự chảy ${src.name} → ${dst.name} H=${m(head)} m`);
    }
    if (netCode === 'XA' && !dst && project && ze < project.tideHigh) add('CẢNH BÁO', `Cửa xả Z=${m(ze)} thấp hơn triều cao ${m(project.tideHigh)}: cần van 1 chiều / cửa phai`);
    if (q > 0) {
      const cap = qFull(it.inner, it.n, i);
      if (q > r.fillMax * cap) add('LỖI', `Q=${q.toFixed(0)} m³/h > 80% khả năng chảy đầy ${cap.toFixed(0)} m³/h: tăng cỡ ống / độ dốc`);
      else add('OK', `Q/Q đầy = ${(100 * q / cap).toFixed(0)}% (Q đầy ${cap.toFixed(0)} m³/h)`);
    }
  } else if (netCode === 'CAP') {
    if (q > 0) {
      const v = velocity(q, it.inner);
      if (v > r.vWaterMax) add('CẢNH BÁO', `Vận tốc ${v.toFixed(2)} m/s > 2.5: tổn thất lớn, tăng cỡ ống`);
      else if (v < r.vWaterMin) add('CẢNH BÁO', `Vận tốc ${v.toFixed(2)} m/s < 0.5: ống quá lớn / dễ lắng`);
      else add('OK', `Vận tốc ${v.toFixed(2)} m/s (0.5-2.5)`);
    } else add('CẢNH BÁO', 'Chưa nhập Q: chưa kiểm tra vận tốc');
    if (src && dst && dst.crest != null) add('OK', `Cột nước tĩnh ${src.name} → bờ ${dst.name} = ${m(dst.crest - src.water)} m`);
  } else if (netCode === 'KHI') {
    if (q > 0) {
      const v = velocity(q, it.inner);
      if (v > r.vAirMax) add('CẢNH BÁO', `Vận tốc khí ${v.toFixed(1)} m/s > 15: tăng cỡ ống`);
      else add('OK', `Vận tốc khí ${v.toFixed(1)} m/s (≤ 15)`);
    } else add('CẢNH BÁO', 'Chưa có lưu lượng khí (đặt máy thổi ở đầu tuyến hoặc nhập Q)');
  } else if (netCode === 'DIEN') {
    if (q > 0) {
      const amp = current(q, r), drop = vdrop(amp, len / 1000, it.s, r);
      if (it.iz < r.cableMargin * amp) add('LỖI', `Cáp ${it.label} Iz=${it.iz} A < 1.25 × I ${amp.toFixed(1)} A`);
      else add('OK', `P=${q.toFixed(1)} kW, I=${amp.toFixed(1)} A ≤ Iz/1.25`);
      if (drop > r.vdropMax) add('LỖI', `Sụt áp ${drop.toFixed(2)}% > 5%: tăng tiết diện`);
      else add('OK', `Sụt áp ${drop.toFixed(2)}% ≤ 5%`);
    } else add('CẢNH BÁO', 'Chưa có tải: nhập P (kW)');
  }
  return out;
}
export const errorsOf = checks => checks.filter(c => c.sev === 'LỖI');

// Trình tự cao độ mực nước theo công nghệ (tf4:chain-lines)
export const CHAINS = [
  ['Cấp', 'CHUA', 'LANG', 'LOC', 'XULY', 'SANSANG', ['NUOI', 'UONG', 'GD2']],
  ['Thải', ['NUOI', 'UONG', 'GD2'], 'LANGTHAI', 'XULYTHAI', 'XULYCUOI'],
];
export function chainLines(ponds) {
  const out = [];
  for (const [name, ...steps] of CHAINS) {
    let prev = null;
    for (const s of steps) {
      const roles = Array.isArray(s) ? s : [s], list = ponds.filter(p => roles.includes(p.role));
      if (!list.length) continue;
      const cur = [Math.min(...list.map(p => p.water)), Math.max(...list.map(p => p.water))], nm = roles[0];
      if (prev) out.push({ text: `${name}: ${prev.name} (Z nước min ${m(prev.range[0])}) → ${nm} (Z nước max ${m(cur[1])})`, ok: prev.range[0] > cur[1] });
      prev = { name: nm, range: cur };
    }
  }
  return out;
}
// Bảng khối lượng tuyến (tf4:quantities)
export function lineQuantities(lines) {
  const rows = new Map();
  for (const l of lines) {
    const key = l.net + '|' + l.sizeLabel, r = rows.get(key) || { net: l.net, sizeLabel: l.sizeLabel, count: 0, length: 0, errors: 0 };
    r.count++; r.length += l.length; r.errors += l.errors || 0; rows.set(key, r);
  }
  return [...rows.values()].map(r => ({
    ...r, netLabel: netOf(r.net).label,
    material: r.net === 'DIEN' ? `${(1.05 * r.length).toFixed(0)} m cáp (+5% dự phòng)` : r.sizeLabel.startsWith('Cống') ? `${ceil(r.length / 4)} đốt cống 4 m` : `${ceil(r.length / 6)} cây 6 m`,
  }));
}
// Rãnh chôn ống (tf21:trench): đào = L×B×H, cát = L×B×(D+2 cát), lấp = đào − cát
export function trench(lines, p) {
  let L = 0, cut = 0, sand = 0;
  for (const l of lines) {
    const it = sizeOf(l.size), d = l.net === 'DIEN' ? 100 : (it && it.inner ? it.inner : 100);
    const w = (d + p.trenchAdd) / 1000, h = (p.cover + d) / 1000;
    L += l.length; cut += l.length * w * h; sand += l.length * w * (d + 2 * p.sand) / 1000;
  }
  return { length: L, cut, sand, backfill: cut - sand };
}
// Máy phát khởi động trực tiếp: kVA ≥ kVA chạy + kVA khởi động động cơ lớn nhất / 2.5
export function startCheck(genKva, runningKw, motors, kStart) {
  const big = motors.length ? Math.max(...motors) : 0;
  const need = runningKw / 0.8 + kStart * big / (0.85 * 0.8 * 2.5);
  return { need, ok: genKva >= need, big };
}
// Đếm phụ kiện từ hình học tuyến: co (đổi hướng), tê (nút ≥3 nhánh), côn (khác cỡ tại nút)
export function fittings(lines) {
  const key = p => `${Math.round(p[0])},${Math.round(p[1])}`, nodes = new Map();
  let elbow = 0, tee = 0, red = 0, valve = 0;
  for (const l of lines) {
    elbow += Math.max(0, l.pts.length - 2);
    for (const p of [l.pts[0], l.pts[l.pts.length - 1]]) {
      const k = key(p), n = nodes.get(k) || { n: 0, d: [], p };
      n.n++; n.d.push(l.size); nodes.set(k, n);
    }
    if (l.branch) valve++;
  }
  for (const n of nodes.values()) {
    if (n.n >= 3) tee += n.n - 2; else if (n.n === 2) elbow++;
    if (n.n >= 2 && new Set(n.d).size > 1) red++;
  }
  return { elbow, tee, reducer: red, valve };
}
export { NETS };
