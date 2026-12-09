// AQ FRAM DESIGN — dự án farm (GD1) và ao phụ trợ chữ nhật (GD2), gợi ý kích thước (GD7).
import { PROJECT_LISTS, AUX_ROLES, AUX_ORDER, CONSTRUCTIONS } from './catalog.js';

export function projectDefaults() {
  return {
    name: 'FARM TÔM 01', site: '', owner: '', designer: '', source: 0, salinity: 20, ground: 0, tideHigh: 1500, tideLow: -1000, area: 5,
    species: 0, stages: 1, pondType: 2, nurseryType: 0, nurseryRoof: true, discharge: 0, aeration: 0,
    d1: 25, m1: 2000, s1: 90, c1: 1000, d2: 30, m2: 400, s2: 90, c2: 200, d3: 60, m3: 150, s3: 85, c3: 40,
    exchange: 10, cycles: 3, mode: 0,
  };
}
const ROWS = { 0: [3], 1: [1, 3], 2: [1, 2, 3] };
function rowLabel(row, stages) { return row === 1 ? 'Ương' : row === 2 ? 'Nuôi GĐ2' : stages === 2 ? 'Nuôi GĐ3' : 'Nuôi thương phẩm'; }
function rowRole(row, stages) { return row === 1 ? 'UONG' : row === 2 ? 'GD2' : 'NUOI'; }

// Kiểm tra dữ liệu dự án; trả về chuỗi lỗi hoặc dữ liệu đã chuẩn hóa (tf:data)
export function projectData(v) {
  const num = (k, lo, hi, label) => {
    const x = Number(v[k]);
    if (!Number.isFinite(x)) throw `${label}: hãy nhập số.`;
    if (x < lo || x > hi) throw `${label}: ngoài khoảng ${lo} .. ${hi}.`;
    return x;
  };
  try {
    const stages = Number(v.stages);
    const out = {
      name: String(v.name || '').trim(), site: v.site || '',
      salinity: num('salinity', 0, 60, 'Độ mặn'), ground: num('ground', -1e8, 1e8, 'Z đất tự nhiên'),
      tideHigh: num('tideHigh', -1e8, 1e8, 'Z triều cao'), tideLow: num('tideLow', -1e8, 1e8, 'Z triều thấp'),
      area: num('area', 0.01, 100000, 'Diện tích khu đất (ha)'), exchange: num('exchange', 0, 100, 'Thay nước %/ngày'),
      cycles: num('cycles', 1, 12, 'Số vụ/năm'),
    };
    if (!out.name) throw 'Hãy nhập tên dự án.';
    if (out.tideHigh <= out.tideLow) throw 'Z triều cao phải lớn hơn Z triều thấp.';
    if (!Number.isInteger(out.cycles)) throw 'Số vụ/năm phải là số nguyên.';
    const stageList = [];
    let prevSize = null;
    for (const row of ROWS[stages] || ROWS[1]) {
      const label = rowLabel(row, stages);
      const st = {
        role: rowRole(row, stages), label,
        days: num('d' + row, 1, 365, label + ' - số ngày'), density: num('m' + row, 1, 100000, label + ' - mật độ'),
        survival: num('s' + row, 1, 100, label + ' - tỷ lệ sống'), size: num('c' + row, 1, 1e6, label + ' - cỡ (con/kg)'),
      };
      if (prevSize != null && st.size >= prevSize) throw 'Cỡ tôm phải lớn dần qua từng giai đoạn: số con/kg phải giảm dần.';
      prevSize = st.size;
      stageList.push(st);
    }
    const last = stageList[stageList.length - 1];
    if (last.days * out.cycles > 365) throw 'Số ngày giai đoạn cuối × số vụ/năm vượt 365 ngày.';
    const yieldKg = last.density * (last.survival / 100) / last.size;
    return {
      ...out, species: PROJECT_LISTS.species[v.species], source: PROJECT_LISTS.source[v.source],
      stagesText: PROJECT_LISTS.stages[stages], stageCode: stages, pondType: PROJECT_LISTS.pondType[v.pondType],
      nurseryType: stages === 0 ? null : PROJECT_LISTS.nurseryType[v.nurseryType], nurseryRoof: stages !== 0 && !!v.nurseryRoof,
      discharge: PROJECT_LISTS.discharge[v.discharge], aeration: PROJECT_LISTS.aeration[v.aeration], aerationCode: Number(v.aeration),
      stageList, yield: yieldKg,
    };
  } catch (e) { if (typeof e === 'string') return e; throw e; }
}
export function projectInfoLines(d) {
  const f = x => Number.isInteger(x) ? String(x) : x.toFixed(2);
  const L = [
    `${d.name}${d.site ? ' | ' + d.site : ''}`,
    `Đối tượng: ${d.species} | Nguồn nước: ${d.source} | Độ mặn ${f(d.salinity)} ‰`,
    `Z đất TN = ${f(d.ground)} | Z triều ${f(d.tideLow)} .. ${f(d.tideHigh)} mm | Diện tích đất ${f(d.area)} ha`,
    `Mô hình: ${d.stagesText} | Ao nuôi: ${d.pondType}`,
    d.nurseryType ? `Ao ương: ${d.nurseryType}${d.nurseryRoof ? ' - có mái che' : ' - không mái che'}` : 'Ao ương: không có (nuôi 1 giai đoạn)',
    `Oxy: ${d.aeration} | Nước thải: ${d.discharge}`,
  ];
  for (const s of d.stageList) L.push(`${s.label}: ${f(s.days)} ngày | ${f(s.density)} con/m² | sống ${f(s.survival)}% | ${f(s.size)} con/kg`);
  L.push(`Thay nước ${f(d.exchange)}%/ngày | ${f(d.cycles)} vụ/năm`);
  L.push(`Sản lượng ước tính GĐ cuối: ${d.yield.toFixed(2)} kg/m²/vụ = ${(10 * d.yield).toFixed(1)} tấn/ha mặt nước/vụ`);
  return L;
}
export function stageFor(project, role) { return project.stageList.find(s => s.role === role) || project.stageList[project.stageList.length - 1]; }
export function stageYield(project, role) { const s = stageFor(project, role); return s.density * (s.survival / 100) / s.size; }
export function stageDays(project, role) { return stageFor(project, role).days; }

// ---- Ao phụ trợ chữ nhật mái đều 1:m (tf2) ----
export function frustum(lb, wb, m, h) { return h / 6 * (lb * wb + 4 * (lb + m * h) * (wb + m * h) + (lb + 2 * m * h) * (wb + 2 * m * h)); }
export function auxGeom(len, wid, m, crest, bottom, water) {
  const depth = crest - bottom, h = water - bottom;
  if (len <= 0 || wid <= 0) return 'Chiều dài / rộng ao phải > 0.';
  if (depth <= 0) return 'Z bờ phải cao hơn Z đáy.';
  if (h <= 0) return 'Z mực nước phải cao hơn Z đáy.';
  if (water >= crest) return 'Z mực nước phải thấp hơn Z bờ.';
  const lb = len - 2 * m * depth, wb = wid - 2 * m * depth;
  if (lb <= 0 || wb <= 0) return 'Ao quá sâu / mái quá thoải: đáy ao không còn diện tích. Giảm m hoặc tăng kích thước.';
  return {
    bottomLength: lb, bottomWidth: wb, waterLength: lb + 2 * m * h, waterWidth: wb + 2 * m * h, depth, waterDepth: h,
    areaCrest: len * wid / 1e6, areaBottom: lb * wb / 1e6, areaWater: (lb + 2 * m * h) * (wb + 2 * m * h) / 1e6,
    volumeWater: frustum(lb, wb, m, h) / 1e9, volumeTotal: frustum(lb, wb, m, depth) / 1e9,
  };
}
export function levee(len, wid, b, m2, crest, ground) {
  const toe = b + m2 * Math.max(0, crest - ground);
  return { outerLength: len + 2 * b, outerWidth: wid + 2 * b, toeLength: len + 2 * toe, toeWidth: wid + 2 * toe, toeOffset: toe };
}
// Vách ngăn zic-zắc: n vách vuông góc trục dài, khe 25% bề rộng nước, xen kẽ hai phía
export function baffles(lw, ww, n) {
  const gap = 0.25 * ww, out = [];
  for (let i = 1; i <= n; i++) {
    const x = -lw / 2 + i * lw / (n + 1);
    out.push(i % 2 === 1 ? [[x, -ww / 2], [x, ww / 2 - gap]] : [[x, -ww / 2 + gap], [x, ww / 2]]);
  }
  return out;
}
export function gridCenters(base, rows, cols, stepx, stepy, rot) {
  const out = [], c = Math.cos(rot), s = Math.sin(rot);
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const x = k * stepx, y = r * stepy;
    out.push([base[0] + x * c - y * s, base[1] + x * s + y * c]);
  }
  return out;
}
export function auxDefaults(role = 'CHUA') {
  const r = AUX_ROLES.find(x => x.code === role) || AUX_ROLES[0];
  return { role: r.code, construction: r.construction, length: 60000, width: 40000, slope: 1.5, ground: 0, crest: 1500, water: 1000, bottom: -1500, levee: 3000, leveeSlope: 1.5, inlet: 0, outlet: 1, baffles: r.baffles, count: 1 };
}
// Kiểm tra + tính ao phụ trợ (tf2:data)
export function auxData(v) {
  const r = AUX_ROLES.find(x => x.code === v.role);
  if (!r) return 'Loại ao phụ trợ không hợp lệ.';
  const m = Number(v.construction) === 2 ? 0 : Number(v.slope);
  const rng = [['length', 1000, 2e6, 'Chiều dài miệng'], ['width', 1000, 2e6, 'Chiều rộng miệng'], ['levee', 0, 1e5, 'Bề rộng mặt bờ'], ['leveeSlope', 0, 10, 'Mái ngoài 1:m'], ['baffles', 0, 20, 'Số vách ngăn']];
  for (const [k, lo, hi, label] of rng) { const x = Number(v[k]); if (!Number.isFinite(x) || x < lo || x > hi) return `${label}: ngoài khoảng ${lo} .. ${hi}.`; }
  if (!(m >= 0 && m <= 10)) return 'Mái trong 1:m: ngoài khoảng 0 .. 10.';
  if (!Number.isInteger(Number(v.baffles))) return 'Số vách ngăn phải là số nguyên.';
  if (Number(v.inlet) === Number(v.outlet)) return 'Cửa vào và cửa ra phải ở hai cạnh khác nhau.';
  const g = auxGeom(v.length, v.width, m, v.crest, v.bottom, v.water);
  if (typeof g === 'string') return g;
  const lv = levee(v.length, v.width, v.levee, v.leveeSlope, v.crest, v.ground);
  return {
    ...v, slope: m, roleLabel: r.label, prefix: r.prefix, color: r.color, constructionLabel: CONSTRUCTIONS[v.construction],
    flowPath: (g.waterLength + v.baffles * 0.75 * g.waterWidth) / 1000, ...g, ...lv,
  };
}
// Gợi ý thể tích ao phụ trợ (tf7:aux-volume)
export function auxVolume(role, qIn, qOut, vBig, sludge, rules, minVolume = 200) {
  let v;
  if (role === 'CHUA') v = Math.max(qIn * rules.supplyDays, vBig);
  else if (['LANG', 'LOC', 'XULY'].includes(role)) v = qIn;
  else if (role === 'SANSANG') v = Math.max(qIn, vBig);
  else if (role === 'LANGBUN') v = sludge;
  else if (role === 'LANGTHAI') v = Math.max(qOut, vBig);
  else v = qOut;
  return Math.max(minVolume, v);
}
export const levelsFor = ground => ({ crest: ground + 1500, water: ground + 1000, bottom: ground - 1500 });
// Kích thước miệng (tròn lên 1 m) để V nước ≥ volume, dài = ratio × rộng (tf7:size-for)
export function sizeFor(volume, ratio, m, crest, bottom, water) {
  let lo = 1000, hi = 2e6;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2, g = auxGeom(ratio * mid, mid, m, crest, bottom, water);
    if (typeof g !== 'string' && g.volumeWater >= volume) hi = mid; else lo = mid;
  }
  const w = 1000 * Math.ceil(hi / 1000 - 1e-9);
  return [1000 * Math.ceil(ratio * w / 1000 - 1e-9), w];
}
// Kế hoạch ao phụ trợ theo ao nuôi (tf7:aux-plan): [{role, length, width, volume}]
export function auxPlan(culturePonds, project, rules, lean = false) {
  const vC = culturePonds.reduce((s, p) => s + p.volume, 0), aC = culturePonds.reduce((s, p) => s + p.area, 0);
  const qOut = vC * project.exchange / 100, qIn = qOut + aC * rules.loss / 1000;
  const big = culturePonds.reduce((b, p) => (!b || p.volume > b.volume ? p : b), null);
  const aNuoi = culturePonds.filter(p => p.role === 'NUOI').reduce((s, p) => s + p.area, 0);
  const sludge = aNuoi * stageYield(project, 'NUOI') * rules.fcr * rules.sludge / 50;
  const lv = levelsFor(project.ground);
  if (lean) {
    // Tối giản: 3 ao — chứa + lắng + lọc, xử lý + sẵn sàng, lắng + xử lý thải (bùn ra sân phơi)
    const v = role => auxVolume(role, qIn, qOut, big ? big.volume : 0, sludge, rules);
    return [
      { role: 'CHUA', volume: v('CHUA') + qIn, merged: ['CHUA', 'LANG', 'LOC'], note: 'Tối giản: ao chứa + lắng (3 vách ngăn) + lọc' },
      { role: 'XULY', volume: v('SANSANG'), merged: ['XULY', 'SANSANG'], note: 'Tối giản: ao xử lý + sẵn sàng cấp' },
      { role: 'LANGTHAI', volume: Math.max(v('LANGTHAI'), qOut * rules.hrt), merged: ['LANGTHAI', 'XULYTHAI', 'XULYCUOI', 'LANGBUN'], note: 'Tối giản: ao lắng + xử lý thải; bùn ra sân phơi' },
    ].map(p => { const [len, wid] = sizeFor(p.volume, 1.5, 1.5, lv.crest, lv.bottom, lv.water); return { ...p, length: len, width: wid }; });
  }
  return AUX_ORDER.map(role => {
    const vol = auxVolume(role, qIn, qOut, big ? big.volume : 0, sludge, rules);
    const [len, wid] = sizeFor(vol, 1.5, 1.5, lv.crest, lv.bottom, lv.water);
    return { role, length: len, width: wid, volume: vol };
  });
}
