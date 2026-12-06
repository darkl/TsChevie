import { cp } from 'node:fs/promises';
import { join } from 'node:path';
import { repository, run, withInstalledPackage } from './package-consumer.ts';

/** A checked TypeScript program run against a fresh package installation. */
export interface FixtureBatch {
  readonly name: string;
  readonly file: string;
}

/** Copy independent oracles and typed verifiers beside an existing fresh installation. */
export async function copyInstalledFixtures(consumer: string): Promise<void> {
  await cp(join(repository, 'test/fixtures'), join(consumer, 'test/fixtures'), {
    recursive: true,
  });
  await cp(
    join(repository, 'scripts/installed-fixtures'),
    join(consumer, 'scripts/installed-fixtures'),
    { recursive: true },
  );
}

/** Install the package and copy its independent test oracles and typed verifiers. */
export async function withInstalledFixtures(
  action: (consumer: string) => Promise<void>,
): Promise<void> {
  await withInstalledPackage(async (consumer: string) => {
    await copyInstalledFixtures(consumer);
    await action(consumer);
  });
}

/** Run the complete selected comparisons serially in separate default-heap Node processes. */
export function runFixtureBatches(consumer: string, checks: readonly FixtureBatch[]): void {
  for (const { name, file } of checks) {
    const entry = join(consumer, 'scripts/installed-fixtures', file);
    console.log('Checking installed fixtures: ' + name);
    run(process.execPath, [entry], {
      cwd: consumer,
      maxBuffer: 8 * 1024 * 1024,
      stdio: 'inherit',
    });
  }
  console.log(`All ${checks.length} installed fixture batches passed`);
}

/**
 * Install once and run exact comparisons with the default Node heap. Every fresh
 * process releases its parsed fixtures and mathematical caches at exit. CI checks
 * these modules before Node strips their types in the installed consumer.
 */
export async function runInstalledFixtureBatches(checks: readonly FixtureBatch[]): Promise<void> {
  await withInstalledFixtures(async (consumer: string) => {
    runFixtureBatches(consumer, checks);
  });
}
