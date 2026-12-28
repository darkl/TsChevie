import { withInstalledPackage } from './package-consumer.ts';
import { verifyInstalledPackage } from './test-package.ts';

// Compile the existing declaration contracts and run only the E7 consumer program.
await withInstalledPackage((consumer, pack) =>
  verifyInstalledPackage(consumer, pack, 'test/package-hecke-e7.ts'),
);
