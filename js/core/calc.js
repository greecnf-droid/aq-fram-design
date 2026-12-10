// AQ FRAM DESIGN — tính toán farm (GD5 TAOFARMTINH + 9.0): cân bằng nước, oxy, điện năng, bơm cấp, chất thải, đào đắp.
import { SUPPLY_ROLES, READY_ROLES, WASTE_ROLES, isCulture, size as sizeOf } from './catalog.js';
import { stageYield, stageDays, frustum } from './farm.js';
import { hazenLoss, pumpKw, pumpPick } from './hydraulics.js';
import { waterVolume, polyArea, perimeter } from './geom.js';

const sum = (ponds, key, roles) => ponds.filter(p => !roles || roles.includes(p.role)).reduce((s, p) => s + (p[key] || 0), 0);
const culture = ponds => ponds.filter(p => isCulture(p.role));
const largest = ponds => ponds.reduce((b, p) => (!b || p.volume > b.volume ? p : b), null);
const verdict = ok => (ok ? 'ĐẠT' : 'KHÔNG ĐẠT');

// 1. Cân bằng nước
export function waterBalance(ponds, project, rules, pumpsM3h = 0) {
  const c = culture(ponds), vC = sum(c, 'volume'), aC = sum(c, 'area');
  const qDay = vC * project.exchange / 100 + aC * rules.loss / 1000;
  const vSup = sum(ponds, 'volume', SUPPLY_ROLES), vReady = sum(ponds, 'volume', READY_ROLES), vWaste = sum(ponds, 'volume', WASTE_ROLES);
  const big = largest(c), qPump = qDay / rules.pumpHours, qOut = vC * project.exchange / 100;
  const items = [];
  items.push({ label: 'Ao nuôi/ương', value: `${c.length} ao, S nước ${aC.toFixed(0)} m², V nước ${vC.toFixed(0)} m³` });
  items.push({ label: 'Nước cấp / ngày', value: `V × ${project.exchange}% + S × ${rules.loss} mm bay hơi, thấm = ${qDay.toFixed(0)} m³/ngày` });
  if (qDay > 0) { const d = vSup / qDay; items.push({ label: 'Ao chứa + lắng + xử lý + sẵn sàng', value: `${vSup.toFixed(0)} m³ = ${d.toFixed(1)} ngày cấp (≥ ${rules.supplyDays})`, ok: d >= rules.supplyDays }); }
  if (big) items.push({ label: 'Nước đã xử lý / ao nuôi lớn nhất', value: `${vReady.toFixed(0)} m³ / ${big.name} ${big.volume.toFixed(0)} m³ (nạp đầy 1 ao)`, ok: vReady >= big.volume });
  items.push({ label: 'Bơm cấp', value: `cần ${qPump.toFixed(0)} m³/h (${rules.pumpHours} giờ/ngày); đã đặt ${pumpsM3h.toFixed(0)} m³/h`, ok: pumpsM3h > 0 ? pumpsM3h >= qPump : null, note: pumpsM3h === 0 ? 'CHƯA ĐẶT BƠM' : null });
  if (qOut > 0) { const h = vWaste / qOut; items.push({ label: 'Nước thải', value: `${qOut.toFixed(0)} m³/ngày; ao lắng/xử lý thải ${vWaste.toFixed(0)} m³ → lưu ${h.toFixed(1)} ngày (≥ ${rules.hrt})`, ok: h >= rules.hrt }); }
  if (big) items.push({ label: 'Xả thu hoạch', value: `ao ${big.name} ${big.volume.toFixed(0)} m³ vào ao thải ${vWaste.toFixed(0)} m³`, ok: vWaste >= big.volume });
  return { qDay, qPump, qOut, vSup, vReady, vWaste, items };
}
// 2. Oxy theo thức ăn (GD5) cho từng ao nuôi: [sinh khối kg, nhu cầu, cấp quạt, cấp nano] kg O2/h
export function pondO2(pond, project, rules, fanKw, airM3h) {
  const biomass = pond.area * stageYield(project, pond.role);
  const demand = biomass * rules.feed / 100 * rules.o2Feed / 24;
  const depth = (pond.water - pond.bottom) / 1000;
  const sFan = fanKw * rules.sae, sAir = airM3h * 0.279 * Math.min(0.6, rules.sote * depth / 100);
  return { biomass, demand, need: demand * rules.safety, sFan, sAir, total: sFan + sAir };
}
// Oxy theo OCR (9.0): kg O2/h và m3 khí/h cần
export function airNeed(biomassKgM3, volume, water, bottom, r) {
  const w = Math.max(0.3, (water - bottom - 100) / 1000);
  const o2 = biomassKgM3 * volume * r.ocr * r.o2Safety / 1000;
  return { o2, air: o2 / (0.279 * r.oteM * w * r.alpha), submergence: w };
}
export function hoursFor(kind, rules) {
  if (kind === 'QUAT') return rules.fanHours;
  if (kind === 'THOI' || kind === 'TAOOXY') return rules.airHours;
  if (kind === 'BOM') return rules.pumpHours;
  if (kind === 'XULY') return 12;
  return 0;
}
// 3. Điện năng: equipment = [{kind, kw, qty}]
export function energy(ponds, project, rules, equipment) {
  let kw = 0, day = 0;
  for (const e of equipment) if (e.kw != null && e.kind !== 'PHAT') { kw += e.kw * e.qty; day += e.kw * e.qty * hoursFor(e.kind, rules); }
  const days = stageDays(project, 'NUOI'), kwh = day * days, prod = sum(ponds, 'area', ['NUOI']) * stageYield(project, 'NUOI');
  return { kw, day, days, kwh, cost: kwh * rules.price, year: kwh * project.cycles, prod, kwhPerKg: prod > 0 ? kwh / prod : null, costPerKg: prod > 0 ? kwh * rules.price / prod : null };
}
// 4. Bơm tuyến cấp: H = (Z bờ đích − mực nước nguồn) + 1.1 × Hazen
export function supplyPump(line, src, dst, project, rules, catalog) {
  const it = sizeOf(line.size);
  if (!(line.q > 0) || !it) return { name: line.name, error: 'chưa có Q → nhập Q cho tuyến' };
  const hf = 1.1 * hazenLoss(line.q, line.length, it.inner, rules.hazen);
  const hs = ((dst ? dst.crest : project.ground) - (src ? src.water : project.tideLow)) / 1000;
  const h = Math.max(0, hs + hf), kw = pumpKw(line.q, h, rules.eff);
  const pick = h > 0 ? pumpPick(catalog.filter(p => typeof p[4] === 'number' && p[4] >= kw), line.q, h) : null;
  return { name: line.name, sizeLabel: it.label, length: line.length, q: line.q, hs, hf, h, kw, pick, fromTide: !src };
}
// 5. Chất thải / bùn mỗi vụ
export function waste(ponds, project, rules) {
  const prod = sum(ponds, 'area', ['NUOI']) * stageYield(project, 'NUOI');
  const feed = prod * rules.fcr, dry = feed * rules.sludge, wet = dry / 50, nitrogen = feed * rules.protein / 100 * 0.16 * 0.75;
  const vBun = sum(ponds, 'volume', ['LANGBUN']);
  return { prod, feed, dry, wet, nitrogen, vBun, cyclesStored: wet > 0 ? vBun / wet : null, ok: vBun > 0 ? vBun >= wet : null };
}
// 6. Đào đắp ao chữ nhật (tf5:rect-earth) → [đào, đắp] m3
export function rectEarth(len, wid, m, crest, bottom, ground, b, m2, round = 0) {
  const depth = crest - bottom, lb = len - 2 * m * depth, wb = wid - 2 * m * depth;
  const g = Math.max(bottom, Math.min(ground, crest));
  const radiusAtBase = round - m * depth, radiusAtGround = round - m * (crest - g);
  const vRim = frustum(lb, wb, m, depth, radiusAtBase, round);
  const vGround = frustum(lb, wb, m, g - bottom, radiusAtBase, radiusAtGround);
  const crestArea = len * wid - (4 - Math.PI) * round ** 2;
  const cut = vGround + (ground > crest ? crestArea * (ground - crest) : 0), h = crest - ground;
  const outerRound = round > 0 ? round + b : 0;
  const toeRound = round > 0 ? outerRound + m2 * h : 0;
  const fill = h > 0 ? frustum(len + 2 * b, wid + 2 * b, m2, h, outerRound, toeRound) - (vRim - vGround) : 0;
  return [cut / 1e9, Math.max(0, fill) / 1e9];
}
// Khối bờ (mặt trên a-top, chu vi per-top) mở rộng mái 1:m2 xuống độ sâu h — Simpson
export function outerSolid(aTop, perTop, m2, h) {
  return h / 6 * (aTop + 4 * (aTop + perTop * m2 * h / 2 + Math.PI * (m2 * h / 2) ** 2) + (aTop + perTop * m2 * h + Math.PI * (m2 * h) ** 2));
}
// Đào đắp ao nuôi (tf5:culture-earth) → [đào, đắp] m3
export function cultureEarth(model, m2) {
  const { spec, shape } = model, rim = spec.rim, bottom = rim - spec.depth, ground = spec.ground;
  const top = model.outer || model.rim, aTop = Math.abs(polyArea(top)), per = perimeter(top);
  const g = Math.max(bottom + 10, Math.min(ground, rim - 1));
  const vRim = waterVolume(shape, spec, rim - 1), vGround = ground > bottom + 10 ? waterVolume(shape, spec, g) : 0;
  const cut = vGround + (ground > rim ? Math.abs(polyArea(model.rim)) / 1e9 * (ground - rim) : 0), h = rim - ground;
  const fill = h > 0 ? outerSolid(aTop, per, m2, h) / 1e9 - (vRim - vGround) : 0;
  return [cut, Math.max(0, fill)];
}
export function earthSummary(ponds, rules) {
  const cut = sum(ponds, 'cut'), fill = sum(ponds, 'fill'), need = fill * rules.compact;
  return { cut, fill, need, balance: cut - need };
}
export { verdict };
