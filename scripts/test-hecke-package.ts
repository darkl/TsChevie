import { checkInverseBundle } from './browser/InverseBundle.ts';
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
  family !== 'asymptotic' &&
  family !== 'inverse'
) {
  throw new RangeError(
    'Expected E7, E8, products, cells, representations, wgraphs, asymptotic or inverse',
  );
}
await withInstalledPackage(async (consumer, pack) => {
  if (family === 'asymptotic' || family === 'inverse') {
    await verifyInstalledPackage(consumer, pack, 'test/package-hecke-' + family + '-lazy.ts');
  }
  if (family === 'inverse') {
    await checkInverseBundle(consumer);
  }
  await verifyInstalledPackage(
    consumer,
    pack,
    'test/package-hecke-' + family.toLowerCase() + '.ts',
  );
});
