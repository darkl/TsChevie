import { withInstalledPackage } from './package-consumer.ts';
import { verifyInstalledPackage } from './test-package.ts';

// Check both entry points in a fresh package installation, with all declaration contracts.
const family = process.argv[2];
if (
  family !== 'E7' &&
  family !== 'E8' &&
  family !== 'products' &&
  family !== 'cells' &&
  family !== 'representations' &&
  family !== 'wgraphs'
) {
  throw new RangeError('Expected E7, E8, products, cells, representations or wgraphs');
}
await withInstalledPackage((consumer, pack) =>
  verifyInstalledPackage(consumer, pack, 'test/package-hecke-' + family.toLowerCase() + '.ts'),
);
