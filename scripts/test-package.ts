import { cp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { repository, run, withInstalledPackage } from './package-consumer.ts';
import type { PackedPackage } from './package-consumer.ts';

/** Check installed exports, runtime examples and positive/negative declaration contracts. */
export async function verifyInstalledPackage(
  consumer: string,
  pack: PackedPackage,
  smokeFile: string = 'test/package-smoke.ts',
): Promise<void> {
  await writeFile(join(consumer, 'smoke.ts'), await readFile(join(repository, smokeFile), 'utf8'));
  await writeFile(
    join(consumer, 'declarations.ts'),
    await readFile(join(repository, 'test/package-declarations.ts'), 'utf8'),
  );
  await cp(join(repository, 'test/package-declarations'), join(consumer, 'package-declarations'), {
    recursive: true,
  });
  console.log(run(process.execPath, [join(consumer, 'smoke.ts')], { cwd: consumer }).trim());
  run(
    process.execPath,
    [
      join(repository, 'node_modules/typescript/bin/tsc'),
      '--strict',
      '--exactOptionalPropertyTypes',
      '--noUncheckedSideEffectImports',
      '--module',
      'NodeNext',
      '--target',
      'ES2022',
      '--skipLibCheck',
      '--noEmit',
      '--typeRoots',
      join(repository, 'node_modules/@types'),
      join(consumer, 'smoke.ts'),
      join(consumer, 'declarations.ts'),
    ],
    { cwd: consumer },
  );
  console.log(
    `Installed TypeScript declarations passed; ${pack.files.length} packed files, ${pack.size} bytes`,
  );
}

if (import.meta.main) {
  await withInstalledPackage(verifyInstalledPackage);
}
