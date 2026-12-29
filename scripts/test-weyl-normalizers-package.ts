import { checkNormalizerBundles } from './browser/CosetBundle.ts';
import { withInstalledPackage } from './package-consumer.ts';
import { verifyInstalledPackage } from './test-package.ts';

/** Installed exact normalizer and lazy Node ESM contracts, without a browser build. */
await withInstalledPackage(async (consumer, pack) => {
  await verifyInstalledPackage(consumer, pack, 'test/package-weyl-normalizers-lazy.ts');
  await verifyInstalledPackage(consumer, pack, 'test/package-weyl-normalizers.ts');
  await checkNormalizerBundles(consumer);
});
