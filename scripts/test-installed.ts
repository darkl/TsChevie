import { copyInstalledFixtures, runFixtureBatches } from './fixture-consumer.ts';
import { withInstalledPackage } from './package-consumer.ts';
import type { PackedPackage } from './package-consumer.ts';
import { verifyInstalledDocumentation } from './test-documentation.ts';
import { verifyInstalledPackage } from './test-package.ts';
import { representativeFixtureBatches } from './test-representative-fixtures.ts';

// Share only the disposable installed files. Computational smoke and fixture
// programs still exit between stages, releasing their mathematical caches.
console.log('Preparing one fresh package installation for all fast consumer checks');
await withInstalledPackage(async (consumer: string, pack: PackedPackage): Promise<void> => {
  console.log('Checking installed package smoke and declarations');
  await verifyInstalledPackage(consumer, pack);

  await copyInstalledFixtures(consumer);
  runFixtureBatches(consumer, representativeFixtureBatches);

  console.log('Checking installed documentation');
  await verifyInstalledDocumentation(consumer);
});
