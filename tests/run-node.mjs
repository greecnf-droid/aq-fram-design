// Chạy kiểm thử bằng Node (GitHub Actions): node tests/run-node.mjs
import './core.test.js';
import { run } from './harness.js';

const r = await run(s => console.log(s));
process.exit(r.fail ? 1 : 0);
