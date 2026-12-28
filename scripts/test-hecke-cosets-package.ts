import { withInstalledPackage } from './package-consumer.ts';
import { verifyInstalledPackage } from './test-package.ts';

/** Installed contract and Node ESM loading checks; no browser build. */
await withInstalledPackage(async (consumer, pack) => {
  await verifyInstalledPackage(consumer, pack, 'test/package-hecke-cosets-lazy.ts');
  await verifyInstalledPackage(consumer, pack, 'test/package-hecke-cosets.ts');
});
