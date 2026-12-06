export interface FixtureBatch { name: string; source: string }
import { cp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { repository, run, withInstalledPackage } from './package-consumer.ts';

/** Install the package and copy its complete independent test oracle directory. */
export async function withInstalledFixtures(action: ((consumer: string) => Promise<void>)) {
  await withInstalledPackage(async (consumer: string) => {
    await cp(join(repository, 'test/fixtures'), join(consumer, 'fixtures'), { recursive: true });
    await action(consumer);
  });
}

/**
 * Run named exact-fixture programs serially against one installed package.
 * Each fresh Node process uses the default heap and releases every parsed fixture
 * and mathematical cache at exit. A common import prefix can serve full sweeps.
 */
export async function runInstalledFixtureBatches(checks: ({ name: string; source: string; }[]), imports = '') {
  await withInstalledFixtures(async (consumer: string) => {
    for (const { name, source } of checks) {
      const entry = join(consumer, `check-${name}.mjs`);
      await writeFile(entry, imports + source);
      console.log(`Checking installed fixtures: ${name}`);
      run(process.execPath, [entry], {
        cwd: consumer,
        maxBuffer: 8 * 1024 * 1024,
        stdio: 'inherit',
      });
    }

    console.log(`All ${checks.length} installed fixture batches passed`);
  });
}
