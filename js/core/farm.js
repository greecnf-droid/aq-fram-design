// AQ FRAM DESIGN — dự án farm (GD1) và ao phụ trợ chữ nhật (GD2), gợi ý kích thước (GD7).
import { PROJECT_LISTS, AUX_ROLES, AUX_ORDER, CONSTRUCTIONS, roleLabel } from './catalog.js';

export function projectDefaults() {
  return {
    name: 'FARM TÔM 01', site: '', owner: '', designer: '', source: 0, salinity: 20, ground: 0, tideHigh: 1500, tideLow: -1000, area: 5,
    species: 0, stages: 1, pondType: 2, nurseryType: 0, nurseryRoof: true, discharge: 0, aeration: 0,
    d1: 25, m1: 2000, s1: 90, c1: 1000, d2: 30, m2: 400, s2: 90, c2: 200, d3: 60, m3: 150, s3: 85, c3: 40,
    exchange: 10, cycles: 3, mode: 0, auxRoles: null, auxMerge: true,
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
export function frustum(lb, wb, m, h, radiusAtBase = 0, radiusAtTop = 0) {
  const rectangular = h / 6 * (lb * wb + 4 * (lb + m * h) * (wb + m * h) + (lb + 2 * m * h) * (wb + 2 * m * h));
  if (radiusAtTop <= 0) return rectangular;
  const start = Math.max(0, radiusAtBase);
  const roundedHeight = radiusAtBase < 0 ? h * radiusAtTop / (radiusAtTop - radiusAtBase) : h;
  return rectangular - (4 - Math.PI) * roundedHeight * (start ** 2 + start * radiusAtTop + radiusAtTop ** 2) / 3;
}
export function auxGeom(len, wid, m, crest, bottom, water, round = 0) {
  const depth = crest - bottom, h = water - bottom;
  if (len <= 0 || wid <= 0) return 'Chiều dài / rộng ao phải > 0.';
  if (depth <= 0) return 'Z bờ phải cao hơn Z đáy.';
  if (h <= 0) return 'Z mực nước phải cao hơn Z đáy.';
  if (water >= crest) return 'Z mực nước phải thấp hơn Z bờ.';
  const lb = len - 2 * m * depth, wb = wid - 2 * m * depth;
  if (lb <= 0 || wb <= 0) return 'Ao quá sâu / mái quá thoải: đáy ao không còn diện tích. Giảm m hoặc tăng kích thước.';
  if (!Number.isFinite(round) || round < 0 || round >= Math.min(len, wid) / 2) return 'Bán kính bo góc R phải từ 0 đến dưới nửa cạnh ngắn của miệng ao.';
  const radiusAtBase = round - m * depth, radiusAtWater = round - m * (crest - water);
  const bottomRound = Math.max(0, radiusAtBase), waterRound = Math.max(0, radiusAtWater);
  const waterLength = lb + 2 * m * h, waterWidth = wb + 2 * m * h;
  const corner = 4 - Math.PI;
  return {
    round, bottomRound, waterRound, bottomLength: lb, bottomWidth: wb, waterLength, waterWidth, depth, waterDepth: h,
    areaCrest: (len * wid - corner * round ** 2) / 1e6, areaBottom: (lb * wb - corner * bottomRound ** 2) / 1e6,
    areaWater: (waterLength * waterWidth - corner * waterRound ** 2) / 1e6,
    volumeWater: frustum(lb, wb, m, h, radiusAtBase, radiusAtWater) / 1e9,
    volumeTotal: frustum(lb, wb, m, depth, radiusAtBase, round) / 1e9,
  };
}
export function levee(len, wid, b, m2, crest, ground) {
  const toe = b + m2 * Math.max(0, crest - ground);
  return { outerLength: len + 2 * b, outerWidth: wid + 2 * b, toeLength: len + 2 * toe, toeWidth: wid + 2 * toe, toeOffset: toe };
}
// Vách ngăn zic-zắc: khe 25% bề rộng mặt nước tại vị trí từng vách
export function baffles(lw, ww, n, round = 0) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    const x = -lw / 2 + i * lw / (n + 1);
    const dx = Math.max(0, Math.abs(x) - (lw / 2 - round));
    const halfWidth = ww / 2 - round + Math.sqrt(Math.max(0, round ** 2 - dx ** 2));
    out.push(i % 2 === 1 ? [[x, -halfWidth], [x, halfWidth / 2]] : [[x, -halfWidth / 2], [x, halfWidth]]);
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
  return { role: r.code, construction: r.construction, length: 60000, width: 40000, round: 0, slope: 1.5, ground: 0, crest: 1500, water: 1000, bottom: -1500, levee: 3000, leveeSlope: 1.5, inlet: 0, outlet: 1, baffles: r.baffles, count: 1 };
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
  const g = auxGeom(v.length, v.width, m, v.crest, v.bottom, v.water, Number(v.round ?? 0));
  if (typeof g === 'string') return g;
  const lv = levee(v.length, v.width, v.levee, v.leveeSlope, v.crest, v.ground);
  const baffleLines = baffles(g.waterLength, g.waterWidth, v.baffles, g.waterRound);
  const baffleLength = baffleLines.reduce((total, [start, end]) => total + end[1] - start[1], 0);
  return {
    ...v, slope: m, roleLabel: r.label, prefix: r.prefix, color: r.color, constructionLabel: CONSTRUCTIONS[v.construction],
    flowPath: (g.waterLength + baffleLength) / 1000, baffleLines, ...g, ...lv,
    outerRound: g.round > 0 ? g.round + v.levee : 0,
    toeRound: g.round > 0 ? g.round + lv.toeOffset : 0,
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
// Chức năng từng ao phụ trợ (hiển thị khi chọn ao)
export const AUX_DESC = {
  CHUA: 'Dự trữ nước cấp nhiều ngày, chủ động khi nguồn bị ô nhiễm, triều thấp, mất mặn',
  LANG: 'Lắng phù sa, chất lơ lửng của nước nguồn (có vách ngăn dòng chảy)',
  LOC: 'Lọc sinh học / nhuyễn thể, rong lọc làm sạch hữu cơ, khí độc',
  XULY: 'Diệt khuẩn, diệt giáp xác mang mầm bệnh (chlorine…), cân bằng môi trường',
  SANSANG: 'Chứa nước đã xử lý, sẵn sàng cấp nhanh cho ao nuôi',
  LANGBUN: 'Lắng phân, bùn từ xi-phông đáy (có thể thay bằng sân phơi bùn)',
  LANGTHAI: 'Lắng nước xi-phông, nước xả thu hoạch trước khi xử lý',
  XULYTHAI: 'Xử lý sinh học nước thải (vi sinh, cá, rong)',
  XULYCUOI: 'Hồ sinh học cuối, ổn định nước trước điểm xả',
};
export const SUPPLY_SET = ['CHUA', 'LANG', 'LOC', 'XULY', 'SANSANG'], WASTE_SET = ['LANGTHAI', 'XULYTHAI', 'XULYCUOI'];
// Ao nhận thể tích khi một chức năng bị bỏ (theo thứ tự ưu tiên); lắng bùn bỏ → sân phơi bùn
export const AUX_HOSTS = {
  CHUA: ['LANG', 'XULY', 'SANSANG', 'LOC'], LANG: ['CHUA', 'XULY', 'SANSANG', 'LOC'], LOC: ['XULY', 'LANG', 'CHUA', 'SANSANG'],
  XULY: ['SANSANG', 'LOC', 'LANG', 'CHUA'], SANSANG: ['XULY', 'LOC', 'LANG', 'CHUA'], LANGBUN: [],
  LANGTHAI: ['XULYTHAI', 'XULYCUOI'], XULYTHAI: ['LANGTHAI', 'XULYCUOI'], XULYCUOI: ['XULYTHAI', 'LANGTHAI'],
};
// Gợi ý theo điều kiện thực tế: level need (nên có) / opt (tùy chọn) / no (không cần)
export function auxAdvice(project, nCulture, rules) {
  const src = Number(project.source), dis = Number(project.discharge), ex = Number(project.exchange), small = nCulture <= 6, A = {};
  const set = (role, level, why) => { A[role] = { level, why }; };
  set('CHUA', src === 3 ? 'opt' : 'need', src === 3 ? 'Đã có ao chứa sẵn: có thể dùng thay, chỉ cần nếu ao sẵn ở ngoài khu / không chủ động' : `Dự trữ ≥ ${rules.supplyDays} ngày nước cấp`);
  set('LANG', src === 2 ? 'no' : src === 3 ? 'opt' : 'need', src === 2 ? 'Nước giếng khoan ít phù sa: không cần lắng' : src === 3 ? 'Ao chứa sẵn đã lắng một phần' : 'Nước biển / sông nhiều phù sa');
  set('LOC', ex <= 5 || dis === 2 ? 'need' : 'opt', ex <= 5 || dis === 2 ? 'Ít thay nước / tái sử dụng toàn bộ: cần lọc sinh học' : 'Có thể gộp vào ao lắng / xử lý');
  set('XULY', 'need', 'Bắt buộc về an toàn sinh học: diệt mầm bệnh trước khi cấp');
  set('SANSANG', small ? 'opt' : 'need', small ? 'Farm nhỏ: gộp với ao xử lý' : 'Nhiều ao: cần sẵn nước đã xử lý để cấp nhanh');
  set('LANGBUN', small ? 'no' : 'opt', small ? 'Dùng sân phơi bùn' : 'Có thể thay bằng sân phơi bùn');
  set('LANGTHAI', 'need', 'Nhận nước xi-phông, nước xả thu hoạch');
  set('XULYTHAI', dis === 0 && small ? 'opt' : 'need', dis === 0 && small ? 'Farm nhỏ: gộp với ao lắng thải' : dis === 0 ? 'Xả ra môi trường: phải xử lý đạt quy chuẩn' : 'Tái sử dụng: xử lý trước khi về ao chứa');
  set('XULYCUOI', dis === 0 ? 'opt' : 'no', dis === 0 ? 'Nên có khi nguồn tiếp nhận nhạy cảm' : 'Nước tái sử dụng, không xả ra ngoài');
  return A;
}
// Kế hoạch ao phụ trợ theo ao nuôi (tf7:aux-plan): [{role, length, width, volume}]
// opt: true = tối giản; { roles, merge } = chỉ các chức năng được chọn, ao bỏ gộp thể tích vào ao còn lại (merge)
export function auxPlan(culturePonds, project, rules, opt = false) {
  const lean = opt === true;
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
  if (opt && Array.isArray(opt.roles)) {
    const keep = AUX_ORDER.filter(r => opt.roles.includes(r)), vol = {}, merged = {};
    for (const role of AUX_ORDER) vol[role] = auxVolume(role, qIn, qOut, big ? big.volume : 0, sludge, rules);
    for (const role of keep) merged[role] = [role];
    if (opt.merge !== false) for (const role of AUX_ORDER.filter(r => !keep.includes(r))) {
      const host = AUX_HOSTS[role].find(h => keep.includes(h)); if (!host) continue;
      const pair = ['XULY', 'SANSANG'].includes(role) && ['XULY', 'SANSANG'].includes(host);
      vol[host] = pair ? Math.max(vol[host], vol[role]) : vol[host] + vol[role];
      merged[host].push(role);
    }
    return keep.map(role => {
      const [len, wid] = sizeFor(vol[role], 1.5, 1.5, lv.crest, lv.bottom, lv.water), m = merged[role];
      return { role, length: len, width: wid, volume: vol[role], ...(m.length > 1 ? { merged: m, note: 'Gộp: ' + m.map(c => roleLabel(c)).join(' + ') } : {}) };
    });
  }
  return AUX_ORDER.map(role => {
    const vol = auxVolume(role, qIn, qOut, big ? big.volume : 0, sludge, rules);
    const [len, wid] = sizeFor(vol, 1.5, 1.5, lv.crest, lv.bottom, lv.water);
    return { role, length: len, width: wid, volume: vol };
  });
}
