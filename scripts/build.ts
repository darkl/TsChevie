import { spawnSync } from 'node:child_process';
import { globSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeModuleEffects } from './browser/ModuleEffects.ts';

/**
 * Only the generated E8 payloads are excluded from the packaged source tree.
 * Their JS already contains the full literals and attribution. Strip the two
 * compiler map references so developer tools never request an omitted source.
 */
function prepareGraphBlocks(directory: string): void {
  for (const block of globSync('hecke/wgraphs/e8/data*/Block*.js', { cwd: directory })) {
    for (const name of [block, block.replace(/\.js$/, '.d.ts')]) {
      const file = join(directory, name);
      const text = readFileSync(file, 'utf8').trimEnd();
      const marker = '//# sourceMappingURL=' + basename(file) + '.map';
      if (!text.endsWith(marker)) {
        throw new Error('Unexpected source map reference in ' + name);
      }
      writeFileSync(file, text.slice(0, -marker.length));
      rmSync(file + '.map');
    }
  }
}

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
  const directory = fileURLToPath(new URL('../dist/', import.meta.url));
  prepareGraphBlocks(directory);
  writeModuleEffects(directory);
}
