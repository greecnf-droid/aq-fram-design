// AQ FRAM DESIGN — dữ liệu chuẩn: vai trò ao, loại thiết bị, catalogue thiết bị, cỡ ống/cáp, quy tắc.
// Nguồn số liệu: chuyển nguyên từ TAOAO 9.1 (TAOFARM GD2..GD5, 8.4, 9.0, 9.1).

// Ao nuôi (culture) — mã, nhãn, tiền tố mã ao 3 chữ
export const CULTURE_ROLES = [
  { code: 'NUOI', label: 'Ao nuôi', prefix: 'NUO' },
  { code: 'UONG', label: 'Ao ương', prefix: 'UON' },
  { code: 'GD2', label: 'Ao nuôi GĐ2', prefix: 'NG2' },
];

// Ao phụ trợ: mã, nhãn, tiền tố, màu, số vách mặc định, kết cấu mặc định (0 đất, 1 lót bạt, 2 bê tông)
export const AUX_ROLES = [
  { code: 'CHUA', label: 'Ao chứa', prefix: 'CHU', color: '#2f80ed', baffles: 0, construction: 0 },
  { code: 'LANG', label: 'Ao lắng', prefix: 'LAN', color: '#56ccf2', baffles: 3, construction: 0 },
  { code: 'LOC', label: 'Ao lọc sinh học', prefix: 'LOC', color: '#27ae60', baffles: 0, construction: 1 },
  { code: 'XULY', label: 'Ao xử lý', prefix: 'XLY', color: '#9b51e0', baffles: 0, construction: 1 },
  { code: 'SANSANG', label: 'Ao sẵn sàng', prefix: 'SSA', color: '#00b894', baffles: 0, construction: 1 },
  { code: 'LANGBUN', label: 'Ao lắng phân / bùn', prefix: 'LBU', color: '#a0522d', baffles: 0, construction: 1 },
  { code: 'LANGTHAI', label: 'Ao lắng thải', prefix: 'LTH', color: '#d35400', baffles: 3, construction: 0 },
  { code: 'XULYTHAI', label: 'Ao xử lý thải sinh học', prefix: 'XLT', color: '#c0392b', baffles: 0, construction: 0 },
  { code: 'XULYCUOI', label: 'Ao xử lý cuối', prefix: 'XLC', color: '#7f8c8d', baffles: 0, construction: 0 },
];
export const AUX_ORDER = AUX_ROLES.map(r => r.code);
export const CONSTRUCTIONS = ['Ao đất', 'Ao đất lót bạt HDPE', 'Bê tông / tường đứng'];
export const SIDES = ['Trái (−X)', 'Phải (+X)', 'Dưới (−Y)', 'Trên (+Y)'];

export const SUPPLY_ROLES = ['CHUA', 'LANG', 'LOC', 'XULY', 'SANSANG'];
export const READY_ROLES = ['XULY', 'SANSANG'];
export const WASTE_ROLES = ['LANGBUN', 'LANGTHAI', 'XULYTHAI', 'XULYCUOI'];

// Tên ao phụ trợ, kể cả ao gộp ở chế độ tối giản (src = dữ liệu nhập của ao)
export function auxTitle(src) {
  if (!src || !Array.isArray(src.merged) || src.merged.length < 2) return roleLabel(src && src.role);
  return 'Ao ' + src.merged.filter(c => c !== 'LANGBUN').map(c => roleLabel(c).replace(/^Ao /, '')).join(' + ');
}
export function roleLabel(code) {
  const r = CULTURE_ROLES.find(x => x.code === code) || AUX_ROLES.find(x => x.code === code);
  return r ? r.label : code;
}
export function rolePrefix(code) {
  const r = CULTURE_ROLES.find(x => x.code === code) || AUX_ROLES.find(x => x.code === code);
  return r ? r.prefix : 'AO';
}
export function isCulture(code) { return CULTURE_ROLES.some(r => r.code === code); }
export function roleOrder(code) {
  const all = [...CULTURE_ROLES, ...AUX_ROLES].map(r => r.code);
  const i = all.indexOf(code);
  return i < 0 ? 99 : i;
}

// Danh mục lựa chọn dự án (TAOFARM GD1)
export const PROJECT_LISTS = {
  source: ['Nước biển / cửa sông', 'Sông / kênh', 'Giếng khoan', 'Ao chứa có sẵn'],
  species: ['Tôm thẻ chân trắng', 'Tôm sú'],
  stages: ['1 giai đoạn', '2 giai đoạn (ương + nuôi)', '3 giai đoạn (ương + GĐ2 + GĐ3)'],
  pondType: ['Ao đất', 'Ao đất lót bạt HDPE', 'Ao tròn nổi (khung + bạt)', 'Ao bê tông'],
  nurseryType: ['Ao tròn nổi (khung + bạt)', 'Bể bê tông', 'Ao đất lót bạt HDPE'],
  discharge: ['Xử lý rồi xả ra môi trường', 'Xử lý, tái sử dụng một phần', 'Xử lý, tái sử dụng toàn bộ'],
  aeration: ['Quạt nước + oxy đáy (máy thổi khí)', 'Chỉ quạt nước', 'Chỉ máy thổi khí / oxy đáy'],
};

// Loại thiết bị
export const EQUIP_TYPES = [
  { code: 'QUAT', label: 'Quạt nước / tuabin', prefix: 'QN' },
  { code: 'OXY', label: 'Hệ oxy đáy (ống nano / vi bọt)', prefix: 'OX' },
  { code: 'THOI', label: 'Máy thổi khí', prefix: 'TK' },
  { code: 'TAOOXY', label: 'Máy tạo oxy', prefix: 'TO' },
  { code: 'BOM', label: 'Bơm nước', prefix: 'BN' },
  { code: 'XULY', label: 'Thiết bị xử lý nước', prefix: 'XL' },
  { code: 'PHAT', label: 'Máy phát điện', prefix: 'MP' },
];
export function equipTypeLabel(code) { const t = EQUIP_TYPES.find(x => x.code === code); return t ? t.label : code; }

// Catalogue thiết bị: [mã, loại, hãng, model, kW, cap, đơn vị, cap2, đơn vị 2, kích thước, ghi chú, nguồn]
export const EQUIP_CATALOG = [
  ['AM-QN-1HP', 'QUAT', 'AQUA MINA', 'Dàn quạt 1Hp - motor giảm tốc trục đứng 0.75kW', 0.75, null, 'kgO2/h', 72, 'v/ph', '', '60/72/110 v/ph; dàn 10-24 cánh', 'AQUA MINA catalogue tr.25'],
  ['AM-QN-2HP', 'QUAT', 'AQUA MINA', 'Dàn quạt 2Hp - motor giảm tốc, cánh 520mm', 1.5, null, 'kgO2/h', 80, 'v/ph', '', '65/80/90 v/ph; phao thuyền; 6/8/10 cánh', 'AQUA MINA catalogue tr.22, 25'],
  ['AM-QN-3HP', 'QUAT', 'AQUA MINA', 'Dàn quạt 3Hp - motor giảm tốc, cánh 520mm', 2.2, null, 'kgO2/h', 80, 'v/ph', '', '65/80/90 v/ph; phao thuyền; 6/8/10 cánh', 'AQUA MINA catalogue tr.22, 25'],
  ['AM-QTB-2HP', 'QUAT', 'AQUA MINA', 'Quạt tuabin 2Hp - oxy cục bộ', 1.5, null, 'kgO2/h', null, '', '', 'Thân tuabin + phao tròn', 'AQUA MINA catalogue tr.28'],
  ['AM-QTB-3HP', 'QUAT', 'AQUA MINA', 'Quạt tuabin 3Hp - oxy cục bộ', 2.2, null, 'kgO2/h', null, '', '', 'Thân tuabin + phao tròn', 'AQUA MINA catalogue tr.28'],
  ['XQQ-YC1.5', 'QUAT', 'Xiao Qing Qing', 'YC1.5 quạt 2HP 4 bánh', 1.5, 2.6, 'kgO2/h', null, '', '', 'Phủ ~3300 m2; đạt SC/T 6017-1999', 'made-in-china.com - Jinhu Xiaoqingqing YC1.5'],
  ['SAGAR-STD-B24', 'QUAT', 'Sagar Aquaculture', 'STD-B24 quạt 2HP', 1.5, 2.5, 'kgO2/h', null, '', '', 'Bánh răng côn; 1ph 220V / 3ph 415V', 'bestsuppliers.com - Sagar STD-B24'],
  ['TK-QDD-2HP', 'QUAT', 'Tham khảo', 'Dàn quạt dài 2Hp - 1 motor, 12 bánh cánh', 1.5, null, 'kgO2/h', null, '', '~9 m', 'Motor trên phao đầu dàn; dùng cho ao lớn, ao đất', 'Thông số tham khảo - xác nhận với nhà cung cấp'],
  ['TK-QPM-1HP', 'QUAT', 'Tham khảo', 'Quạt phun mưa 1Hp - phao tròn', 0.75, null, 'kgO2/h', null, '', 'Ø1.2 m', 'Hòa oxy tầng mặt, không tạo dòng', 'Thông số tham khảo - xác nhận với nhà cung cấp'],
  ['AM-NANO-25', 'OXY', 'AQUA MINA', 'Ống nano cao su 25/14 mm (cuộn 100 m)', 0.0, 1.8, 'm3/h/m', null, '', '25/14', 'Khí máy thổi / 1 m ống: Turbo 7.5kW 828 m3/h cho 400-500 m (~1.8); 1Hp ~ 40-50 m', 'AQUA MINA catalogue tr.24, 41'],
  ['AIROXI-BLUE25', 'OXY', 'AirOxi', 'Blue Line ống 25 mm', 0.0, 1.75, 'm3/h/m', 0.15, 'kgO2/h/m', '25/12.5', 'Thiết kế 0.5-1.0 m3/h/m (khí máy thổi 1.5-2.0); 3-8 m2 đáy/m; 20-30 m/HP', 'indohobby.com - AirOxi Blue Line'],
  ['AM-HSN101', 'OXY', 'AQUA MINA - Ventek', 'Đầu phun vi bọt HSN101', 0.0, 6.0, 'm3/h nước', 1.5, 'lít khí/ph', 'D42', 'Bọt 1.6 um; cần bơm nước cấp', 'AQUA MINA catalogue tr.44'],
  ['AM-HSN301', 'OXY', 'AQUA MINA - Ventek', 'Đầu phun vi bọt HSN301', 0.0, 18.0, 'm3/h nước', 1.0, 'lít khí/ph', 'D60', 'Bọt 1.6 um; cần bơm nước cấp', 'AQUA MINA catalogue tr.44'],
  ['AM-HSN501', 'OXY', 'AQUA MINA - Ventek', 'Đầu phun vi bọt HSN501', 0.0, 30.0, 'm3/h nước', 1.0, 'lít khí/ph', 'D76', 'Bọt 1.6 um; cần bơm nước cấp', 'AQUA MINA catalogue tr.44'],
  ['AM-LT65', 'THOI', 'AQUA MINA - Longtech', 'Đầu thổi khí Longtech 65 + motor 5Hp', 3.7, 4.2, 'm3/ph', 1.0, 'm cột nước', 'D76', 'Đài Loan', 'AQUA MINA catalogue tr.16'],
  ['AM-LT80', 'THOI', 'AQUA MINA - Longtech', 'Đầu thổi khí Longtech 80 + motor 7.5Hp', 5.5, 6.8, 'm3/ph', 1.0, 'm cột nước', 'D90', 'Đài Loan', 'AQUA MINA catalogue tr.16'],
  ['AM-LT100', 'THOI', 'AQUA MINA - Longtech', 'Đầu thổi khí Longtech 100 + motor 10Hp', 7.5, 10.8, 'm3/ph', 1.0, 'm cột nước', 'D114', 'Đài Loan', 'AQUA MINA catalogue tr.16'],
  ['AM-BTK6', 'THOI', 'AQUA MINA', 'Đầu thổi khí BTK6 4kW', 4.0, 4.0, 'm3/ph', null, '', '', '3.42-4 m3/ph; 1450-1750 v/ph; Việt Nam', 'AQUA MINA catalogue tr.17'],
  ['AM-DTK4', 'THOI', 'AQUA MINA', 'Đầu thổi khí DTK4 3kW', 3.0, 3.2, 'm3/ph', null, '', '', '1.75-3.2 m3/ph; 1450-1750 v/ph; Việt Nam', 'AQUA MINA catalogue tr.17'],
  ['AM-TB25-7.5', 'THOI', 'AQUA MINA', 'Máy thổi khí Turbo 25kPa 7.5kW', 7.5, 13.8, 'm3/ph', 25.0, 'kPa', 'DN100', 'Ao sâu nước < 1.5 m; 400-500 m ống nano; 68 dB', 'AQUA MINA catalogue tr.41'],
  ['AM-TB25-15', 'THOI', 'AQUA MINA', 'Máy thổi khí Turbo 25kPa 15kW', 15.0, 28.5, 'm3/ph', 25.0, 'kPa', 'DN150', 'Ao sâu nước < 1.5 m; 78 dB', 'AQUA MINA catalogue tr.41'],
  ['AM-TB25-22', 'THOI', 'AQUA MINA', 'Máy thổi khí Turbo 25kPa 22kW', 22.0, 39.6, 'm3/ph', 25.0, 'kPa', 'DN150', 'Ao sâu nước < 1.5 m; 78 dB', 'AQUA MINA catalogue tr.41'],
  ['AM-TB35-7.5', 'THOI', 'AQUA MINA', 'Máy thổi khí Turbo 35kPa 7.5kW', 7.5, 13.8, 'm3/ph', 35.0, 'kPa', 'DN100', 'Ao sâu nước < 2 m; 68 dB', 'AQUA MINA catalogue tr.41'],
  ['AM-TB35-15', 'THOI', 'AQUA MINA', 'Máy thổi khí Turbo 35kPa 15kW', 15.0, 28.5, 'm3/ph', 35.0, 'kPa', 'DN150', 'Ao sâu nước < 2 m; 78 dB', 'AQUA MINA catalogue tr.41'],
  ['AM-TB35-22', 'THOI', 'AQUA MINA', 'Máy thổi khí Turbo 35kPa 22kW', 22.0, 39.6, 'm3/ph', 35.0, 'kPa', 'DN150', 'Ao sâu nước < 2 m; 78 dB', 'AQUA MINA catalogue tr.41'],
  ['LT-LTX65', 'THOI', 'Longtech', 'LTX-65 @1750 v/ph, 3000 mmAq', 3.7, 3.87, 'm3/ph', 3.0, 'm cột nước', 'D65', 'Trục 2.75 kW -> motor 3.7 kW', 'Longtech LTX catalogue (wastex.co.th)'],
  ['LT-LTX80', 'THOI', 'Longtech', 'LTX-80 @1750 v/ph, 3000 mmAq', 4.0, 5.06, 'm3/ph', 3.0, 'm cột nước', 'D80', 'Trục 3.41 kW -> motor 4 kW', 'Longtech LTX catalogue (wastex.co.th)'],
  ['LT-LTX100', 'THOI', 'Longtech', 'LTX-100 @1750 v/ph, 3000 mmAq', 7.5, 9.31, 'm3/ph', 3.0, 'm cột nước', 'D100', 'Trục 6.28 kW -> motor 7.5 kW', 'Longtech LTX catalogue (wastex.co.th)'],
  ['LT-LTX125', 'THOI', 'Longtech', 'LTX-125 @1750 v/ph, 3000 mmAq', 11.0, 13.06, 'm3/ph', 3.0, 'm cột nước', 'D125', 'Trục 9.12 kW -> motor 11 kW', 'Longtech LTX catalogue (wastex.co.th)'],
  ['LT-LTX150', 'THOI', 'Longtech', 'LTX-150 @1750 v/ph, 3000 mmAq', 22.0, 29.07, 'm3/ph', 3.0, 'm cột nước', 'D150', 'Trục 18.83 kW -> motor 22 kW', 'Longtech LTX catalogue (wastex.co.th)'],
  ['AM-OX03', 'TAOOXY', 'AQUA MINA', 'Máy tạo oxy Aqua-OX03', null, 3.0, 'lít/ph', 95.0, '% O2', '47x44.5x23 cm', '220V; áp ra ~1 bar', 'AQUA MINA catalogue tr.47'],
  ['AM-OX05', 'TAOOXY', 'AQUA MINA', 'Máy tạo oxy Aqua-OX05', null, 5.0, 'lít/ph', 95.0, '% O2', '47x44.5x23 cm', '220V; áp ra ~1 bar', 'AQUA MINA catalogue tr.47'],
  ['AM-OX08', 'TAOOXY', 'AQUA MINA', 'Máy tạo oxy Aqua-OX08', null, 8.0, 'lít/ph', 95.0, '% O2', '47x44.5x23 cm', '220V; áp ra ~1 bar', 'AQUA MINA catalogue tr.47'],
  ['AM-OX20', 'TAOOXY', 'AQUA MINA', 'Máy tạo oxy Aqua-OX20', 3.0, 20.0, 'lít/ph', 95.0, '% O2', '50x54.5x25 cm', 'Dùng máy nén khí không dầu 4Hp', 'AQUA MINA catalogue tr.47'],
  ['AM-OX60', 'TAOOXY', 'AQUA MINA', 'Máy tạo oxy Aqua-OX60', 7.5, 60.0, 'lít/ph', 95.0, '% O2', '75x45x120 cm', '6 máy x 10 lít/ph; máy nén 7.5kW + bình 500 lít', 'AQUA MINA catalogue tr.47'],
  ['AM-BOM114', 'BOM', 'AQUA MINA', 'Đầu bơm inox 114 + motor 3Hp', 2.2, 135.0, 'm3/h', 10.0, 'm', 'D114', '120-150 m3/h; inox 304', 'AQUA MINA catalogue tr.19'],
  ['AM-BOM200', 'BOM', 'AQUA MINA', 'Đầu bơm inox 200 + motor 10Hp', 7.5, 375.0, 'm3/h', 10.0, 'm', 'D200', '350-400 m3/h; inox 304', 'AQUA MINA catalogue tr.19'],
  ['AM-BOM250', 'BOM', 'AQUA MINA', 'Đầu bơm inox 250 + motor 20Hp', 15.0, 800.0, 'm3/h', 10.0, 'm', 'D250', '700-900 m3/h; inox 304', 'AQUA MINA catalogue tr.19'],
  ['AM-BOM315', 'BOM', 'AQUA MINA', 'Đầu bơm inox 315 + motor 30Hp', 22.0, 900.0, 'm3/h', 10.0, 'm', 'D315', '800-1000 m3/h; inox 304', 'AQUA MINA catalogue tr.19'],
  ['AM-O3-150', 'XULY', 'AQUA MINA', 'Máy ozone AQUA.150GF', 2.1, 150.0, 'g O3/h', 40.0, 'lít khí/ph', '', '380VAC; tạo oxy trong máy 40 lít/ph; áp 1 bar', 'AQUA MINA catalogue tr.34'],
  ['AM-ECUS', 'XULY', 'AQUA MINA', 'Máy điện hóa siêu âm EC/US', null, 1400.0, 'm3/ngày', 2400.0, 'm3/ngày max', '', 'Xử lý độc chất, kim loại nặng', 'AQUA MINA catalogue tr.31'],
  ['AM-DRUM', 'XULY', 'AQUA MINA', 'Lọc trống (drum filter) 20-200 m3/h', null, 200.0, 'm3/h', null, '', '', 'Lưới 70-100 micron; thiết kế theo yêu cầu', 'AQUA MINA catalogue tr.35'],
  ['CU-C90D5', 'PHAT', 'Cummins', 'C90D5', 65.0, 82.0, 'kVA prime', 90.0, 'kVA standby', '', '6BTA5.9-G5; 50 Hz', 'Cummins 50Hz model range (cummins.com)'],
  ['CU-C110D5', 'PHAT', 'Cummins', 'C110D5', 80.0, 100.0, 'kVA prime', 110.0, 'kVA standby', '', '6BTA5.9-G5; 50 Hz', 'Cummins C110D5 (cummins.com)'],
  ['CU-C150D5', 'PHAT', 'Cummins', 'C150D5', 109.0, 136.0, 'kVA prime', 150.0, 'kVA standby', '', '6BTAA5.9-G6; 50 Hz', 'Cummins C150D5 (cummins.com)'],
  ['CU-C170D5', 'PHAT', 'Cummins', 'C170D5', 124.0, 155.0, 'kVA prime', 170.0, 'kVA standby', '', '6BTAA5.9-G7; 50 Hz', 'Cummins 50Hz model range'],
  ['CU-C200D5', 'PHAT', 'Cummins', 'C200D5I', 144.0, 180.0, 'kVA prime', 200.0, 'kVA standby', '', 'QSB7; 50 Hz', 'Cummins C200D5I (cummins.com)'],
];
export const item = (catalog, id) => catalog.find(x => x[0] === id) || null;
export const ofType = (catalog, code) => catalog.filter(x => x[1] === code);

// Quy tắc định cỡ thiết bị (Boyd/GSA, AirOxi, AQUA MINA)
export const EQUIP_RULES = { quatHpPerTon: 2.5, tubeMPerTon: 25.0, tubeMPerHp: 45.0, demandFactor: 0.8, powerFactor: 0.8 };

// Loại tuyến (GD4): mã, tên, layer, màu, tự chảy?, nhóm cỡ, tiền tố
export const NETS = [
  { code: 'CAP', label: 'Cấp nước áp lực (sau bơm)', layer: 'FARM_CAP', color: '#1e6fd9', aci: 5, gravity: false, group: 'NUOC', prefix: 'C' },
  { code: 'TUCHAY', label: 'Cấp nước tự chảy giữa các ao', layer: 'FARM_CAP', color: '#00a3c4', aci: 4, gravity: true, group: 'NUOC', prefix: 'CT' },
  { code: 'THAI', label: 'Thoát / dẫn thải tự chảy', layer: 'FARM_THAI', color: '#c26a00', aci: 30, gravity: true, group: 'NUOC', prefix: 'T' },
  { code: 'XA', label: 'Xả ra nguồn tiếp nhận', layer: 'FARM_XA', color: '#2e9e44', aci: 3, gravity: true, group: 'NUOC', prefix: 'X' },
  { code: 'KHI', label: 'Ống khí (máy thổi → ao)', layer: 'FARM_KHI', color: '#7a5af5', aci: 150, gravity: false, group: 'KHI', prefix: 'K' },
  { code: 'DIEN', label: 'Cấp điện 3 pha 380 V', layer: 'FARM_DIEN', color: '#d63031', aci: 1, gravity: false, group: 'DIEN', prefix: 'D' },
];
export const net = code => NETS.find(n => n.code === code);

// Cỡ ống/cáp: {id, group, label, od, inner, s(mm2), iz(A), n Manning, src}
function mk(id, group, label, od, inner, s, iz, n, src) { return { id, group, label, od, inner, s, iz, n, src }; }
export const SIZES = [
  ...[60, 90, 114, 140, 168, 200, 225, 250, 280, 315, 355, 400, 450, 500].map(d => mk('PVC' + d, 'NUOC', 'uPVC D' + d, d, 0.94 * d, null, null, 0.010, 'Bình Minh / Tiền Phong')),
  ...[110, 160, 200, 250, 315, 400, 500, 630].map(d => mk('HDPE' + d, 'NUOC', 'HDPE D' + d, d, 0.88 * d, null, null, 0.010, 'PE100 SDR17')),
  ...[300, 400, 600, 800, 1000, 1200, 1500].map(d => mk('BT' + d, 'NUOC', 'Cống BTCT D' + d, d, d, null, null, 0.013, 'Cống ly tâm')),
  ...[27, 34, 42, 49, 60, 90, 114, 140, 168, 200].map(d => mk('KPVC' + d, 'KHI', 'uPVC D' + d, d, 0.92 * d, null, null, null, 'Ống khí uPVC')),
  mk('CXVAUTO', 'DIEN', 'Tự chọn cáp theo tải + sụt áp', 0, null, 0, null, null, 'Iz >= 1.25 I, sụt áp <= 5%'),
  ...[['2.5', 2.5, 26], ['4', 4, 35], ['6', 6, 44], ['10', 10, 61], ['16', 16, 82], ['25', 25, 108], ['35', 35, 135], ['50', 50, 164], ['70', 70, 211], ['95', 95, 257], ['120', 120, 299], ['150', 150, 346], ['185', 185, 396], ['240', 240, 467]]
    .map(([n, s, iz]) => mk('CXV' + n, 'DIEN', 'CXV 4x' + n, s, null, s, iz, null, 'Cu/XLPE, IEC 60364-5-52 PP E')),
];
export const size = id => SIZES.find(s => s.id === id) || null;
export const sizesOf = group => SIZES.filter(s => s.group === group);

export const NET_RULES = { volt: 380, cosphi: 0.8, rho: 0.0225, vdropMax: 5.0, cableMargin: 1.25, vWaterMin: 0.5, vWaterMax: 2.5, vAirMax: 15.0, fillMax: 0.8, drainTol: 300, near: 5000 };
export const CB_RATINGS = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630];

// Hệ số tính toán farm (GD5) — [khóa, mặc định, min, max, nhãn, nhóm]
export const CALC_FIELDS = [
  ['loss', 10, 0, 100, 'Bay hơi + thấm (mm/ngày)', 'NƯỚC'],
  ['supplyDays', 3, 0, 60, 'Dự trữ nước cấp tối thiểu (ngày)', 'NƯỚC'],
  ['hrt', 2, 0, 60, 'Lưu nước thải tối thiểu (ngày)', 'NƯỚC'],
  ['pumpHours', 12, 1, 24, 'Giờ bơm cấp / ngày', 'NƯỚC'],
  ['feed', 2.5, 0.1, 10, 'Thức ăn cuối vụ (% sinh khối/ngày)', 'OXY'],
  ['o2Feed', 1.0, 0.1, 5, 'Nhu cầu O2 (kg O2 / kg thức ăn)', 'OXY'],
  ['sae', 1.2, 0.1, 5, 'Quạt: O2 thực tế (kg O2/kWh)', 'OXY'],
  ['sote', 4, 0.5, 20, 'Ống nano: hiệu suất O2 (%/m sâu)', 'OXY'],
  ['safety', 1.5, 1, 5, 'Hệ số an toàn oxy (cấp/nhu cầu)', 'OXY'],
  ['fanHours', 16, 0, 24, 'Giờ chạy quạt / ngày', 'ĐIỆN'],
  ['airHours', 24, 0, 24, 'Giờ chạy máy thổi, tạo oxy / ngày', 'ĐIỆN'],
  ['price', 2000, 0, 100000, 'Giá điện (đ/kWh)', 'ĐIỆN'],
  ['fcr', 1.3, 0.5, 5, 'FCR (kg thức ăn / kg tôm)', 'THẢI'],
  ['sludge', 0.25, 0, 2, 'Bùn khô (kg / kg thức ăn)', 'THẢI'],
  ['protein', 38, 10, 60, 'Đạm thức ăn (%)', 'THẢI'],
  ['leveeSlope', 1.5, 0, 5, 'Mái ngoài bờ ao nuôi 1:m', 'ĐẤT'],
  ['compact', 1.15, 1, 2, 'Hệ số đầm nén đất đắp', 'ĐẤT'],
  ['eff', 0.65, 0.2, 0.95, 'Hiệu suất bơm', 'BƠM'],
  ['hazen', 140, 60, 160, 'Hệ số Hazen-Williams C', 'BƠM'],
  // thông số 9.0
  ['ocr', 0.6, 0.1, 5, 'Tiêu hao oxy của tôm (g O2/kg.h)', 'OXY 9.0'],
  ['o2Safety', 1.5, 1, 5, 'Hệ số an toàn nhu cầu oxy (bùn đáy, tảo, ban đêm)', 'OXY 9.0'],
  ['oteM', 0.05, 0.005, 0.2, 'Hiệu suất chuyển oxy chuẩn / 1 m ngập (1/m)', 'OXY 9.0'],
  ['alpha', 0.5, 0.1, 1, 'Hệ số hiện trường (nước mặn, nhiệt độ, bẩn)', 'OXY 9.0'],
  ['hShut', 1.25, 1, 3, 'Cột áp bơm khi đóng van / cột áp định mức', 'BƠM'],
  ['npshr', 4.0, 0, 20, 'NPSH cần của bơm (m)', 'BƠM'],
  ['kCable', 0.8, 0.3, 1, 'Hệ số hiệu chỉnh dòng cho phép cáp', 'ĐIỆN'],
  ['kStart', 6.0, 1, 10, 'Dòng khởi động trực tiếp / dòng định mức', 'ĐIỆN'],
  ['cover', 700, 0, 3000, 'Độ sâu chôn ống/cáp (mm)', 'THI CÔNG'],
  ['trenchAdd', 400, 0, 2000, 'Bề rộng rãnh = D ngoài + (mm)', 'THI CÔNG'],
  ['sand', 100, 0, 500, 'Lớp cát đệm dưới và trên ống (mm)', 'THI CÔNG'],
];
export function calcDefaults() { const o = {}; for (const f of CALC_FIELDS) o[f[0]] = f[1]; return o; }

export const LININGS = [['Đất', 0.025], ['Bê tông', 0.015], ['Bạt HDPE', 0.011]];
export const DITCH_TYPES = [
  { code: 'CAP', label: 'Rãnh cấp nước', prefix: 'RC', color: '#00a3c4' },
  { code: 'THOAT', label: 'Rãnh thoát nước', prefix: 'RT', color: '#c26a00' },
  { code: 'XA', label: 'Mương xả thải', prefix: 'MX', color: '#8e5a2b' },
];
export const WALL_STRUCTURES = { DatBat: 'Ao đất + bạt HDPE', BeTong: 'Bê tông cốt thép', Gach: 'Tường xây gạch', Composite: 'Composite', Khac: 'Kết cấu khác' };
