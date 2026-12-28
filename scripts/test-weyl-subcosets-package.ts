import { withInstalledPackage } from './package-consumer.ts';
import { verifyInstalledPackage } from './test-package.ts';
import { checkCosetBundle } from './browser/CosetBundle.ts';
import { checkWordFusionBundle } from './browser/WordFusionBundle.ts';

/** Exercise the installed relative and fusion APIs and shared lazy coset and word-map boundaries. */
await withInstalledPackage(async (consumer, pack) => {
  await verifyInstalledPackage(consumer, pack, 'test/package-weyl-subcosets.ts');
  await checkCosetBundle(consumer);
  await checkWordFusionBundle(consumer);
});
