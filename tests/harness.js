// Bộ kiểm thử tối giản dùng chung cho Node (CI GitHub Actions) và trình duyệt (tests/index.html).
export const results = [];
const queue = [];
export function test(name, fn) { queue.push({ name, fn }); }
export function near(a, b, tol) { return typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= tol * Math.max(Math.abs(b), 1e-12); }
export function eq(a, b, tol = 1e-9) { return Math.abs(a - b) <= tol; }
export function ok(cond, detail = '') { if (!cond) throw new Error(detail || 'điều kiện sai'); }
export async function run(log = console.log) {
  let pass = 0, fail = 0;
  for (const t of queue) {
    try { await t.fn(); pass++; results.push({ name: t.name, ok: true }); log(`  OK   ${t.name}`); }
    catch (e) { fail++; results.push({ name: t.name, ok: false, err: String(e && e.message || e) }); log(`  LỖI  ${t.name} | ${e && e.message || e}`); }
  }
  log(`\nKẾT QUẢ: ${pass}/${pass + fail} đạt${fail ? `, ${fail} lỗi` : ''}`);
  return { pass, fail };
}
