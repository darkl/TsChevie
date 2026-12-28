import { withInstalledPackage } from './package-consumer.ts';
import { verifyInstalledPackage } from './test-package.ts';

// Check both entry points in a fresh package installation, with all declaration contracts.
const family = process.argv[2];
if (family !== 'E7' && family !== 'E8') {
  throw new RangeError('Expected E7 or E8');
}
await withInstalledPackage((consumer, pack) =>
  verifyInstalledPackage(consumer, pack, 'test/package-hecke-' + family.toLowerCase() + '.ts'),
);
