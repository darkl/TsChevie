import { cp } from 'node:fs/promises';
import { join } from 'node:path';
import { repository, withInstalledPackage } from './package-consumer.mjs';

/** Install the package and copy its complete independent test oracle directory. */
export async function withInstalledFixtures(action) {
  await withInstalledPackage(async (consumer) => {
    await cp(join(repository, 'test/fixtures'), join(consumer, 'fixtures'), { recursive: true });
    await action(consumer);
  });
}
