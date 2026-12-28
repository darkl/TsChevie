import { withInstalledPackage } from './package-consumer.ts';
import { verifyInstalledPackage } from './test-package.ts';
import { checkTwistingsBundle } from './browser/TwistingsBundle.ts';

/** Focused installed catalog, source declarations and ESM boundaries; no full browser suite. */
await withInstalledPackage(async (consumer, pack) => {
  await verifyInstalledPackage(consumer, pack, 'test/package-rational-twistings-lazy.ts');
  await verifyInstalledPackage(consumer, pack, 'test/package-rational-twistings.ts');
  await checkTwistingsBundle(consumer);
});
