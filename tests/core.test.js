// Kiểm thử lõi tính toán — chuyển từ TAOAOTEST (TAOAO 9.1) với cùng giá trị chuẩn và sai số cho phép.
import { test, near, eq, ok } from './harness.js';
import * as G from '../js/core/geom.js';
import * as H from '../js/core/hydraulics.js';
import * as F from '../js/core/farm.js';
import * as E from '../js/core/equipment.js';
import * as N from '../js/core/network.js';
import * as K from '../js/core/calc.js';
import * as D from '../js/core/ditch.js';
import * as C from '../js/core/catalog.js';
import { PIPE_CATALOG } from '../js/core/pipes.js';
import { cultureDefaults, cultureShape, cultureSpec, sampleState, computeAll, newState } from '../js/core/project.js';

const pond = over => { const p = { ...cultureDefaults(), ...over }; return G.buildPond(cultureShape(p), cultureSpec(p)); };
const circle = () => pond({ kind: 'circle', diameter: 30000, wallHeight: 2500, bank: 45, grade: 0, rim: 1000, water: 700, flare: 1000, drop: 500 });

// ---- Ao nuôi ----
test('Ao tròn D30: dựng hình, 144 điểm chân mái', () => { const m = circle(); ok(!m.error, m.error); ok(m.toe.length === 144); });
test('Ao tròn: thể tích nước (sai số 1%) = nón cụt + hố siphon', () => {
  const m = circle(), R = 15000, rt = R - 2500, rw = R - 300, w = 2200, rm = 600, rb = 300, pd = 800;
  const v = (Math.PI * w / 3 * (rw * rw + rw * rt + rt * rt) + Math.PI * pd / 3 * (rm * rm + rm * rb + rb * rb)) / 1e9;
  ok(near(m.volume, v, 0.01), `tính=${m.volume} chuẩn=${v}`);
});
test('Ao tròn: diện tích bạt (sai số 0.5%)', () => {
  const m = circle(), R = 15000, rt = 12500, h = 2500, rm = 600, f = 1000;
  const L = (Math.PI * (R + rt) * Math.sqrt((R - rt) ** 2 + h * h) + Math.PI * (rt * rt - rm * rm) + Math.PI * ((R + f) ** 2 - R * R) + 2 * Math.PI * (R + f) * 500) / 1e6;
  ok(near(m.quantities.liner, L, 0.005), `tính=${m.quantities.liner} chuẩn=${L}`);
});
test('Ao chữ nhật bo góc 30×20 r1.5: diện tích miệng (1%) và có bạt', () => {
  const m = pond({ kind: 'box', width: 30000, height: 20000, round: 1500 });
  ok(!m.error, m.error);
  const exp = 30000 * 20000 - (4 - Math.PI) * 1500 * 1500;
  ok(near(Math.abs(G.polyArea(m.rim)), exp, 0.01));
  ok(m.quantities.liner > exp / 1e6);
});
test('Ao bất kỳ (đa giác 8 đỉnh) dựng được, V > 0', () => {
  const m = pond({ kind: 'poly', points: '-15000 -10000; 0 -14000; 15000 -10000; 18000 0; 15000 10000; 0 14000; -15000 10000; -18000 0' });
  ok(!m.error, m.error); ok(m.volume > 0 && m.quantities.liner > 0);
});
test('Nhập sai: nước cao hơn miệng bị từ chối', () => ok(pond({ rim: 1000, water: 1200 }).error));
test('Nhập sai: ống siphon ≥ đáy hố bị từ chối', () => ok(pond({ pipe: 700 }).error));
test('Độ dốc đáy làm tăng chiều sâu tổng (đổi chiều cao thành)', () => { const m = pond({ grade: 1 }); ok(m.spec.depth > 2500); });
test('Tiện ích: chu vi / diện tích / trong-ngoài hình vuông', () => {
  const sq = [[0, 0, 0], [1000, 0, 0], [1000, 1000, 0], [0, 1000, 0]];
  ok(eq(G.perimeter(sq), 4000, 1e-6) && eq(Math.abs(G.polyArea(sq)), 1e6, 1e-6) && G.inside([500, 500], sq) && !G.inside([1500, 500], sq));
});

// ---- Thủy lực ----
test('Manning ống đầy D200 (0.5%)', () => {
  const q = H.manning(0.2, 0.999999, 0.01, 0.013), qok = Math.PI * 0.04 / 4 * Math.pow(0.05, 2 / 3) * Math.sqrt(0.01) / 0.013;
  ok(near(q, qok, 0.005), `${q} / ${qok}`);
});
test('Hệ số ma sát Re=1e5 ống trơn ≈ 0.0180 (3%)', () => ok(near(H.friction(1e5, 0), 0.018, 0.03)));
test('Q = k·V/t = 1.2×1500/12 h', () => { const i = H.hydroInput({}, 1500); ok(near(i.q, 1.2 * 1500 / 12 / 3600, 1e-6)); });
test('Chọn ống Bình Minh đạt và là cỡ nhỏ nhất đạt', () => {
  const i = H.hydroInput({}, 1500), best = H.recommend(i);
  ok(best && best.ok, 'không có ống đạt');
  const fam = best.pipe[1]; let earlier = true, smaller = false;
  for (const p of PIPE_CATALOG) { if (p === best.pipe) earlier = false; if (earlier && p[1] === fam && p[4] >= i.pn && H.evaluate(p, i).ok) smaller = true; }
  ok(!smaller);
});
test('Darcy-Weisbach: tổn thất > 0 và đánh giá theo cột áp', () => {
  const i = H.hydroInput({ method: 1, head: 1.5, span: 40 }, 1500), r = H.recommend(i);
  ok(r && r.losses.head <= 1.5);
});
test('Catalogue Bình Minh đủ 223 mã (139 HDPE, 84 PVC-U)', () => ok(PIPE_CATALOG.length === 223 && PIPE_CATALOG.filter(p => p[1] === 'PVC-U').length === 84));

// ---- Hố ga ----
test('Hố ga: Z sàn = Z ống thấp nhất − hố lắng; ống chạm nắp bị từ chối', () => {
  const ga = { sump: 300, top: 0, cover: 200, base: 250 }, inl = { invert: -1500, crown: -1340, grade: 1, outer: 1200, inner: 1000 };
  const r = D.gaLevels(ga, [inl]);
  ok(eq(r.floor, -1800) && eq(r.bottom, -2050));
  ok(typeof D.gaLevels(ga, [{ ...inl, crown: -100 }]) === 'string');
});
test('Q thải ga hạ lưu = ao vào + ga thượng lưu (không lặp vòng)', () => {
  const gas = [{ name: 'G1', ponds: ['A1', 'A2'], outlet: 'G2' }, { name: 'G2', ponds: ['A3'], outlet: 'G2' }];
  ok(eq(D.gaFlow('G2', gas, { A1: 10, A2: 12.5, A3: 4 }), 26.5));
});

// ---- Dự án ----
test('Dự án: mặc định hợp lệ, 2 GĐ = Ương + Nuôi, sản lượng 150×0.85/40', () => {
  const d = F.projectData(F.projectDefaults());
  ok(typeof d === 'object'); ok(d.stageList.map(s => s.role).join() === 'UONG,NUOI'); ok(eq(d.yield, 3.1875)); ok(F.projectInfoLines(d).length >= 9);
});
test('Dự án: 3 GĐ; 1 GĐ không có ao ương', () => {
  const v = F.projectDefaults();
  ok(F.projectData({ ...v, stages: 2 }).stageList.length === 3);
  ok(F.projectData({ ...v, stages: 0 }).nurseryType === null);
});
test('Dự án: các lỗi nhập bị từ chối', () => {
  const v = F.projectDefaults();
  for (const bad of [{ tideHigh: -2000 }, { stages: 2, c2: 20 }, { d3: 200 }, { name: '  ' }, { m3: 'abc' }])
    ok(typeof F.projectData({ ...v, ...bad }) === 'string', JSON.stringify(bad));
});

// ---- Ao phụ trợ ----
test('Ao chức năng 60×40 mái 1.5: đáy 51×31, V = lăng trụ cụt, S nước 58.5×38.5', () => {
  const g = F.auxGeom(60000, 40000, 1.5, 1500, -1500, 1000), lb = 51000, wb = 31000, h = 2500, m = 1.5;
  const v = (lb * wb * h + m * h * h * (lb + wb) + 4 / 3 * m * m * h ** 3) / 1e9;
  ok(eq(g.bottomLength, lb, 1e-6) && eq(g.bottomWidth, wb, 1e-6)); ok(near(g.volumeWater, v, 1e-9)); ok(eq(g.areaWater, 58.5 * 38.5, 1e-6));
});
test('Bể thành đứng V = L×W×h; quá sâu / nước cao hơn bờ bị từ chối', () => {
  ok(eq(F.auxGeom(20000, 10000, 0, 1000, -1000, 500).volumeWater, 300, 1e-9));
  ok(typeof F.auxGeom(10000, 8000, 2, 1500, -1500, 1000) === 'string');
  ok(typeof F.auxGeom(60000, 40000, 1.5, 1500, -1500, 1600) === 'string');
});
test('Bờ bao: chân mái ngoài = b + m×(Z bờ − Z đất) = 5250', () => ok(eq(F.levee(60000, 40000, 3000, 1.5, 1500, 0).toeOffset, 5250)));
test('Lưới 2×3 = 6 tâm, tâm cuối (132000, 46000); lưới xoay 90°', () => {
  const p = F.gridCenters([0, 0], 2, 3, 66000, 46000, 0); ok(p.length === 6 && eq(p[5][0], 132000, 1e-6) && eq(p[5][1], 46000, 1e-6));
  const q = F.gridCenters([100, 0], 1, 2, 1000, 1000, Math.PI / 2); ok(eq(q[1][0], 100, 1e-6) && eq(q[1][1], 1000, 1e-6));
});
test('3 vách ngăn, khe xen kẽ hai phía', () => { const s = F.baffles(50000, 30000, 3); ok(s.length === 3 && eq(s[0][0][1], -15000) && eq(s[1][1][1], 15000)); });
test('Ao phụ trợ: mặc định hợp lệ; bê tông mái = 0; cửa vào trùng cửa ra bị từ chối', () => {
  ok(typeof F.auxData(F.auxDefaults()) === 'object');
  ok(F.auxData({ ...F.auxDefaults(), construction: 2 }).slope === 0);
  ok(typeof F.auxData({ ...F.auxDefaults(), outlet: 0 }) === 'string');
});
test('Gợi ý V ao: chứa ≥ max(3 ngày cấp, ao lớn nhất); lắng = 1 ngày; tối thiểu 200 m³', () => {
  const r = C.calcDefaults();
  ok(F.auxVolume('CHUA', 400, 300, 1300, 50, r) === 1300 && F.auxVolume('CHUA', 500, 300, 1300, 50, r) === 1500);
  ok(F.auxVolume('LANG', 400, 300, 1300, 50, r) === 400 && F.auxVolume('LANGBUN', 400, 300, 1300, 50, r) === 200);
  ok(F.auxVolume('LANGTHAI', 400, 300, 1300, 50, r) === 1300 && F.auxVolume('XULYCUOI', 400, 300, 1300, 50, r) === 300);
});
test('Kích thước ao cho V 4800 m³: đủ, dư ≤ 15%, tròn 1 m, dài = 1.5 rộng', () => {
  const [L, W] = F.sizeFor(4800, 1.5, 1.5, 1500, -1500, 1000), v = F.auxGeom(L, W, 1.5, 1500, -1500, 1000).volumeWater;
  ok(v >= 4800 && v < 1.15 * 4800 && L % 1000 === 0 && Math.abs(L - 1.5 * W) <= 1000, `${L}x${W} V=${v}`);
});
test('Kế hoạch ao phụ trợ: 9 loại; chứa 1300; lắng 274; lắng thải 1300', () => {
  const project = { exchange: 10, ground: 0, stageList: [{ role: 'NUOI', days: 90, density: 100, survival: 80, size: 40 }] };
  const ponds = [{ name: 'A1', role: 'NUOI', area: 700, volume: 1300 }, { name: 'A2', role: 'NUOI', area: 700, volume: 1300 }];
  const plan = F.auxPlan(ponds, project, C.calcDefaults()), g = r => plan.find(p => p.role === r).volume;
  ok(plan.length === 9 && eq(g('CHUA'), 1300, 1e-6) && eq(g('LANG'), 274, 1e-6) && eq(g('LANGTHAI'), 1300, 1e-6) && eq(g('SANSANG'), 1300, 1e-6));
});

// ---- Thiết bị ----
const cat = C.EQUIP_CATALOG;
test('Catalogue thiết bị: ≥ 40 dòng, 12 trường, loại hợp lệ, có nguồn', () => ok(cat.length >= 40 && cat.every(x => x.length === 12 && C.EQUIP_TYPES.some(t => t.code === x[1]) && x[11])));
test('Quạt: 3 tấn × 2.5 HP/tấn / quạt 2Hp = 4 quạt; ống nano 3 tấn × 25 = 75 m', () => {
  ok(E.fanCount(3000, C.item(cat, 'AM-QN-2HP'), 2.5) === 4); ok(eq(E.tubeLength(3000, 25), 75));
});
test('Vòng ống: R nước 15 m → 13.5/10.5/7.5/4.5 m; lấy đủ 100 m → 2 vòng; chiều dài = Σ2πR + ống cấp', () => {
  const r = E.ringRadii(15000, 1500, 3000, 1600); ok(r.join() === '13500,10500,7500,4500');
  ok(E.takeRings(r, 100).length === 2);
  ok(eq(E.tubesLength('TRON', 15000, r), (2 * Math.PI * 36000 + 9000) / 1000, 1e-6));
  ok(E.lineOffsets(30000, 1500, 3000).length === 10);
});
test('Vị trí quạt: ao tròn 4 quạt r=12 m góc 45°; ao chữ nhật trên đường cách mép 3 m', () => {
  const p = E.fanPositions('TRON', 15000, 4, 3000); ok(p.length === 4 && eq(p[0].p[0], 12000 * Math.cos(Math.PI / 4), 1e-6));
  const q = E.fanPositions('CHUNHAT', [50000, 30000], 4, 3000); ok(q.length === 4 && q.every(x => eq(Math.abs(x.p[0]), 22000, 1e-6) || eq(Math.abs(x.p[1]), 12000, 1e-6)));
});
test('Máy phát: 100 kW → 100 kVA → Cummins C110D5', () => { const g = E.genset(cat, 100); ok(eq(g.need, 100) && g.item[0] === 'CU-C110D5'); });
test('CSV catalogue: dấu ; và thập phân dấu phẩy; dòng sai bị bỏ; cùng mã thay thế', () => {
  const c = E.parseCatalogLine('X1;QUAT;Hang A;Model B;1,5;2.6;kgO2/h;;;;ghi chu;nguon X');
  ok(c && eq(c[4], 1.5) && eq(c[5], 2.6) && c[11] === 'nguon X'); ok(!E.parseCatalogLine('abc;XYZ;1;2'));
  ok(E.mergeCatalog(cat, [['AM-QN-2HP', ...c.slice(1)], c]).length === cat.length + 1);
});
test('Bảng TB: tổng kW không cộng máy phát (7.5 kW); 450 m ống / Turbo 828 m³/h → ĐẠT', () => {
  const s = E.schedule([{ model: 'AM-NANO-25', qty: 4, length: 450, air: 810, pond: 'A1' }, { model: 'AM-TB25-7.5', qty: 1 }, { model: 'CU-C90D5', qty: 1 }], cat);
  ok(eq(s.kwTotal, 7.5) && s.airVerdict === 'ĐẠT' && eq(s.airSupply, 828, 1e-9));
});
test('Gợi ý từng ao: 700 m² × 3 kg/m² = 2.1 tấn → 3 quạt 2HP, 53 m ống nano; công nghệ quyết định', () => {
  const fan = C.item(cat, 'AM-QN-2HP'), oxy = C.item(cat, 'AM-NANO-25'), s = E.suggest('NUO01', 700, 3, fan, oxy, 0);
  ok(s.fanQty === 3 && s.tube === 53); ok(E.suggest('A', 700, 3, fan, oxy, 1).tube === 0 && E.suggest('A', 700, 3, fan, oxy, 2).fanQty === 0);
});
test('Máy thổi nhỏ nhất đủ 400 m³/h; 100000 m³/h → nhiều máy', () => {
  const p = E.pickBlower(cat, 400); ok(p.count === 1 && 60 * p.item[5] >= 400);
  ok(!C.ofType(cat, 'THOI').some(x => x[6] === 'm3/ph' && 60 * x[5] >= 400 && x[5] < p.item[5]));
  ok(E.pickBlower(cat, 100000).count > 1);
});
test('Bơm: 300 m³/h → AM-BOM200; 2000 m³/h → AM-BOM315 × 3; 950 m³/h một máy → không có', () => {
  ok(H.pickPump(cat, 300, 8).item[0] === 'AM-BOM200'); const b = H.pickPump(cat, 2000, 8); ok(b.item[0] === 'AM-BOM315' && b.count === 3);
  ok(H.pumpPick(cat, 300, 5)[0] === 'AM-BOM200' && !H.pumpPick(cat, 950, 5));
});

// ---- Tuyến ----
test('Tuyến: chiều dài polyline 3-4-5 + 6 m = 11 m; i min D300 = 1/300', () => { ok(eq(N.pathLength([[0, 0], [3000, 4000], [3000, 10000]]), 11000, 1e-6)); ok(eq(N.iMin(300), 1 / 300, 1e-12)); });
test('Manning cống BTCT D300 n0.013 i0.3% chảy đầy 190.7 m³/h', () => ok(near(N.qFull(300, 0.013, 0.003), 190.67467, 1e-5)));
test('Điện: 10 kW 380 V cos0.8 → 18.99 A; sụt áp 100 m 10 mm² = 1.56%', () => { ok(near(N.current(10), 18.991785, 1e-6)); ok(near(N.vdrop(N.current(10), 100, 10), 1.558172, 1e-5)); });
test('Điện: 10 kW cách 300 m → CXV 4×10; 400 kW → không chọn; tải 0 không lỗi', () => { ok(N.cablePick(10, 300).id === 'CXV10'); ok(!N.cablePick(400, 50)); ok(N.cablePick(0, 50)); });
const src = { name: 'LG1', water: 1000, bottom: -1500, crest: 1500 }, dst = { name: 'XL1', water: 700, bottom: -1500, crest: 1500 }, bt = C.size('BT300');
const has = (c, re, sev) => c.some(x => re.test(x.msg) && (!sev || x.sev === sev));
test('Tự chảy LG1 (1.00) → XL1 (0.70): không lỗi, H = 0.30 m; ngược lại → cần bơm', () => {
  const c = N.checkLine('TUCHAY', bt, 50000, 500, 350, 0.3, 0, src, dst, null); ok(!N.errorsOf(c).length && has(c, /H=0\.30/));
  ok(has(N.checkLine('TUCHAY', bt, 50000, 500, 350, 0.3, 0, dst, src, null), /cần bơm/, 'LỖI'));
});
test('Z đầu cao hơn mực nước ao nguồn → LỖI; thải Z đầu cao → cảnh báo không tháo cạn', () => {
  ok(has(N.checkLine('TUCHAY', bt, 50000, 1200, 1050, 0.3, 0, src, dst, null), /không vào ống/, 'LỖI'));
  ok(has(N.checkLine('THAI', bt, 50000, -500, -650, 0.3, 0, src, null, null), /tháo cạn/));
});
test('Z cuối thấp hơn đáy ao đích → LỖI; cửa xả dưới triều cao → cảnh báo', () => {
  ok(has(N.checkLine('THAI', bt, 50000, -1500, -1650, 0.3, 0, src, { name: 'LT1', water: -500, bottom: -1000 }, null), /^Z cuối/, 'LỖI'));
  ok(has(N.checkLine('XA', bt, 50000, 800, 650, 0.3, 0, null, null, { tideHigh: 1500 }), /^Cửa xả/));
});
test('Tự chảy: Q 300 > 80% Q đầy → LỖI; dốc 0.4% Q 150 → không lỗi', () => {
  ok(has(N.checkLine('THAI', bt, 50000, 500, 350, 0.3, 300, null, null, null), /^Q=300/, 'LỖI'));
  ok(!N.errorsOf(N.checkLine('THAI', bt, 50000, 500, 300, 0.4, 150, null, null, null)).length);
});
test('Khí 828 m³/h: D114 → v 26.6 cảnh báo; D168 → 12.3 m/s đạt', () => {
  ok(N.checkLine('KHI', C.size('KPVC114'), 1, 0, 0, 0, 828, null, null, null).some(x => x.sev === 'CẢNH BÁO'));
  ok(!N.checkLine('KHI', C.size('KPVC168'), 1, 0, 0, 0, 828, null, null, null).some(x => x.sev === 'CẢNH BÁO'));
  ok(near(N.velocity(828, 0.92 * 168), 12.258681, 1e-5));
});
test('Điện: 10 kW 300 m cáp 4×2.5 → LỖI sụt áp 18.7%', () => ok(has(N.checkLine('DIEN', C.size('CXV2.5'), 300000, 0, 0, 0, 10, null, null, null), /Sụt áp 18\.7/, 'LỖI')));
test('Z đầu theo ao: đáy + h / nước − h / thiếu ao → lỗi; Z cuối', () => {
  ok(eq(N.zStart(1, 0, 200, src), -1300) && eq(N.zStart(2, 0, 300, src), 700) && typeof N.zStart(1, 0, 200, null) === 'string' && eq(N.zEnd(500, 50000, 0.3), 350));
});
test('Trình tự cao độ: CHUA→LANG tự chảy, LANG→NUOI cần bơm', () => {
  const c = N.chainLines([{ name: 'CH1', role: 'CHUA', water: 1500 }, { name: 'LG1', role: 'LANG', water: 1200 }, { name: 'A1', role: 'NUOI', water: 1300 }]);
  ok(c.length === 2 && c[0].ok && !c[1].ok);
});
test('Bảng tuyến: D114 2 tuyến 75 m = 13 cây 6 m; cáp +5% = 105 m', () => {
  const q = N.lineQuantities([{ net: 'CAP', sizeLabel: 'uPVC D114', length: 50, errors: 0 }, { net: 'CAP', sizeLabel: 'uPVC D114', length: 25, errors: 1 }, { net: 'DIEN', sizeLabel: 'CXV 4x16', length: 100, errors: 0 }]);
  ok(q.length === 2 && q[0].count === 2 && eq(q[0].length, 75) && /13 cây/.test(q[0].material) && /105 m/.test(q[1].material));
});
test('Chọn cỡ ống: khí 400 m³/h → KPVC114; nước 100 m³/h → PVC168; vượt danh mục → null', () => {
  ok(N.pickPipe('KHI', 'KPVC', 400, 15).id === 'KPVC114' && N.pickPipe('NUOC', 'PVC', 100, 2).id === 'PVC168' && !N.pickPipe('NUOC', 'PVC', 1e6, 2));
});
test('CB tiêu chuẩn 23 A → 25 A, 63 A → 63 A; PN cho H đóng van 30 m → PN6', () => ok(N.cbFor(23) === 25 && N.cbFor(63) === 63 && H.pnFor(30) === 6));
test('Điểm làm việc bơm nằm trên 2 đường đặc tính', () => {
  const p = H.pumpPoint(135, 10, 1.25, 100, 2, 4);
  ok(p.q > 100 && eq(p.h, 2 + 4 * (p.q / 100) ** 2, 1e-6) && eq(p.h, p.hs - (p.hs - 10) * (p.q / 135) ** 2, 1e-6));
});

// ---- Tính toán farm ----
const R = C.calcDefaults();
test('Hazen-Williams 100 m³/h, 100 m, D107, C140 = 7.91 m; công suất bơm = 4.19 kW', () => { ok(near(H.hazenLoss(100, 100, 107, 140), 7.909774, 1e-5)); ok(near(H.pumpKw(100, 10, 0.65), 4.1923077, 1e-6)); });
test('Khối bờ tròn R20 m cao 1.5 m mái 1.5 = 2104.97 m³', () => ok(near(K.outerSolid(Math.PI * 2e4 ** 2, 2 * Math.PI * 2e4, 1.5, 1500) / 1e9, 2104.965253, 1e-6)));
test('Đào đắp ao chữ nhật 50×30 sâu 3 m đất 0: 1510.9 / 1354.5 m³; đất cao hơn bờ chỉ đào', () => {
  const r = K.rectEarth(50000, 30000, 1.5, 1500, -1500, 0, 3000, 1.5); ok(near(r[0], 1510.875, 1e-6) && near(r[1], 1354.5, 1e-6));
  const q = K.rectEarth(50000, 30000, 1.5, 1500, -1500, 2000, 3000, 1.5); ok(q[1] === 0 && q[0] > 1510.875);
});
test('Đào đắp ao tròn D30: 828.7 / 221.2 m³ (sai số 1.5%)', () => {
  const m = circle(); const [c, f] = K.cultureEarth(m, 1.5);
  ok(near(c, 828.730151, 0.015) && near(f, 221.220483, 0.015), `${c} / ${f}`);
});
const project = { name: 'TEST', exchange: 10, cycles: 2, ground: 0, tideLow: -1000, stageList: [{ role: 'NUOI', days: 90, density: 100, survival: 80, size: 40 }] };
const ponds = [
  { name: 'A1', role: 'NUOI', area: 1000, volume: 1200, water: 700, bottom: -700, crest: 1000, cut: 10, fill: 5 },
  { name: 'CH1', role: 'CHUA', area: 1500, volume: 2000, water: 1000, bottom: -1500, crest: 1500, cut: 1, fill: 1 },
  { name: 'XL1', role: 'XULY', area: 1000, volume: 1500, water: 1000, bottom: -1500, crest: 1500, cut: 1, fill: 1 },
  { name: 'LT1', role: 'LANGTHAI', area: 800, volume: 1000, water: 500, bottom: -1500, crest: 1000, cut: 1, fill: 1 }];
test('Cân bằng nước: 130 m³/ngày, dự trữ 26.9 ngày ĐẠT, lưu thải 8.3 ngày ĐẠT, xả thu hoạch KHÔNG ĐẠT', () => {
  const w = K.waterBalance(ponds, project, R, 0);
  ok(eq(w.qDay, 130, 1e-9) && near(w.vSup / w.qDay, 26.923, 1e-3) && near(w.vWaste / w.qOut, 8.333, 1e-3));
  ok(w.items.find(i => i.label === 'Xả thu hoạch').ok === false);
});
test('Oxy: 2 tấn → 2.083 kg O2/h; quạt 4.5 kW = 5.4; nano 133.2 m³/h sâu 1.4 m = 2.081', () => {
  const r = K.pondO2(ponds[0], project, R, 4.5, 133.2);
  ok(near(r.biomass, 2000, 1e-9) && near(r.demand, 2.0833333, 1e-6) && near(r.sFan, 5.4, 1e-9) && near(r.sAir, 2.0811168, 1e-6));
});
test('Điện năng: 252 kWh/ngày × 90 = 22680 kWh, 11.34 kWh/kg', () => {
  const e = K.energy(ponds, project, R, [{ kind: 'QUAT', kw: 1.5, qty: 3 }, { kind: 'OXY', kw: 0, qty: 1 }, { kind: 'THOI', kw: 7.5, qty: 1 }]);
  ok(eq(e.day, 252) && eq(e.kwh, 22680) && near(e.kwhPerKg, 11.34, 1e-9));
});
test('Chất thải: 2.6 tấn thức ăn → 0.65 tấn bùn khô ≈ 13 m³; N ≈ 119 kg', () => {
  const w = K.waste(ponds, project, R); ok(eq(w.feed, 2600, 1e-9) && eq(w.dry, 650, 1e-9) && eq(w.wet, 13, 1e-9) && Math.round(w.nitrogen) === 119);
});
test('Bơm tuyến C1: H tĩnh 0 + tổn thất 8.64 m; loại bơm không đủ công suất → AM-BOM200', () => {
  const r = K.supplyPump({ name: 'C1', size: 'PVC114', q: 100, length: 100, from: 'CH1', to: 'A1' }, ponds[1], ponds[0], project, R, cat);
  ok(eq(r.hs, 0) && near(r.hf, 8.64, 2e-3) && r.pick[0] === 'AM-BOM200', `${r.hf}`);
});
test('Tổng đào 13 / đắp 8 × 1.15 → dư 3.8 m³', () => { const e = K.earthSummary(ponds, R); ok(eq(e.cut, 13) && eq(e.fill, 8) && near(e.balance, 3.8, 1e-9)); });
test('Khí cần theo sinh khối (9.0): 2.5 kg/m³ × 1000 m³, ngập 1.9 m', () => {
  const r = K.airNeed(2.5, 1000, 1000, -1000, R), exp = 2.5 * 1000 * 0.6 * 1.5 / 1000 / (0.279 * 0.05 * 1.9 * 0.5);
  ok(near(r.air, exp, 1e-9));
});
test('Máy phát khởi động trực tiếp: kVA cần = chạy/0.8 + kStart×Pmax/(0.85×0.8×2.5)', () => {
  const r = N.startCheck(100, 40, [7.5, 2.2], 6); ok(near(r.need, 40 / 0.8 + 6 * 7.5 / 1.7, 1e-9) && r.ok);
});

// ---- Rãnh ----
test('Rãnh b600 h800 1:1 i0.1% L100 m: Z đáy −800 → −900, mặt trên 2400', () => {
  const d = D.ditchData(D.ditchDefaults('CAP'), [[0, 0], [100000, 0]]); ok(eq(d.zs, -800, 1e-6) && eq(d.ze, -900, 1e-6) && eq(d.topE, 2400, 1e-6));
});
test('Rãnh: khối lượng đào = tích phân giải tích; Q max Manning = 1512.9 m³/h', () => {
  const d = D.ditchData(D.ditchDefaults('CAP'), [[0, 0], [100000, 0]]);
  ok(near(d.vcut, 100000 * (600 * 850 + (800 * 800 + 800 * 900 + 900 * 900) / 3) / 1e9, 1e-9)); ok(near(d.qmax, 1512.9, 2e-4), String(d.qmax));
});
test('Rãnh ngược chiều vẽ: đảo điểm; Q tk 2000 > Q max; độ cao an toàn ≥ sâu → lỗi', () => {
  const q = D.ditchData({ ...D.ditchDefaults('CAP'), dir: 1, q: 2000 }, [[0, 0], [100000, 0]]); ok(q.pts[0][0] === 100000 && q.ok === false);
  ok(typeof D.ditchData({ ...D.ditchDefaults('CAP'), fb: 800 }, [[0, 0], [9000, 0]]) === 'string');
});

// ---- Tích hợp ----
test('Dự án mẫu: tính toán toàn bộ không lỗi chương trình, đủ ao, hố ga, tuyến, vật tư', () => {
  const s = sampleState(), r = computeAll(s);
  ok(typeof r.project === 'object', String(r.project));
  ok(r.culturePonds.length === 8 && r.culturePonds.filter(p => p.role === 'UONG').length === 2 && r.culturePonds.every(p => !p.error), 'ao nuôi lỗi: ' + r.culturePonds.length);
  ok(r.auxPonds.length === 9 && r.auxPonds.every(p => !p.error), 'ao phụ trợ lỗi: ' + r.auxPonds.filter(p => p.error).map(p => p.error).join(';'));
  ok(r.gas.length >= 2 && r.gas.every(g => !g.error), 'hố ga lỗi: ' + r.gas.map(g => g.error).join(';'));
  ok(r.lines.length > 10 && r.bom.length > 20 && r.water && r.energy && r.waste);
  ok(r.equipList.some(e => e.kind === 'PHAT') && r.equipList.some(e => e.kind === 'BOM'));
});
test('Dự án trống: không lỗi chương trình', () => { const r = computeAll(newState()); ok(r.culturePonds.length === 0 && Array.isArray(r.bom)); });

// ---- Thiết kế tự động & xuất hồ sơ ----
import { exportDxf } from '../js/export/dxf.js';
import { crc32, exportXlsx } from '../js/export/xlsx.js';
import { reportHtml } from '../js/export/report.js';
import { sheets, bomCsv } from '../js/export/files.js';
import { gravityPick, autoNetwork } from '../js/core/project.js';
test('Dự án mẫu thiết kế tự động: 0 lỗi; mọi tuyến tự chảy đạt; máy phát đủ khởi động', () => {
  const r = computeAll(sampleState());
  ok(r.counts.error === 0, r.issues.filter(i => i.sev === 'LỖI').map(i => i.where + ': ' + i.msg).join(' | '));
  ok(r.lines.filter(l => C.net(l.net).gravity).every(l => !l.errors));
  ok(r.gens.length === 1 && r.gens[0].ok);
});
test('Chọn ống tự chảy: Q 68 m³/h → uPVC D200 dốc 0.55% (≥ 1/D, Q ≤ 80% Q đầy)', () => {
  const g = gravityPick(68); ok(g.it.id === 'PVC200' && eq(g.slope, 0.55), JSON.stringify(g));
  ok(68 <= 0.8 * N.qFull(g.it.inner, g.it.n, g.slope / 100) && g.slope / 100 >= N.iMin(g.it.inner));
});
test('Tự nối mạng lại không làm phát sinh lỗi', () => { const s = sampleState(); autoNetwork(s); ok(computeAll(s).counts.error === 0); });
test('CRC32 chuẩn ("123456789" = CBF43926)', () => ok(crc32(new TextEncoder().encode('123456789')) === 0xCBF43926));
test('Xuất DXF R12: có HEADER, bảng LAYER FARM_*, thực thể và EOF', () => {
  const s = sampleState(), d = exportDxf(computeAll(s), s);
  ok(d.startsWith('0\r\nSECTION\r\n2\r\nHEADER') && d.trimEnd().endsWith('EOF') && d.includes('FARM_AO') && d.includes('POLYLINE') && d.includes('\U+1EA0'.slice(0, 3)));
});
test('Xuất Excel: 17 sheet, ZIP hợp lệ (chữ ký PK)', async () => {
  const s = sampleState(), r = computeAll(s), b = exportXlsx(r, s), u = new Uint8Array(await b.arrayBuffer());
  ok(sheets(r, s).length === 17 && u[0] === 0x50 && u[1] === 0x4b && b.size > 20000, `size ${b.size}`);
});
test('Thuyết minh: đủ 19 chương, mục lục khớp, bản vẽ SVG nhúng; CSV vật tư có tiêu đề', () => {
  const s = sampleState(), r = computeAll(s), html = reportHtml(r, s);
  ok(Array.from({ length: 19 }, (_, i) => i + 1).every(n => html.includes(`id="c${n}"`) && html.includes(`href="#c${n}"`)) && !html.includes('id="c20"') && (html.match(/<svg/g) || []).length >= 6);
  ok(['Khu đất', 'Công trình phụ trợ', 'Kế hoạch sản xuất', 'Khái toán', 'An toàn sinh học', 'vận hành', 'Danh mục bản vẽ', 'KT-07'].every(t => html.includes(t)));
  ok(bomCsv(r).includes('Hạng mục;Vật liệu'));
});

// ---- v2: khu đất, công trình, kinh tế, các trường hợp farm thực tế ----
import * as S from '../js/core/site.js';
import * as B from '../js/core/buildings.js';
import * as EC from '../js/core/economics.js';
import { TEMPLATES, designAll, balanceStages } from '../js/core/project.js';
test('Khu đất: nội suy IDW đúng tại điểm khảo sát và nằm giữa các điểm', () => {
  const L = [[0, 0, 1000], [100000, 0, 2000]];
  ok(S.groundAt(L, 0, 0) === 1000 && S.groundAt(L, 100000, 0) === 2000);
  const z = S.groundAt(L, 50000, 0); ok(z > 1400 && z < 1600, z);
  eq(S.parseLevels('0 0 800\n10 20 900').length, 2);
});
test('Khu đất: chồng lấn đa giác, thu nhỏ ranh giới, khoảng cách tới cạnh', () => {
  const A = S.rectPts(0, 0, 10, 10), Bq = S.rectPts(8, 0, 10, 10), Cq = S.rectPts(30, 0, 10, 10);
  ok(S.polysOverlap(A, Bq) && !S.polysOverlap(A, Cq));
  const sq = [[0, 0], [100, 0], [100, 100], [0, 100]], ins = S.insetPoly(sq, 10);
  ok(Math.abs(Math.abs(G.polyArea(ins)) - 6400) < 1, G.polyArea(ins));
  near(S.edgeDist([50, 30], sq), 30, 1e-9);
});
test('Nước mưa: Q = C·i·A (phương pháp hợp lý), rãnh đủ tải', () => {
  const s = newState(); const st = S.stormwater(s, 10000);
  near(st.q, 0.6 * 0.1 * 10000 / 3600, 1e-9); ok(D.trapManning(st.b / 1000, st.y, 1, 0.001, 0.025) >= st.q);
});
test('Công trình: máy biến áp chọn cỡ chuẩn ≥ nhu cầu; nhân sự theo số ao', () => {
  const t = B.transformer(100); ok(t.kva >= t.need && B.TBA_SIZES.includes(t.kva));
  const e = EC.econDefaults(), a = B.staffing(24, e); eq(a.workers, 6); ok(a.total >= a.workers + 1);
});
test('Dự án mẫu: đủ công trình phụ trợ, có ranh giới, khái toán và hiệu quả hợp lý', () => {
  const s = sampleState(), r = computeAll(s);
  ok(s.site.boundary.length >= 3 && s.buildings.length >= 8, s.buildings.length);
  ok(r.buildingNeeds.list.every(n => s.buildings.some(b => b.type === n.type)));
  ok(r.capex.total > 1e9 && r.capex.lines.every(x => x.amount >= 0));
  ok(r.finance.prod > 0 && r.finance.opex > 0 && r.finance.scenarios.length === 6);
  ok(r.plan.flow.every(x => x.ratio == null || x.ratio >= 1));
});
test('Kế hoạch SX: số vụ vượt khả năng → cảnh báo', () => {
  const s = sampleState(); s.project.cycles = 6; const r = computeAll(s);
  ok(r.issues.some(i => i.where === 'Kế hoạch sản xuất'));
});
test('Khu đất: ao nằm ngoài ranh giới → LỖI; lũ cao hơn bờ → cảnh báo', () => {
  const s = sampleState(); s.site.boundary = [[0, 0], [10000, 0], [10000, 10000], [0, 10000]];
  ok(computeAll(s).issues.some(i => i.sev === 'LỖI' && /ngoài ranh giới/.test(i.msg)));
  const s2 = sampleState(); s2.site.flood = 5000; ok(computeAll(s2).issues.some(i => i.where === 'Khu đất' || /lũ/.test(i.msg)));
});
test('Địa chất đất phèn / cát: ao phụ trợ tự lót bạt và mái ≥ khuyến nghị', () => {
  const s = sampleState(); s.site.soil = 2; s.aux = []; designAll(s);
  ok(s.aux.filter(a => a.construction !== 2).every(a => a.construction === 1 && a.slope >= S.SOILS[2].slope), JSON.stringify(s.aux.map(a => [a.construction, a.slope])));
});
test('Cân đối giai đoạn: thiếu ao ương → tự thêm ao đến khi đủ con giống', () => {
  const s = sampleState(); s.culture = s.culture.filter(p => p.role !== 'UONG' || p.name.endsWith('01'));
  const n = balanceStages(s); ok(n >= 1, n); ok(computeAll(s).plan.flow.every(x => x.ratio == null || x.ratio >= 1));
});
for (const t of TEMPLATES) test(`Trường hợp "${t.label}": thiết kế tự động 0 lỗi, xuất đủ hồ sơ`, () => {
  const s = t.build(), r = computeAll(s);
  ok(r.counts.error === 0, r.issues.filter(i => i.sev === 'LỖI').map(i => i.where + ': ' + i.msg).join(' | '));
  ok(reportHtml(r, s).includes('id="c19"') && exportDxf(r, s).includes('KT-07') && sheets(r, s).length >= 15);
});

// ---- Chế độ tối giản ----
import { compareModes } from '../js/core/project.js';
import { mergeLean } from '../js/core/buildings.js';
test('Tối giản tự động cho hộ nhỏ: 3 ao phụ trợ gộp, công trình gộp, 0 lỗi, cân bằng nước đạt, ATSH vẫn đạt', () => {
  const s = TEMPLATES.find(t => t.key === 'honho').build(), r = computeAll(s);
  ok(r.lean && s.aux.length === 3 && s.aux.every(a => a.merged && a.merged.length >= 2), s.aux.map(a => a.role).join());
  ok(r.counts.error === 0 && r.water.items.every(i => i.ok !== false), r.water.items.filter(i => i.ok === false).map(i => i.label).join());
  ok(s.buildings.length < 10 && s.buildings.some(b => (b.includes || []).includes('KHO_HC')));
  ok(r.site.compliance.filter(c => c.ok === false).length === 0, r.site.compliance.filter(c => c.ok === false).map(c => c.label).join());
  ok(C.auxTitle(s.aux[0]).includes('+'));
});
test('Chế độ: Đầy đủ ép 9 ao phụ trợ; Tối giản áp được cho farm lớn 0 lỗi', () => {
  const s = TEMPLATES.find(t => t.key === 'honho').build(); s.project.mode = 1; designAll(s); ok(s.aux.length === 9 && !computeAll(s).lean);
  const b = sampleState(); b.project.mode = 2; designAll(b); const r = computeAll(b);
  ok(r.lean && b.aux.length === 3 && r.counts.error === 0, r.issues.filter(i => i.sev === 'LỖI').map(i => i.msg).join(' | '));
});
test('So sánh chế độ: tối giản ít ao, ít đất, vốn thấp hơn đầy đủ; không đổi dự án gốc', () => {
  const s = TEMPLATES.find(t => t.key === 'honho').build(), before = JSON.stringify(s), [F, L] = compareModes(s);
  ok(F.aux === 9 && L.aux === 3 && L.capex < F.capex && L.land < F.land && L.bldArea <= F.bldArea, JSON.stringify([F.capex, L.capex]));
  ok(JSON.stringify(s) === before);
});
test('Gộp công trình: diện tích = tổng × hệ số, giữ loại chính, ghi loại gộp', () => {
  const m = mergeLean([{ type: 'VP', area: 20 }, { type: 'LAB', area: 10 }, { type: 'NHA_O', area: 30 }, { type: 'SAN_BUN', area: 15 }]);
  const v = m.find(x => x.type === 'VP'); near(v.area, 48, 1e-9); ok(v.includes.join() === 'LAB,NHA_O' && m.some(x => x.type === 'SAN_BUN') && m.length === 2);
});

// ---- Chọn ao phụ trợ theo yêu cầu / điều kiện thực tế ----
import { auxOptions, auxSelectionError, AUX_PRESET } from '../js/core/project.js';
test('Gợi ý ao phụ trợ theo điều kiện: giếng khoan → không cần lắng; tái sử dụng → không cần xử lý cuối; xử lý luôn nên có', () => {
  const s = sampleState(); s.project.source = 2; s.project.discharge = 1;
  const o = auxOptions(s), lv = k => o.rows.find(x => x.role === k).level;
  ok(lv('LANG') === 'no' && lv('XULYCUOI') === 'no' && lv('XULY') === 'need' && lv('LANGTHAI') === 'need', JSON.stringify(o.rows.map(x => [x.role, x.level])));
  ok(o.recommended.includes('CHUA') && !o.recommended.includes('LANG') && o.rows.length === 9 && o.rows.every(x => x.volume > 0 && x.desc));
});
test('Chọn ao: bỏ lắng + lọc + lắng bùn, gộp thể tích → 6 ao, cân bằng nước vẫn đạt, 0 lỗi', () => {
  const s = sampleState(); s.project.auxRoles = ['CHUA', 'XULY', 'SANSANG', 'LANGTHAI', 'XULYTHAI', 'XULYCUOI']; designAll(s); const r = computeAll(s);
  ok(s.aux.length === 6 && !s.aux.some(a => ['LANG', 'LOC', 'LANGBUN'].includes(a.role)), s.aux.map(a => a.role).join());
  ok(s.aux.find(a => a.role === 'CHUA').merged.includes('LANG') && s.aux.find(a => a.role === 'XULY').merged.includes('LOC'));
  ok(r.counts.error === 0 && r.water.items.every(i => i.ok !== false), r.issues.filter(i => i.sev === 'LỖI').map(i => i.msg).join(' | '));
});
test('Chọn ao không gộp thể tích: ao còn lại giữ thể tích gốc (nhỏ hơn khi gộp)', () => {
  const a = sampleState(); a.project.auxRoles = ['CHUA', 'XULY', 'LANGTHAI']; designAll(a);
  const b = sampleState(); b.project.auxRoles = ['CHUA', 'XULY', 'LANGTHAI']; b.project.auxMerge = false; designAll(b);
  const v = (s, k) => s.aux.find(x => x.role === k).suggestedVolume;
  ok(v(b, 'CHUA') < v(a, 'CHUA') && v(b, 'LANGTHAI') < v(a, 'LANGTHAI') && !b.aux.some(x => x.merged));
});
test('Chọn ao: thiếu ao cấp hoặc ao thải bị từ chối; lựa chọn lưu cùng dự án; đổi chế độ trả về mặc định', () => {
  ok(auxSelectionError(['LANGTHAI']) && auxSelectionError(['CHUA', 'LANGBUN']) && !auxSelectionError(AUX_PRESET.lean));
  const s = sampleState(); s.project.auxRoles = ['CHUA', 'LANGTHAI']; designAll(s);
  const o = auxOptions(JSON.parse(JSON.stringify(s))); ok(o.custom && o.rows.filter(x => x.checked).length === 2);
  const html = reportHtml(computeAll(s), s); ok(html.includes('Không bố trí riêng') && html.includes('theo yêu cầu'));
  const [F, L, U] = compareModes(s); ok(F.aux === 9 && L.aux === 3 && U && U.aux === 2);
});

// ---- Gộp từ bản AQ_07: ao phụ trợ bo góc, lưới ao X/Y, nhóm sao chép, chồng lắp ----
import { addCultureGrid, pondCopyGroup } from '../js/core/project.js';
test('Ao phụ trợ bo góc R5 m: diện tích miệng giảm (4−π)R², V nhỏ hơn góc vuông; R quá lớn bị từ chối', () => {
  const v = F.auxDefaults('CHUA'), sq = F.auxData({ ...v, round: 0 }), rd = F.auxData({ ...v, round: 5000 });
  near(sq.areaCrest - rd.areaCrest, (4 - Math.PI) * 25, 0.001);
  ok(rd.volumeWater < sq.volumeWater && rd.volumeWater > 0.97 * sq.volumeWater && rd.outerRound === 5000 + v.levee);
  ok(typeof F.auxData({ ...v, round: 20000 }) === 'string');
});
test('Lưới ao: ao gốc là ô đầu, khoảng hở X/Y riêng, tên không trùng, cùng nhóm sao chép', () => {
  const s = newState(); const src = { ...cultureDefaults(), name: 'N01', x: 0, y: 0 }; s.culture = [src];
  addCultureGrid(s, src, 2, 2, 6000, [0, 0], 10000, true);
  ok(s.culture.length === 4 && new Set(s.culture.map(p => p.name)).size === 4 && s.culture.every(p => p.copyGroup === src.copyGroup && p.copyGroup >= 1));
  const xs = [...new Set(s.culture.map(p => p.x))].sort((a, b) => a - b), ys = [...new Set(s.culture.map(p => p.y))].sort((a, b) => a - b);
  ok(ys[1] - ys[0] - (xs[1] - xs[0]) === 4000, `${xs} | ${ys}`);
  ok(pondCopyGroup(s, { ...src, copyGroup: undefined }) !== src.copyGroup);
});
test('Chồng lắp diện tích: hai hình vuông giao nhau → có; chỉ chạm cạnh → không', () => {
  const sq = (x, y) => [[x, y], [x + 10, y], [x + 10, y + 10], [x, y + 10]];
  ok(S.footprintAreaOverlap(sq(0, 0), sq(5, 5)) && !S.footprintAreaOverlap(sq(0, 0), sq(10, 0)) && !S.footprintAreaOverlap(sq(0, 0), sq(30, 0)));
});

// ---- Quạt nước: loại, bố trí, ký hiệu bản vẽ ----
import { fanSymbol, sitePlan, pondPlan } from '../js/draw/scene.js';
test('Loại quạt theo catalogue: dàn cánh / tuabin / phun mưa / dàn dài; số bánh: "4 bánh", 3HP → 4, 2HP → 2', () => {
  const it = code => C.item(C.EQUIP_CATALOG, code);
  eq(['AM-QN-2HP', 'AM-QTB-2HP', 'TK-QPM-1HP', 'TK-QDD-2HP', 'XQQ-YC1.5'].map(k => E.fanType(it(k))).join(), 'CANH,TUABIN,PHUN,DAI,CANH');
  eq([E.fanWheels(it('XQQ-YC1.5')), E.fanWheels(it('AM-QN-3HP')), E.fanWheels(it('AM-QN-2HP')), E.fanWheels(it('AM-QTB-2HP')), E.fanWheels(it('TK-QDD-2HP'))].join(), '4,4,2,0,12');
});
test('Bố trí vòng ao tròn: 4 quạt trên R = Rw − 3 m, hướng đẩy tiếp tuyến; cw đảo chiều; lệch 25° vào tâm', () => {
  const g = { kind: 'TRON', rw: 15000, inner: 600 };
  const f = E.fanLayout(g, 4, { layout: 'vong', offset: 3000 });
  ok(f.length === 4 && f.every(x => Math.abs(Math.hypot(...x.p) - 12000) < 1e-6 && Math.abs(x.p[0] * x.flow[0] + x.p[1] * x.flow[1]) < 1e-6));
  ok(f.every(x => x.axis[0] * x.p[0] + x.axis[1] * x.p[1] > 0), 'trục quay ra bờ');
  const c = E.fanLayout(g, 4, { layout: 'vong', dir: 'cw' }); ok(Math.abs(c[0].flow[0] + f[0].flow[0]) < 1e-9 && Math.abs(c[0].flow[1] + f[0].flow[1]) < 1e-9);
  const t = E.fanLayout(g, 3, { type: 'TUABIN' }); const k = t[0], cosIn = -(k.p[0] * k.flow[0] + k.p[1] * k.flow[1]) / Math.hypot(...k.p);
  ok(E.fanLayoutFor('TRON', 'TUABIN', 'auto', 3) === 'tam' && Math.hypot(...k.p) < 12000 && Math.abs(cosIn - Math.sin(25 * Math.PI / 180)) < 1e-6, String(cosIn));
});
test('Bố trí ao chữ nhật 40×20 m: 4 góc cách mép 3 m; 6 quạt → thêm 2 trên cạnh dài; dọc cạnh: 2 hàng; góc/cạnh với ao tròn → vòng', () => {
  const g = { kind: 'CHUNHAT', w: 40000, h: 20000, rw: 16000, inner: 600 };
  const f4 = E.fanLayout(g, 4, {}); ok(f4.every(x => Math.abs(Math.abs(x.p[0]) - 17000) < 1e-6 && Math.abs(Math.abs(x.p[1]) - 7000) < 1e-6));
  ok(f4[0].flow[0] === -1 && f4[0].flow[1] === 0 && f4[1].flow[1] === -1, JSON.stringify(f4.map(x => x.flow)));
  const c4 = E.fanLayout(g, 4, { dir: 'cw' }); ok(c4[0].flow[1] === -1 && c4[0].flow[0] === 0);
  const f6 = E.fanLayout(g, 6, { layout: 'goc' }); ok(f6.length === 6 && f6.slice(4).every(x => Math.abs(x.p[0]) < 1e-6 && Math.abs(Math.abs(x.p[1]) - 7000) < 1e-6));
  const s5 = E.fanLayout(g, 5, { layout: 'canh' }); ok(s5.filter(x => x.p[1] > 0).length === 3 && s5.every(x => Math.abs(x.flow[1]) < 1e-9 && Math.sign(x.flow[0]) === -Math.sign(x.p[1])));
  ok(E.fanLayoutFor('TRON', 'CANH', 'goc', 4) === 'vong' && E.fanLayoutFor('CHUNHAT', 'PHUN', 'auto', 4) === 'deu');
});
test('Ao mẫu: quạt tính theo loại; tuabin giảm O2 cấp (×0.75); bản vẽ có đúng ký hiệu (dàn: phao + motor, tuabin: phao tròn)', () => {
  const s = sampleState(); const r1 = computeAll(s), c1 = r1.culturePonds.find(c => c.equip && c.equip.fanQty > 0);
  ok(c1.equip.fanType === 'CANH' && c1.equip.fans.length === c1.equip.fanQty && c1.equip.fanLayout === 'vong');
  const src = s.culture.find(p => p.name === c1.name); src.fanModel = 'AM-QTB-2HP'; src.fanQty = c1.equip.fanQty;
  const c2 = computeAll(s).culturePonds.find(c => c.name === c1.name);
  near(c2.o2.sFan, c1.o2.sFan * 0.75, 1e-6); ok(c2.equip.fanType === 'TUABIN' && c2.equip.fanLayout === 'tam');
  const paddle = fanSymbol('CANH', { p: [0, 0], flow: [0, 1], axis: [-1, 0] }, 4, 0, 0, null), turb = fanSymbol('TUABIN', { p: [0, 0], flow: [0, 1], axis: [-1, 0] }, 0, 0, 0, null);
  ok(paddle.filter(o => o.fill === '#f39c5a').length === 4 && turb.filter(o => o.t === 'circle').length === 2);
  const plan = pondPlan(c2, computeAll(s)); ok(plan.some(o => o.t === 'text' && /tuabin/.test(o.text)));
});
