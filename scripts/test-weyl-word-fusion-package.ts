import { withInstalledPackage } from './package-consumer.ts';
import { verifyInstalledPackage } from './test-package.ts';
import { checkWordFusionBundle } from './browser/WordFusionBundle.ts';

/** Exact installed word maps and lightweight ESM boundaries, without a browser run. */
await withInstalledPackage(async (consumer, pack) => {
  await verifyInstalledPackage(consumer, pack, 'test/package-weyl-word-fusion-lazy.ts');
  await verifyInstalledPackage(consumer, pack, 'test/package-weyl-word-fusion.ts');
  await checkWordFusionBundle(consumer);
});
