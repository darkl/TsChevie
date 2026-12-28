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
  family !== 'wgraphs' &&
  family !== 'asymptotic'
) {
  throw new RangeError('Expected E7, E8, products, cells, representations, wgraphs or asymptotic');
}
await withInstalledPackage(async (consumer, pack) => {
  if (family === 'asymptotic') {
    await verifyInstalledPackage(consumer, pack, 'test/package-hecke-asymptotic-lazy.ts');
  }
  await verifyInstalledPackage(
    consumer,
    pack,
    'test/package-hecke-' + family.toLowerCase() + '.ts',
  );
});
