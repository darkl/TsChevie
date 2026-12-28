import { withInstalledPackage } from './package-consumer.ts';
import { checkWeylBundle } from './browser/WeylBundle.ts';
import { verifyInstalledPackage } from './test-package.ts';

await withInstalledPackage(async (consumer, pack) => {
  await verifyInstalledPackage(consumer, pack, 'test/package-weyl.ts');
  await checkWeylBundle(consumer);
});
