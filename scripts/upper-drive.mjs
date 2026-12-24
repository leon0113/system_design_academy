// Runs a tool from node_modules with a working directory whose Windows drive letter is upper-case.
// Usage: node scripts/upper-drive.mjs <package/entry.js> [args...]
//
// A lower-case "d:\..." cwd makes Node resolve some modules under "d:\" and others under "D:\".
// They then load twice: Vitest fails with "Cannot read properties of undefined (reading 'config')"
// and a Vite build bundles two copies of React, which breaks every hook at runtime.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const upper = (path) => path.replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const [entry, ...args] = process.argv.slice(2);
if (!entry) {
  console.error('usage: node scripts/upper-drive.mjs <package/entry.js> [args...]');
  process.exit(2);
}
const cwd = upper(process.cwd());
const script = upper(fileURLToPath(new URL(`../node_modules/${entry}`, import.meta.url)));
const result = spawnSync(process.execPath, [script, ...args], { cwd, stdio: 'inherit' });
process.exit(result.status ?? 1);
