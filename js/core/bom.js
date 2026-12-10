// AQ FRAM DESIGN — bảng thống kê vật tư (TAOAOBOM + TAOAOHO): chi tiết và tổng hợp.
export function bomDefaults() {
  return {
    linerMaterial: 'HDPE', linerSpec: '1.0 mm', linerWaste: 10, pipeMaterial: 'PVC-U', pipeWaste: 3,
    pitType: 0, pitWall: 100, pitBase: 150, pitLiner: false, gaMaterial: 'Bê tông C30',
    wallStructure: 'DatBat', wallThickness: 0, auxLinerAnchor: 1000, auxWall: 200,
  };
}
export const row = (item, material, spec, unit, net, waste, source, basis) => ({ item, material, spec, unit, net, waste, order: net * (1 + waste / 100), source, basis });

export function summarize(rows) {
  const map = new Map();
  for (const r of rows) {
    const key = [r.item, r.material, r.spec, r.unit, r.waste].join('|');
    const p = map.get(key);
    if (p) { p.net += r.net; p.order += r.order; p.source += ', ' + r.source; }
    else map.set(key, { ...r, basis: 'Tổng hợp từ các dòng chi tiết' });
  }
  return [...map.values()];
}
