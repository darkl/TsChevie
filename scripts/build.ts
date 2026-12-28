import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { writeModuleEffects } from './browser/ModuleEffects.ts';
const root = fileURLToPath(new URL('../', import.meta.url));
// Remove generated output so a renamed module cannot leave a stale import target.
rmSync(new URL('../dist/', import.meta.url), { recursive: true, force: true });
const result = spawnSync(
  process.execPath,
  [
    fileURLToPath(new URL('../node_modules/typescript/bin/tsc', import.meta.url)),
    '-p',
    'tsconfig.json',
  ],
  { cwd: root, stdio: 'inherit' },
);
if (result.error) {
  throw result.error;
}
process.exitCode = result.status ?? 1;
if (result.status === 0) {
  writeModuleEffects(fileURLToPath(new URL('../dist/', import.meta.url)));
}
